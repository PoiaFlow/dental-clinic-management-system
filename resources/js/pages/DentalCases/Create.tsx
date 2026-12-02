import Modal from '../../components/Modal';
import Form from './Form';
import type { SubmittedDentalCase } from './Form';

interface Patient {
    id: number;
    first_name: string;
    last_name: string | null;
}

interface CreateProps {
    patients: Patient[];
    onSave: (data: SubmittedDentalCase) => void;
    onClose: () => void;
}

export default function Create({ patients, onSave, onClose }: CreateProps) {
    return (
        <Modal title="Add Dental Case" onClose={onClose}>
            <Form
                patients={patients}
                submitLabel="Add Dental Case"
                onSubmit={onSave}
                onCancel={onClose}
            />
        </Modal>
    );
}
