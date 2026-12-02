import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Eye, Plus, Search } from 'lucide-react';
import Modal from '../../components/Modal';
import { formatDate, formatDateTime, formatMoney } from '../../lib/format';
import Create, { type PaymentMethod } from './Create';
import Refund from './Refund';
import Show, { StatusBadge, refundedTotal } from './Show';
import { useAdminList, type LaravelPaginator } from '@/hooks/use-admin-list';

type PaymentStatus = 'Recorded' | 'Voided';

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
    patient: Patient;
}

interface CaseOption {
    id: number;
    label: string;
}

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
    dental_case: DentalCase;
}

interface PaymentInput {
    dental_case_id: number;
    amount: number;
    paid_at: string;
    method: PaymentMethod | '';
    notes: string;
}

interface RefundInput {
    amount: number;
    refunded_at: string;
    method: string;
    reason: string;
    notes: string;
}

type ModalState =
    | { type: 'create' }
    | { type: 'show'; id: number }
    | { type: 'refund'; id: number }
    | { type: 'void'; id: number }
    | null;

const fullName = (patient: Patient): string =>
    `${patient.first_name} ${patient.last_name ?? ''}`.trim();

type PaymentRecord = Omit<
    Payment,
    'paid_at' | 'method' | 'status' | 'refunds'
> & {
    payment_date: string;
    payment_method: string | null;
    status: string;
    refunds: Array<
        Omit<PaymentRefund, 'method'> & { refund_method: string | null }
    >;
};

interface IndexProps {
    payments: LaravelPaginator<PaymentRecord>;
    dentalCases: DentalCase[];
    filters: { search?: string };
}

