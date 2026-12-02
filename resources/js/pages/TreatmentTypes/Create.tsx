// src/pages/TreatmentTypes/Create.tsx

import Modal from '../../components/Modal';
import Form from './Form';
import type { TreatmentTypeSubmitData } from './Form';

interface CreateProps {
    onSave: (data: TreatmentTypeSubmitData) => void;
    onClose: () => void;
}

export default function Create({ onSave, onClose }: CreateProps) {
    return (
        <Modal title="Add Treatment Type" onClose={onClose}>
            <Form
                submitLabel="Add Treatment Type"
                onSubmit={onSave}
                onCancel={onClose}
            />
        </Modal>
    );
}
