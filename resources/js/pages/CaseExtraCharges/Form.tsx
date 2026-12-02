// src/pages/ExtraCharges/Form.tsx

import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import SearchableSelect from '@/components/SearchableSelect';
import { formatMoney } from '../../lib/format';

interface CaseOption {
    id: number;
    label: string;
}

interface ExtraCharge {
    id?: number;
    dental_case_id: number | string;
    description: string;
    quantity: number | string;
    unit_cost: number | string;
    charge_date: string;
    notes: string;
}

interface FormData {
    dental_case_id: string;
    description: string;
    quantity: number | string;
    unit_cost: number | string;
    charge_date: string;
    notes: string;
}

type FormErrors = Partial<Record<keyof FormData, string>>;

interface FormProps {
    caseOptions: CaseOption[];
    initial?: ExtraCharge;
    submitLabel: string;
    onSubmit: (
        data: Omit<FormData, 'quantity' | 'unit_cost' | 'dental_case_id'> & {
            dental_case_id: number;
            quantity: number;
            unit_cost: number;
        },
    ) => void;
    onCancel: () => void;
}

const today = (): string => new Date().toISOString().slice(0, 10);

export default function Form({
    caseOptions,
    initial,
    submitLabel,
    onSubmit,
    onCancel,
}: FormProps) {
    const [data, setData] = useState<FormData>(
        initial
            ? {
                  dental_case_id: String(initial.dental_case_id),
                  description: initial.description,
                  quantity: initial.quantity,
                  unit_cost: initial.unit_cost,
                  charge_date: initial.charge_date,
                  notes: initial.notes ?? '',
              }
            : {
                  dental_case_id: '',
                  description: '',
                  quantity: 1,
                  unit_cost: '',
                  charge_date: today(),
                  notes: '',
              },
    );

    const [errors, setErrors] = useState<FormErrors>({});

    const set = (
        e: ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >,
    ) => {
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

    // Calculated, never typed or stored
    const total = Number(data.quantity || 0) * Number(data.unit_cost || 0);

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const er: FormErrors = {};

        if (!data.dental_case_id) {
            er.dental_case_id = 'Select a case';
        }

        if (!data.description.trim()) {
            er.description = 'Description is required';
        }

        if (!data.quantity || Number(data.quantity) < 1) {
            er.quantity = 'At least 1';
        }

        if (data.unit_cost === '' || Number(data.unit_cost) < 0) {
            er.unit_cost = 'Enter a valid cost';
        }

        if (!data.charge_date) {
            er.charge_date = 'Date is required';
        }

        if (Object.keys(er).length) {
            setErrors(er);
            return;
        }

        onSubmit({
            ...data,
            dental_case_id: Number(data.dental_case_id),
            description: data.description.trim(),
            quantity: Number(data.quantity),
            unit_cost: Number(data.unit_cost),
        });
    };

    const Err = ({ name }: { name: keyof FormData }) =>
        errors[name] ? (
            <p className="mt-1 text-xs text-red-500">{errors[name]}</p>
        ) : null;

    const cls = (name: keyof FormData) =>
        `field ${errors[name] ? 'field-error' : ''}`;

    const Req = () => <span className="text-red-500"> *</span>;

    return (
        <form onSubmit={submit} className="mt-2 space-y-4">
            <div>
                <label className="field-label" htmlFor="dental_case_id">
                    Dental Case
                    <Req />
                </label>

                <SearchableSelect
                    id="dental_case_id"
                    value={data.dental_case_id}
                    options={caseOptions.map((option) => ({
                        value: String(option.id),
                        label: option.label,
                        searchText: String(option.id),
                    }))}
                    onValueChange={(dentalCaseId) => {
                        setData((current) => ({
                            ...current,
                            dental_case_id: dentalCaseId,
                        }));
                        setErrors((current) => ({
                            ...current,
                            dental_case_id: undefined,
                        }));
                    }}
                    placeholder="Select case…"
                    searchPlaceholder="Search cases or patients…"
                    ariaLabel="Dental Case"
                    className={cls('dental_case_id')}
                />

                <Err name="dental_case_id" />
            </div>

            <div>
                <label className="field-label" htmlFor="description">
                    Description
                    <Req />
                </label>

                <input
                    id="description"
                    name="description"
                    value={data.description}
                    onChange={set}
                    className={cls('description')}
                    placeholder="X-Ray, medicine, etc."
                />

                <Err name="description" />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                    <label className="field-label" htmlFor="quantity">
                        Quantity
                        <Req />
                    </label>

                    <input
                        id="quantity"
                        name="quantity"
                        type="number"
                        min="1"
                        step="1"
                        value={data.quantity}
                        onChange={set}
                        className={cls('quantity')}
                    />

                    <Err name="quantity" />
                </div>

                <div>
                    <label className="field-label" htmlFor="unit_cost">
                        Unit Cost
                        <Req />
                    </label>

                    <input
                        id="unit_cost"
                        name="unit_cost"
                        type="number"
                        min="0"
                        step="0.01"
                        value={data.unit_cost}
                        onChange={set}
                        className={cls('unit_cost')}
                        placeholder="0.00"
                    />

                    <Err name="unit_cost" />
                </div>

                <div>
                    <label className="field-label" htmlFor="charge_date">
                        Charge Date
                        <Req />
                    </label>

                    <input
                        id="charge_date"
                        name="charge_date"
                        type="date"
                        value={data.charge_date}
                        onChange={set}
                        className={cls('charge_date')}
                    />

                    <Err name="charge_date" />
                </div>
            </div>

            {/* Calculated total */}
            <div className="flex items-center justify-between rounded-2xl bg-[var(--hover)] px-4 py-3">
                <span className="text-sm text-[var(--ink-soft)]">
                    Total (Quantity × Unit Cost)
                </span>

                <span className="text-base font-semibold text-[var(--ink)] tabular-nums">
                    {formatMoney(total)}
                </span>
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

            <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={onCancel} className="btn-ghost">
                    Cancel
                </button>

                <button type="submit" className="btn-primary">
                    {submitLabel}
                </button>
            </div>
        </form>
    );
}
