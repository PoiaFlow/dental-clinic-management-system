// src/pages/TreatmentTypes/Index.tsx

import { useState } from 'react';
import type { ChangeEvent } from 'react';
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
import Create from './Create';
import Edit from './Edit';
import { formatMoney } from '../../lib/format';
import Show from './Show';

import type { TreatmentTypeFormData, TreatmentTypeSubmitData } from './Form';
import { useAdminList, type LaravelPaginator } from '@/hooks/use-admin-list';

// Treatment type interface
export interface TreatmentType extends TreatmentTypeFormData {
    id: number;
    default_cost: number;
}

// Modal state
type ModalState =
    | { type: 'create' }
    | { type: 'edit'; item: TreatmentType }
    | { type: 'show'; item: TreatmentType }
    | { type: 'delete'; item: TreatmentType }
    | null;

interface IndexProps {
    treatmentTypes: LaravelPaginator<TreatmentType>;
    filters: { search?: string };
}

export default function Index({ treatmentTypes, filters }: IndexProps) {
    const list = useAdminList(
        '/treatment-types',
        treatmentTypes,
        filters.search ?? '',
    );
    const items = list.rows;
    const [modal, setModal] = useState<ModalState>(null);

    const close = () => setModal(null);

    const totalPages = list.totalPages;
    const current = list.page;
    const rows = items;

    // Create / Update treatment type
    const handleSave = (data: TreatmentTypeSubmitData & { id?: number }) => {
        const payload = {
            name: data.name,
            default_cost: data.default_cost,
            description: data.description,
            notes: data.notes,
        };
        const options = { preserveScroll: true, onSuccess: close };
        if (data.id) {
            router.put(`/treatment-types/${data.id}`, payload, options);
        } else {
            router.post('/treatment-types', payload, options);
        }
    };

    // Delete treatment type
    const handleDelete = () => {
        if (modal?.type !== 'delete') return;

        router.delete(`/treatment-types/${modal.item.id}`, {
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
                        Treatment Types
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
                    Add Treatment Type
                </button>
            </div>

            {/* Table card */}
            <div className="surface-card overflow-hidden">
                <div className="border-b border-[var(--line)] p-4">
                    <div className="relative max-w-sm">
                        <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[var(--ink-soft)]" />

                        <input
                            value={list.search}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => {
                                list.setSearch(e.target.value);
                            }}
                            placeholder="Search by name"
                            className="field field-search"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px]">
                        <thead className="border-b border-[var(--line)]">
                            <tr>
                                <th className="th">Name</th>
                                <th className="th">Default Cost</th>
                                <th className="th">Description</th>
                                <th className="th text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[var(--line)]">
                            {rows.map((t) => (
                                <tr key={t.id} className="row-hover">
                                    <td className="td font-medium">{t.name}</td>

                                    <td className="td tabular-nums">
                                        {formatMoney(t.default_cost)}
                                    </td>

                                    <td className="td max-w-xs truncate text-[var(--ink-soft)]">
                                        {t.description || '—'}
                                    </td>

                                    <td className="td">
                                        <div className="flex justify-end gap-1">
                                            <button
                                                onClick={() =>
                                                    setModal({
                                                        type: 'show',
                                                        item: t,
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
                                                        item: t,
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
                                                        item: t,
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
                            ))}

                            {rows.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className="px-5 py-12 text-center text-sm text-[var(--ink-soft)]"
                                    >
                                        No treatment types found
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
                <Create onSave={handleSave} onClose={close} />
            )}

            {modal?.type === 'edit' && (
                <Edit
                    treatmentType={modal.item}
                    onSave={handleSave}
                    onClose={close}
                />
            )}

            {modal?.type === 'show' && (
                <Show
                    treatmentType={modal.item}
                    onClose={close}
                    onEdit={() => setModal({ type: 'edit', item: modal.item })}
                />
            )}

            {modal?.type === 'delete' && (
                <ConfirmDelete
                    title="Delete Treatment Type"
                    name={modal.item.name}
                    onConfirm={handleDelete}
                    onClose={close}
                />
            )}
        </div>
    );
}
