export type JourneySummary = {
    pickup: string;
    stops: string[];
    destination: string;
    departs: string;
    returns: string | null;
    passengers: number;
    luggage: string;
    reason: string;
};

export const pounds = (price: string) =>
    new Intl.NumberFormat('en-GB', {
        style: 'currency',
        currency: 'GBP',
    }).format(Number(price));

/** The journey as the customer and the operator see it, without contact details. */
export default function JourneyDetails({
    journey,
    notes,
}: {
    journey: JourneySummary;
    notes?: string | null;
}) {
    const rows: [string, string | null | undefined][] = [
        ['Pick-up', journey.pickup],
        ['Stops', journey.stops.join('; ')],
        ['Destination', journey.destination],
        ['Setting off', journey.departs],
        ['Coming back', journey.returns],
        ['Passengers', String(journey.passengers)],
        ['Luggage', journey.luggage],
        ['Reason for travel', journey.reason],
        ['Additional information', notes],
    ];

    return (
        <dl className="divide-y divide-brand-navy/10 rounded-2xl bg-white px-5 shadow-sm sm:px-8">
            {rows
                .filter(([, value]) => value)
                .map(([label, value]) => (
                    <div
                        key={label}
                        className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]"
                    >
                        <dt className="text-sm text-brand-navy/70">{label}</dt>
                        <dd className="font-medium break-words whitespace-pre-line">
                            {value}
                        </dd>
                    </div>
                ))}
        </dl>
    );
}
