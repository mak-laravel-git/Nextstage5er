type Day = { date: string; total: number };

const format = (date: string) =>
    new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
    });

/** One bar per day; the latest day carries the accent. */
export default function SignupChart({ days }: { days: Day[] }) {
    const max = Math.max(1, ...days.map((day) => day.total));

    return (
        <figure>
            <div className="flex h-64 items-end gap-2 border-b" aria-hidden>
                {days.map((day, index) => (
                    <div
                        key={day.date}
                        title={`${format(day.date)}: ${day.total}`}
                        className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                    >
                        <span className="text-xs text-muted-foreground tabular-nums">
                            {day.total || ''}
                        </span>
                        <div
                            className={`w-full max-w-10 rounded-t-sm ${index === days.length - 1 ? 'bg-chart-1' : 'bg-chart-2'}`}
                            style={{ height: `${(day.total / max) * 85}%` }}
                        />
                    </div>
                ))}
            </div>
            <div
                className="mt-2 flex justify-between font-mono text-xs text-muted-foreground"
                aria-hidden
            >
                <span>{format(days[0].date)}</span>
                <span>{format(days[days.length - 1].date)}</span>
            </div>
            <figcaption className="sr-only">
                {days
                    .map((day) => `${format(day.date)}: ${day.total}`)
                    .join(', ')}
            </figcaption>
        </figure>
    );
}
