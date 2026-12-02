import type { ReactNode } from 'react';
import { ArrowLeft, Pencil } from 'lucide-react';
import { financials } from '../../lib/billing';
import { formatDate, formatDateTime, formatMoney } from '../../lib/format';
import AppointmentStatus from '../Appointments/StatusBadge';
import { StatusBadge as PaymentStatus } from '../Payments/Show';
import TreatmentStatus from '../CaseToothTreatments/StatusBadge';

interface Patient {
    id: number;
    first_name: string;
    last_name: string | null;
    gender: string;
    dob: string;
    phone: string;
    address: string;
}

interface Appointment {
    id: number;
    patient_id: number;
    starts_at: string;
    ends_at: string;
    status: 'Scheduled' | 'Completed' | 'Cancelled' | 'No Show';
}

interface DentalCase {
    id: number;
    patient_id: number;
    case_date: string;
    problem: string;
    diagnosis: string;
}

interface Treatment {
    id: number;
    dental_case_id: number;
    tooth_number: number;
    treatment_name: string;
    cost: number;
    discount: number;
    status: 'Planned' | 'In Progress' | 'Completed' | 'Cancelled';
}

interface ExtraCharge {
    id: number;
    dental_case_id: number;
    description: string;
    quantity: number;
    unit_cost: number;
}

interface Refund {
    id: number;
    amount: number;
}

interface Payment {
    id: number;
    dental_case_id: number;
    amount: number;
    paid_at: string;
    status: 'Recorded' | 'Voided';
    refunds: Refund[];
}

interface FinancialSummary {
    cost: number;
    discount: number;
    paid: number;
    balance: number;
    treatmentCost: number;
    extras: number;
    bill: number;
}

type CaseRow = DentalCase & FinancialSummary;

interface SectionProps {
    title: string;
    count?: number;
    children: ReactNode;
}

interface Column<T> {
    label: string;
    render: (row: T) => ReactNode;
    right?: boolean;
    total?: ReactNode;
}

interface ListProps<T extends { id: number }> {
    columns: Column<T>[];
    rows: T[];
    empty: string;
}

interface InfoProps {
    label: string;
    children?: ReactNode;
}

interface StatProps {
    label: string;
    value: number;
    note: string;
    tone?: string;
}

interface ShowProps {
    patient: Patient;
    appointments: Appointment[];
    dentalCases: DentalCase[];
    treatments: Treatment[];
    extraCharges: ExtraCharge[];
    payments: Payment[];
    onBack: () => void;
    onEdit: () => void;
}

const Section = ({ title, count, children }: SectionProps) => (
    <section className="surface-card overflow-hidden">
        <div className="flex items-center justify-between px-6 pt-5 pb-2">
            <h2 className="text-sm font-semibold text-[var(--ink)]">{title}</h2>
            {count !== undefined && (
                <span className="text-xs text-[var(--ink-soft)]">{count}</span>
            )}
        </div>
        <div className="overflow-x-auto">{children}</div>
    </section>
);