export default function Index({ payments, dentalCases, filters }: IndexProps) {
    const list = useAdminList('/payments', payments, filters.search ?? '');
    const items: Payment[] = list.rows.map((payment) => ({
        ...payment,
        amount: Number(payment.amount),
        paid_at: payment.payment_date,
        method: (payment.payment_method ?? '') as PaymentMethod | '',
        status: payment.status === 'voided' ? 'Voided' : 'Recorded',
        refunds: payment.refunds.map((refund) => ({
            ...refund,
            amount: Number(refund.amount),
            method: (refund.refund_method ?? '') as PaymentMethod | '',
        })),
    }));
    const search = list.search;
    const [voidReason, setVoidReason] = useState('');
    const [modal, setModal] = useState<ModalState>(null);

    const close = (): void => setModal(null);

    const caseOf = (payment: Payment): DentalCase => payment.dental_case;
    const patientOf = (payment: Payment): Patient =>
        payment.dental_case.patient;

    const selected: Payment | null =
        modal && 'id' in modal
            ? (items.find((payment) => payment.id === modal.id) ?? null)
            : null;

    const caseOptions: CaseOption[] = dentalCases.map((dentalCase) => {
        const patient = dentalCase.patient;
        return {
            id: dentalCase.id,
            label: `${fullName(patient)} — ${formatDate(dentalCase.case_date)}`,
        };
    });

    const totalPages = list.totalPages;
    const current = list.page;
    const rows = items;

    // Payments are only ever added; corrections are refunds or voids.
    const handleCreate = (data: PaymentInput): void => {
        router.post(
            '/payments',
            {
                dental_case_id: data.dental_case_id,
                amount: data.amount,
                payment_date: data.paid_at,
                payment_method: data.method,
                notes: data.notes,
            },
            { preserveScroll: true, onSuccess: close },
        );
    };

    const handleRefund = (data: RefundInput): void => {
        if (!selected) return;

        const paymentId = selected.id;
        router.post(
            `/payments/${paymentId}/refunds`,
            {
                amount: data.amount,
                refunded_at: data.refunded_at,
                refund_method: data.method,
                reason: data.reason,
                notes: data.notes,
            },
            {
                preserveScroll: true,
                onSuccess: () => setModal({ type: 'show', id: paymentId }),
            },
        );
    };

    const handleVoid = (): void => {
        if (!selected) return;

        const paymentId = selected.id;
        if (!voidReason.trim()) return;
        router.post(
            `/payments/${paymentId}/void`,
            { void_reason: voidReason.trim() },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setVoidReason('');
                    setModal({ type: 'show', id: paymentId });
                },
            },
        );
    };

    return (
        <div className="flex flex-col gap-4 p-3 pb-24 md:p-6 md:pl-3">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold text-[var(--ink)]">
                        Payments
                    </h1>

                    <p className="text-sm text-[var(--ink-soft)]">
                        {list.total} total
                    </p>
                </div>

                <button
                    onClick={() => setModal({ type: 'create' })}
                    className="btn-primary"
                >
                    <Plus className="h-4 w-4" />
                    Record Payment
                </button>
            </div>

            {/* Table card */}
            <div className="surface-card overflow-hidden">
                <div className="border-b border-[var(--line)] p-4">
                    <div className="relative max-w-md">
                        <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[var(--ink-soft)]" />

                        <input
                            value={search}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => {
                                list.setSearch(e.target.value);
                            }}
                            placeholder="Search patient, phone, method or notes"
                            className="field field-search"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[860px]">
                        <thead className="border-b border-[var(--line)]">
                            <tr>
                                <th className="th">Patient</th>
                                <th className="th">Case</th>
                                <th className="th">Amount</th>
                                <th className="th">Payment Date</th>
                                <th className="th">Method</th>
                                <th className="th">Status</th>
                                <th className="th text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[var(--line)]">
                            {rows.map((payment) => {
                                const patient = patientOf(payment);
                                const refunded = refundedTotal(payment);

                                return (
                                    <tr key={payment.id} className="row-hover">
                                        <td className="td">
                                            <p className="font-medium">
                                                {fullName(patient)}
                                            </p>

                                            <p className="text-xs text-[var(--ink-soft)]">
                                                {patient.phone}
                                            </p>
                                        </td>

                                        <td className="td whitespace-nowrap">
                                            {formatDate(
                                                caseOf(payment).case_date,
                                            )}
                                        </td>

                                        <td className="td whitespace-nowrap tabular-nums">
                                            <span
                                                className={
                                                    payment.status === 'Voided'
                                                        ? 'text-[var(--ink-soft)] line-through'
                                                        : 'font-medium'
                                                }
                                            >
                                                {formatMoney(payment.amount)}
                                            </span>

                                            {refunded > 0 && (
                                                <p className="text-xs text-red-600">
                                                    Refunded{' '}
                                                    {formatMoney(refunded)}
                                                </p>
                                            )}
                                        </td>

                                        <td className="td whitespace-nowrap">
                                            {formatDateTime(payment.paid_at)}
                                        </td>

                                        <td className="td">
                                            {payment.method || '—'}
                                        </td>

                                        <td className="td">
                                            <StatusBadge
                                                status={payment.status}
                                            />
                                        </td>

                                        <td className="td">
                                            <div className="flex justify-end">
                                                <button
                                                    onClick={() =>
                                                        setModal({
                                                            type: 'show',
                                                            id: payment.id,
                                                        })
                                                    }
                                                    className="icon-btn"
                                                    aria-label="View"
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}

                            {rows.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-5 py-12 text-center text-sm text-[var(--ink-soft)]"
                                    >
                                        No payments found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between border-t border-[var(--line)] px-5 py-3 text-sm text-[var(--ink-soft)]">
                    <span>
                        Page {current} of {totalPages}
                    </span>

                    <div className="flex gap-1">
                        <button
                            onClick={() => list.visitPage(current - 1)}
                            disabled={current === 1}
                            className="icon-btn disabled:pointer-events-none disabled:opacity-40"
                            aria-label="Previous page"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </button>

                        <button
                            onClick={() => list.visitPage(current + 1)}
                            disabled={current === totalPages}
                            className="icon-btn disabled:pointer-events-none disabled:opacity-40"
                            aria-label="Next page"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Popups */}
            {modal?.type === 'create' && (
                <Create
                    caseOptions={caseOptions}
                    onSave={handleCreate}
                    onClose={close}
                />
            )}

            {modal?.type === 'show' && selected && (
                <Show
                    payment={selected}
                    patient={patientOf(selected)}
                    dentalCase={caseOf(selected)}
                    onClose={close}
                    onRefund={() =>
                        setModal({ type: 'refund', id: selected.id })
                    }
                    onVoid={() => setModal({ type: 'void', id: selected.id })}
                />
            )}

            {modal?.type === 'refund' && selected && (
                <Refund
                    payment={selected}
                    onSave={handleRefund}
                    onClose={() => setModal({ type: 'show', id: selected.id })}
                />
            )}

            {modal?.type === 'void' && selected && (
                <Modal
                    title="Void Payment"
                    onClose={() => setModal({ type: 'show', id: selected.id })}
                    maxWidth="max-w-sm"
                >
                    <p className="mt-1 text-sm text-[var(--ink-soft)]">
                        Void the payment of{' '}
                        <b className="text-[var(--ink)]">
                            {formatMoney(selected.amount)}
                        </b>
                        ? It stays in the history but no longer counts toward
                        the case balance. This can't be undone.
                    </p>

                    <div className="mt-4">
                        <label className="field-label" htmlFor="void_reason">
                            Reason for voiding *
                        </label>
                        <textarea
                            id="void_reason"
                            value={voidReason}
                            onChange={(event) =>
                                setVoidReason(event.target.value)
                            }
                            className="field resize-none"
                            rows={3}
                            maxLength={2000}
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-5">
                        <button
                            onClick={() => {
                                setVoidReason('');
                                setModal({ type: 'show', id: selected.id });
                            }}
                            className="btn-ghost"
                        >
                            Cancel
                        </button>

                        <button
                            onClick={handleVoid}
                            disabled={!voidReason.trim()}
                            className="btn-danger disabled:pointer-events-none disabled:opacity-50"
                        >
                            Void Payment
                        </button>
                    </div>
                </Modal>
            )}
        </div>
    );
}
