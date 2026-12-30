import { Head, usePage } from '@inertiajs/react';

/** Title and description of a public page, as set in the admin area. */
export default function SeoHead() {
    const { seo } = usePage().props;

    return (
        <Head title={seo?.title}>
            {seo && (
                <meta
                    head-key="description"
                    name="description"
                    content={seo.description}
                />
            )}
        </Head>
    );
}
