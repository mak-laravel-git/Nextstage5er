import { Head, router, usePage } from '@inertiajs/react';
import { CircleCheck } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { primaryButton } from '@/components/public-form';
import PublicNotice from '@/components/public-notice';
import PublicShell from '@/components/public-shell';
import { send, store } from '@/routes/operators/documents';

type OperatorDocument = {
    type: string;
    label: string;
    optional: boolean;
    file: string | null;
};

type Props = {
    token: string;
    company: string;
    documents: OperatorDocument[];
    sent: boolean;
    open: boolean;
};

export default function OperatorDocuments({
    token,
    company,
    documents,
    sent,
    open,
}: Props) {
    const { errors } = usePage().props;
    // The document being uploaded, or 'send'. Also says which row an error belongs to.
    const [current, setCurrent] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const ready = documents.every((item) => item.optional || item.file);

    function post(name: string, url: string, data: { file?: File }) {
        router.post(url, data, {
            preserveScroll: true,
            forceFormData: true,
            onStart: () => {
                setCurrent(name);
                setBusy(true);
            },
            onFinish: () => setBusy(false),
        });
    }

    return (
        <PublicShell>
            <Head title="Your documents" />
            <div className="bg-brand-mist">
                <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-5">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Your documents
                        </h1>
                        <p className="mt-2 text-brand-navy/75">
                            {company}. PDF, Word, JPG or PNG, up to 10 MB each.
                        </p>
                    </div>

                    {sent && (
                        <PublicNotice
                            done
                            title="Thank you for submitting your documents"
                        >
                            Our team is reviewing them and we&apos;ll get back
                            to you as soon as possible.
                        </PublicNotice>
                    )}
                    {!sent && !open && (
                        <PublicNotice title="This page is closed">
                            Documents can no longer be changed here. Please
                            contact us if something is missing.
                        </PublicNotice>
                    )}

                    <ul className="divide-y divide-brand-navy/10 rounded-2xl bg-white px-5 shadow-sm sm:px-8">
                        {documents.map((item) => (
                            <li
                                key={item.type}
                                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="min-w-0">
                                    <p className="font-semibold">
                                        {item.label}
                                        {item.optional && (
                                            <span className="font-normal text-brand-navy/70">
                                                {' '}
                                                (optional)
                                            </span>
                                        )}
                                    </p>
                                    {item.file && (
                                        <p className="mt-1 flex items-center gap-1.5 text-sm text-emerald-700">
                                            <CircleCheck
                                                className="size-4 shrink-0"
                                                aria-hidden
                                            />
                                            <span className="min-w-0 break-all">
                                                {item.file}
                                            </span>
                                        </p>
                                    )}
                                    {current === item.type && (
                                        <InputError message={errors.file} />
                                    )}
                                </div>
                                {open && (
                                    <label
                                        className={`shrink-0 cursor-pointer self-start rounded-lg border-2 border-brand-navy/25 px-5 py-2 font-semibold transition-colors focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-brand-orange hover:bg-brand-navy/5 sm:self-auto ${busy ? 'pointer-events-none opacity-60' : ''}`}
                                    >
                                        {busy && current === item.type
                                            ? 'Uploading...'
                                            : item.file
                                              ? 'Replace'
                                              : 'Upload'}
                                        <input
                                            type="file"
                                            className="sr-only"
                                            aria-label={`${item.file ? 'Replace' : 'Upload'}: ${item.label}`}
                                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                            disabled={busy}
                                            onChange={(event) => {
                                                const file =
                                                    event.target.files?.[0];
                                                if (file) {
                                                    post(
                                                        item.type,
                                                        store({
                                                            operator: token,
                                                            type: item.type,
                                                        }).url,
                                                        { file },
                                                    );
                                                }
                                                event.target.value = '';
                                            }}
                                        />
                                    </label>
                                )}
                            </li>
                        ))}
                    </ul>

                    {open && !sent && (
                        <div className="space-y-2">
                            <button
                                type="button"
                                className={`${primaryButton} w-full sm:w-auto`}
                                disabled={!ready || busy}
                                onClick={() =>
                                    post('send', send(token).url, {})
                                }
                            >
                                Send documents
                            </button>
                            {!ready && (
                                <p className="text-sm text-brand-navy/75">
                                    Add every document that is not optional,
                                    then send them.
                                </p>
                            )}
                            <InputError message={errors.send} />
                        </div>
                    )}
                </div>
            </div>
        </PublicShell>
    );
}
