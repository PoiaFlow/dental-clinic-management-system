import { useState } from 'react';
import type { ChangeEvent, FormEvent, ReactNode } from 'react';
import Modal from '../../components/Modal';
import { nowForInput } from '../../lib/format';

export const METHODS = ['Cash', 'Other'] as const;

export type PaymentMethod = (typeof METHODS)[number];

interface CaseOption {
    id: number;
    label: string;
}

interface PaymentFormData {
    dental_case_id: string;
    amount: string;
    paid_at: string;
    method: PaymentMethod | '';
    notes: string;
}

interface PaymentData {
    dental_case_id: number;
    amount: number;
    paid_at: string;
    method: PaymentMethod | '';
    notes: string;
}

type PaymentErrors = Partial<Record<keyof PaymentFormData, string>>;

interface CreateProps {
    caseOptions: CaseOption[];
    onSave: (data: PaymentData) => void;
    onClose: () => void;
}

interface ErrorProps {
    name: keyof PaymentFormData;
    errors: PaymentErrors;
}

function Err({ name, errors }: ErrorProps) {
    return errors[name] ? (
        <p className="mt-1 text-xs text-red-500">{errors[name]}</p>
    ) : null;
}

function Req(): ReactNode {
    return <span className="text-red-500"> *</span>;
}

export default function Create({ caseOptions, onSave, onClose }: CreateProps) {
    const [data, setData] = useState<PaymentFormData>({
        dental_case_id: '',
        amount: '',
        paid_at: nowForInput(),
        method: '',
        notes: '',
    });

    const [errors, setErrors] = useState<PaymentErrors>({});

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

        const er: PaymentErrors = {};

        if (!data.dental_case_id) {
            er.dental_case_id = 'Select a case';
        }

        if (!data.amount || Number(data.amount) <= 0) {
            er.amount = 'Enter an amount above 0';
        }

        if (!data.paid_at) {
            er.paid_at = 'Date and time are required';
        }

        if (Object.keys(er).length > 0) {
            setErrors(er);
            return;
        }

        onSave({
            ...data,
            dental_case_id: Number(data.dental_case_id),
            amount: Number(data.amount),
        });
    };

    const cls = (name: keyof PaymentFormData): string =>
        `field ${errors[name] ? 'field-error' : ''}`;

    return (
        <Modal title="Record Payment" onClose={onClose}>
            <form onSubmit={submit} className="mt-2 space-y-4">
                <div>
                    <label className="field-label" htmlFor="dental_case_id">
                        Dental Case
                        <Req />
                    </label>

                    <select
                        id="dental_case_id"
                        name="dental_case_id"
                        value={data.dental_case_id}
                        onChange={set}
                        className={cls('dental_case_id')}
                    >
                        <option value="">Select case…</option>

                        {caseOptions.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.label}
                            </option>
                        ))}
                    </select>

                    <Err name="dental_case_id" errors={errors} />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label className="field-label" htmlFor="amount">
                            Amount
                            <Req />
                        </label>

                        <input
                            id="amount"
                            name="amount"
                            type="number"
                            min="0"
                            step="0.01"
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
                            Payment Method
                        </label>

                        <select
                            id="method"
                            name="method"
                            value={data.method}
                            onChange={set}
                            className="field"
                        >
                            <option value="">Select…</option>

                            {METHODS.map((m) => (
                                <option key={m} value={m}>
                                    {m}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="field-label" htmlFor="paid_at">
                        Payment Date &amp; Time
                        <Req />
                    </label>

                    <input
                        id="paid_at"
                        name="paid_at"
                        type="datetime-local"
                        value={data.paid_at}
                        onChange={set}
                        className={cls('paid_at')}
                    />

                    <Err name="paid_at" errors={errors} />
                </div>

                <div>
                    <label className="field-label" htmlFor="notes">
                        Notes
                    </label>

                    <textarea
                        id="notes"
                        name="notes"
                        rows={3}
                        value={data.notes}
                        onChange={set}
                        className="field resize-none"
                    />
                </div>

                <p className="text-xs text-[var(--ink-soft)]">
                    Payments can't be edited or deleted after saving. Mistakes
                    are fixed with a refund or by voiding the payment.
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
                        Record Payment
                    </button>
                </div>
            </form>
        </Modal>
    );
}
