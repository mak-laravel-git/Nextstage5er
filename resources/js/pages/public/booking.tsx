import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import JourneyDetails, { pounds } from '@/components/journey-summary';
import type { JourneySummary } from '@/components/journey-summary';
import { primaryButton } from '@/components/public-form';
import PublicNotice from '@/components/public-notice';
import PublicShell from '@/components/public-shell';
import { accept } from '@/routes/bookings';

type Quote = {
    id: number;
    price: string;
    vehicle: string | null;
    seats: number | null;
    note: string | null;
    accepted: boolean;
    confirmed: boolean;
};

type Props = {
    token: string;
    journey: JourneySummary;
    past: boolean;
    quotes: Quote[];
};

export default function Booking({ token, journey, past, quotes }: Props) {
    const { errors } = usePage().props;
    const [busy, setBusy] = useState(false);
    const accepted = quotes.find((quote) => quote.accepted);
    const shown = accepted ? [accepted] : quotes;

    return (
        <PublicShell>
            <Head title={accepted ? 'Your booking' : 'Your quotes'} />
            <div className="bg-brand-mist">
                <div className="mx-auto max-w-2xl space-y-6 px-4 py-10 sm:px-5">
                    <h1 className="text-3xl font-bold tracking-tight">
                        {accepted ? 'Your booking' : 'Your quotes'}
                    </h1>

                    {accepted?.confirmed && (
                        <PublicNotice done title="Your booking is confirmed">
                            The operator has confirmed your journey.
                        </PublicNotice>
                    )}
                    {accepted && !accepted.confirmed && (
                        <PublicNotice title="Waiting for the operator">
                            You have accepted this quote. We will let you know
                            as soon as the operator confirms.
                        </PublicNotice>
                    )}
                    {quotes.length === 0 && (
                        <PublicNotice title="No quotes yet">
                            We have your journey. Your quotes will appear on
                            this page, and we will email you.
                        </PublicNotice>
                    )}

                    <InputError message={errors.quote} />

                    {shown.map((quote, i) => (
                        <section
                            key={quote.id}
                            className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-8"
                        >
                            <div className="min-w-0">
                                <h2 className="text-sm text-brand-navy/70">
                                    {accepted
                                        ? 'Accepted quote'
                                        : `Quote ${i + 1}`}
                                </h2>
                                <p className="text-2xl font-bold tabular-nums">
                                    {pounds(quote.price)}
                                </p>
                                {(quote.vehicle || quote.seats) && (
                                    <p className="mt-1 font-medium">
                                        {[
                                            quote.vehicle,
                                            quote.seats &&
                                                `${quote.seats} seats`,
                                        ]
                                            .filter(Boolean)
                                            .join(', ')}
                                    </p>
                                )}
                                {quote.note && (
                                    <p className="mt-1 break-words whitespace-pre-line text-brand-navy/75">
                                        {quote.note}
                                    </p>
                                )}
                            </div>
                            {!accepted && !past && (
                                <button
                                    type="button"
                                    className={primaryButton}
                                    disabled={busy}
                                    aria-label={`Accept quote ${i + 1}, ${pounds(quote.price)}`}
                                    onClick={() =>
                                        router.post(
                                            accept({ journey: token, quote })
                                                .url,
                                            {},
                                            {
                                                onStart: () => setBusy(true),
                                                onFinish: () => setBusy(false),
                                            },
                                        )
                                    }
                                >
                                    Accept
                                </button>
                            )}
                        </section>
                    ))}

                    <h2 className="text-xl font-bold">Your journey</h2>
                    <JourneyDetails journey={journey} />
                </div>
            </div>
        </PublicShell>
    );
}
