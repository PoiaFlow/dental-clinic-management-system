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

interface CreateProps {
    caseOptions: CaseOption[];
    treatmentTypes: TreatmentType[];
    onSave: (data: ToothTreatmentInput) => void;
    onClose: () => void;
}

export default function Create({
    caseOptions,
    treatmentTypes,
    onSave,
    onClose,
}: CreateProps) {
    return (
        <Modal title="Add Tooth Treatment" onClose={onClose}>
            <Form
                caseOptions={caseOptions}
                treatmentTypes={treatmentTypes}
                submitLabel="Add Treatment"
                onSubmit={onSave}
                onCancel={onClose}
            />
        </Modal>
    );
}
