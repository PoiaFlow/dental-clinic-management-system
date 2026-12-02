// src/pages/DentalCases/Edit.tsx
import Modal from '../../components/Modal';
import Form from './Form';
import type { SubmittedDentalCase } from './Form';

interface Patient {
    id: number | string;
    first_name: string;
    last_name: string | null;
}

interface DentalCase extends SubmittedDentalCase {
    id: number;
}

interface EditProps {
    dentalCase: DentalCase;
    patients: Patient[];
    onSave: (data: SubmittedDentalCase & { id: number }) => void;
    onClose: () => void;
}

export default function Edit({
    dentalCase,
    patients,
    onSave,
    onClose,
}: EditProps) {
    return (
        <Modal title="Edit Dental Case" onClose={onClose}>
            <Form
                patients={patients}
                initial={dentalCase}
                submitLabel="Save Changes"
                onSubmit={(data: SubmittedDentalCase) =>
                    onSave({ ...dentalCase, ...data })
                }
                onCancel={onClose}
            />
        </Modal>
    );
}
