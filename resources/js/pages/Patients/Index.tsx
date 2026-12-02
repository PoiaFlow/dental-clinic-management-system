// src/pages/patients/Index.tsx
import { useState } from 'react';
import { router } from '@inertiajs/react';

interface Patient {
    id: number;
    first_name: string;
    last_name: string | null;
    gender: string;
    date_of_birth: string | null;
    phone: string;
    address: string;
    appointments: AppointmentRecord[];
    dental_cases: DentalCaseRecord[];
}

interface AppointmentRecord {
    id: number;
    patient_id: number;
    start_at: string;
    end_at: string;
    status: string;
}

interface DentalCaseRecord {
    id: number;
    patient_id: number;
    case_date: string;
    problem_description: string;
    diagnosis: string;
    notes: string;
    tooth_treatments: Array<{
        id: number;
        dental_case_id: number;
        tooth_number: number;
        cost: number;
        discount: number;
        status: string;
        treatment_type?: { name: string };
    }>;
    extra_charges: ExtraCharge[];
    payments: Array<{
        id: number;
        dental_case_id: number;
        amount: number;
        payment_date: string;
        status: string;
        refunds: Refund[];
    }>;
}

type PatientDraft = Pick<
    Patient,
    | 'first_name'
    | 'last_name'
    | 'gender'
    | 'date_of_birth'
    | 'phone'
    | 'address'
> & { id?: number };

interface DentalCase {
    id: number;
    patient_id: number;
    case_date: string;
    problem: string;
    diagnosis: string;
}

