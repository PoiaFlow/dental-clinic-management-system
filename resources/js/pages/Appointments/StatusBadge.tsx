// src/pages/Appointments/StatusBadge.tsx

export const STATUSES = [
    'Scheduled',
    'Completed',
    'Cancelled',
    'No Show',
] as const;

type Status = (typeof STATUSES)[number];

interface StatusBadgeProps {
    status: Status;
}

const TONES: Record<Status, string> = {
    Scheduled: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
    Completed: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    Cancelled: 'bg-red-500/10 text-red-700 dark:text-red-300',
    'No Show': 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
};

export default function StatusBadge({ status }: StatusBadgeProps) {
    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${TONES[status]}`}
        >
            {status}
        </span>
    );
}
