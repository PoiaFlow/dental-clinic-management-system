import type { ReactNode } from 'react';
import Modal from '../../components/Modal';
import { formatDate, formatDateTime, formatMoney } from '../../lib/format';
import type { PaymentMethod } from './Create';

type PaymentStatus = 'Recorded' | 'Voided';

interface PaymentRefund {
    id: number;
    amount: number;
    refunded_at: string;
    method: PaymentMethod | '';
    reason: string;
    notes: string;
}

interface Payment {
    id: number;
    dental_case_id: number;
    amount: number;
    paid_at: string;
    method: PaymentMethod | '';
    status: PaymentStatus;
    notes: string;
    refunds: PaymentRefund[];
}

interface Patient {
    id: number;
    first_name: string;
    last_name: string | null;
    phone: string;
}

interface DentalCase {
    id: number;
    patient_id: number;
    case_date: string;
}

interface ShowProps {
    payment: Payment;
    patient: Patient;
    dentalCase: DentalCase;
    onRefund: () => void;
    onVoid: () => void;
    onClose: () => void;
}

interface StatusBadgeProps {
    status: PaymentStatus;
}

interface RowProps {
    label: string;
    children?: ReactNode;
}

export const refundedTotal = (payment: Payment): number =>
    payment.refunds.reduce((sum, refund) => sum + Number(refund.amount), 0);

export function StatusBadge({ status }: StatusBadgeProps) {
    const tone =
        status === 'Voided'
            ? 'bg-red-500/10 text-red-700 dark:text-red-300'
            : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';

    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${tone}`}
        >
            {status}
        </span>
    );
}

const Row = ({ label, children }: RowProps) => (
    <div className="flex items-start justify-between gap-6 border-b border-[var(--line)] py-3 text-sm last:border-0">
        <dt className="shrink-0 text-[var(--ink-soft)]">{label}</dt>

        <dd className="text-right font-medium whitespace-pre-line text-[var(--ink)]">
            {children || '—'}
        </dd>
    </div>
);

export default function Show({
    payment: p,
    patient,
    dentalCase,
    onRefund,
    onVoid,
    onClose,
}: ShowProps) {
    const refunded = refundedTotal(p);
    const voided = p.status === 'Voided';
    const canRefund = !voided && refunded < p.amount;
    const canVoid = !voided && p.refunds.length === 0;

    return (
        <Modal title="Payment Details" onClose={onClose}>
            <dl className="mt-1">
                <Row label="Patient">
                    {patient.first_name} {patient.last_name ?? ''}
                </Row>

                <Row label="Dental Case">
                    {formatDate(dentalCase.case_date)}
                </Row>

                <Row label="Original Amount">
                    <span className="font-semibold">
                        {formatMoney(p.amount)}
                    </span>
                </Row>

                {refunded > 0 && (
                    <>
                        <Row label="Refunded">{formatMoney(refunded)}</Row>

                        <Row label="Net Amount">
                            {formatMoney(p.amount - refunded)}
                        </Row>
                    </>
                )}

                <Row label="Payment Date">{formatDateTime(p.paid_at)}</Row>

                <Row label="Payment Method">{p.method}</Row>

                <Row label="Status">
                    <StatusBadge status={p.status} />
                </Row>

                <Row label="Notes">{p.notes}</Row>
            </dl>

            {/* Refund history */}
            <h3 className="mt-5 mb-2 text-sm font-semibold text-[var(--ink)]">
                Refund History
            </h3>

            {p.refunds.length === 0 ? (
                <p className="rounded-2xl bg-[var(--hover)] px-4 py-3 text-sm text-[var(--ink-soft)]">
                    No refunds
                </p>
            ) : (
                <div className="overflow-x-auto rounded-2xl border border-[var(--line)]">
                    <table className="w-full min-w-[460px]">
                        <thead className="border-b border-[var(--line)]">
                            <tr>
                                <th className="th px-3">Amount</th>
                                <th className="th px-3">Date</th>
                                <th className="th px-3">Method</th>
                                <th className="th px-3">Reason</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[var(--line)]">
                            {p.refunds.map((r) => (
                                <tr key={r.id}>
                                    <td className="td px-3 font-medium whitespace-nowrap text-red-600 tabular-nums">
                                        {formatMoney(r.amount)}
                                    </td>

                                    <td className="td px-3 whitespace-nowrap">
                                        {formatDateTime(r.refunded_at)}
                                    </td>

                                    <td className="td px-3">
                                        {r.method || '—'}
                                    </td>

                                    <td className="td px-3">{r.reason}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-5">
                <button onClick={onClose} className="btn-ghost">
                    Close
                </button>

                {canVoid && (
                    <button onClick={onVoid} className="btn-ghost text-red-600">
                        Void Payment
                    </button>
                )}

                {canRefund && (
                    <button onClick={onRefund} className="btn-primary">
                        Record Refund
                    </button>
                )}
            </div>
        </Modal>
    );
}
