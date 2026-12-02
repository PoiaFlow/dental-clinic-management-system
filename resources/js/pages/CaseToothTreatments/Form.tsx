// src/pages/ToothTreatments/Form.tsx

import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import SearchableSelect from '@/components/SearchableSelect';
import { STATUSES } from './StatusBadge';

const TEETH = Array.from({ length: 32 }, (_, i) => i + 1);

type TreatmentStatus = (typeof STATUSES)[number];

interface CaseOption {
    id: number;
    label: string;
}

interface TreatmentType {
    id: number;
    name: string;
    default_cost: number;
}

interface TreatmentFormData {
    dental_case_id: number | string;
    tooth_number: number | string;
    treatment_type_id: number | string;
    cost: number | string;
    discount: number | string;
    status: TreatmentStatus;
    notes: string;
}

interface ToothTreatment extends TreatmentFormData {
    id?: number;
}

export interface ToothTreatmentInput {
    dental_case_id: number;
    tooth_number: number;
    treatment_type_id: number;
    cost: number;
    discount: number;
    status: TreatmentStatus;
    notes: string;
}

type FormErrors = Partial<Record<keyof TreatmentFormData, string>>;

interface FormProps {
    caseOptions: CaseOption[];
    treatmentTypes: TreatmentType[];
    initial?: ToothTreatment;
    submitLabel: string;
    onSubmit: (data: ToothTreatmentInput) => void;
    onCancel: () => void;
}

const EMPTY: TreatmentFormData = {
    dental_case_id: '',
    tooth_number: '',
    treatment_type_id: '',
    cost: '',
    discount: 0,
    status: 'Planned',
    notes: '',
};

export default function Form({
    caseOptions,
    treatmentTypes,
    initial,
    submitLabel,
    onSubmit,
    onCancel,
}: FormProps) {
    const [data, setData] = useState<TreatmentFormData>(initial ?? EMPTY);

    const [errors, setErrors] = useState<FormErrors>({});

    const set = (
        e: ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >,
    ) => {
        const { name, value } = e.target;

        setData((d) => {
            const next = { ...d, [name]: value };

            // Picking a treatment type pre-fills the cost
            // Dentist can still change it.
            if (name === 'treatment_type_id') {
                const type = treatmentTypes.find((t) => t.id === Number(value));

                if (type) {
                    next.cost = type.default_cost;
                }
            }

            return next;
        });

        setErrors((er) => ({
            ...er,
            [name]: undefined,
        }));
    };

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const er: FormErrors = {};

        const cost = Number(data.cost);
        const discount = Number(data.discount);

        if (!data.dental_case_id) {
            er.dental_case_id = 'Select a case';
        }

        if (!data.tooth_number) {
            er.tooth_number = 'Select a tooth';
        }

        if (!data.treatment_type_id) {
            er.treatment_type_id = 'Select a treatment';
        }

        if (data.cost === '' || cost < 0) {
            er.cost = 'Enter a valid cost';
        }

        if (data.discount === '' || discount < 0) {
            er.discount = 'Enter a valid discount';
        } else if (discount > cost) {
            er.discount = 'Cannot exceed cost';
        }

        if (Object.keys(er).length) {
            setErrors(er);
            return;
        }

        onSubmit({
            ...data,
            dental_case_id: Number(data.dental_case_id),
            tooth_number: Number(data.tooth_number),
            treatment_type_id: Number(data.treatment_type_id),
            cost,
            discount,
        });
    };

    const Err = ({ name }: { name: keyof TreatmentFormData }) =>
        errors[name] ? (
            <p className="mt-1 text-xs text-red-500">{errors[name]}</p>
        ) : null;

    const cls = (name: keyof TreatmentFormData) =>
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
                        value: option.id,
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label className="field-label" htmlFor="tooth_number">
                        Tooth Number
                        <Req />
                    </label>

                    <SearchableSelect
                        id="tooth_number"
                        value={data.tooth_number}
                        options={TEETH.map((tooth) => ({
                            value: tooth,
                            label: String(tooth),
                        }))}
                        onValueChange={(toothNumber) => {
                            setData((current) => ({
                                ...current,
                                tooth_number: toothNumber,
                            }));
                            setErrors((current) => ({
                                ...current,
                                tooth_number: undefined,
                            }));
                        }}
                        placeholder="Select tooth…"
                        searchPlaceholder="Search tooth number…"
                        ariaLabel="Tooth Number"
                        className={cls('tooth_number')}
                    />

                    <Err name="tooth_number" />
                </div>

                <div>
                    <label className="field-label" htmlFor="treatment_type_id">
                        Treatment Type
                        <Req />
                    </label>

                    <SearchableSelect
                        id="treatment_type_id"
                        value={data.treatment_type_id}
                        options={treatmentTypes.map((treatment) => ({
                            value: treatment.id,
                            label: treatment.name,
                        }))}
                        onValueChange={(treatmentTypeId) => {
                            setData((current) => {
                                const next = {
                                    ...current,
                                    treatment_type_id: treatmentTypeId,
                                };
                                const selected = treatmentTypes.find(
                                    (treatment) =>
                                        treatment.id ===
                                        Number(treatmentTypeId),
                                );
                                if (selected) {
                                    next.cost = selected.default_cost;
                                }
                                return next;
                            });
                            setErrors((current) => ({
                                ...current,
                                treatment_type_id: undefined,
                            }));
                        }}
                        placeholder="Select treatment…"
                        searchPlaceholder="Search treatments…"
                        ariaLabel="Treatment Type"
                        className={cls('treatment_type_id')}
                    />

                    <Err name="treatment_type_id" />
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                    <label className="field-label" htmlFor="cost">
                        Cost
                        <Req />
                    </label>

                    <input
                        id="cost"
                        name="cost"
                        type="number"
                        min="0"
                        step="0.01"
                        value={data.cost}
                        onChange={set}
                        className={cls('cost')}
                        placeholder="0.00"
                    />

                    <Err name="cost" />
                </div>

                <div>
                    <label className="field-label" htmlFor="discount">
                        Discount
                        <Req />
                    </label>

                    <input
                        id="discount"
                        name="discount"
                        type="number"
                        min="0"
                        step="0.01"
                        value={data.discount}
                        onChange={set}
                        className={cls('discount')}
                        placeholder="0.00"
                    />

                    <Err name="discount" />
                </div>

                <div>
                    <label className="field-label" htmlFor="status">
                        Status
                        <Req />
                    </label>

                    <SearchableSelect
                        id="status"
                        value={data.status}
                        options={STATUSES.map((status) => ({
                            value: status,
                            label: status,
                        }))}
                        onValueChange={(status) =>
                            setData((current) => ({ ...current, status }))
                        }
                        placeholder="Select status…"
                        searchPlaceholder="Search statuses…"
                        ariaLabel="Status"
                        className="field"
                    />
                </div>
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
