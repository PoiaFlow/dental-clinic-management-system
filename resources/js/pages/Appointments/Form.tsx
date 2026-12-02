// src/pages/Appointments/Form.tsx
import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import SearchableSelect from '@/components/SearchableSelect';
import { STATUSES } from './StatusBadge';

interface Patient {
    id: number | string;
    first_name: string;
    last_name: string | null;
}

interface AppointmentFormValues {
    patient_id: string | number;
    starts_at: string;
    ends_at: string;
    status: (typeof STATUSES)[number];
    notes: string;
}

export interface AppointmentSubmitData {
    patient_id: number;
    starts_at: string;
    ends_at: string;
    status: (typeof STATUSES)[number];
    notes: string;
}

type FormField = keyof AppointmentFormValues;

type FormErrors = Partial<Record<FormField, string>>;

interface FormProps {
    patients: Patient[];
    initial?: AppointmentFormValues;
    submitLabel: string;
    onSubmit: (data: AppointmentSubmitData) => void;
    onCancel: () => void;
}

const EMPTY: AppointmentFormValues = {
    patient_id: '',
    starts_at: '',
    ends_at: '',
    status: 'Scheduled',
    notes: '',
};

// "2026-11-30T10:00" + 30 min -> "2026-11-30T10:30"
const addMinutes = (value: string, mins: number): string => {
    const d = new Date(value);
    d.setMinutes(d.getMinutes() + mins - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
};

export default function Form({
    patients,
    initial,
    submitLabel,
    onSubmit,
    onCancel,
}: FormProps) {
    const [data, setData] = useState<AppointmentFormValues>(initial ?? EMPTY);

    const [errors, setErrors] = useState<FormErrors>({});

    const set = (
        e: ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >,
    ): void => {
        const { name, value } = e.target;
        const field = name as FormField;

        setData((d) => {
            const next = { ...d, [field]: value };

            // Convenience: choosing a start time suggests a 30-minute slot.
            if (
                field === 'starts_at' &&
                value &&
                (!d.ends_at || d.ends_at <= value)
            ) {
                next.ends_at = addMinutes(value, 30);
            }

            return next;
        });

        setErrors((er) => ({
            ...er,
            [field]: undefined,
            ...(field === 'starts_at' ? { ends_at: undefined } : {}),
        }));
    };

    const submit = (e: FormEvent<HTMLFormElement>): void => {
        e.preventDefault();

        const er: FormErrors = {};

        if (!data.patient_id) {
            er.patient_id = 'Select a patient';
        }

        if (!data.starts_at) {
            er.starts_at = 'Start is required';
        }

        if (!data.ends_at) {
            er.ends_at = 'End is required';
        } else if (data.starts_at && data.ends_at <= data.starts_at) {
            er.ends_at = 'End must be after the start';
        }

        if (Object.keys(er).length > 0) {
            setErrors(er);
            return;
        }

        onSubmit({
            ...data,
            patient_id: Number(data.patient_id),
        });
    };

    const Err = ({ name }: { name: FormField }) =>
        errors[name] ? (
            <p className="mt-1 text-xs text-red-500">{errors[name]}</p>
        ) : null;

    const cls = (name: FormField): string =>
        `field ${errors[name] ? 'field-error' : ''}`;

    const Req = () => <span className="text-red-500"> *</span>;

    return (
        <form onSubmit={submit} className="mt-2 space-y-4">
            <div>
                <label className="field-label" htmlFor="patient_id">
                    Patient
                    <Req />
                </label>

                <SearchableSelect
                    id="patient_id"
                    value={data.patient_id}
                    options={patients.map((patient) => ({
                        value: patient.id,
                        label: `${patient.first_name} ${patient.last_name ?? ''}`.trim(),
                        searchText: String(patient.id),
                    }))}
                    onValueChange={(patientId) => {
                        setData((current) => ({
                            ...current,
                            patient_id: patientId,
                        }));
                        setErrors((current) => ({
                            ...current,
                            patient_id: undefined,
                        }));
                    }}
                    placeholder="Select patient…"
                    searchPlaceholder="Search patients…"
                    ariaLabel="Patient"
                    className={cls('patient_id')}
                />

                <Err name="patient_id" />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label className="field-label" htmlFor="starts_at">
                        Start Date &amp; Time
                        <Req />
                    </label>

                    <input
                        id="starts_at"
                        name="starts_at"
                        type="datetime-local"
                        value={data.starts_at}
                        onChange={set}
                        className={cls('starts_at')}
                    />

                    <Err name="starts_at" />
                </div>

                <div>
                    <label className="field-label" htmlFor="ends_at">
                        End Date &amp; Time
                        <Req />
                    </label>

                    <input
                        id="ends_at"
                        name="ends_at"
                        type="datetime-local"
                        value={data.ends_at}
                        min={data.starts_at || undefined}
                        onChange={set}
                        className={cls('ends_at')}
                    />

                    <Err name="ends_at" />
                </div>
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
