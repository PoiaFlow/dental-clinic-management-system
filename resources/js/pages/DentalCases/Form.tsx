// src/pages/DentalCases/Form.tsx
import { useState, type ChangeEvent, type FormEvent } from 'react';
import SearchableSelect from '@/components/SearchableSelect';

interface Patient {
    id: number | string;
    first_name: string;
    last_name: string | null;
}

interface DentalCaseFormData {
    patient_id: number | string;
    case_date: string;
    problem: string;
    diagnosis: string;
    notes: string;
}

export interface SubmittedDentalCase {
    patient_id: number;
    case_date: string;
    problem: string;
    diagnosis: string;
    notes: string;
}

interface FormProps {
    patients: Patient[];
    initial?: DentalCaseFormData;
    submitLabel: string;
    onSubmit: (data: SubmittedDentalCase) => void;
    onCancel: () => void;
}

type FormErrors = Partial<Record<keyof DentalCaseFormData, string>>;

const today = (): string => new Date().toISOString().slice(0, 10);

export default function Form({
    patients,
    initial,
    submitLabel,
    onSubmit,
    onCancel,
}: FormProps) {
    const [data, setData] = useState<DentalCaseFormData>(
        initial ?? {
            patient_id: '',
            case_date: today(),
            problem: '',
            diagnosis: '',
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

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const er: FormErrors = {};

        if (!data.patient_id) {
            er.patient_id = 'Select a patient';
        }

        if (!data.case_date) {
            er.case_date = 'Case date is required';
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

    return (
        <form onSubmit={submit} className="mt-2 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label className="field-label" htmlFor="patient_id">
                        Patient <span className="text-red-500">*</span>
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
                        className={`field ${errors.patient_id ? 'field-error' : ''}`}
                    />

                    {errors.patient_id && (
                        <p className="mt-1 text-xs text-red-500">
                            {errors.patient_id}
                        </p>
                    )}
                </div>

                <div>
                    <label className="field-label" htmlFor="case_date">
                        Case Date <span className="text-red-500">*</span>
                    </label>

                    <input
                        id="case_date"
                        name="case_date"
                        type="date"
                        value={data.case_date}
                        onChange={set}
                        className={`field ${errors.case_date ? 'field-error' : ''}`}
                    />

                    {errors.case_date && (
                        <p className="mt-1 text-xs text-red-500">
                            {errors.case_date}
                        </p>
                    )}
                </div>
            </div>

            <div>
                <label className="field-label" htmlFor="problem">
                    Problem Description
                </label>

                <textarea
                    id="problem"
                    name="problem"
                    rows={2}
                    value={data.problem}
                    onChange={set}
                    className="field resize-none"
                />
            </div>

            <div>
                <label className="field-label" htmlFor="diagnosis">
                    Diagnosis
                </label>

                <textarea
                    id="diagnosis"
                    name="diagnosis"
                    rows={2}
                    value={data.diagnosis}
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
