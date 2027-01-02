import { Head, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';
import ConfirmDelete from '@/components/admin/confirm-delete';
import Field, { textarea } from '@/components/admin/field';
import JourneyQuotes from '@/components/admin/journey-quotes';
import type { Quote } from '@/components/admin/journey-quotes';
import InputError from '@/components/input-error';
import PageContainer from '@/components/page-container';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { destroy, index, update } from '@/routes/admin/journeys';

const keys = [
    'trip_type',
    'pickup_address',
    'pickup_postcode',
    'destination_address',
    'destination_postcode',
    'departs_date',
    'departs_time',
    'returns_date',
    'returns_time',
    'passengers',
    'hand_luggage',
    'medium_cases',
    'large_cases',
    'reason',
    'notes',
    'name',
    'email',
    'phone',
] as const;

type Key = (typeof keys)[number];

type Journey = {
    id: number;
    no_marketing: boolean;
    stops: { address: string; postcode: string; town: string | null }[];
} & Record<Key, string | number | null>;

type Props = {
    journey: Journey;
    reasons: { value: string; label: string }[];
    quotes: Quote[];
    operators: { id: number; company_name: string }[];
    bookingUrl: string;
};

export default function JourneyEdit({
    journey,
    reasons,
    quotes,
    operators,
    bookingUrl,
}: Props) {
    const form = useForm({
        ...(Object.fromEntries(
            keys.map((key) => [key, String(journey[key] ?? '')]),
        ) as Record<Key, string>),
        stops: journey.stops.map(({ address, postcode }) => ({
            address,
            postcode,
        })),
    });
    const errors = form.errors as Record<string, string | undefined>;

    const field = (name: Key) => ({
        name,
        value: form.data[name],
        error: errors[name],
        onValue: (value: string) => form.setData(name, value),
    });

    const setStop = (
        i: number,
        changes: { address?: string; postcode?: string },
    ) =>
        form.setData(
            'stops',
            form.data.stops.map((stop, n) =>
                n === i ? { ...stop, ...changes } : stop,
            ),
        );

    function submit(event: FormEvent) {
        event.preventDefault();
        form.put(update(journey.id).url, { preserveScroll: true });
    }

    const select = (name: Key, label: string, options: [string, string][]) => (
        <div className="grid content-start gap-2">
            <Label htmlFor={name}>{label}</Label>
            <select
                id={name}
                className={`${textarea} bg-card`}
                value={form.data[name]}
                onChange={(event) => form.setData(name, event.target.value)}
            >
                {options.map(([value, text]) => (
                    <option key={value} value={value}>
                        {text}
                    </option>
                ))}
            </select>
            <InputError message={errors[name]} />
        </div>
    );

    return (
        <>
            <Head title={`Journey ${journey.id}`} />
            <PageContainer
                title={`Journey ${journey.id}`}
                description={`Sent by ${journey.name}. Marketing emails: ${journey.no_marketing ? 'no' : 'yes'}`}
                actions={
                    <ConfirmDelete
                        title={`Remove journey ${journey.id}?`}
                        url={destroy(journey.id).url}
                    />
                }
            >
                <form
                    onSubmit={submit}
                    className="grid gap-5 rounded-xl border bg-card p-6 md:grid-cols-2"
                >
                    {select('trip_type', 'Trip', [
                        ['one_way', 'One way'],
                        ['return', 'Return'],
                    ])}
                    {select(
                        'reason',
                        'Reason for travel',
                        reasons.map((r) => [r.value, r.label]),
                    )}
                    <Field
                        label="Pick-up address"
                        {...field('pickup_address')}
                    />
                    <Field
                        label="Pick-up postcode"
                        {...field('pickup_postcode')}
                    />
                    {form.data.stops.map((stop, i) => (
                        <div
                            key={i}
                            className="grid items-end gap-5 md:col-span-2 md:grid-cols-[1fr_1fr_auto]"
                        >
                            <Field
                                label={`Stop ${i + 1} address`}
                                name={`stops.${i}.address`}
                                value={stop.address}
                                error={errors[`stops.${i}.address`]}
                                onValue={(address) => setStop(i, { address })}
                            />
                            <Field
                                label={`Stop ${i + 1} postcode`}
                                name={`stops.${i}.postcode`}
                                value={stop.postcode}
                                error={errors[`stops.${i}.postcode`]}
                                onValue={(postcode) => setStop(i, { postcode })}
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Remove stop ${i + 1}`}
                                onClick={() =>
                                    form.setData(
                                        'stops',
                                        form.data.stops.filter(
                                            (_, n) => n !== i,
                                        ),
                                    )
                                }
                            >
                                <Trash2 />
                            </Button>
                        </div>
                    ))}
                    <Field
                        label="Destination address"
                        {...field('destination_address')}
                    />
                    <Field
                        label="Destination postcode"
                        {...field('destination_postcode')}
                    />
                    <Field
                        label="Date"
                        type="date"
                        {...field('departs_date')}
                    />
                    <Field
                        label="Time"
                        type="time"
                        {...field('departs_time')}
                    />
                    {form.data.trip_type === 'return' && (
                        <>
                            <Field
                                label="Return date"
                                type="date"
                                {...field('returns_date')}
                            />
                            <Field
                                label="Return time"
                                type="time"
                                {...field('returns_time')}
                            />
                        </>
                    )}
                    <Field
                        label="Passengers"
                        type="number"
                        {...field('passengers')}
                    />
                    <Field
                        label="Hand luggage (10kg)"
                        type="number"
                        {...field('hand_luggage')}
                    />
                    <Field
                        label="Medium cases (15kg)"
                        type="number"
                        {...field('medium_cases')}
                    />
                    <Field
                        label="Large cases (20kg+)"
                        type="number"
                        {...field('large_cases')}
                    />
                    <Field
                        label="Additional information"
                        multiline
                        className="md:col-span-2"
                        {...field('notes')}
                    />
                    <Field label="Name" {...field('name')} />
                    <Field label="Email" type="email" {...field('email')} />
                    <Field label="Phone" {...field('phone')} />
                    <Button
                        type="submit"
                        disabled={form.processing}
                        className="justify-self-start md:col-start-1"
                    >
                        Save changes
                    </Button>
                </form>
                <JourneyQuotes
                    journeyId={journey.id}
                    quotes={quotes}
                    operators={operators}
                    bookingUrl={bookingUrl}
                />
            </PageContainer>
        </>
    );
}

JourneyEdit.layout = {
    breadcrumbs: [{ title: 'Journeys', href: index() }],
};
