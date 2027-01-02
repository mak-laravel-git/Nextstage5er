import { router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { request, show } from '@/routes/admin/operators/documents';

export type OperatorDocument = {
    type: string;
    label: string;
    optional: boolean;
    file: string | null;
};

export default function OperatorDocuments({
    operator,
    documents,
}: {
    operator: { id: number; status: string; documents_sent_at: string | null };
    documents: OperatorDocument[];
}) {
    return (
        <section className="rounded-xl border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4 md:px-6">
                <div>
                    <h2 className="font-medium">Documents</h2>
                    <p className="text-sm text-muted-foreground">
                        {operator.documents_sent_at
                            ? 'Sent by the operator, ready to check'
                            : 'The operator has not sent these yet'}
                    </p>
                </div>
                {operator.status === 'pending' && (
                    <Button
                        variant="outline"
                        onClick={() =>
                            router.post(
                                request(operator.id).url,
                                {},
                                { preserveScroll: true },
                            )
                        }
                    >
                        Email the link again
                    </Button>
                )}
            </div>
            <ul className="divide-y">
                {documents.map((item) => (
                    <li
                        key={item.type}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm md:px-6"
                    >
                        <div className="min-w-0">
                            <p>
                                {item.label}
                                {item.optional && ' (optional)'}
                            </p>
                            <p className="break-all text-muted-foreground">
                                {item.file ?? 'Not uploaded'}
                            </p>
                        </div>
                        {item.file && (
                            <Button variant="outline" size="sm" asChild>
                                <a
                                    href={
                                        show({
                                            operator: operator.id,
                                            type: item.type,
                                        }).url
                                    }
                                >
                                    Download
                                </a>
                            </Button>
                        )}
                    </li>
                ))}
            </ul>
        </section>
    );
}
