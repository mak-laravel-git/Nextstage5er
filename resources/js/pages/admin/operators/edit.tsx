import { Head, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import ConfirmDelete from '@/components/admin/confirm-delete';
import Field from '@/components/admin/field';
import OperatorDocuments from '@/components/admin/operator-documents';
import type { OperatorDocument } from '@/components/admin/operator-documents';
import StatusBadge from '@/components/admin/status-badge';
import type { OperatorStatus } from '@/components/admin/status-badge';
import PageContainer from '@/components/page-container';
import { Button } from '@/components/ui/button';
import {
    approve,
    destroy,
    index,
    reject,
    update,
} from '@/routes/admin/operators';

type Operator = {
    id: number;
    company_name: string;
    contact_name: string;
    email: string;
    phone: string;
    fleet_size: number;
    about: string | null;
    base_postcode: string | null;
    admin_notes: string | null;
    status: OperatorStatus;
    documents_sent_at: string | null;
};

export default function OperatorEdit({
    operator,
    documents,
}: {
    operator: Operator;
    documents: OperatorDocument[];
}) {
    const form = useForm({
        company_name: operator.company_name,
        contact_name: operator.contact_name,
        email: operator.email,
        phone: operator.phone,
        fleet_size: String(operator.fleet_size),
        about: operator.about ?? '',
        base_postcode: operator.base_postcode ?? '',
        admin_notes: operator.admin_notes ?? '',
    });

    const field = (name: keyof typeof form.data) => ({
        name,
        value: form.data[name],
        error: form.errors[name],
        onValue: (value: string) => form.setData(name, value),
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.put(update(operator.id).url, { preserveScroll: true });
    }

    const decide = (url: string) =>
        router.post(url, {}, { preserveScroll: true });

    return (
        <>
            <Head title={operator.company_name} />
            <PageContainer
                title={operator.company_name}
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={operator.status} />
                        {operator.status !== 'approved' && (
                            <Button
                                onClick={() => decide(approve(operator.id).url)}
                            >
                                Approve and email
                            </Button>
                        )}
                        {operator.status !== 'rejected' && (
                            <Button
                                variant="outline"
                                onClick={() => decide(reject(operator.id).url)}
                            >
                                Reject
                            </Button>
                        )}
                        <ConfirmDelete
                            title={`Remove ${operator.company_name}?`}
                            url={destroy(operator.id).url}
                        />
                    </div>
                }
            >
                <form
                    onSubmit={submit}
                    className="grid gap-5 rounded-xl border bg-card p-6 md:grid-cols-2"
                >
                    <Field label="Company name" {...field('company_name')} />
                    <Field label="Contact name" {...field('contact_name')} />
                    <Field label="Email" type="email" {...field('email')} />
                    <Field label="Phone" {...field('phone')} />
                    <Field
                        label="Fleet size"
                        type="number"
                        {...field('fleet_size')}
                    />
                    <Field label="Base postcode" {...field('base_postcode')} />
                    <Field
                        label="Tell us more (from the operator)"
                        multiline
                        {...field('about')}
                    />
                    <Field
                        label="Your notes"
                        multiline
                        {...field('admin_notes')}
                    />
                    <Button
                        type="submit"
                        disabled={form.processing}
                        className="justify-self-start"
                    >
                        Save changes
                    </Button>
                </form>
                <OperatorDocuments operator={operator} documents={documents} />
            </PageContainer>
        </>
    );
}

OperatorEdit.layout = {
    breadcrumbs: [{ title: 'Operators', href: index() }],
};