interface Appointment {
    id: number;
    patient_id: number;
    starts_at: string;
    ends_at: string;
    status: 'Scheduled' | 'Completed' | 'Cancelled' | 'No Show';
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

type ModalState =
    | { type: 'form'; item?: Patient }
    | { type: 'delete'; item: Patient }
    | null;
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
import PatientForm from './PatientForm';
import Show from './Show';
import { useAdminList, type LaravelPaginator } from '@/hooks/use-admin-list';

interface IndexProps {
    patients: LaravelPaginator<Patient>;
    filters: { search?: string };
}

export default function Index({ patients: paginator, filters }: IndexProps) {
    const list = useAdminList('/patients', paginator, filters.search ?? '');
    const patients = list.rows;
    const search = list.search;
    const [viewingId, setViewingId] = useState<number | null>(null); // details page
    const [modal, setModal] = useState<ModalState>(null); // { type: "form" | "delete", item? }
    const close = () => setModal(null);

    const totalPages = list.totalPages;
    const current = list.page;
    const rows = patients;

    const handleSave = (data: PatientDraft) => {
        const payload = {
            first_name: data.first_name,
            last_name: data.last_name,
            gender: data.gender,
            date_of_birth: data.date_of_birth,
            phone: data.phone,
            address: data.address,
        };
        const options = { preserveScroll: true, onSuccess: close };
        if (data.id) router.put(`/patients/${data.id}`, payload, options);
        else router.post('/patients', payload, options);
    };

    const handleDelete = () => {
        const target = modal as Extract<ModalState, { type: 'delete' }>;
        router.delete(`/patients/${target.item.id}`, {
            preserveScroll: true,
            onSuccess: close,
        });
    };

    // Related records for the details page
    const viewing = patients.find((p) => p.id === viewingId);
    const viewingCases: DentalCase[] = viewing
        ? viewing.dental_cases.map((c) => ({
              id: c.id,
              patient_id: c.patient_id,
              case_date: c.case_date,
              problem: c.problem_description,
              diagnosis: c.diagnosis,
          }))
        : [];
    const viewingAppointments: Appointment[] = viewing
        ? viewing.appointments.map((a) => ({
              id: a.id,
              patient_id: a.patient_id,
              starts_at: a.start_at,
              ends_at: a.end_at,
              status: ((
                  {
                      scheduled: 'Scheduled',
                      completed: 'Completed',
                      cancelled: 'Cancelled',
                      no_show: 'No Show',
                  } as Record<string, Appointment['status']>
              )[a.status] ?? a.status) as Appointment['status'],
          }))
        : [];
    const viewingTreatments: Treatment[] = viewing
        ? viewing.dental_cases.flatMap((c) =>
              c.tooth_treatments.map((t) => ({
                  ...t,
                  treatment_name: t.treatment_type?.name ?? 'Unknown treatment',
                  status: ((
                      {
                          planned: 'Planned',
                          in_progress: 'In Progress',
                          completed: 'Completed',
                          cancelled: 'Cancelled',
                      } as Record<string, Treatment['status']>
                  )[t.status] ?? t.status) as Treatment['status'],
              })),
          )
        : [];
    const viewingExtraCharges: ExtraCharge[] = viewing
        ? viewing.dental_cases.flatMap((c) => c.extra_charges)
        : [];
    const viewingPayments: Payment[] = viewing
        ? viewing.dental_cases.flatMap((c) =>
              c.payments.map((p) => ({
                  ...p,
                  paid_at: p.payment_date,
                  status: (p.status === 'voided'
                      ? 'Voided'
                      : 'Recorded') as Payment['status'],
                  refunds: p.refunds,
              })),
          )
        : [];

    return (
        <>
            {viewing ? (
                <Show
                    patient={{
                        ...viewing,
                        last_name: viewing.last_name ?? '',
                        dob: viewing.date_of_birth ?? '',
                    }}
                    appointments={viewingAppointments}
                    dentalCases={viewingCases}
                    treatments={viewingTreatments}
                    extraCharges={viewingExtraCharges}
                    payments={viewingPayments}
                    onBack={() => setViewingId(null)}
                    onEdit={() => setModal({ type: 'form', item: viewing })}
                />
            ) : (
                <div className="flex flex-col gap-4 p-3 pb-24 md:p-6 md:pl-3">
                    {/* Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h1 className="text-2xl font-semibold text-[var(--ink)]">
                                Patients
                            </h1>
                            <p className="text-sm text-[var(--ink-soft)]">
                                {list.total} total
                            </p>
                        </div>
                        <button
                            onClick={() => setModal({ type: 'form' })}
                            className="btn-primary"
                        >
                            <Plus className="h-4 w-4" /> Add Patient
                        </button>
                    </div>

                    {/* Table card */}
                    <div className="surface-card overflow-hidden">
                        <div className="border-b border-[var(--line)] p-4">
                            <div className="relative max-w-sm">
                                <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[var(--ink-soft)]" />
                                <input
                                    value={search}
                                    onChange={(e) => {
                                        list.setSearch(e.target.value);
                                    }}
                                    placeholder="Search by name or phone"
                                    className="field field-search"
                                />
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[640px]">
                                <thead className="border-b border-[var(--line)]">
                                    <tr>
                                        <th className="th">Patient</th>
                                        <th className="th">Phone</th>
                                        <th className="th">Gender</th>
                                        <th className="th">Date of Birth</th>
                                        <th className="th text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--line)]">
                                    {rows.map((p) => (
                                        <tr key={p.id} className="row-hover">
                                            <td className="td">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-600/10 text-xs font-semibold text-teal-700 dark:text-teal-300">
                                                        {p.first_name[0]}
                                                        {p.last_name?.[0]}
                                                    </div>
                                                    <span className="font-medium">
                                                        {p.first_name}{' '}
                                                        {p.last_name ?? ''}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="td">
                                                {p.phone || '—'}
                                            </td>
                                            <td className="td">
                                                {p.gender || '—'}
                                            </td>
                                            <td className="td">
                                                {p.date_of_birth
                                                    ? formatDate(
                                                          p.date_of_birth,
                                                      )
                                                    : '—'}
                                            </td>
                                            <td className="td">
                                                <div className="flex justify-end gap-1">
                                                    <button
                                                        onClick={() =>
                                                            setViewingId(p.id)
                                                        }
                                                        className="icon-btn"
                                                        aria-label="View"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            setModal({
                                                                type: 'form',
                                                                item: p,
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
                                                                item: p,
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
                                                colSpan={5}
                                                className="px-5 py-12 text-center text-sm text-[var(--ink-soft)]"
                                            >
                                                No patients found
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
            {modal?.type === 'form' && (
                <PatientForm
                    patient={
                        modal.item
                            ? {
                                  ...modal.item,
                                  last_name: modal.item.last_name ?? '',
                                  date_of_birth: modal.item.date_of_birth ?? '',
                              }
                            : undefined
                    }
                    onSave={handleSave}
                    onClose={close}
                />
            )}
            {modal?.type === 'delete' && (
                <ConfirmDelete
                    title="Delete Patient"
                    name={`${modal.item.first_name} ${modal.item.last_name ?? ''}`}
                    onConfirm={handleDelete}
                    onClose={close}
                />
            )}
        </>
    );
}
