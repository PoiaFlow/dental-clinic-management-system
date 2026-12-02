import Modal from '../../components/Modal';
import Form from './Form';

interface CreateProps {
    caseOptions: any[];
    onSave: (data: any) => void;
    onClose: () => void;
}

export default function Create({ caseOptions, onSave, onClose }: CreateProps) {
    return (
        <Modal title="Add Extra Charge" onClose={onClose}>
            <Form
                caseOptions={caseOptions}
                submitLabel="Add Extra Charge"
                onSubmit={onSave}
                onCancel={onClose}
            />
        </Modal>
    );
}
