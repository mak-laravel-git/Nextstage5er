export type OperatorStatus = 'pending' | 'approved' | 'rejected';

const styles: Record<OperatorStatus, string> = {
    pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    approved: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    rejected: 'bg-red-500/15 text-red-700 dark:text-red-300',
};

export default function StatusBadge({ status }: { status: OperatorStatus }) {
    return (
        <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${styles[status]}`}
        >
            {status}
        </span>
    );
}
