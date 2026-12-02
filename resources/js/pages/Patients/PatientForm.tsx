// src/pages/patients/PatientForm.tsx — used for both Create and Edit
import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import SearchableSelect from '@/components/SearchableSelect';
import Modal from '../../components/Modal';

interface PatientFormData {
    id?: number;
    first_name: string;
    last_name: string;
    gender: string;
    date_of_birth: string;
    phone: string;
    address: string;
}

interface PatientFormProps {
    patient?: PatientFormData;
    onSave: (data: PatientFormData) => void;
    onClose: () => void;
}

const EMPTY: PatientFormData = {
    first_name: '',
    last_name: '',
    gender: '',
    date_of_birth: '',
    phone: '',
    address: '',
};

export default function PatientForm({
    patient,
    onSave,
    onClose,
}: PatientFormProps) {
    const isEdit = Boolean(patient);
    const [data, setData] = useState<PatientFormData>(patient ?? EMPTY);
    const [error, setError] = useState('');

    const set = (
        e: ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >,
    ) => setData((d) => ({ ...d, [e.target.name]: e.target.value }));

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!data.first_name.trim()) return setError('First name is required');
        onSave({ ...data, first_name: data.first_name.trim() });
    };

    return (
        <Modal
            title={isEdit ? 'Edit Patient' : 'Add Patient'}
            onClose={onClose}
        >
            <form onSubmit={submit} className="mt-2 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label className="field-label" htmlFor="first_name">
                            First Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            id="first_name"
                            name="first_name"
                            value={data.first_name}
                            onChange={(e) => {
                                set(e);
                                setError('');
                            }}
                            className={`field ${error ? 'field-error' : ''}`}
                            placeholder="John"
                            autoFocus
                        />
                        {error && (
                            <p className="mt-1 text-xs text-red-500">{error}</p>
                        )}
                    </div>
                    <div>
                        <label className="field-label" htmlFor="last_name">
                            Last Name
                        </label>
                        <input
                            id="last_name"
                            name="last_name"
                            value={data.last_name}
                            onChange={set}
                            className="field"
                            placeholder="Doe"
                        />
                    </div>
                    <div>
                        <label className="field-label" htmlFor="gender">
                            Gender
                        </label>
                        <SearchableSelect
                            id="gender"
                            value={data.gender}
                            options={[
                                { value: '', label: 'Select…' },
                                { value: 'Male', label: 'Male' },
                                { value: 'Female', label: 'Female' },
                                { value: 'Other', label: 'Other' },
                            ]}
                            onValueChange={(gender) =>
                                setData((current) => ({ ...current, gender }))
                            }
                            placeholder="Select…"
                            searchPlaceholder="Search gender…"
                            ariaLabel="Gender"
                            className="field"
                        />
                    </div>
                    <div>
                        <label className="field-label" htmlFor="date_of_birth">
                            Date of Birth
                        </label>
                        <input
                            id="date_of_birth"
                            name="date_of_birth"
                            type="date"
                            value={data.date_of_birth}
                            onChange={set}
                            className="field"
                        />
                    </div>
                </div>

                <div>
                    <label className="field-label" htmlFor="phone">
                        Phone
                    </label>
                    <input
                        id="phone"
                        name="phone"
                        value={data.phone}
                        onChange={set}
                        className="field"
                        placeholder="+92 300 1234567"
                    />
                </div>

                <div>
                    <label className="field-label" htmlFor="address">
                        Address
                    </label>
                    <textarea
                        id="address"
                        name="address"
                        rows={3}
                        value={data.address}
                        onChange={set}
                        className="field resize-none"
                    />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="btn-ghost"
                    >
                        Cancel
                    </button>
                    <button type="submit" className="btn-primary">
                        {isEdit ? 'Save Changes' : 'Add Patient'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
