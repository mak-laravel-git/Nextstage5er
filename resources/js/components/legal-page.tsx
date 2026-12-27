import { Head } from '@inertiajs/react';
import PublicShell from '@/components/public-shell';

/** Plain text page: a heading, a date and sections of short paragraphs. */
export default function LegalPage({
    title,
    sections,
}: {
    title: string;
    sections: { heading: string; text: string[] }[];
}) {
    return (
        <PublicShell>
            <Head title={title} />
            <article className="mx-auto max-w-2xl px-5 py-12">
                <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
                <p className="mt-2 text-sm text-brand-navy/70">
                    Last updated 27 December 2026
                </p>
                {sections.map((section) => (
                    <section key={section.heading} className="mt-8 space-y-3">
                        <h2 className="text-xl font-bold">{section.heading}</h2>
                        {section.text.map((text) => (
                            <p key={text} className="leading-relaxed">
                                {text}
                            </p>
                        ))}
                    </section>
                ))}
            </article>
        </PublicShell>
    );
}
