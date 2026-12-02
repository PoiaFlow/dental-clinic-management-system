// src/pages/Appointments/Create.tsx
import Modal from '../../components/Modal';
import Form from './Form';
import type { AppointmentSubmitData } from './Form';

interface Patient {
    id: number | string;
    first_name: string;
    last_name: string | null;
}

interface CreateProps {
    patients: Patient[];
    onSave: (data: AppointmentSubmitData) => void;
    onClose: () => void;
}

export default function Create({ patients, onSave, onClose }: CreateProps) {
    return (
        <Modal title="Add Appointment" onClose={onClose}>
            <Form
                patients={patients}
                submitLabel="Add Appointment"
                onSubmit={onSave}
                onCancel={onClose}
            />
        </Modal>
    );
}
