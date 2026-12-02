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
import StatusBadge from './StatusBadge';
import type { ToothTreatmentInput as TreatmentInput } from './Form';
import { useAdminList, type LaravelPaginator } from '@/hooks/use-admin-list';

type TreatmentStatus = 'Planned' | 'In Progress' | 'Completed' | 'Cancelled';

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

interface TreatmentType {
    id: number;
    name: string;
    default_cost: number;
}

interface ToothTreatment {
    id: number;
    dental_case_id: number;
    tooth_number: number;
    treatment_type_id: number;
    cost: number;
    discount: number;
    status: TreatmentStatus;
    notes: string;
    dental_case: DentalCase;
    treatment_type: TreatmentType;
}

type ToothTreatmentInput = TreatmentInput & { id?: number };

interface CaseOption {
    id: number;
    label: string;
}

type ModalState =
    | { type: 'create' }
    | { type: 'edit'; item: ToothTreatment }
    | { type: 'show'; item: ToothTreatment }
    | { type: 'delete'; item: ToothTreatment }
    | null;

const fullName = (patient: Patient): string =>
    `${patient.first_name} ${patient.last_name ?? ''}`.trim();

interface IndexProps {
    toothTreatments: LaravelPaginator<ToothTreatment>;
    dentalCases: DentalCase[];
    treatmentTypes: TreatmentType[];
    filters: { search?: string };
}

export default function Index({
    toothTreatments,
    dentalCases,
    treatmentTypes,
    filters,
}: IndexProps) {
    const list = useAdminList(
        '/case-tooth-treatments',
        toothTreatments,
        filters.search ?? '',
    );
    const statusLabels: Record<string, TreatmentStatus> = {
        planned: 'Planned',
        in_progress: 'In Progress',
        completed: 'Completed',
        cancelled: 'Cancelled',
    };
    const items = list.rows.map((item) => ({
        ...item,
        status: statusLabels[item.status] ?? 'Planned',
    }));
    const search = list.search;
    const [modal, setModal] = useState<ModalState>(null);

    const close = (): void => setModal(null);

    // Look up related records for a row.
    const caseOf = (treatment: ToothTreatment): DentalCase =>
        treatment.dental_case;
    const patientOf = (treatment: ToothTreatment): Patient =>
        treatment.dental_case.patient;
    const typeOf = (treatment: ToothTreatment): TreatmentType =>
        treatment.treatment_type;

    // Options for the Dental Case select in the form.
    const caseOptions: CaseOption[] = dentalCases.map((dentalCase) => {
        const patient = dentalCase.patient;
        return {
            id: dentalCase.id,
            label: `${fullName(patient)} — ${formatDate(dentalCase.case_date)}`,
        };
    });

    const totalPages = list.totalPages;
    const current = list.page;
    const rows = items;

    const handleSave = (data: ToothTreatmentInput): void => {
        const { id, ...values } = data;
        const payload = {
            ...values,
            status: values.status.toLowerCase().replace(' ', '_'),
        };
        const options = { preserveScroll: true, onSuccess: close };
        if (id) router.put(`/case-tooth-treatments/${id}`, payload, options);
        else router.post('/case-tooth-treatments', payload, options);
    };

    const handleDelete = (): void => {
        if (modal?.type !== 'delete') return;

        router.delete(`/case-tooth-treatments/${modal.item.id}`, {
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
                        Tooth Treatments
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
                    Add Tooth Treatment
                </button>
            </div>

            {/* Table card */}
            <div className="surface-card overflow-hidden">
                <div className="border-b border-[var(--line)] p-4">
                    <div className="relative max-w-md">
                        <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[var(--ink-soft)]" />

                        <input
                            value={search}
                            onChange={(
                                e: React.ChangeEvent<HTMLInputElement>,
                            ) => {
                                list.setSearch(e.target.value);
                            }}
                            placeholder="Search patient, phone, tooth or treatment"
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
                                <th className="th">Tooth</th>
                                <th className="th">Treatment</th>
                                <th className="th">Cost</th>
                                <th className="th">Discount</th>
                                <th className="th">Status</th>
                                <th className="th text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[var(--line)]">
                            {rows.map((treatment) => {
                                const patient = patientOf(treatment);

                                return (
                                    <tr
                                        key={treatment.id}
                                        className="row-hover"
                                    >
                                        <td className="td">
                                            <p className="font-medium">
                                                {fullName(patient)}
                                            </p>
                                            <p className="text-xs text-[var(--ink-soft)]">
                                                {patient.phone}
                                            </p>
                                        </td>

                                        <td className="td whitespace-nowrap">
                                            {formatDate(
                                                caseOf(treatment).case_date,
                                            )}
                                        </td>

                                        <td className="td">
                                            <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-[var(--hover)] px-2 text-xs font-semibold">
                                                {treatment.tooth_number}
                                            </span>
                                        </td>

                                        <td className="td">
                                            {typeOf(treatment).name}
                                        </td>

                                        <td className="td whitespace-nowrap tabular-nums">
                                            {formatMoney(treatment.cost)}
                                        </td>

                                        <td className="td whitespace-nowrap text-[var(--ink-soft)] tabular-nums">
                                            {formatMoney(treatment.discount)}
                                        </td>

                                        <td className="td">
                                            <StatusBadge
                                                status={treatment.status}
                                            />
                                        </td>

                                        <td className="td">
                                            <div className="flex justify-end gap-1">
                                                <button
                                                    onClick={() =>
                                                        setModal({
                                                            type: 'show',
                                                            item: treatment,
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
                                                            item: treatment,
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
                                                            item: treatment,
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
                                        No tooth treatments found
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
                    treatmentTypes={treatmentTypes}
                    onSave={(data) => handleSave(data)}
                    onClose={close}
                />
            )}

            {modal?.type === 'edit' && (
                <Edit
                    toothTreatment={modal.item}
                    caseOptions={caseOptions}
                    treatmentTypes={treatmentTypes}
                    onSave={handleSave}
                    onClose={close}
                />
            )}

            {modal?.type === 'show' && (
                <Show
                    toothTreatment={modal.item}
                    patient={patientOf(modal.item)}
                    dentalCase={caseOf(modal.item)}
                    treatmentType={typeOf(modal.item)}
                    onClose={close}
                    onEdit={() => setModal({ type: 'edit', item: modal.item })}
                />
            )}

            {modal?.type === 'delete' && (
                <ConfirmDelete
                    title="Delete Tooth Treatment"
                    name={`Tooth ${modal.item.tooth_number} — ${typeOf(modal.item).name}`}
                    onConfirm={handleDelete}
                    onClose={close}
                />
            )}
        </div>
    );
}
