import { Head, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import Field from '@/components/admin/field';
import PageContainer from '@/components/page-container';
import { Button } from '@/components/ui/button';
import { edit, update } from '@/routes/admin/seo';

type Page = {
    key: string;
    label: string;
    url: string;
    title: string;
    description: string;
    default_title: string;
    default_description: string;
};

type Texts = { title: string; description: string };

/** Google cuts longer texts off, so the admin sees the length while typing. */
const TITLE_LENGTH = 60;
const DESCRIPTION_LENGTH = 160;

function Length({ text, best }: { text: string; best: number }) {
    return (
        <p
            className={`text-xs ${text.length > best ? 'text-destructive' : 'text-muted-foreground'}`}
        >
            {text.length} of {best} characters
            {text.length > best && '. Google may cut this off.'}
        </p>
    );
}

export default function SeoSettings({
    pages,
    googleVerification,
    sitemapUrl,
}: {
    pages: Page[];
    googleVerification: string;
    sitemapUrl: string;
}) {
    const { name } = usePage().props;
    const form = useForm({
        google_verification: googleVerification,
        pages: Object.fromEntries(
            pages.map(({ key, title, description }) => [
                key,
                { title, description },
            ]),
        ) as Record<string, Texts>,
    });
    const errors = form.errors as Record<string, string | undefined>;

    const change = (key: string, texts: Partial<Texts>) =>
        form.setData('pages', {
            ...form.data.pages,
            [key]: { ...form.data.pages[key], ...texts },
        });

    const save = (event: FormEvent) => {
        event.preventDefault();
        form.submit(update(), { preserveScroll: true });
    };

    return (
        <>
            <Head title="SEO" />

            <PageContainer
                title="SEO"
                description="What Google and link previews show for each public page. Leave a box empty to use the standard text."
            >
                <form
                    onSubmit={save}
                    className="divide-y rounded-xl border bg-card"
                >
                    {pages.map((page) => {
                        const texts = form.data.pages[page.key];
                        const base = texts.title.trim() || page.default_title;
                        const title = base.includes(name)
                            ? base
                            : `${base} - ${name}`;
                        const description =
                            texts.description.trim() ||
                            page.default_description;

                        return (
                            <section
                                key={page.key}
                                className="grid gap-6 p-6 lg:grid-cols-2 lg:gap-10"
                            >
                                <div className="space-y-4">
                                    <h2 className="text-sm font-medium">
                                        {page.label}
                                    </h2>
                                    <div className="space-y-1">
                                        <Field
                                            label="Meta title"
                                            name={`${page.key}_title`}
                                            value={texts.title}
                                            onValue={(value) =>
                                                change(page.key, {
                                                    title: value,
                                                })
                                            }
                                            error={
                                                errors[
                                                    `pages.${page.key}.title`
                                                ]
                                            }
                                            placeholder={page.default_title}
                                            maxLength={70}
                                        />
                                        <Length
                                            text={title}
                                            best={TITLE_LENGTH}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Field
                                            multiline
                                            label="Meta description"
                                            name={`${page.key}_description`}
                                            value={texts.description}
                                            onValue={(value) =>
                                                change(page.key, {
                                                    description: value,
                                                })
                                            }
                                            error={
                                                errors[
                                                    `pages.${page.key}.description`
                                                ]
                                            }
                                        />
                                        <Length
                                            text={description}
                                            best={DESCRIPTION_LENGTH}
                                        />
                                    </div>
                                </div>

                                <div className="min-w-0 space-y-2">
                                    <p className="text-sm text-muted-foreground">
                                        Preview in Google
                                    </p>
                                    <div className="space-y-1 rounded-lg border p-4 break-words">
                                        <p className="text-xs text-muted-foreground">
                                            {page.url}
                                        </p>
                                        <p className="text-lg leading-snug text-blue-700 dark:text-blue-400">
                                            {title}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {description}
                                        </p>
                                    </div>
                                </div>
                            </section>
                        );
                    })}

                    <section className="grid gap-6 p-6 lg:grid-cols-2 lg:gap-10">
                        <Field
                            label="Google Search Console code"
                            name="google_verification"
                            value={form.data.google_verification}
                            onValue={(value) =>
                                form.setData('google_verification', value)
                            }
                            error={errors.google_verification}
                        />
                        <p className="min-w-0 text-sm break-words text-muted-foreground">
                            In Google Search Console choose the HTML tag method
                            and paste the tag here. After that, submit this
                            sitemap there: {sitemapUrl}
                        </p>
                    </section>

                    <div className="flex justify-end px-6 py-4">
                        <Button disabled={form.processing}>
                            Save SEO settings
                        </Button>
                    </div>
                </form>
            </PageContainer>
        </>
    );
}

SeoSettings.layout = {
    breadcrumbs: [{ title: 'SEO', href: edit() }],
};
