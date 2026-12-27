import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import ConfirmDelete from '@/components/admin/confirm-delete';
import Field, { textarea } from '@/components/admin/field';
import InputError from '@/components/input-error';
import { pounds } from '@/components/journey-summary';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { store } from '@/routes/admin/journeys/quotes';
import { destroy } from '@/routes/admin/quotes';

export type Quote = {
    id: number;
    price: string | null;
    vehicle: string | null;
    seats: number | null;
    note: string | null;
    accepted_at: string | null;
    confirmed_at: string | null;
    operator: { id: number; company_name: string };
};

export default function JourneyQuotes({
    journeyId,
    quotes,
    operators,
    bookingUrl,
}: {
    journeyId: number;
    quotes: Quote[];
    operators: { id: number; company_name: string }[];
    bookingUrl: string;
}) {
    const form = useForm({
        operator_id: '',
        price: '',
        vehicle: '',
        seats: '',
        note: '',
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post(store(journeyId).url, {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    }

    return (
        <section className="rounded-xl border bg-card">
            <div className="border-b p-4 md:px-6">
                <h2 className="font-medium">Quotes</h2>
                <p className="text-sm text-muted-foreground">
                    New journeys go to up to 10 approved operators within 50
                    miles. The customer compares the quotes here:{' '}
                    <a
                        href={bookingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="break-all text-foreground underline underline-offset-4"
                    >
                        {bookingUrl}
                    </a>
                </p>
            </div>
            <ul className="divide-y border-b">
                {quotes.map((quote) => (
                    <li
                        key={quote.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm md:px-6"
                    >
                        <div className="min-w-0">
                            <p className="font-medium">
                                {[
                                    quote.operator.company_name,
                                    quote.price && pounds(quote.price),
                                    quote.vehicle,
                                    quote.seats && `${quote.seats} seats`,
                                ]
                                    .filter(Boolean)
                                    .join(', ')}
                            </p>
                            <p className="text-muted-foreground">
                                {quote.confirmed_at
                                    ? 'Confirmed by the operator'
                                    : quote.accepted_at
                                      ? 'Accepted, waiting for the operator'
                                      : quote.price
                                        ? 'Waiting for the customer'
                                        : 'Job sent, no quote yet'}
                            </p>
                        </div>
                        <ConfirmDelete
                            title={`Remove the quote from ${quote.operator.company_name}?`}
                            url={destroy(quote.id).url}
                        />
                    </li>
                ))}
                {quotes.length === 0 && (
                    <li className="px-4 py-6 text-sm text-muted-foreground md:px-6">
                        No quotes yet
                    </li>
                )}
            </ul>
            <form
                onSubmit={submit}
                className="grid gap-5 p-4 md:grid-cols-2 md:p-6"
            >
                <div className="grid content-start gap-2">
                    <Label htmlFor="operator_id">Operator</Label>
                    <select
                        id="operator_id"
                        className={`${textarea} bg-card`}
                        value={form.data.operator_id}
                        onChange={(event) =>
                            form.setData('operator_id', event.target.value)
                        }
                    >
                        <option value="">Choose an approved operator</option>
                        {operators.map((operator) => (
                            <option key={operator.id} value={operator.id}>
                                {operator.company_name}
                            </option>
                        ))}
                    </select>
                    <InputError message={form.errors.operator_id} />
                </div>
                <Field
                    label="Price (£), or leave empty to ask the operator"
                    name="price"
                    type="number"
                    step="0.01"
                    min="1"
                    value={form.data.price}
                    error={form.errors.price}
                    onValue={(value) => form.setData('price', value)}
                />
                <Field
                    label="Vehicle type (optional)"
                    name="vehicle"
                    value={form.data.vehicle}
                    error={form.errors.vehicle}
                    onValue={(value) => form.setData('vehicle', value)}
                />
                <Field
                    label="Number of seats (optional)"
                    name="seats"
                    type="number"
                    min="1"
                    value={form.data.seats}
                    error={form.errors.seats}
                    onValue={(value) => form.setData('seats', value)}
                />
                <Field
                    label="Note for the customer (optional)"
                    name="note"
                    multiline
                    className="md:col-span-2"
                    value={form.data.note}
                    error={form.errors.note}
                    onValue={(value) => form.setData('note', value)}
                />
                <Button
                    type="submit"
                    disabled={form.processing}
                    className="justify-self-start"
                >
                    {form.data.price ? 'Add quote' : 'Send the job'}
                </Button>
            </form>
        </section>
    );
}
