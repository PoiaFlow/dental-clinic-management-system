// src/pages/DentalCases/Show.tsx
import type { ReactNode } from 'react';
import { ArrowLeft, Pencil } from 'lucide-react';
import { formatDate, formatMoney } from '../../lib/format';

interface Patient {
    id: number;
    first_name: string;
    last_name: string | null;
    gender: string;
    dob: string;
    phone: string;
    address: string;
}

interface Treatment {
    id: number;
    tooth_number: string;
    treatment_name: string;
    cost: number;
}

interface ExtraCharge {
    id: number;
    description: string;
    amount: number;
}

interface Payment {
    id: number;
    paid_at: string;
    method: string;
    amount: number;
}

interface DentalCase {
    id: number;
    patient_id: number;
    case_date: string;
    problem: string;
    diagnosis: string;
    notes: string;
    treatments: Treatment[];
    extra_charges: ExtraCharge[];
    payments: Payment[];
}

interface ShowProps {
    dentalCase: DentalCase;
    patient: Patient;
    onBack: () => void;
    onEdit: () => void;
}

interface SectionProps {
    title: string;
    children: ReactNode;
}

interface InfoProps {
    label: string;
    children?: ReactNode;
}

interface StatProps {
    label: string;
    value: number;
    tone?: string;
}

interface MiniTableColumn<T> {
    label: string;
    render: (row: T) => ReactNode;
    right?: boolean;
}

interface MiniTableProps<T> {
    columns: MiniTableColumn<T>[];
    rows: T[];
    empty: string;
    footer?: number | null;
}

function sum<T>(list: T[], getValue: (item: T) => number): number {
    return list.reduce((total, item) => total + Number(getValue(item)), 0);
}

// Totals are always calculated from related records — nothing is stored.
function totals(c: DentalCase) {
    const treatments = sum(c.treatments, (item) => item.cost);
    const extras = sum(c.extra_charges, (item) => item.amount);
    const bill = treatments + extras;
    const paid = sum(c.payments, (item) => item.amount);

    return {
        treatments,
        extras,
        bill,
        paid,
        balance: bill - paid,
    };
}

const Section = ({ title, children }: SectionProps) => (
    <section className="surface-card overflow-hidden">
        <h2 className="px-6 pt-5 pb-2 text-sm font-semibold text-[var(--ink)]">
            {title}
        </h2>
        <div className="overflow-x-auto">{children}</div>
    </section>
);

const Info = ({ label, children }: InfoProps) => (
    <div className="py-2.5">
        <dt className="mb-0.5 text-xs text-[var(--ink-soft)]">{label}</dt>
        <dd className="text-sm font-medium whitespace-pre-line text-[var(--ink)]">
            {children || '—'}
        </dd>
    </div>
);

const Stat = ({ label, value, tone }: StatProps) => (
    <div className="surface-card px-6 py-5">
        <p className="text-xs font-medium text-[var(--ink-soft)]">{label}</p>
        <p
            className={`mt-1 text-2xl font-semibold tabular-nums ${
                tone ?? 'text-[var(--ink)]'
            }`}
        >
            {formatMoney(value)}
        </p>
    </div>
);

// Small reusable table: columns = [{ label, render, right }]
function MiniTable<T extends { id: number }>({
    columns,
    rows,
    empty,
    footer,
}: MiniTableProps<T>) {
    return (
        <table className="w-full min-w-[420px]">
            <thead className="border-y border-[var(--line)]">
                <tr>
                    {columns.map((column) => (
                        <th
                            key={column.label}
                            className={`th ${column.right ? 'text-right' : ''}`}
                        >
                            {column.label}
                        </th>
                    ))}
                </tr>
            </thead>

            <tbody className="divide-y divide-[var(--line)]">
                {rows.map((row) => (
                    <tr key={row.id}>
                        {columns.map((column) => (
                            <td
                                key={column.label}
                                className={`td ${
                                    column.right
                                        ? 'text-right tabular-nums'
                                        : ''
                                }`}
                            >
                                {column.render(row)}
                            </td>
                        ))}
                    </tr>
                ))}

                {rows.length === 0 && (
                    <tr>
                        <td
                            colSpan={columns.length}
                            className="px-5 py-8 text-center text-sm text-[var(--ink-soft)]"
                        >
                            {empty}
                        </td>
                    </tr>
                )}
            </tbody>

            {footer != null && (
                <tfoot className="border-t border-[var(--line)]">
                    <tr>
                        <td
                            colSpan={columns.length - 1}
                            className="td text-right font-medium text-[var(--ink-soft)]"
                        >
                            Total
                        </td>
                        <td className="td text-right font-semibold tabular-nums">
                            {formatMoney(footer)}
                        </td>
                    </tr>
                </tfoot>
            )}
        </table>
    );
}

