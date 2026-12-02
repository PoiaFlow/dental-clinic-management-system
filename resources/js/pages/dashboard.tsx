// src/pages/Dashboard.tsx

import type { ReactNode } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    ArrowUpRight,
    Banknote,
    CalendarClock,
    CalendarPlus,
    Plus,
    TrendingUp,
    UserPlus,
    Users,
    Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { formatDate, formatDateTime, formatMoney } from '../lib/format';

import AppointmentStatus from './Appointments/StatusBadge';
import { StatusBadge as PaymentStatus } from './Payments/Show';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Stats {
    patients: number;
    newPatientsThisMonth: number;
    appointmentsToday: number;
    appointmentsCompleted: number;
    outstanding: number;
    casesWithBalance: number;
}

interface RevenueItem {
    month: string;
    value: number;
}

interface TreatmentStatusItem {
    label: 'Planned' | 'In Progress' | 'Completed' | 'Cancelled';
    count: number;
}

interface UpcomingAppointment {
    id: number;
    patient: string;
    starts_at: string;
    status: 'Scheduled';
}

interface RecentPayment {
    id: number;
    patient: string;
    amount: number;
    paid_at: string;
    status: 'Recorded' | 'Voided';
}

interface OutstandingBalance {
    id: number;
    patient: string;
    case_date: string;
    balance: number;
}

interface CardProps {
    title: string;
    to?: string;
    children: ReactNode;
    className?: string;
}

interface StatProps {
    icon: LucideIcon;
    label: string;
    value: string | number;
    note: ReactNode;
    noteTone?: string;
}

interface RevenueChartProps {
    data: RevenueItem[];
}

interface RowProps {
    children: ReactNode;
}

interface AvatarProps {
    name: string;
}

// ---------------------------------------------------------------------------
// Dashboard data
// ---------------------------------------------------------------------------

interface DashboardData {
    stats: Stats;
    revenue: RevenueItem[];
    treatmentStatus: TreatmentStatusItem[];
    upcomingAppointments: UpcomingAppointment[];
    recentPayments: RecentPayment[];
    outstandingBalances: OutstandingBalance[];
}

// ---------------------------------------------------------------------------

const money0 = (n: number): string => formatMoney(n).replace(/\.00$/, '');

const greeting = (): string => {
    const h = new Date().getHours();

    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

// ---------------------------------------------------------------------------
// Reusable components
// ---------------------------------------------------------------------------

function Card({ title, to, children, className = '' }: CardProps) {
    return (
        <section
            className={`surface-card flex flex-col overflow-hidden ${className}`}
        >
            <div className="flex items-center justify-between px-6 pt-5 pb-3">
                <h2 className="text-sm font-semibold text-[var(--ink)]">
                    {title}
                </h2>

                {to && (
                    <Link
                        href={to}
                        className="smooth inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-soft)] hover:text-[var(--ink)]"
                    >
                        View all
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                )}
            </div>

            {children}
        </section>
    );
}

function Stat({ icon: Icon, label, value, note, noteTone }: StatProps) {
    return (
        <div className="surface-card px-6 py-5">
            <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[var(--ink-soft)]">
                    {label}
                </p>

                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--hover)] text-[var(--ink)]">
                    <Icon className="h-4 w-4" />
                </span>
            </div>

            <p className="mt-2 text-2xl font-semibold text-[var(--ink)] tabular-nums">
                {value}
            </p>

            <p
                className={`mt-1 text-xs ${
                    noteTone ?? 'text-[var(--ink-soft)]'
                }`}
            >
                {note}
            </p>
        </div>
    );
}

// ---------------------------------------------------------------------------
// Revenue chart
// ---------------------------------------------------------------------------

