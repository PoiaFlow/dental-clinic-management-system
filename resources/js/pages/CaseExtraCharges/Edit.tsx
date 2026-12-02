// src/pages/ExtraCharges/Edit.tsx

import Modal from '../../components/Modal';
import Form from './Form';

interface EditProps {
    extraCharge: any;
    caseOptions: any[];
    onSave: (data: any) => void;
    onClose: () => void;
}

export default function Edit({
    extraCharge,
    caseOptions,
    onSave,
    onClose,
}: EditProps) {
    return (
        <Modal title="Edit Extra Charge" onClose={onClose}>
            <Form
                caseOptions={caseOptions}
                initial={extraCharge}
                submitLabel="Save Changes"
                onSubmit={(data) => onSave({ ...extraCharge, ...data })}
                onCancel={onClose}
            />
        </Modal>
    );
}
