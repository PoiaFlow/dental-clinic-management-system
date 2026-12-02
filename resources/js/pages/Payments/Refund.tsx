import { useState } from 'react';
import type { ChangeEvent, FormEvent, ReactNode } from 'react';
import SearchableSelect from '@/components/SearchableSelect';
import Modal from '../../components/Modal';
import { formatMoney, nowForInput } from '../../lib/format';
import { METHODS, type PaymentMethod } from './Create';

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
    amount: number;
    refunds: PaymentRefund[];
}

interface RefundFormData {
    amount: string;
    refunded_at: string;
    method: PaymentMethod | '';
    reason: string;
    notes: string;
}

export interface RefundInput {
    amount: number;
    refunded_at: string;
    method: PaymentMethod | '';
    reason: string;
    notes: string;
}

type RefundErrors = Partial<Record<keyof RefundFormData, string>>;

interface RefundProps {
    payment: Payment;
    onSave: (data: RefundInput) => void;
    onClose: () => void;
}

interface StatProps {
    label: string;
    value: number;
    strong?: boolean;
}

interface ErrorProps {
    name: keyof RefundFormData;
    errors: RefundErrors;
}

const Stat = ({ label, value, strong = false }: StatProps) => (
    <div className="flex items-center justify-between py-1.5 text-sm">
        <span className="text-[var(--ink-soft)]">{label}</span>

        <span
            className={`tabular-nums ${
                strong ? 'font-semibold text-[var(--ink)]' : 'text-[var(--ink)]'
            }`}
        >
            {formatMoney(value)}
        </span>
    </div>
);

function Err({ name, errors }: ErrorProps) {
    return errors[name] ? (
        <p className="mt-1 text-xs text-red-500">{errors[name]}</p>
    ) : null;
}

function Req(): ReactNode {
    return <span className="text-red-500"> *</span>;
}

export default function Refund({ payment, onSave, onClose }: RefundProps) {
    const refunded = payment.refunds.reduce(
        (sum, refund) => sum + Number(refund.amount),
        0,
    );

    const remaining = payment.amount - refunded;

    const [data, setData] = useState<RefundFormData>({
        amount: '',
        refunded_at: nowForInput(),
        method: '',
        reason: '',
        notes: '',
    });

    const [errors, setErrors] = useState<RefundErrors>({});

    const set = (
        e: ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >,
    ): void => {
        const { name, value } = e.target;

        setData((d) => ({
            ...d,
            [name]: value,
        }));

        setErrors((er) => ({
            ...er,
            [name]: undefined,
        }));
    };

    const submit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();

        const er: RefundErrors = {};
        const amount = Number(data.amount);

        if (!amount || amount <= 0) {
            er.amount = 'Enter an amount above 0';
        } else if (amount > remaining) {
            er.amount = `Cannot exceed ${formatMoney(remaining)}`;
        }

        if (!data.refunded_at) {
            er.refunded_at = 'Date and time are required';
        }

        if (!data.reason.trim()) {
            er.reason = 'Reason is required';
        }

        if (Object.keys(er).length > 0) {
            setErrors(er);
            return;
        }

        onSave({
            ...data,
            amount,
            reason: data.reason.trim(),
        });
    };

    const cls = (name: keyof RefundFormData): string =>
        `field ${errors[name] ? 'field-error' : ''}`;

    return (
        <Modal title="Record Refund" onClose={onClose}>
            {/* Payment summary */}
            <div className="mt-1 divide-y divide-[var(--line)] rounded-2xl bg-[var(--hover)] px-4 py-2">
                <Stat label="Original payment" value={payment.amount} />

                <Stat label="Previously refunded" value={refunded} />

                <Stat label="Remaining refundable" value={remaining} strong />
            </div>

            <form onSubmit={submit} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label className="field-label" htmlFor="amount">
                            Refund Amount
                            <Req />
                        </label>

                        <input
                            id="amount"
                            name="amount"
                            type="number"
                            min="0"
                            step="0.01"
                            max={remaining}
                            value={data.amount}
                            onChange={set}
                            className={cls('amount')}
                            placeholder="0.00"
                            autoFocus
                        />

                        <Err name="amount" errors={errors} />
                    </div>

                    <div>
                        <label className="field-label" htmlFor="method">
                            Refund Method
                        </label>

                        <SearchableSelect
                            id="method"
                            value={data.method}
                            options={[
                                { value: '', label: 'Select…' },
                                ...METHODS.map((method) => ({
                                    value: method,
                                    label: method,
                                })),
                            ]}
                            onValueChange={(method) =>
                                setData((current) => ({ ...current, method }))
                            }
                            placeholder="Select…"
                            searchPlaceholder="Search refund methods…"
                            ariaLabel="Refund Method"
                            className="field"
                        />
                    </div>
                </div>

                <div>
                    <label className="field-label" htmlFor="refunded_at">
                        Refund Date &amp; Time
                        <Req />
                    </label>

                    <input
                        id="refunded_at"
                        name="refunded_at"
                        type="datetime-local"
                        value={data.refunded_at}
                        onChange={set}
                        className={cls('refunded_at')}
                    />

                    <Err name="refunded_at" errors={errors} />
                </div>

                <div>
                    <label className="field-label" htmlFor="reason">
                        Reason
                        <Req />
                    </label>

                    <input
                        id="reason"
                        name="reason"
                        value={data.reason}
                        onChange={set}
                        className={cls('reason')}
                        placeholder="e.g. Treatment cancelled"
                    />

                    <Err name="reason" errors={errors} />
                </div>

                <div>
                    <label className="field-label" htmlFor="notes">
                        Notes
                    </label>

                    <textarea
                        id="notes"
                        name="notes"
                        rows={2}
                        value={data.notes}
                        onChange={set}
                        className="field resize-none"
                    />
                </div>

                <p className="text-xs text-[var(--ink-soft)]">
                    Refunds can't be edited or deleted after saving.
                </p>

                <div className="flex justify-end gap-2 pt-1">
                    <button
                        type="button"
                        onClick={onClose}
                        className="btn-ghost"
                    >
                        Cancel
                    </button>

                    <button type="submit" className="btn-primary">
                        Record Refund
                    </button>
                </div>
            </form>
        </Modal>
    );
}
