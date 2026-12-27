import { Head, Link } from '@inertiajs/react';
import { CircleCheck } from 'lucide-react';
import PublicShell from '@/components/public-shell';
import { home } from '@/routes';

const messages = {
    journey: {
        title: 'We have your journey',
        text: 'Thank you. We will be in touch about your quotes using the details you gave us.',
    },
    operator: {
        title: 'Application received',
        text: 'Thank you. We have emailed you a link to upload your documents. We will call or email you within 2 business days.',
    },
};

export default function Received({ type }: { type: keyof typeof messages }) {
    const message = messages[type];

    return (
        <PublicShell>
            <Head title={message.title} />
            <div className="mx-auto max-w-lg space-y-4 px-5 py-20 text-center">
                <CircleCheck
                    className="mx-auto size-14 text-brand-orange"
                    aria-hidden
                />
                <h1 className="text-3xl font-bold tracking-tight">
                    {message.title}
                </h1>
                <p className="text-brand-navy/70">{message.text}</p>
                <Link
                    href={home()}
                    className="inline-block font-semibold underline underline-offset-4"
                >
                    Back to home
                </Link>
            </div>
        </PublicShell>
    );
}
