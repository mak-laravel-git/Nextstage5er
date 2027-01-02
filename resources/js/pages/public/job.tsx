import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import JourneyDetails, { pounds } from '@/components/journey-summary';
import type { JourneySummary } from '@/components/journey-summary';
import {
    TextAreaField,
    TextField,
    primaryButton,
} from '@/components/public-form';
import PublicNotice from '@/components/public-notice';
import PublicShell from '@/components/public-shell';
import { confirm, quote as sendQuote } from '@/routes/jobs';

type Quote = {
    price: string | null;
    vehicle: string | null;
    seats: number | null;
    note: string | null;
};

type Props = {
    token: string;
    open: boolean;
    journey: JourneySummary;
    notes: string | null;
    quote: Quote;
    accepted: boolean;
    confirmed: boolean;
};

export default function Job({
    token,
    open,
    journey,
    notes,
    quote,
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
                    ) : !open ? (
                        <PublicNotice title="This job is closed">
                            It is no longer open for quotes.
                        </PublicNotice>
                    ) : quote.price ? (
                        <PublicNotice title="Waiting for the customer">
                            The customer has your quote. You can still change it
                            below.
                        </PublicNotice>
                    ) : (
                        <PublicNotice title="New job near you">
                            Please check the journey, then send your quote.
                        </PublicNotice>
                    )}

                    {accepted && quote.price && (
                        <section className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-8">
                            <div>
                                <h2 className="text-sm text-brand-navy/70">
                                    Your quote
                                </h2>
                                <p className="text-2xl font-bold tabular-nums">
                                    {pounds(quote.price)}
                                </p>
                            </div>
                            {!confirmed && (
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
                    )}

                    <h2 className="text-xl font-bold">The journey</h2>
                    <JourneyDetails journey={journey} notes={notes} />

                    {open && <QuoteForm token={token} quote={quote} />}
                </div>
            </div>
        </PublicShell>
    );
}

function QuoteForm({ token, quote }: { token: string; quote: Quote }) {
    const form = useForm({
        price: quote.price ?? '',
        vehicle: quote.vehicle ?? '',
        seats: String(quote.seats ?? ''),
        note: quote.note ?? '',
    });

    const text = (name: keyof typeof form.data) => ({
        name,
        value: form.data[name],
        error: form.errors[name],
        onChange: (event: { target: { value: string } }) =>
            form.setData(name, event.target.value),
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post(sendQuote(token).url);
    }

    return (
        <form
            onSubmit={submit}
            className="space-y-5 rounded-2xl bg-white p-5 shadow-sm sm:p-8"
        >
            <h2 className="text-xl font-bold">Your quote</h2>
            <TextField
                label="Total price (£), driver included"
                type="number"
                inputMode="decimal"
                step="0.01"
                min={1}
                required
                {...text('price')}
            />
            <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                    label="Vehicle type"
                    placeholder="Coach, minibus"
                    maxLength={60}
                    required
                    {...text('vehicle')}
                />
                <TextField
                    label="Number of seats"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={1000}
                    required
                    {...text('seats')}
                />
            </div>
            <TextAreaField
                label="Note for the customer"
                optional
                maxLength={1000}
                hint={
                    <p className="text-sm text-brand-navy/70">
                        Please leave out phone numbers and email addresses. They
                        are hidden from the customer.
                    </p>
                }
                {...text('note')}
            />
            <button
                type="submit"
                className={`${primaryButton} w-full sm:w-auto`}
                disabled={form.processing}
            >
                {quote.price ? 'Change my quote' : 'Send my quote'}
            </button>
        </form>
    );
}
