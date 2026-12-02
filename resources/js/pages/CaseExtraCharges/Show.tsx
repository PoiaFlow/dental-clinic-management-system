// src/pages/ExtraCharges/Show.tsx

import Modal from '../../components/Modal';
import { formatDate, formatMoney } from '../../lib/format';

interface ExtraCharge {
    id: number;
    dental_case_id: number;
    description: string;
    quantity: number;
    unit_cost: number;
    charge_date: string;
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

interface ShowProps {
    extraCharge: ExtraCharge;
    patient: Patient;
    dentalCase: DentalCase;
    onEdit: () => void;
    onClose: () => void;
}

interface RowProps {
    label: string;
    children?: React.ReactNode;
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
    extraCharge: c,
    patient,
    dentalCase,
    onEdit,
    onClose,
}: ShowProps) {
    return (
        <Modal title="Extra Charge" onClose={onClose}>
            <dl className="mt-1">
                <Row label="Patient">
                    {patient.first_name} {patient.last_name ?? ''}
                </Row>

                <Row label="Phone">{patient.phone}</Row>

                <Row label="Case Date">{formatDate(dentalCase.case_date)}</Row>

                <Row label="Description">{c.description}</Row>

                <Row label="Quantity">{c.quantity}</Row>

                <Row label="Unit Cost">{formatMoney(c.unit_cost)}</Row>

                <Row label="Total">
                    <span className="font-semibold">
                        {formatMoney(c.quantity * c.unit_cost)}
                    </span>
                </Row>

                <Row label="Charge Date">{formatDate(c.charge_date)}</Row>

                <Row label="Notes">{c.notes}</Row>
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
