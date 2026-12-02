// src/pages/ExtraCharges/Index.tsx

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
import { formatDate, formatMoney } from '../../lib/format';
import Create from './Create';
import Edit from './Edit';
import Show from './Show';
import { useAdminList, type LaravelPaginator } from '@/hooks/use-admin-list';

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
    patient: Patient;
}

interface ExtraCharge {
    id: number;
    dental_case_id: number;
    description: string;
    quantity: number;
    unit_cost: number;
    charge_date: string;
    notes: string;
    dental_case: DentalCase;
}

type ExtraChargeInput = Omit<ExtraCharge, 'id' | 'dental_case'> & {
    id?: number;
};

interface CaseOption {
    id: number;
    label: string;
}

type ModalState =
    | { type: 'create' }
    | { type: 'edit'; item: ExtraCharge }
    | { type: 'show'; item: ExtraCharge }
    | { type: 'delete'; item: ExtraCharge }
    | null;

const fullName = (p: Patient): string =>
    `${p.first_name} ${p.last_name ?? ''}`.trim();

interface IndexProps {
    extraCharges: LaravelPaginator<ExtraCharge>;
    dentalCases: DentalCase[];
    filters: { search?: string };
}

export default function Index({
    extraCharges,
    dentalCases,
    filters,
}: IndexProps) {
    const list = useAdminList(
        '/case-extra-charges',
        extraCharges,
        filters.search ?? '',
    );
    const items = list.rows;
    const search = list.search;
    const [modal, setModal] = useState<ModalState>(null);

    const close = (): void => setModal(null);

    // Case dropdown options
    const caseOptions: CaseOption[] = dentalCases.map((c) => ({
        id: c.id,
        label: `${fullName(c.patient)} — ${formatDate(c.case_date)}`,
    }));

    const totalPages = list.totalPages;
    const current = list.page;
    const rows = items;

    // Save (Create / Edit)
    const handleSave = (data: ExtraChargeInput): void => {
        const { id, ...payload } = data;
        const options = { preserveScroll: true, onSuccess: close };
        if (id) router.put(`/case-extra-charges/${id}`, payload, options);
        else router.post('/case-extra-charges', payload, options);
    };

    // Delete
    const handleDelete = (): void => {
        if (modal?.type !== 'delete') return;

        router.delete(`/case-extra-charges/${modal.item.id}`, {
            preserveScroll: true,
            onSuccess: close,
        });
    };

    return (
        <div className="flex h-full flex-col gap-4 p-3 pb-24 md:p-6 md:pl-3">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold text-[var(--ink)]">
                        Extra Charges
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
                    Add Extra Charge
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
                            placeholder="Search description, patient or phone"
                            className="field field-search"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px]">
                        <thead className="border-b border-[var(--line)]">
                            <tr>
                                <th className="th">Patient</th>
                                <th className="th">Case</th>
                                <th className="th">Description</th>
                                <th className="th">Qty</th>
                                <th className="th">Unit Cost</th>
                                <th className="th">Total</th>
                                <th className="th">Charge Date</th>
                                <th className="th text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[var(--line)]">
                            {rows.map((c) => {
                                const p = c.dental_case.patient;

                                return (
                                    <tr key={c.id} className="row-hover">
                                        <td className="td">
                                            <p className="font-medium">
                                                {fullName(p)}
                                            </p>

                                            <p className="text-xs text-[var(--ink-soft)]">
                                                {p.phone}
                                            </p>
                                        </td>

                                        <td className="td whitespace-nowrap">
                                            {formatDate(
                                                c.dental_case.case_date,
                                            )}
                                        </td>

                                        <td className="td max-w-[220px] truncate">
                                            {c.description}
                                        </td>

                                        <td className="td tabular-nums">
                                            {c.quantity}
                                        </td>

                                        <td className="td whitespace-nowrap text-[var(--ink-soft)] tabular-nums">
                                            {formatMoney(c.unit_cost)}
                                        </td>

                                        <td className="td font-medium whitespace-nowrap tabular-nums">
                                            {formatMoney(
                                                c.quantity * c.unit_cost,
                                            )}
                                        </td>

                                        <td className="td whitespace-nowrap">
                                            {formatDate(c.charge_date)}
                                        </td>

                                        <td className="td">
                                            <div className="flex justify-end gap-1">
                                                <button
                                                    onClick={() =>
                                                        setModal({
                                                            type: 'show',
                                                            item: c,
                                                        })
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
                                        colSpan={8}
                                        className="px-5 py-12 text-center text-sm text-[var(--ink-soft)]"
                                    >
                                        No extra charges found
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

            {/* Popups */}

            {modal?.type === 'create' && (
                <Create
                    caseOptions={caseOptions}
                    onSave={handleSave}
                    onClose={close}
                />
            )}

            {modal?.type === 'edit' && (
                <Edit
                    extraCharge={modal.item}
                    caseOptions={caseOptions}
                    onSave={handleSave}
                    onClose={close}
                />
            )}

            {modal?.type === 'show' && (
                <Show
                    extraCharge={modal.item}
                    patient={modal.item.dental_case.patient}
                    dentalCase={modal.item.dental_case}
                    onClose={close}
                    onEdit={() => setModal({ type: 'edit', item: modal.item })}
                />
            )}

            {modal?.type === 'delete' && (
                <ConfirmDelete
                    title="Delete Extra Charge"
                    name={modal.item.description}
                    onConfirm={handleDelete}
                    onClose={close}
                />
            )}
        </div>
    );
}
