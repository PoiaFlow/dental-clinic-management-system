import type { ReactNode } from 'react';
import Modal from '../../components/Modal';
import { formatDate, formatMoney } from '../../lib/format';
import StatusBadge from './StatusBadge';

type TreatmentStatus = 'Planned' | 'In Progress' | 'Completed' | 'Cancelled';

interface ToothTreatment {
    id: number;
    dental_case_id: number;
    tooth_number: number;
    treatment_type_id: number;
    cost: number;
    discount: number;
    status: TreatmentStatus;
    notes: string;
}

interface Patient {
    id: number;
    first_name: string;
    last_name: string | null;
    phone: string;
}

interface DentalCase {
    id: number;
    patient_id: number;
    case_date: string;
}

interface TreatmentType {
    id: number;
    name: string;
    default_cost: number;
}

interface ShowProps {
    toothTreatment: ToothTreatment;
    patient: Patient;
    dentalCase: DentalCase;
    treatmentType: TreatmentType;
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
    toothTreatment: t,
    patient,
    dentalCase,
    treatmentType,
    onEdit,
    onClose,
}: ShowProps) {
    return (
        <Modal title="Tooth Treatment" onClose={onClose}>
            <dl className="mt-1">
                <Row label="Patient">
                    {patient.first_name} {patient.last_name ?? ''}
                </Row>

                <Row label="Phone">{patient.phone}</Row>

                <Row label="Case Date">{formatDate(dentalCase.case_date)}</Row>

                <Row label="Tooth Number">{t.tooth_number}</Row>

                <Row label="Treatment">{treatmentType.name}</Row>

                <Row label="Cost">{formatMoney(t.cost)}</Row>

                <Row label="Discount">{formatMoney(t.discount)}</Row>

                <Row label="Net Amount">
                    <span className="font-semibold">
                        {formatMoney(t.cost - t.discount)}
                    </span>
                </Row>

                <Row label="Status">
                    <StatusBadge status={t.status} />
                </Row>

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
