// src/components/ConfirmDelete.tsx

import Modal from './Modal';

interface ConfirmDeleteProps {
    title?: string;
    name: string;
    onConfirm: () => void;
    onClose: () => void;
}

export default function ConfirmDelete({
    title = 'Delete',
    name,
    onConfirm,
    onClose,
}: ConfirmDeleteProps) {
    return (
        <Modal title={title} onClose={onClose} maxWidth="max-w-sm">
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
                Delete <b className="text-[var(--ink)]">{name}</b>? This can't
                be undone.
            </p>

            <div className="flex justify-end gap-2 pt-5">
                <button onClick={onClose} className="btn-ghost">
                    Cancel
                </button>

                <button onClick={onConfirm} className="btn-danger">
                    Delete
                </button>
            </div>
        </Modal>
    );
}
