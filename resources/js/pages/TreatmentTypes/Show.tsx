// src/pages/TreatmentTypes/Show.tsx

import type { ReactNode } from 'react';
import Modal from '../../components/Modal';
import { formatMoney } from '../../lib/format';

interface TreatmentType {
    id: number;
    name: string;
    default_cost: number;
    description: string;
    notes: string;
}

interface RowProps {
    label: string;
    children?: ReactNode;
}

interface ShowProps {
    treatmentType: TreatmentType;
    onEdit: () => void;
    onClose: () => void;
}

const Row = ({ label, children }: RowProps) => (
    <div className="border-b border-[var(--line)] py-3 text-sm last:border-0">
        <dt className="mb-1 text-xs text-[var(--ink-soft)]">{label}</dt>

        <dd className="font-medium whitespace-pre-line text-[var(--ink)]">
            {children || '—'}
        </dd>
    </div>
);

export default function Show({ treatmentType: t, onEdit, onClose }: ShowProps) {
    return (
        <Modal title="Treatment Type" onClose={onClose}>
            <dl className="mt-1">
                <Row label="Name">{t.name}</Row>

                <Row label="Default Cost">{formatMoney(t.default_cost)}</Row>

                <Row label="Description">{t.description}</Row>

                <Row label="Notes">{t.notes}</Row>
            </dl>

            <div className="flex justify-end gap-2 pt-4">
                <button onClick={onClose} className="btn-ghost">
                    Close
                </button>

                <button onClick={onEdit} className="btn-primary">
                    Edit
                </button>
            </div>
        </Modal>
    );
}
