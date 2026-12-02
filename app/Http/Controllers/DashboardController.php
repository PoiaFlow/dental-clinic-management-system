<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\CaseToothTreatment;
use App\Models\DentalCase;
use App\Models\Patient;
use App\Models\Payment;
use App\Models\PaymentRefund;
use App\Models\TeamInvitation;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $email = strtolower($request->user()->email);
        $today = now()->startOfDay();

        $patientCount = Patient::query()->count();
        $newPatientsThisMonth = Patient::query()
            ->where('created_at', '>=', now()->startOfMonth())
            ->count();
        $appointmentsToday = Appointment::query()
            ->whereBetween('start_at', [$today, $today->copy()->endOfDay()])
            ->count();
        $appointmentsCompleted = Appointment::query()
            ->whereBetween('start_at', [$today, $today->copy()->endOfDay()])
            ->where('status', 'completed')
            ->count();

        $treatmentStatuses = CaseToothTreatment::query()
            ->selectRaw('status, count(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status');

        $statusLabels = [
            'planned' => 'Planned',
            'in_progress' => 'In Progress',
            'completed' => 'Completed',
            'cancelled' => 'Cancelled',
        ];
        $treatmentStatus = collect($statusLabels)->map(fn (string $label, string $status) => [
            'label' => $label,
            'count' => (int) ($treatmentStatuses[$status] ?? 0),
        ])->values();

        $revenue = collect(range(5, 0))->map(function (int $monthsAgo) {
            $month = now()->subMonths($monthsAgo);
            $payments = (float) Payment::query()
                ->where('status', '!=', 'voided')
                ->whereBetween('payment_date', [$month->copy()->startOfMonth(), $month->copy()->endOfMonth()])
                ->sum('amount');
            $refunds = (float) PaymentRefund::query()
                ->whereBetween('refunded_at', [$month->copy()->startOfMonth(), $month->copy()->endOfMonth()])
                ->sum('amount');

            return [
                'month' => $month->format('M'),
                'value' => round($payments - $refunds, 2),
            ];
        });

        $upcomingAppointments = Appointment::query()
            ->with('patient:id,first_name,last_name')
            ->where('start_at', '>=', now())
            ->whereIn('status', ['scheduled'])
            ->orderBy('start_at')
            ->limit(5)
            ->get()
            ->map(fn (Appointment $appointment) => [
                'id' => $appointment->id,
                'patient' => trim(($appointment->patient?->first_name ?? '').' '.($appointment->patient?->last_name ?? '')),
                'starts_at' => $appointment->start_at,
                'status' => 'Scheduled',
            ]);

        $recentPayments = Payment::query()
            ->with('dentalCase.patient:id,first_name,last_name')
            ->orderByDesc('payment_date')
            ->limit(5)
            ->get()
            ->map(fn (Payment $payment) => [
                'id' => $payment->id,
                'patient' => trim(($payment->dentalCase?->patient?->first_name ?? '').' '.($payment->dentalCase?->patient?->last_name ?? '')),
                'amount' => (float) $payment->amount,
                'paid_at' => $payment->payment_date,
                'status' => $payment->status === 'voided' ? 'Voided' : 'Recorded',
            ]);

        $outstandingCases = DentalCase::query()
            ->with([
                'patient:id,first_name,last_name',
                'toothTreatments',
                'extraCharges',
                'payments.refunds',
            ])
            ->get()
            ->map(function (DentalCase $dentalCase) {
                $treatmentBalance = (float) $dentalCase->toothTreatments
                    ->where('status', '!=', 'cancelled')
                    ->sum(fn ($treatment) => ((float) $treatment->cost - (float) $treatment->discount));
                $extraCharges = (float) $dentalCase->extraCharges
                    ->sum(fn ($charge) => ((float) $charge->unit_cost * (int) $charge->quantity));
                $payments = (float) $dentalCase->payments
                    ->where('status', '!=', 'voided')
                    ->sum(fn (Payment $payment) => (float) $payment->amount - (float) $payment->refunds->sum('amount'));
                $balance = round($treatmentBalance + $extraCharges - $payments, 2);

                return [
                    'id' => $dentalCase->id,
                    'patient' => trim(($dentalCase->patient?->first_name ?? '').' '.($dentalCase->patient?->last_name ?? '')),
                    'case_date' => $dentalCase->case_date,
                    'balance' => $balance,
                ];
            })
            ->filter(fn (array $item) => $item['balance'] > 0)
            ->sortByDesc('balance')
            ->take(5)
            ->values();

        $outstanding = (float) $outstandingCases->sum('balance');

        $pendingInvitations = TeamInvitation::query()
            ->with(['inviter', 'team'])
            ->whereRaw('LOWER(email) = ?', [$email])
            ->whereNull('accepted_at')
            ->where(fn ($query) => $query
                ->whereNull('expires_at')
                ->orWhere('expires_at', '>=', now()))
            ->latest()
            ->get()
            ->map(fn (TeamInvitation $invitation) => [
                'code' => $invitation->code,
                'inviterName' => $invitation->inviter->name,
                'team' => [
                    'name' => $invitation->team->name,
                    'slug' => $invitation->team->slug,
                ],
            ]);

        return Inertia::render('dashboard', [
            'pendingInvitations' => $pendingInvitations,
            'dashboard' => [
                'stats' => [
                    'patients' => $patientCount,
                    'newPatientsThisMonth' => $newPatientsThisMonth,
                    'appointmentsToday' => $appointmentsToday,
                    'appointmentsCompleted' => $appointmentsCompleted,
                    'outstanding' => $outstanding,
                    'casesWithBalance' => $outstandingCases->count(),
                ],
                'revenue' => $revenue,
                'treatmentStatus' => $treatmentStatus,
                'upcomingAppointments' => $upcomingAppointments,
                'recentPayments' => $recentPayments,
                'outstandingBalances' => $outstandingCases,
            ],
        ]);
    }
}
