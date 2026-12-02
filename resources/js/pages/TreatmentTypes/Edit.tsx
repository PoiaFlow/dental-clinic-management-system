// src/pages/TreatmentTypes/Edit.tsx

import Modal from '../../components/Modal';
import Form from './Form';
import type { TreatmentTypeFormData, TreatmentTypeSubmitData } from './Form';

interface TreatmentType extends TreatmentTypeFormData {
    id: number;
}

interface EditProps {
    treatmentType: TreatmentType;
    onSave: (data: TreatmentTypeSubmitData & { id: number }) => void;
    onClose: () => void;
}

export default function Edit({ treatmentType, onSave, onClose }: EditProps) {
    return (
        <Modal title="Edit Treatment Type" onClose={onClose}>
            <Form
                initial={treatmentType}
                submitLabel="Save Changes"
                onSubmit={(data: TreatmentTypeSubmitData) =>
                    onSave({ ...treatmentType, ...data })
                }
                onCancel={onClose}
            />
        </Modal>
    );
}