export default function Show({
    dentalCase: c,
    patient,
    onBack,
    onEdit,
}: ShowProps) {
    const t = totals(c);
    const settled = t.balance <= 0 && t.bill > 0;

    return (
        <div className="flex flex-col gap-4 p-3 pb-24 md:p-6 md:pl-3">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <button
                        onClick={onBack}
                        className="icon-btn"
                        aria-label="Back to cases"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </button>

                    <div>
                        <h1 className="text-2xl font-semibold text-[var(--ink)]">
                            Case #{c.id}
                        </h1>
                        <p className="text-sm text-[var(--ink-soft)]">
                            {patient.first_name} {patient.last_name ?? ''} ·{' '}
                            {formatDate(c.case_date)}
                        </p>
                    </div>
                </div>

                <button onClick={onEdit} className="btn-primary">
                    <Pencil className="h-4 w-4" />
                    Edit Case
                </button>
            </div>

            {/* Financial summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Stat label="Total Bill" value={t.bill} />
                <Stat
                    label="Total Paid"
                    value={t.paid}
                    tone="text-emerald-600"
                />
                <Stat
                    label="Remaining Balance"
                    value={Math.max(t.balance, 0)}
                    tone={
                        settled
                            ? 'text-emerald-600'
                            : t.balance > 0
                              ? 'text-red-600'
                              : undefined
                    }
                />
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {/* Left: patient + case info */}
                <div className="flex flex-col gap-4">
                    <section className="surface-card px-6 py-5">
                        <h2 className="mb-1 text-sm font-semibold text-[var(--ink)]">
                            Patient
                        </h2>
                        <dl className="divide-y divide-[var(--line)]">
                            <Info label="Name">
                                {patient.first_name} {patient.last_name ?? ''}
                            </Info>
                            <Info label="Phone">{patient.phone}</Info>
                            <Info label="Gender">{patient.gender}</Info>
                            <Info label="Date of Birth">
                                {patient.dob && formatDate(patient.dob)}
                            </Info>
                            <Info label="Address">{patient.address}</Info>
                        </dl>
                    </section>

                    <section className="surface-card px-6 py-5">
                        <h2 className="mb-1 text-sm font-semibold text-[var(--ink)]">
                            Case
                        </h2>
                        <dl className="divide-y divide-[var(--line)]">
                            <Info label="Case Date">
                                {formatDate(c.case_date)}
                            </Info>
                            <Info label="Problem">{c.problem}</Info>
                            <Info label="Diagnosis">{c.diagnosis}</Info>
                            <Info label="Notes">{c.notes}</Info>
                        </dl>
                    </section>
                </div>

                {/* Right: money */}
                <div className="flex flex-col gap-4 lg:col-span-2">
                    <Section title="Tooth Treatments">
                        <MiniTable
                            rows={c.treatments}
                            empty="No treatments yet"
                            footer={c.treatments.length ? t.treatments : null}
                            columns={[
                                {
                                    label: 'Tooth',
                                    render: (row) => row.tooth_number,
                                },
                                {
                                    label: 'Treatment',
                                    render: (row) => row.treatment_name,
                                },
                                {
                                    label: 'Cost',
                                    right: true,
                                    render: (row) => formatMoney(row.cost),
                                },
                            ]}
                        />
                    </Section>

                    <Section title="Extra Charges">
                        <MiniTable
                            rows={c.extra_charges}
                            empty="No extra charges"
                            footer={c.extra_charges.length ? t.extras : null}
                            columns={[
                                {
                                    label: 'Description',
                                    render: (row) => row.description,
                                },
                                {
                                    label: 'Amount',
                                    right: true,
                                    render: (row) => formatMoney(row.amount),
                                },
                            ]}
                        />
                    </Section>

                    <Section title="Payment History">
                        <MiniTable
                            rows={c.payments}
                            empty="No payments yet"
                            footer={c.payments.length ? t.paid : null}
                            columns={[
                                {
                                    label: 'Date',
                                    render: (row) => formatDate(row.paid_at),
                                },
                                {
                                    label: 'Method',
                                    render: (row) => row.method,
                                },
                                {
                                    label: 'Amount',
                                    right: true,
                                    render: (row) => formatMoney(row.amount),
                                },
                            ]}
                        />
                    </Section>
                </div>
            </div>
        </div>
    );
}
