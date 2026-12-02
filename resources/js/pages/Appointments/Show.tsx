// src/pages/Appointments/Show.tsx

import type { ReactNode } from 'react';
import Modal from '../../components/Modal';
import { formatDateTime } from '../../lib/format';
import StatusBadge from './StatusBadge';
import { STATUSES } from './StatusBadge';

interface Patient {
    id: number;
    first_name: string;
    last_name: string | null;
    phone: string;
}

interface Appointment {
    id: number;
    patient_id: number;
    starts_at: string;
    ends_at: string;
    status: (typeof STATUSES)[number];
    notes: string;
}

interface ShowProps {
    appointment: Appointment;
    patient: Patient;
    onEdit: () => void;
    onClose: () => void;
}

interface RowProps {
    label: string;
    children?: ReactNode;
}

const Row = ({ label, children }: RowProps) => (
    <div className="flex items-start justify-between gap-6 border-b border-[var(--line)] py-3 text-sm last:border-0">
        <dt className="shrink-0 text-[var(--ink-soft)]">{label}</dt>

        <dd className="text-right font-medium whitespace-pre-line text-[var(--ink)]">
            {children || '—'}
        </dd>
    </div>
);

export default function Show({
    appointment: a,
    patient,
    onEdit,
    onClose,
}: ShowProps) {
    return (
        <Modal title="Appointment" onClose={onClose}>
            <dl className="mt-1">
                <Row label="Patient">
                    {patient.first_name} {patient.last_name ?? ''}
                </Row>

                <Row label="Phone">{patient.phone}</Row>

                <Row label="Start">{formatDateTime(a.starts_at)}</Row>

                <Row label="End">{formatDateTime(a.ends_at)}</Row>

                <Row label="Status">
                    <StatusBadge status={a.status} />
                </Row>

                <Row label="Notes">{a.notes}</Row>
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
