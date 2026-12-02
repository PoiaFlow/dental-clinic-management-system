// src/pages/Appointments/Index.tsx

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
import { dateTimeLocal, formatDateTime } from '../../lib/format';
import Create from './Create';
import Edit from './Edit';
import Show from './Show';
import StatusBadge from './StatusBadge';
import type { AppointmentSubmitData } from './Form';
import { STATUSES } from './StatusBadge';
import { useAdminList, type LaravelPaginator } from '@/hooks/use-admin-list';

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
    patient: Patient;
}

type ModalState =
    | null
    | { type: 'create' }
    | { type: 'edit'; item: Appointment }
    | { type: 'show'; item: Appointment }
    | { type: 'delete'; item: Appointment };

const fullName = (p: Patient): string =>
    `${p.first_name} ${p.last_name ?? ''}`.trim();

type AppointmentRecord = Omit<
    Appointment,
    'starts_at' | 'ends_at' | 'status'
> & {
    start_at: string;
    end_at: string;
    status: string;
};

interface IndexProps {
    appointments: LaravelPaginator<AppointmentRecord>;
    patients: Patient[];
    filters: { search?: string };
}

const statusLabels: Record<string, (typeof STATUSES)[number]> = {
    scheduled: 'Scheduled',
    completed: 'Completed',
    cancelled: 'Cancelled',
    no_show: 'No Show',
};

export default function Index({ appointments, patients, filters }: IndexProps) {
    const list = useAdminList(
        '/appointments',
        appointments,
        filters.search ?? '',
    );
    const items = list.rows.map((appointment) => ({
        ...appointment,
        starts_at: dateTimeLocal(appointment.start_at),
        ends_at: dateTimeLocal(appointment.end_at),
        status: statusLabels[appointment.status] ?? appointment.status,
    }));
    const search = list.search;
    const [modal, setModal] = useState<ModalState>(null);

    const close = (): void => setModal(null);

    const patientOf = (appointment: Appointment): Patient =>
        appointment.patient;
    const totalPages = list.totalPages;
    const current = list.page;
    const rows = items;

    const handleSave = (
        data: AppointmentSubmitData & { id?: number },
    ): void => {
        const payload = {
            patient_id: data.patient_id,
            start_at: data.starts_at,
            end_at: data.ends_at,
            status: data.status.toLowerCase().replace(' ', '_'),
            notes: data.notes,
        };
        const options = { preserveScroll: true, onSuccess: close };
        if (data.id) {
            router.put(`/appointments/${data.id}`, payload, options);
        } else {
            router.post('/appointments', payload, options);
        }
    };

    const handleDelete = (): void => {
        if (modal?.type !== 'delete') return;

        router.delete(`/appointments/${modal.item.id}`, {
            preserveScroll: true,
            onSuccess: close,
        });
    };

    return (
        <div className="flex flex-col gap-4 p-3 pb-24 md:p-6 md:pl-3">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold text-[var(--ink)]">
                        Appointments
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
                    Add Appointment
                </button>
            </div>

            {/* Table card */}
            <div className="surface-card overflow-hidden">
                <div className="border-b border-[var(--line)] p-4">
                    <div className="relative max-w-sm">
                        <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[var(--ink-soft)]" />

                        <input
                            value={search}
                            onChange={(
                                e: React.ChangeEvent<HTMLInputElement>,
                            ) => {
                                list.setSearch(e.target.value);
                            }}
                            placeholder="Search by patient name or phone"
                            className="field field-search"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[820px]">
                        <thead className="border-b border-[var(--line)]">
                            <tr>
                                <th className="th">Patient</th>
                                <th className="th">Phone</th>
                                <th className="th">Start</th>
                                <th className="th">End</th>
                                <th className="th">Status</th>
                                <th className="th text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[var(--line)]">
                            {rows.map((appointment) => {
                                const patient = patientOf(appointment);

                                return (
                                    <tr
                                        key={appointment.id}
                                        className="row-hover"
                                    >
                                        <td className="td">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-600/10 text-xs font-semibold text-teal-700 dark:text-teal-300">
                                                    {patient.first_name[0]}
                                                    {patient.last_name?.[0]}
                                                </div>

                                                <span className="font-medium">
                                                    {fullName(patient)}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="td whitespace-nowrap">
                                            {patient.phone}
                                        </td>

                                        <td className="td whitespace-nowrap">
                                            {formatDateTime(
                                                appointment.starts_at,
                                            )}
                                        </td>

                                        <td className="td whitespace-nowrap text-[var(--ink-soft)]">
                                            {formatDateTime(
                                                appointment.ends_at,
                                            )}
                                        </td>

                                        <td className="td">
                                            <StatusBadge
                                                status={appointment.status}
                                            />
                                        </td>

                                        <td className="td">
                                            <div className="flex justify-end gap-1">
                                                <button
                                                    onClick={() =>
                                                        setModal({
                                                            type: 'show',
                                                            item: appointment,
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
                                                            item: appointment,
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
                                                            item: appointment,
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
                                        colSpan={6}
                                        className="px-5 py-12 text-center text-sm text-[var(--ink-soft)]"
                                    >
                                        No appointments found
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
                    patients={patients}
                    onSave={handleSave}
                    onClose={close}
                />
            )}

            {modal?.type === 'edit' && (
                <Edit
                    appointment={modal.item}
                    patients={patients}
                    onSave={handleSave}
                    onClose={close}
                />
            )}

            {modal?.type === 'show' && (
                <Show
                    appointment={modal.item}
                    patient={patientOf(modal.item)}
                    onClose={close}
                    onEdit={() =>
                        setModal({
                            type: 'edit',
                            item: modal.item,
                        })
                    }
                />
            )}

            {modal?.type === 'delete' && (
                <ConfirmDelete
                    title="Delete Appointment"
                    name={`${fullName(patientOf(modal.item))} — ${formatDateTime(
                        modal.item.starts_at,
                    )}`}
                    onConfirm={handleDelete}
                    onClose={close}
                />
            )}
        </div>
    );
}
