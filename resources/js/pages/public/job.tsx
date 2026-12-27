import { Head, useForm } from '@inertiajs/react';
import JourneyDetails, { pounds } from '@/components/journey-summary';
import type { JourneySummary } from '@/components/journey-summary';
import { primaryButton } from '@/components/public-form';
import PublicNotice from '@/components/public-notice';
import PublicShell from '@/components/public-shell';
import { confirm } from '@/routes/jobs';

type Props = {
    token: string;
    journey: JourneySummary;
    notes: string | null;
    price: string;
    accepted: boolean;
    confirmed: boolean;
};

export default function Job({
    token,
    journey,
    notes,
    price,
    accepted,
    confirmed,
}: Props) {
    const { post, processing } = useForm({});

    return (
        <PublicShell>
            <Head title="Your job" />
            <div className="bg-brand-mist">
                <div className="mx-auto max-w-2xl space-y-6 px-4 py-10 sm:px-5">
                    <h1 className="text-3xl font-bold tracking-tight">
                        Your job
                    </h1>

                    {confirmed ? (
                        <PublicNotice done title="Booking confirmed">
                            We have told the customer. Thank you.
                        </PublicNotice>
                    ) : accepted ? (
                        <PublicNotice title="Your quote has been accepted">
                            Please check the job below, then confirm the
                            booking.
                        </PublicNotice>
                    ) : (
                        <PublicNotice title="Waiting for the customer">
                            The customer has not accepted this quote yet.
                        </PublicNotice>
                    )}

                    <section className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-8">
                        <div>
                            <h2 className="text-sm text-brand-navy/70">
                                Your quote
                            </h2>
                            <p className="text-2xl font-bold tabular-nums">
                                {pounds(price)}
                            </p>
                        </div>
                        {accepted && !confirmed && (
                            <button
                                type="button"
                                className={primaryButton}
                                disabled={processing}
                                onClick={() => post(confirm(token).url)}
                            >
                                Confirm booking
                            </button>
                        )}
                    </section>

                    <h2 className="text-xl font-bold">The journey</h2>
                    <JourneyDetails journey={journey} notes={notes} />
                </div>
            </div>
        </PublicShell>
    );
}
