<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\PaymentRefund;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PaymentRefundController extends Controller
{
    /**
     * Record a refund for a payment.
     */
    public function store( Request $request, Payment $payment ): RedirectResponse
     {
        $validated = $request->validate([
            'amount' => [ 'required', 'numeric', 'gt:0','decimal:0,2'],
            'refunded_at' => [  'required', 'date' ],
            'refund_method' => [ 'nullable', 'string','max:50'],
            'reason' => [ 'required','string','max:255'],
            'notes' => [ 'nullable', 'string' ],
        ]);

        DB::transaction(function () use ($payment, $validated) {
            $lockedPayment = Payment::query()
                ->lockForUpdate()
                ->findOrFail($payment->id);

            if ($lockedPayment->status === 'voided') {
                throw ValidationException::withMessages([
                    'payment' => 'A voided payment cannot be refunded.',
                ]);
            }

            $alreadyRefunded = $lockedPayment->refunds()
                ->sum('amount');

            $paymentAmountInCents = $this->toCents(
                $lockedPayment->amount
            );

            $refundedAmountInCents = $this->toCents(
                $alreadyRefunded
            );

            $requestedRefundInCents = $this->toCents(
                $validated['amount']
            );

            $remainingRefundInCents =
                $paymentAmountInCents - $refundedAmountInCents;

            if (
                $requestedRefundInCents > $remainingRefundInCents
            ) {
                throw ValidationException::withMessages([
                    'amount' => 'The refund cannot exceed the remaining refundable amount.',
                ]);
            }

            PaymentRefund::create([
                'payment_id' => $lockedPayment->id,
                'amount' => $validated['amount'],
                'refunded_at' => $validated['refunded_at'],
                'refund_method' => $validated['refund_method'] ?? null,
                'reason' => $validated['reason'],
                'notes' => $validated['notes'] ?? null,
            ]);
        });

        return redirect()
            ->route('payments.show', $payment)
            ->with('success', 'Refund recorded successfully.');
    }

    /**
     * Convert a decimal monetary value to integer cents.
     */
    private function toCents(string|int|float $amount): int
    {
        $amount = (string) $amount;

        [$whole, $fraction] = array_pad(
            explode('.', $amount, 2),
            2,
            '0'
        );

        $fraction = str_pad(
            substr($fraction, 0, 2),
            2,
            '0'
        );

        return ((int) $whole * 100) + (int) $fraction;
    }
}