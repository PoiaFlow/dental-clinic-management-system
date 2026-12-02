// src/pages/Appointments/Edit.tsx
import Modal from '../../components/Modal';
import Form from './Form';
import type { AppointmentSubmitData } from './Form';

interface Patient {
    id: number | string;
    first_name: string;
    last_name: string | null;
}

type AppointmentData = AppointmentSubmitData & { id: number };

interface EditProps {
    appointment: AppointmentData;
    patients: Patient[];
    onSave: (data: AppointmentData) => void;
    onClose: () => void;
}

export default function Edit({
    appointment,
    patients,
    onSave,
    onClose,
}: EditProps) {
    return (
        <Modal title="Edit Appointment" onClose={onClose}>
            <Form
                patients={patients}
                initial={appointment}
                submitLabel="Save Changes"
                onSubmit={(data: AppointmentSubmitData) =>
                    onSave({ ...data, id: appointment.id })
                }
                onCancel={onClose}
            />
        </Modal>
    );
}