// Single-series column chart: one hue, thin bars, hover tooltip, no legend needed.
function RevenueChart({ data }: RevenueChartProps) {
    const step = 100000;

    const top = Math.max(
        step,
        Math.ceil(Math.max(...data.map((d) => d.value)) / step) * step,
    );

    const ticks = Array.from(
        { length: top / step + 1 },
        (_, i) => top - i * step,
    );

    const tick = (v: number): string => (v === 0 ? '0' : `${v / 1000}K`);

    return (
        <div className="px-6 pb-6">
            <div
                role="img"
                aria-label={`Monthly revenue, ${data[0].month} to ${
                    data[data.length - 1].month
                }`}
                className="flex"
            >
                {/* Y axis */}
                <div className="flex h-56 flex-col justify-between pr-3 text-right text-xs leading-none text-[var(--ink-soft)]">
                    {ticks.map((t) => (
                        <span key={t}>{tick(t)}</span>
                    ))}
                </div>

                <div className="relative flex-1">
                    {/* Gridlines */}
                    <div className="absolute inset-x-0 top-0 flex h-56 flex-col justify-between">
                        {ticks.map((t) => (
                            <div
                                key={t}
                                className="border-t border-[var(--line)]"
                            />
                        ))}
                    </div>

                    {/* Columns */}
                    <div className="relative flex h-56 items-end">
                        {data.map((d) => (
                            <div
                                key={d.month}
                                className="group flex h-full flex-1 items-end justify-center"
                            >
                                <div
                                    className="relative w-6"
                                    style={{
                                        height: `${(d.value / top) * 100}%`,
                                    }}
                                >
                                    <div className="h-full w-full rounded-t-[4px] bg-teal-600 transition-opacity duration-200 group-hover:opacity-80" />

                                    <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 rounded-xl bg-[var(--ink)] px-3 py-1.5 text-xs font-medium whitespace-nowrap text-[var(--card)] opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100">
                                        {d.month}: {money0(d.value)}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* X axis */}
                    <div className="flex pt-2 text-xs text-[var(--ink-soft)]">
                        {data.map((d) => (
                            <span key={d.month} className="flex-1 text-center">
                                {d.month}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Table view for screen readers */}
            <table className="sr-only">
                <caption>Monthly revenue</caption>

                <tbody>
                    {data.map((d) => (
                        <tr key={d.month}>
                            <th>{d.month}</th>
                            <td>{money0(d.value)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

// ---------------------------------------------------------------------------

const Row = ({ children }: RowProps) => (
    <li className="flex items-center justify-between gap-3 border-t border-[var(--line)] px-6 py-3.5 text-sm">
        {children}
    </li>
);

const Avatar = ({ name }: AvatarProps) => (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-600/10 text-xs font-semibold text-teal-700 dark:text-teal-300">
        {name
            .split(' ')
            .map((w) => w[0])
            .join('')}
    </span>
);

// ---------------------------------------------------------------------------
// Dashboard page
// ---------------------------------------------------------------------------

export default function Dashboard({ dashboard }: { dashboard: DashboardData }) {
    const { auth } = usePage().props;
    const {
        stats,
        revenue,
        treatmentStatus,
        upcomingAppointments,
        recentPayments,
        outstandingBalances,
    } = dashboard;
    const current = revenue[revenue.length - 1] ?? { month: '', value: 0 };
    const previous = revenue[revenue.length - 2] ?? { month: '', value: 0 };

    const growth = ((current.value - previous.value) / previous.value) * 100;

    const totalStatus = treatmentStatus.reduce((s, x) => s + x.count, 0);

    return (
        <div className="flex flex-col gap-4 p-3 pb-24 md:p-6 md:pl-3">
            {/* Header + quick actions */}
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold text-[var(--ink)]">
                        {greeting()}, {auth.user.name}
                    </h1>

                    <p className="text-sm text-[var(--ink-soft)]">
                        {new Date().toLocaleDateString('en-GB', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                        })}
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Link
                        href="/patients"
                        className="btn-ghost border border-[var(--line)]"
                    >
                        <UserPlus className="h-4 w-4" />
                        Patient
                    </Link>

                    <Link
                        href="/appointments"
                        className="btn-ghost border border-[var(--line)]"
                    >
                        <CalendarPlus className="h-4 w-4" />
                        Appointment
                    </Link>

                    <Link href="/payments" className="btn-primary">
                        <Plus className="h-4 w-4" />
                        Record Payment
                    </Link>
                </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Stat
                    icon={Users}
                    label="Total Patients"
                    value={stats.patients}
                    note={`+${stats.newPatientsThisMonth} new this month`}
                />

                <Stat
                    icon={CalendarClock}
                    label="Today's Appointments"
                    value={stats.appointmentsToday}
                    note={`${stats.appointmentsCompleted} completed`}
                />

                <Stat
                    icon={Banknote}
                    label="Revenue This Month"
                    value={money0(current.value)}
                    note={
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-600">
                            <TrendingUp className="h-3.5 w-3.5" />
                            {growth >= 0 ? '+' : ''}
                            {growth.toFixed(1)}% vs {previous.month}
                        </span>
                    }
                />

                <Stat
                    icon={Wallet}
                    label="Outstanding Balance"
                    value={money0(stats.outstanding)}
                    note={`Across ${stats.casesWithBalance} dental cases`}
                />
            </div>

            {/* Revenue + treatment status */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card title="Revenue — last 6 months" className="lg:col-span-2">
                    <RevenueChart data={revenue} />
                </Card>

                <Card
                    title="Tooth Treatments by Status"
                    to="/case-tooth-treatments"
                >
                    <ul className="space-y-4 px-6 pb-6">
                        {treatmentStatus.map((s) => (
                            <li key={s.label}>
                                <div className="mb-1.5 flex items-center justify-between text-sm">
                                    <span className="text-[var(--ink)]">
                                        {s.label}
                                    </span>

                                    <span className="text-[var(--ink-soft)] tabular-nums">
                                        {s.count}
                                    </span>
                                </div>

                                <div className="h-2 overflow-hidden rounded-full bg-[var(--hover)]">
                                    <div
                                        className="h-full rounded-full bg-teal-600"
                                        style={{
                                            width: `${(s.count / totalStatus) * 100}%`,
                                        }}
                                    />
                                </div>
                            </li>
                        ))}
                    </ul>
                </Card>
            </div>

            {/* Lists */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                <Card title="Upcoming Appointments" to="/appointments">
                    <ul>
                        {upcomingAppointments.map((a) => (
                            <Row key={a.id}>
                                <div className="flex min-w-0 items-center gap-3">
                                    <Avatar name={a.patient} />

                                    <div className="min-w-0">
                                        <p className="truncate font-medium text-[var(--ink)]">
                                            {a.patient}
                                        </p>

                                        <p className="text-xs text-[var(--ink-soft)]">
                                            {formatDateTime(a.starts_at)}
                                        </p>
                                    </div>
                                </div>

                                <AppointmentStatus status={a.status} />
                            </Row>
                        ))}
                    </ul>
                </Card>

                <Card title="Recent Payments" to="/payments">
                    <ul>
                        {recentPayments.map((p) => (
                            <Row key={p.id}>
                                <div className="flex min-w-0 items-center gap-3">
                                    <Avatar name={p.patient} />

                                    <div className="min-w-0">
                                        <p className="truncate font-medium text-[var(--ink)]">
                                            {p.patient}
                                        </p>

                                        <p className="text-xs text-[var(--ink-soft)]">
                                            {formatDateTime(p.paid_at)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-col items-end gap-1">
                                    <span
                                        className={`tabular-nums ${
                                            p.status === 'Voided'
                                                ? 'text-[var(--ink-soft)] line-through'
                                                : 'font-medium text-[var(--ink)]'
                                        }`}
                                    >
                                        {money0(p.amount)}
                                    </span>

                                    <PaymentStatus status={p.status} />
                                </div>
                            </Row>
                        ))}
                    </ul>
                </Card>

                <Card title="Outstanding Balances" to="/dental-cases">
                    <ul>
                        {outstandingBalances.map((o) => (
                            <Row key={o.id}>
                                <div className="flex min-w-0 items-center gap-3">
                                    <Avatar name={o.patient} />

                                    <div className="min-w-0">
                                        <p className="truncate font-medium text-[var(--ink)]">
                                            {o.patient}
                                        </p>

                                        <p className="text-xs text-[var(--ink-soft)]">
                                            Case {formatDate(o.case_date)}
                                        </p>
                                    </div>
                                </div>

                                <span className="font-medium text-red-600 tabular-nums">
                                    {money0(o.balance)}
                                </span>
                            </Row>
                        ))}
                    </ul>
                </Card>
            </div>
        </div>
    );
}
