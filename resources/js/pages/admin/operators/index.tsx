import { Form, Head, Link } from '@inertiajs/react';
import Pager from '@/components/admin/pager';
import type { Paginated } from '@/components/admin/pager';
import StatusBadge from '@/components/admin/status-badge';
import type { OperatorStatus } from '@/components/admin/status-badge';
import PageContainer from '@/components/page-container';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { edit, index } from '@/routes/admin/operators';

type Operator = {
    id: number;
    company_name: string;
    contact_name: string;
    email: string;
    phone: string;
    fleet_size: number;
    status: OperatorStatus;
};

type Props = {
    operators: Paginated<Operator>;
    status: OperatorStatus | null;
    search: string;
    counts: Record<'all' | OperatorStatus, number>;
};

export default function OperatorsIndex({
    operators,
    status,
    search,
    counts,
}: Props) {
    const filters = [null, 'pending', 'approved', 'rejected'] as const;

    return (
        <>
            <Head title="Operators" />
            <PageContainer
                title="Operators"
                description="Sign-ups from coach and minibus companies"
            >
                <div className="overflow-hidden rounded-xl border bg-card">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b p-4">
                        <nav
                            aria-label="Filter by status"
                            className="flex flex-wrap gap-1 rounded-lg bg-muted p-1"
                        >
                            {filters.map((value) => (
                                <Link
                                    key={value ?? 'all'}
                                    href={index({
                                        query: {
                                            status: value ?? undefined,
                                            search: search || undefined,
                                        },
                                    })}
                                    aria-current={
                                        status === value ? 'page' : undefined
                                    }
                                    className={`rounded-md px-3 py-1 text-sm capitalize ${status === value ? 'bg-card shadow-xs' : 'text-muted-foreground'}`}
                                >
                                    {value ?? 'all'}{' '}
                                    <span className="tabular-nums">
                                        {counts[value ?? 'all']}
                                    </span>
                                </Link>
                            ))}
                        </nav>
                        <Form {...index.form()} className="w-full sm:w-72">
                            {status && (
                                <input
                                    type="hidden"
                                    name="status"
                                    value={status}
                                />
                            )}
                            <Input
                                key={search}
                                name="search"
                                type="search"
                                defaultValue={search}
                                placeholder="Search company or email"
                                aria-label="Search operators"
                            />
                        </Form>
                    </div>

                    <div className="@container overflow-x-auto">
                        <table className="stack-table w-full text-sm">
                            <thead className="border-b text-left text-xs text-muted-foreground">
                                <tr>
                                    {[
                                        'Company',
                                        'Contact',
                                        'Fleet',
                                        'Status',
                                        '',
                                    ].map((heading) => (
                                        <th
                                            key={heading}
                                            className="px-4 py-3 font-medium"
                                        >
                                            {heading}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {operators.data.map((operator) => (
                                    <tr key={operator.id}>
                                        <td className="px-4 py-3 font-medium">
                                            {operator.company_name}
                                        </td>
                                        <td className="px-4 py-3">
                                            <p>{operator.contact_name}</p>
                                            <p className="text-muted-foreground">
                                                {operator.email},{' '}
                                                {operator.phone}
                                            </p>
                                        </td>
                                        <td
                                            data-label="Fleet"
                                            className="px-4 py-3 tabular-nums"
                                        >
                                            {operator.fleet_size}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge
                                                status={operator.status}
                                            />
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                asChild
                                            >
                                                <Link href={edit(operator.id)}>
                                                    Open
                                                </Link>
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                                {operators.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-12 text-center text-muted-foreground"
                                        >
                                            No operators here yet
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <Pager page={operators} />
                </div>
            </PageContainer>
        </>
    );
}

OperatorsIndex.layout = {
    breadcrumbs: [{ title: 'Operators', href: index() }],
};
