<?php

namespace App\Http\Controllers;

use App\Models\DentalCase;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use App\Models\Payment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));

        $payments = Payment::query()
            ->with([
                'dentalCase.patient:id,first_name,last_name,phone',
                'refunds' => fn ($query) => $query->orderByDesc('refunded_at'),
            ])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query
                        ->where('payment_method', 'like', "%{$search}%")
                        ->orWhere('notes', 'like', "%{$search}%")
                        ->orWhereHas('dentalCase.patient', function ($patientQuery) use ($search) {
                            $patientQuery
                                ->where('first_name', 'like', "%{$search}%")
                                ->orWhere('last_name', 'like', "%{$search}%")
                                ->orWhere('phone', 'like', "%{$search}%");
                        });
                });
            })
            ->orderByDesc('payment_date')
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Payments/Index', [
            'payments' => $payments,
            'dentalCases' => $this->getDentalCases(),
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        $dentalCases = $this->getDentalCases();
        return Inertia::render('Payments/Create', [
            'dentalCases' => $dentalCases,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'dental_case_id' => ['required', 'integer',  Rule::exists('dental_cases', 'id')->whereNull('deleted_at')],
            'amount' => ['required', 'numeric', 'gt:0', 'decimal:0,2'],
            'payment_date' => ['required', 'date'],
            'payment_method' => ['nullable', 'string', 'max:50'],
            'notes' => ['nullable', 'string',],
        ]);

        $payment = Payment::create($validated);

        return redirect()
            ->route('payments.index')
            ->with('success', 'Payment recorded successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Payment $payment): Response
    {
        $payment->load([
            'dentalCase.patient:id,first_name,last_name,phone',
            'refunds' => function ($query) {
                $query->orderByDesc('refunded_at');
            },
        ]);

        return Inertia::render('Payments/Show', [
            'payment' => $payment,
        ]);
    }

    private function getDentalCases()
    {
        return DentalCase::query()
            ->with('patient:id,first_name,last_name')
            ->orderByDesc('case_date')
            ->get([
                'id',
                'patient_id',
                'case_date',
            ]);
    }




    /**
     * Void an incorrectly recorded payment.
     */
    public function void(Request $request, Payment $payment): RedirectResponse
    {
        $validated = $request->validate([
            'void_reason' => ['required', 'string', 'max:2000'],
        ]);

        DB::transaction(function () use ($payment, $validated) {
            $lockedPayment = Payment::query()
                ->lockForUpdate()
                ->findOrFail($payment->id);

            if ($lockedPayment->status === 'voided') {
                throw ValidationException::withMessages([
                    'payment' => 'This payment has already been voided.',
                ]);
            }

            if ($lockedPayment->refunds()->exists()) {
                throw ValidationException::withMessages([
                    'payment' => 'This payment has refunds. It cannot be voided; refund the remaining amount instead.',
                ]);
            }
            $lockedPayment->update([
                'status' => 'voided',
                'voided_at' => now(),
                'void_reason' => $validated['void_reason'],
            ]);
        });

        return redirect()
            ->route('payments.index')
            ->with('success', 'Payment voided successfully.');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
