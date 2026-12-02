// src/pages/ToothTreatments/Edit.tsx

import Modal from '../../components/Modal';
import Form from './Form';
import type { ToothTreatmentInput } from './Form';

interface CaseOption {
    id: number;
    label: string;
}

interface TreatmentType {
    id: number;
    name: string;
    default_cost: number;
}

interface ToothTreatment extends ToothTreatmentInput {
    id: number;
}

interface EditProps {
    toothTreatment: ToothTreatment;
    caseOptions: CaseOption[];
    treatmentTypes: TreatmentType[];
    onSave: (data: ToothTreatmentInput & { id: number }) => void;
    onClose: () => void;
}

export default function Edit({
    toothTreatment,
    caseOptions,
    treatmentTypes,
    onSave,
    onClose,
}: EditProps) {
    return (
        <Modal title="Edit Tooth Treatment" onClose={onClose}>
            <Form
                caseOptions={caseOptions}
                treatmentTypes={treatmentTypes}
                initial={toothTreatment}
                submitLabel="Save Changes"
                onSubmit={(data) => onSave({ ...data, id: toothTreatment.id })}
                onCancel={onClose}
            />
        </Modal>
    );
}
