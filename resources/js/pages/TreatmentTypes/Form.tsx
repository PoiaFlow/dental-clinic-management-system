// src/pages/TreatmentTypes/Form.tsx

import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

export interface TreatmentTypeFormData {
    name: string;
    default_cost: string | number;
    description: string;
    notes: string;
}

export interface TreatmentTypeSubmitData {
    name: string;
    default_cost: number;
    description: string;
    notes: string;
}

interface FormErrors {
    name?: string;
    default_cost?: string;
}

interface FormProps {
    initial?: TreatmentTypeFormData;
    submitLabel: string;
    onSubmit: (data: TreatmentTypeSubmitData) => void;
    onCancel: () => void;
}

const EMPTY: TreatmentTypeFormData = {
    name: '',
    default_cost: '',
    description: '',
    notes: '',
};

export default function Form({
    initial,
    submitLabel,
    onSubmit,
    onCancel,
}: FormProps) {
    const [data, setData] = useState<TreatmentTypeFormData>(initial ?? EMPTY);

    const [errors, setErrors] = useState<FormErrors>({});

    const set = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const er: FormErrors = {};

        if (!data.name.trim()) {
            er.name = 'Name is required';
        }

        if (
            data.default_cost === '' ||
            Number(data.default_cost) < 0 ||
            !Number.isFinite(Number(data.default_cost))
        ) {
            er.default_cost = 'Enter a valid cost';
        }

        if (Object.keys(er).length) {
            setErrors(er);
            return;
        }

        onSubmit({
            ...data,
            name: data.name.trim(),
            default_cost: Number(data.default_cost),
        });
    };

    return (
        <form onSubmit={submit} className="mt-2 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                    <label className="field-label" htmlFor="name">
                        Name <span className="text-red-500">*</span>
                    </label>

                    <input
                        id="name"
                        name="name"
                        value={data.name}
                        onChange={set}
                        className={`field ${errors.name ? 'field-error' : ''}`}
                        placeholder="Root Canal"
                        autoFocus
                    />

                    {errors.name && (
                        <p className="mt-1 text-xs text-red-500">
                            {errors.name}
                        </p>
                    )}
                </div>

                <div>
                    <label className="field-label" htmlFor="default_cost">
                        Default Cost <span className="text-red-500">*</span>
                    </label>

                    <input
                        id="default_cost"
                        name="default_cost"
                        type="number"
                        min="0"
                        step="0.01"
                        value={data.default_cost}
                        onChange={set}
                        className={`field ${
                            errors.default_cost ? 'field-error' : ''
                        }`}
                        placeholder="0.00"
                    />

                    {errors.default_cost && (
                        <p className="mt-1 text-xs text-red-500">
                            {errors.default_cost}
                        </p>
                    )}
                </div>
            </div>

            <div>
                <label className="field-label" htmlFor="description">
                    Description
                </label>

                <textarea
                    id="description"
                    name="description"
                    rows={2}
                    value={data.description}
                    onChange={set}
                    className="field resize-none"
                />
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
