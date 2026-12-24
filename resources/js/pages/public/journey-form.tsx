import { Head, useForm } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import PostcodeField from '@/components/postcode-field';
import {
    SelectField,
    TextAreaField,
    TextField,
    primaryButton,
    secondaryButton,
} from '@/components/public-form';
import PublicShell from '@/components/public-shell';
import { check, store } from '@/routes/quotes';

type Stop = {
    key: number;
    address: string;
    postcode: string;
};

type Props = {
    reasons: { value: string; label: string }[];
    reason: string;
    maxStops: number;
};

const stepNames = ['Journey', 'Your details', 'Check and send'];

export default function JourneyForm({ reasons, reason, maxStops }: Props) {
    const [step, setStep] = useState(0);
    const [towns, setTowns] = useState<Record<string, string | null>>({});
    const form = useForm({
        trip_type: 'one_way',
        pickup_address: '',
        pickup_postcode: '',
        destination_address: '',
        destination_postcode: '',
        stops: [] as Stop[],
        departs_date: '',
        departs_time: '',
        returns_date: '',
        returns_time: '',
        passengers: '',
        hand_luggage: '',
        medium_cases: '',
        large_cases: '',
        reason,
        notes: '',
        name: '',
        email: '',
        phone: '',
    });
    const { data, setData, processing } = form;
    const errors = form.errors as Record<string, string | undefined>;
    const isReturn = data.trip_type === 'return';
    const today = new Date().toLocaleDateString('en-CA');

    function goTo(next: number) {
        setStep(next);
        window.scrollTo({ top: 0 });
    }

    function submit(event: FormEvent) {
        event.preventDefault();

        if (step === 2) {
            form.post(store().url, {
                preserveState: 'errors',
                // Send the customer back to the step that needs fixing.
                onError: (failed) =>
                    goTo(
                        Object.keys(failed).some(
                            (key) => !['name', 'email', 'phone'].includes(key),
                        )
                            ? 0
                            : 1,
                    ),
            });

            return;
        }

        form.post(
            check({ query: { step: step === 0 ? 'journey' : 'contact' } }).url,
            {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => goTo(step + 1),
            },
        );
    }

    function updateStop(index: number, changes: Partial<Stop>) {
        setData(
            'stops',
            data.stops.map((stop, i) =>
                i === index ? { ...stop, ...changes } : stop,
            ),
        );
    }

    function moveStop(index: number, by: number) {
        const stops = [...data.stops];
        [stops[index], stops[index + by]] = [stops[index + by], stops[index]];
        setData('stops', stops);
        form.clearErrors();
    }

    const rememberTown = (postcode: string, town: string | null) =>
        setTowns((current) => ({ ...current, [postcode]: town }));

    const place = (address: string, postcode: string) => {
        const town = towns[postcode.replace(/\s/g, '').toUpperCase()];

        return `${address}, ${postcode.toUpperCase()}${town ? ` (${town})` : ''}`;
    };

    const onFound = (found: { postcode: string; town: string | null }) =>
        rememberTown(found.postcode.replace(/\s/g, ''), found.town);

    const when = (date: string, time: string) =>
        `${new Date(`${date}T00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} at ${time}`;

    const summary: [string, string][] = [
        ['Trip', isReturn ? 'Return' : 'One way'],
        ['Pick-up', place(data.pickup_address, data.pickup_postcode)],
        ...data.stops.map((stop, index): [string, string] => [
            `Stop ${index + 1}`,
            place(stop.address, stop.postcode),
        ]),
        [
            'Destination',
            place(data.destination_address, data.destination_postcode),
        ],
        ['Setting off', when(data.departs_date, data.departs_time)],
        ...(isReturn
            ? [
                  ['Return', when(data.returns_date, data.returns_time)] as [
                      string,
                      string,
                  ],
              ]
            : []),
        ['Passengers', data.passengers],
        [
            'Luggage',
            `${data.hand_luggage || 0} hand, ${data.medium_cases || 0} medium, ${data.large_cases || 0} large`,
        ],
        [
            'Reason',
            reasons.find(({ value }) => value === data.reason)?.label ?? '',
        ],
        ['Additional information', data.notes || 'None'],
        ['Name', data.name],
        ['Email', data.email],
        ['Phone', data.phone || 'Not given'],
    ];

    const text = (name: Exclude<keyof typeof data, 'stops'>) => ({
        name,
        value: data[name],
        error: errors[name],
        onChange: (event: { target: { value: string } }) =>
            setData(name, event.target.value),
    });

    return (
        <PublicShell>
            <Head title="Get quotes" />

            <div className="bg-brand-mist">
                <div className="mx-auto max-w-3xl px-4 py-10 sm:px-5">
                    <h1 className="text-3xl font-bold tracking-tight">
                        Get coach and minibus quotes
                    </h1>

                    <ol className="mt-6 grid grid-cols-3 gap-2">
                        {stepNames.map((label, index) => (
                            <li
                                key={label}
                                aria-current={
                                    index === step ? 'step' : undefined
                                }
                                className={`border-t-4 pt-2 text-sm font-semibold ${index <= step ? 'border-brand-orange' : 'border-brand-navy/15 text-brand-navy/50'}`}
                            >
                                {index + 1}. {label}
                            </li>
                        ))}
                    </ol>

                    <form
                        onSubmit={submit}
                        className="mt-6 space-y-8 rounded-2xl bg-white p-5 shadow-sm sm:p-8"
                    >
                        {Object.keys(errors).length > 0 && (
                            <p
                                role="alert"
                                className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                            >
                                Please check the highlighted fields
                            </p>
                        )}

                        {step === 0 && (
                            <>
                                <fieldset className="grid grid-cols-2 gap-1 rounded-xl bg-brand-mist p-1">
                                    <legend className="sr-only">
                                        One way or return
                                    </legend>
                                    {[
                                        ['one_way', 'One way'],
                                        ['return', 'Return'],
                                    ].map(([value, label]) => (
                                        <label
                                            key={value}
                                            className={`cursor-pointer rounded-lg py-2.5 text-center font-semibold has-focus-visible:outline-3 has-focus-visible:outline-brand-orange ${data.trip_type === value ? 'bg-brand-navy text-white' : ''}`}
                                        >
                                            <input
                                                type="radio"
                                                name="trip_type"
                                                value={value}
                                                checked={
                                                    data.trip_type === value
                                                }
                                                onChange={() =>
                                                    setData('trip_type', value)
                                                }
                                                className="sr-only"
                                            />
                                            {label}
                                        </label>
                                    ))}
                                </fieldset>

                                <Place title="Pick-up">
                                    <TextField
                                        label="Full address"
                                        autoComplete="off"
                                        maxLength={255}
                                        required
                                        {...text('pickup_address')}
                                    />
                                    <PostcodeField
                                        name="pickup_postcode"
                                        value={data.pickup_postcode}
                                        error={errors.pickup_postcode}
                                        onChange={(value) =>
                                            setData('pickup_postcode', value)
                                        }
                                        onFound={onFound}
                                    />
                                </Place>

                                {data.stops.map((stop, index) => (
                                    <Place
                                        key={stop.key}
                                        title={`Stop ${index + 1}`}
                                        actions={
                                            <>
                                                <IconButton
                                                    label={`Move stop ${index + 1} up`}
                                                    disabled={index === 0}
                                                    onClick={() =>
                                                        moveStop(index, -1)
                                                    }
                                                >
                                                    <ArrowUp />
                                                </IconButton>
                                                <IconButton
                                                    label={`Move stop ${index + 1} down`}
                                                    disabled={
                                                        index ===
                                                        data.stops.length - 1
                                                    }
                                                    onClick={() =>
                                                        moveStop(index, 1)
                                                    }
                                                >
                                                    <ArrowDown />
                                                </IconButton>
                                                <IconButton
                                                    label={`Remove stop ${index + 1}`}
                                                    onClick={() => {
                                                        setData(
                                                            'stops',
                                                            data.stops.filter(
                                                                (_, i) =>
                                                                    i !== index,
                                                            ),
                                                        );
                                                        form.clearErrors();
                                                    }}
                                                >
                                                    <Trash2 />
                                                </IconButton>
                                            </>
                                        }
                                    >
                                        <TextField
                                            label="Full address"
                                            name={`stops.${index}.address`}
                                            value={stop.address}
                                            error={
                                                errors[`stops.${index}.address`]
                                            }
                                            maxLength={255}
                                            required
                                            onChange={(event) =>
                                                updateStop(index, {
                                                    address: event.target.value,
                                                })
                                            }
                                        />
                                        <PostcodeField
                                            name={`stops.${index}.postcode`}
                                            value={stop.postcode}
                                            error={
                                                errors[
                                                    `stops.${index}.postcode`
                                                ]
                                            }
                                            onChange={(postcode) =>
                                                updateStop(index, { postcode })
                                            }
                                            onFound={onFound}
                                        />
                                    </Place>
                                ))}

                                {data.stops.length < maxStops && (
                                    <button
                                        type="button"
                                        className={`${secondaryButton} flex items-center gap-2`}
                                        onClick={() =>
                                            setData('stops', [
                                                ...data.stops,
                                                {
                                                    key: Date.now(),
                                                    address: '',
                                                    postcode: '',
                                                },
                                            ])
                                        }
                                    >
                                        <Plus className="size-4" aria-hidden />
                                        Add a stop on the way
                                    </button>
                                )}

                                <Place title="Destination">
                                    <TextField
                                        label="Full address"
                                        autoComplete="off"
                                        maxLength={255}
                                        required
                                        {...text('destination_address')}
                                    />
                                    <PostcodeField
                                        name="destination_postcode"
                                        value={data.destination_postcode}
                                        error={errors.destination_postcode}
                                        onChange={(value) =>
                                            setData(
                                                'destination_postcode',
                                                value,
                                            )
                                        }
                                        onFound={onFound}
                                    />
                                </Place>

                                <div className="grid grid-cols-2 gap-4">
                                    <TextField
                                        label="Date"
                                        type="date"
                                        min={today}
                                        required
                                        {...text('departs_date')}
                                    />
                                    <TextField
                                        label="Time"
                                        type="time"
                                        required
                                        {...text('departs_time')}
                                    />
                                    {isReturn && (
                                        <>
                                            <TextField
                                                label="Return date"
                                                type="date"
                                                min={data.departs_date || today}
                                                required
                                                {...text('returns_date')}
                                            />
                                            <TextField
                                                label="Return time"
                                                type="time"
                                                required
                                                {...text('returns_time')}
                                            />
                                        </>
                                    )}
                                </div>

                                <TextField
                                    label="Number of passengers"
                                    type="number"
                                    inputMode="numeric"
                                    min={1}
                                    max={1000}
                                    required
                                    className="max-w-56"
                                    {...text('passengers')}
                                />

                                <fieldset>
                                    <legend className="mb-3 font-semibold">
                                        Luggage
                                    </legend>
                                    <div className="grid grid-cols-3 items-end gap-3">
                                        {(
                                            [
                                                [
                                                    'hand_luggage',
                                                    'Hand luggage (10kg)',
                                                ],
                                                [
                                                    'medium_cases',
                                                    'Medium cases (15kg)',
                                                ],
                                                [
                                                    'large_cases',
                                                    'Large cases (20kg+)',
                                                ],
                                            ] as const
                                        ).map(([name, label]) => (
                                            <TextField
                                                key={name}
                                                label={label}
                                                type="number"
                                                inputMode="numeric"
                                                min={0}
                                                max={1000}
                                                placeholder="0"
                                                {...text(name)}
                                            />
                                        ))}
                                    </div>
                                </fieldset>

                                <SelectField
                                    label="Reason for travel"
                                    required
                                    {...text('reason')}
                                >
                                    <option value="" disabled>
                                        Choose one
                                    </option>
                                    {reasons.map(({ value, label }) => (
                                        <option key={value} value={value}>
                                            {label}
                                        </option>
                                    ))}
                                </SelectField>

                                <TextAreaField
                                    label="Additional information"
                                    optional
                                    maxLength={2000}
                                    placeholder="Wheelchair access, food and drink on the coach, anything else"
                                    {...text('notes')}
                                />
                            </>
                        )}

                        {step === 1 && (
                            <div className="space-y-5">
                                <TextField
                                    label="Name"
                                    autoComplete="name"
                                    required
                                    {...text('name')}
                                />
                                <TextField
                                    label="Email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    {...text('email')}
                                />
                                <TextField
                                    label="Phone"
                                    type="tel"
                                    autoComplete="tel"
                                    optional
                                    {...text('phone')}
                                />
                                <p className="text-sm text-brand-navy/70">
                                    Operators do not see these details until you
                                    have paid a deposit
                                </p>
                            </div>
                        )}

                        {step === 2 && (
                            <dl className="divide-y divide-brand-navy/10">
                                {summary.map(([label, value]) => (
                                    <div
                                        key={label}
                                        className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[12rem_minmax(0,1fr)]"
                                    >
                                        <dt className="text-sm text-brand-navy/60">
                                            {label}
                                        </dt>
                                        <dd className="font-medium break-words whitespace-pre-line">
                                            {value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        )}

                        {step === 2 && (
                            <p className="rounded-lg bg-brand-mist px-4 py-3 text-sm font-medium">
                                All quotes include a driver
                            </p>
                        )}

                        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                            {step > 0 ? (
                                <button
                                    type="button"
                                    className={secondaryButton}
                                    onClick={() => goTo(step - 1)}
                                >
                                    Back
                                </button>
                            ) : (
                                <span />
                            )}
                            <button
                                type="submit"
                                className={primaryButton}
                                disabled={processing}
                            >
                                {step === 2 ? 'Send my journey' : 'Continue'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </PublicShell>
    );
}

function Place({
    title,
    actions,
    children,
}: {
    title: string;
    actions?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <fieldset>
            <div className="mb-3 flex items-center justify-between">
                <legend className="float-left font-semibold">{title}</legend>
                <div className="flex gap-1">{actions}</div>
            </div>
            <div className="grid gap-4 sm:grid-cols-[1fr_12rem] sm:items-start">
                {children}
            </div>
        </fieldset>
    );
}

function IconButton({
    label,
    ...props
}: { label: string } & React.ComponentProps<'button'>) {
    return (
        <button
            type="button"
            aria-label={label}
            className="rounded-md p-2 hover:bg-brand-navy/5 disabled:opacity-30 [&_svg]:size-4"
            {...props}
        />
    );
}
