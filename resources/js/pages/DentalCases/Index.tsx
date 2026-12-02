// src/pages/DentalCases/Index.tsx
import { useState } from 'react';
import { router } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    Eye,
    Pencil,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';

import ConfirmDelete from '../../components/ConfirmDelete';
import { formatDate } from '../../lib/format';
import Create from './Create';
import Edit from './Edit';
import Show from './Show';
import { useAdminList, type LaravelPaginator } from '@/hooks/use-admin-list';

interface Patient {
    id: number;
    first_name: string;
    last_name: string | null;
    gender: string;
    date_of_birth: string | null;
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

interface DentalCaseFormData {
    patient_id: number;
    case_date: string;
    problem: string;
    diagnosis: string;
    notes: string;
}

interface DentalCase extends DentalCaseFormData {
    id: number;
    patient: Patient;
    treatments: Treatment[];
    extra_charges: ExtraCharge[];
    payments: Payment[];
}

type ModalState =
    | null
    | { type: 'create' }
    | { type: 'edit'; item: DentalCase }
    | { type: 'delete'; item: DentalCase };

interface CaseRecord extends Omit<
    DentalCase,
    'problem' | 'patient' | 'treatments' | 'extra_charges' | 'payments'
> {
    problem_description: string;
    patient: Patient;
    tooth_treatments: Array<{
        id: number;
        tooth_number: number;
        cost: number;
        discount: number;
        status: string;
        treatment_type?: { name: string };
    }>;
    extra_charges: Array<{
        id: number;
        description: string;
        quantity: number;
        unit_cost: number;
    }>;
    payments: Array<{
        id: number;
        payment_date: string;
        payment_method: string | null;
        amount: number;
        status: string;
    }>;
}

interface IndexProps {
    dentalCases: LaravelPaginator<CaseRecord>;
    patients: Patient[];
    filters: { search?: string };
}

export default function Index({ dentalCases, patients, filters }: IndexProps) {
    const list = useAdminList(
        '/dental-cases',
        dentalCases,
        filters.search ?? '',
    );
    const search = list.search;
    const cases: DentalCase[] = list.rows.map((record) => ({
        ...record,
        problem: record.problem_description,
        treatments: record.tooth_treatments.map((treatment) => ({
            ...treatment,
            tooth_number: String(treatment.tooth_number),
            treatment_name:
                treatment.treatment_type?.name ?? 'Unknown treatment',
            status:
                (
                    {
                        planned: 'Planned',
                        in_progress: 'In Progress',
                        completed: 'Completed',
                        cancelled: 'Cancelled',
                    } as Record<string, string>
                )[treatment.status] ?? treatment.status,
        })),
        extra_charges: record.extra_charges.map((charge) => ({
            id: charge.id,
            description: charge.description,
            amount: Number(charge.quantity) * Number(charge.unit_cost),
        })),
        payments: record.payments.map((payment) => ({
            id: payment.id,
            paid_at: payment.payment_date,
            method: payment.payment_method ?? '',
            amount: payment.amount,
        })),
    }));
    const [viewingId, setViewingId] = useState<number | null>(null);
    const [modal, setModal] = useState<ModalState>(null);

    const close = () => setModal(null);

    const patientOf = (c: DentalCase): Patient => c.patient;

    const fullName = (p: Patient): string =>
        `${p.first_name} ${p.last_name ?? ''}`.trim();

    const totalPages = list.totalPages;
    const current = list.page;
    const rows = cases;

    const handleSave = (data: DentalCaseFormData & { id?: number }) => {
        const payload = {
            patient_id: data.patient_id,
            case_date: data.case_date,
            problem_description: data.problem,
            diagnosis: data.diagnosis,
            notes: data.notes,
        };
        const options = { preserveScroll: true, onSuccess: close };
        if (data.id) router.put(`/dental-cases/${data.id}`, payload, options);
        else router.post('/dental-cases', payload, options);
    };

    const handleDelete = () => {
        if (modal?.type !== 'delete') return;

        router.delete(`/dental-cases/${modal.item.id}`, {
            preserveScroll: true,
            onSuccess: close,
        });
    };

    const viewing = cases.find((c) => c.id === viewingId);

    return (
        <>
            {viewing ? (
                <Show
                    dentalCase={viewing}
                    patient={{
                        ...patientOf(viewing),
                        last_name: patientOf(viewing).last_name ?? '',
                        dob: patientOf(viewing).date_of_birth ?? '',
                    }}
                    onBack={() => setViewingId(null)}
                    onEdit={() => setModal({ type: 'edit', item: viewing })}
                />
            ) : (
                <div className="flex h-full flex-col gap-4 p-3 pb-24 md:p-6 md:pl-3">
                    {/* Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h1 className="text-2xl font-semibold text-[var(--ink)]">
                                Dental Cases
                            </h1>
                            <p className="text-sm text-[var(--ink-soft)]">
                                {list.total} total
                            </p>
                        </div>

                        <button
                            onClick={() => setModal({ type: 'create' })}
                            className="btn-primary"
                        >
                            <Plus className="h-4 w-4" />
                            Add Dental Case
                        </button>
                    </div>

                    {/* Table card */}
                    <div className="surface-card overflow-hidden">
                        <div className="border-b border-[var(--line)] p-4">
                            <div className="relative max-w-md">
                                <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[var(--ink-soft)]" />

                                <input
                                    value={search}
                                    onChange={(e) => {
                                        list.setSearch(e.target.value);
                                    }}
                                    placeholder="Search patient, phone, problem or diagnosis"
                                    className="field field-search"
                                />
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px]">
                                <thead className="border-b border-[var(--line)]">
                                    <tr>
                                        <th className="th">Patient</th>
                                        <th className="th">Case Date</th>
                                        <th className="th">Problem</th>
                                        <th className="th">Diagnosis</th>
                                        <th className="th text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[var(--line)]">
                                    {rows.map((c) => {
                                        const p = patientOf(c);

                                        return (
                                            <tr
                                                key={c.id}
                                                className="row-hover"
                                            >
                                                <td className="td">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-600/10 text-xs font-semibold text-teal-700 dark:text-teal-300">
                                                            {p?.first_name[0]}
                                                            {p?.last_name?.[0]}
                                                        </div>

                                                        <div>
                                                            <p className="font-medium">
                                                                {p
                                                                    ? fullName(
                                                                          p,
                                                                      )
                                                                    : 'Unknown patient'}
                                                            </p>
                                                            <p className="text-xs text-[var(--ink-soft)]">
                                                                {p?.phone}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="td whitespace-nowrap">
                                                    {formatDate(c.case_date)}
                                                </td>

                                                <td className="td max-w-[220px] truncate text-[var(--ink-soft)]">
                                                    {c.problem || '—'}
                                                </td>

                                                <td className="td max-w-[220px] truncate text-[var(--ink-soft)]">
                                                    {c.diagnosis || '—'}
                                                </td>

                                                <td className="td">
                                                    <div className="flex justify-end gap-1">
                                                        <button
                                                            onClick={() =>
                                                                setViewingId(
                                                                    c.id,
                                                                )
                                                            }
                                                            className="icon-btn"
                                                            aria-label="View"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </button>

                                                        <button
                                                            onClick={() =>
                                                                setModal({
                                                                    type: 'edit',
                                                                    item: c,
                                                                })
                                                            }
                                                            className="icon-btn"
                                                            aria-label="Edit"
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </button>

                                                        <button
                                                            onClick={() =>
                                                                setModal({
                                                                    type: 'delete',
                                                                    item: c,
                                                                })
                                                            }
                                                            className="icon-btn-danger"
                                                            aria-label="Delete"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}

                                    {rows.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={5}
                                                className="px-5 py-12 text-center text-sm text-[var(--ink-soft)]"
                                            >
                                                No dental cases found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex items-center justify-between border-t border-[var(--line)] px-5 py-3 text-sm text-[var(--ink-soft)]">
                            <span>
                                Page {current} of {totalPages}
                            </span>

                            <div className="flex gap-1">
                                <button
                                    onClick={() => list.visitPage(current - 1)}
                                    disabled={current === 1}
                                    className="icon-btn disabled:pointer-events-none disabled:opacity-40"
                                    aria-label="Previous page"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </button>

                                <button
                                    onClick={() => list.visitPage(current + 1)}
                                    disabled={current === totalPages}
                                    className="icon-btn disabled:pointer-events-none disabled:opacity-40"
                                    aria-label="Next page"
                                >
                                    <ChevronRight className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Popups (work from both the list and the details page) */}
            {modal?.type === 'create' && (
                <Create
                    patients={patients}
                    onSave={handleSave}
                    onClose={close}
                />
            )}

            {modal?.type === 'edit' && (
                <Edit
                    dentalCase={modal.item}
                    patients={patients}
                    onSave={handleSave}
                    onClose={close}
                />
            )}

            {modal?.type === 'delete' && (
                <ConfirmDelete
                    title="Delete Dental Case"
                    name={`${patientOf(modal.item) ? fullName(patientOf(modal.item)!) : 'Unknown patient'} — ${formatDate(modal.item.case_date)}`}
                    onConfirm={handleDelete}
                    onClose={close}
                />
            )}
        </>
    );
}