// Tiny table: columns = [{ label, render, right?, total? }]. `total` adds a footer row.
function List<T extends { id: number }>({
    columns,
    rows,
    empty,
}: ListProps<T>) {
    const hasTotals = columns.some((c) => c.total !== undefined);
    return (
        <table className="w-full min-w-[460px]">
            <thead className="border-y border-[var(--line)]">
                <tr>
                    {columns.map((c) => (
                        <th
                            key={c.label}
                            className={`th ${c.right ? 'text-right' : ''}`}
                        >
                            {c.label}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
                {rows.map((r) => (
                    <tr key={r.id}>
                        {columns.map((c) => (
                            <td
                                key={c.label}
                                className={`td ${c.right ? 'text-right whitespace-nowrap tabular-nums' : ''}`}
                            >
                                {c.render(r)}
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
            {hasTotals && rows.length > 0 && (
                <tfoot className="border-t border-[var(--line)]">
                    <tr>
                        {columns.map((c, i) => (
                            <td
                                key={c.label}
                                className={`td font-semibold ${c.right ? 'text-right whitespace-nowrap tabular-nums' : ''}`}
                            >
                                {i === 0 ? 'Total' : c.total}
                            </td>
                        ))}
                    </tr>
                </tfoot>
            )}
        </table>
    );
}

const Info = ({ label, children }: InfoProps) => (
    <div className="py-2.5">
        <dt className="mb-0.5 text-xs text-[var(--ink-soft)]">{label}</dt>
        <dd className="text-sm font-medium whitespace-pre-line text-[var(--ink)]">
            {children || '—'}
        </dd>
    </div>
);

const Stat = ({ label, value, note, tone }: StatProps) => (
    <div className="surface-card px-6 py-5">
        <p className="text-xs font-medium text-[var(--ink-soft)]">{label}</p>
        <p
            className={`mt-1 text-2xl font-semibold tabular-nums ${tone ?? 'text-[var(--ink)]'}`}
        >
            {formatMoney(value)}
        </p>
        <p className="mt-1 text-xs text-[var(--ink-soft)]">{note}</p>
    </div>
);

export default function Show({
    patient: p,
    appointments,
    dentalCases,
    treatments,
    extraCharges,
    payments,
    onBack,
    onEdit,
}: ShowProps) {
    // Whole-patient totals + one row per case — all calculated, never stored
    const total = financials({ treatments, extraCharges, payments });
    const caseRows: CaseRow[] = dentalCases.map((c) => ({
        ...c,
        ...financials({
            treatments: treatments.filter((t) => t.dental_case_id === c.id),
            extraCharges: extraCharges.filter((x) => x.dental_case_id === c.id),
            payments: payments.filter((x) => x.dental_case_id === c.id),
        }),
    }));
    const caseDate = (id: number) =>
        formatDate(dentalCases.find((c) => c.id === id)?.case_date);
    const owes = total.balance > 0;

    return (
        <div className="flex flex-col gap-4 p-3 pb-24 md:p-6 md:pl-3">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <button
                        onClick={onBack}
                        className="icon-btn"
                        aria-label="Back to patients"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </button>
                    <h1 className="text-2xl font-semibold text-[var(--ink)]">
                        {p.first_name} {p.last_name ?? ''}
                    </h1>
                </div>
                <button onClick={onEdit} className="btn-primary">
                    <Pencil className="h-4 w-4" /> Edit Patient
                </button>
            </div>

            {/* Financial summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Stat
                    label="Total Cost"
                    value={total.cost}
                    note={`Treatments ${formatMoney(total.treatmentCost)} + extras ${formatMoney(total.extras)}`}
                />
                <Stat
                    label="Total Discount"
                    value={total.discount}
                    note={`Net bill ${formatMoney(total.bill)}`}
                />
                <Stat
                    label="Total Paid"
                    value={total.paid}
                    tone="text-emerald-600"
                    note="After refunds, voided excluded"
                />
                <Stat
                    label="Remaining Balance"
                    value={Math.max(total.balance, 0)}
                    tone={owes ? 'text-red-600' : 'text-emerald-600'}
                    note={
                        total.balance < 0
                            ? `Overpaid by ${formatMoney(-total.balance)}`
                            : owes
                              ? 'Still to be paid'
                              : 'Fully paid'
                    }
                />
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {/* Left: patient info */}
                <section className="surface-card h-fit px-6 py-5">
                    <div className="mb-2 flex items-center gap-3">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-600/10 text-lg font-semibold text-teal-700 dark:text-teal-300">
                            {p.first_name[0]}
                            {p.last_name?.[0]}
                        </div>
                        <div>
                            <p className="font-semibold text-[var(--ink)]">
                                {p.first_name} {p.last_name}
                            </p>
                            <p className="text-xs text-[var(--ink-soft)]">
                                {p.phone || 'No phone'}
                            </p>
                        </div>
                    </div>
                    <dl className="divide-y divide-[var(--line)]">
                        <Info label="Phone">{p.phone}</Info>
                        <Info label="Gender">{p.gender}</Info>
                        <Info label="Date of Birth">
                            {p.dob && formatDate(p.dob)}
                        </Info>
                        <Info label="Address">{p.address}</Info>
                    </dl>
                </section>

                {/* Right: related records */}
                <div className="flex flex-col gap-4 lg:col-span-2">
                    <Section
                        title="Dental Cases & Billing"
                        count={dentalCases.length}
                    >
                        <List
                            rows={caseRows}
                            empty="No dental cases"
                            columns={[
                                {
                                    label: 'Case',
                                    render: (c) => formatDate(c.case_date),
                                },
                                {
                                    label: 'Diagnosis',
                                    render: (c) => c.diagnosis || '—',
                                    total: '',
                                },
                                {
                                    label: 'Cost',
                                    right: true,
                                    render: (c) => formatMoney(c.cost),
                                    total: formatMoney(total.cost),
                                },
                                {
                                    label: 'Discount',
                                    right: true,
                                    render: (c) => formatMoney(c.discount),
                                    total: formatMoney(total.discount),
                                },
                                {
                                    label: 'Paid',
                                    right: true,
                                    render: (c) => formatMoney(c.paid),
                                    total: formatMoney(total.paid),
                                },
                                {
                                    label: 'Balance',
                                    right: true,
                                    render: (c) => (
                                        <span
                                            className={
                                                c.balance > 0
                                                    ? 'font-medium text-red-600'
                                                    : 'text-emerald-600'
                                            }
                                        >
                                            {formatMoney(
                                                Math.max(c.balance, 0),
                                            )}
                                        </span>
                                    ),
                                    total: formatMoney(
                                        Math.max(total.balance, 0),
                                    ),
                                },
                            ]}
                        />
                    </Section>

                    <Section title="Tooth Treatments" count={treatments.length}>
                        <List
                            rows={treatments}
                            empty="No tooth treatments"
                            columns={[
                                {
                                    label: 'Tooth',
                                    render: (t) => t.tooth_number,
                                },
                                {
                                    label: 'Treatment',
                                    render: (t) => t.treatment_name,
                                },
                                {
                                    label: 'Case',
                                    render: (t) => caseDate(t.dental_case_id),
                                },
                                {
                                    label: 'Cost',
                                    right: true,
                                    render: (t) => formatMoney(t.cost),
                                },
                                {
                                    label: 'Discount',
                                    right: true,
                                    render: (t) => formatMoney(t.discount),
                                },
                                {
                                    label: 'Net',
                                    right: true,
                                    render: (t) =>
                                        t.status === 'Cancelled'
                                            ? '—'
                                            : formatMoney(t.cost - t.discount),
                                },
                                {
                                    label: 'Status',
                                    render: (t) => (
                                        <TreatmentStatus status={t.status} />
                                    ),
                                },
                            ]}
                        />
                    </Section>

                    <Section title="Appointments" count={appointments.length}>
                        <List
                            rows={appointments}
                            empty="No appointments"
                            columns={[
                                {
                                    label: 'Start',
                                    render: (a) => formatDateTime(a.starts_at),
                                },
                                {
                                    label: 'End',
                                    render: (a) => formatDateTime(a.ends_at),
                                },
                                {
                                    label: 'Status',
                                    render: (a) => (
                                        <AppointmentStatus status={a.status} />
                                    ),
                                },
                            ]}
                        />
                    </Section>

                    <Section title="Payment History" count={payments.length}>
                        <List
                            rows={payments}
                            empty="No payments"
                            columns={[
                                {
                                    label: 'Date',
                                    render: (x) => formatDateTime(x.paid_at),
                                },
                                {
                                    label: 'Case',
                                    render: (x) => caseDate(x.dental_case_id),
                                },
                                {
                                    label: 'Amount',
                                    right: true,
                                    render: (x) => (
                                        <span
                                            className={
                                                x.status === 'Voided'
                                                    ? 'text-[var(--ink-soft)] line-through'
                                                    : 'font-medium'
                                            }
                                        >
                                            {formatMoney(x.amount)}
                                        </span>
                                    ),
                                },
                                {
                                    label: 'Refunded',
                                    right: true,
                                    render: (x) => {
                                        const r = x.refunds.reduce(
                                            (s, f) => s + Number(f.amount),
                                            0,
                                        );
                                        return r > 0 ? (
                                            <span className="text-red-600">
                                                {formatMoney(r)}
                                            </span>
                                        ) : (
                                            '—'
                                        );
                                    },
                                },
                                {
                                    label: 'Status',
                                    render: (x) => (
                                        <PaymentStatus status={x.status} />
                                    ),
                                },
                            ]}
                        />
                    </Section>
                </div>
            </div>
        </div>
    );
}
