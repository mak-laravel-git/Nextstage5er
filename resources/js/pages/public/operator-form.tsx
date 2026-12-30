import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import PostcodeField from '@/components/postcode-field';
import {
    TextAreaField,
    TextField,
    primaryButton,
} from '@/components/public-form';
import PublicShell from '@/components/public-shell';
import SeoHead from '@/components/seo-head';
import { terms } from '@/routes';
import { store } from '@/routes/operators';

export default function OperatorForm() {
    const form = useForm({
        company_name: '',
        contact_name: '',
        email: '',
        phone: '',
        fleet_size: '',
        base_postcode: '',
        about: '',
    });
    const { data, setData, errors, processing } = form;

    const text = (name: keyof typeof data) => ({
        name,
        value: data[name],
        error: errors[name],
        onChange: (event: { target: { value: string } }) =>
            setData(name, event.target.value),
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post(store().url);
    }

    return (
        <PublicShell>
            <SeoHead />

            <div className="bg-brand-mist">
                <div className="mx-auto max-w-2xl px-4 py-10 sm:px-5">
                    <h1 className="text-3xl font-bold tracking-tight">
                        Join as an operator
                    </h1>
                    <p className="mt-2 text-brand-navy/75">
                        We call or email you within 2 business days for the
                        remaining details
                    </p>

                    <form
                        onSubmit={submit}
                        className="mt-6 space-y-5 rounded-2xl bg-white p-5 shadow-sm sm:p-8"
                    >
                        <TextField
                            label="Company name"
                            autoComplete="organization"
                            required
                            {...text('company_name')}
                        />
                        <TextField
                            label="Contact name"
                            autoComplete="name"
                            required
                            {...text('contact_name')}
                        />
                        <div className="grid gap-5 sm:grid-cols-2">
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
                                required
                                {...text('phone')}
                            />
                        </div>
                        <div className="grid gap-5 sm:grid-cols-2 sm:items-start">
                            <TextField
                                label="Fleet size"
                                type="number"
                                inputMode="numeric"
                                min={1}
                                max={2000}
                                required
                                {...text('fleet_size')}
                            />
                            <PostcodeField
                                label="Base postcode"
                                name="base_postcode"
                                value={data.base_postcode}
                                error={errors.base_postcode}
                                onChange={(value) =>
                                    setData('base_postcode', value)
                                }
                            />
                        </div>
                        <TextAreaField
                            label="Tell us more"
                            optional
                            maxLength={2000}
                            {...text('about')}
                        />
                        <p className="text-sm text-brand-navy/70">
                            By sending this form you agree to our{' '}
                            <a
                                href={terms().url}
                                target="_blank"
                                rel="noreferrer"
                                className="underline underline-offset-4"
                            >
                                terms and conditions
                            </a>
                            .
                        </p>
                        <button
                            type="submit"
                            className={`${primaryButton} w-full sm:w-auto`}
                            disabled={processing}
                        >
                            Send application
                        </button>
                    </form>
                </div>
            </div>
        </PublicShell>
    );
}
