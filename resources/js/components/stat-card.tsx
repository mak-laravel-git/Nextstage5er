export default function StatCard({
    label,
    value,
    context,
}: {
    label: string;
    value: number | string;
    context: string;
}) {
    return (
        <div className="bg-card p-5">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-2 text-3xl font-medium tabular-nums">{value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{context}</p>
        </div>
    );
}
