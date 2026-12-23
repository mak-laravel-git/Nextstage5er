import { Form, Head, Link } from '@inertiajs/react';
import Pager from '@/components/admin/pager';
import type { Paginated } from '@/components/admin/pager';
import PageContainer from '@/components/page-container';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { edit, index } from '@/routes/admin/journeys';

type Journey = {
    id: number;
    trip_type: 'one_way' | 'return';
    pickup_postcode: string;
    pickup_town: string | null;
    destination_postcode: string;
    destination_town: string | null;
    departs_at: string;
    passengers: number;
    name: string;
    email: string;
};

export default function JourneysIndex({
    journeys,
    search,
}: {
    journeys: Paginated<Journey>;
    search: string;
}) {
    return (
        <>
            <Head title="Journeys" />
            <PageContainer
                title="Journeys"
                description="Requests sent by customers"
            >
                <div className="overflow-hidden rounded-xl border bg-card">
                    <div className="flex justify-end border-b p-4">
                        <Form {...index.form()} className="w-full sm:w-72">
                            <Input
                                key={search}
                                name="search"
                                type="search"
                                defaultValue={search}
                                placeholder="Search name, email or postcode"
                                aria-label="Search journeys"
                            />
                        </Form>
                    </div>
                    <div className="@container overflow-x-auto">
                        <table className="stack-table w-full text-sm">
                            <thead className="border-b text-left text-xs text-muted-foreground">
                                <tr>
                                    {[
                                        'Route',
                                        'Setting off',
                                        'Passengers',
                                        'Customer',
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
                                {journeys.data.map((journey) => (
                                    <tr key={journey.id}>
                                        <td className="px-4 py-3">
                                            <p className="font-medium">
                                                {journey.pickup_town ??
                                                    journey.pickup_postcode}{' '}
                                                to{' '}
                                                {journey.destination_town ??
                                                    journey.destination_postcode}
                                            </p>
                                            <p className="text-muted-foreground">
                                                {journey.trip_type === 'return'
                                                    ? 'Return'
                                                    : 'One way'}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            {new Date(
                                                journey.departs_at,
                                            ).toLocaleString('en-GB', {
                                                dateStyle: 'medium',
                                                timeStyle: 'short',
                                                timeZone: 'Europe/London',
                                            })}
                                        </td>
                                        <td
                                            data-label="Passengers"
                                            className="px-4 py-3 tabular-nums"
                                        >
                                            {journey.passengers}
                                        </td>
                                        <td className="px-4 py-3">
                                            <p>{journey.name}</p>
                                            <p className="text-muted-foreground">
                                                {journey.email}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                asChild
                                            >
                                                <Link href={edit(journey.id)}>
                                                    Open
                                                </Link>
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                                {journeys.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-12 text-center text-muted-foreground"
                                        >
                                            No journeys here yet
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <Pager page={journeys} />
                </div>
            </PageContainer>
        </>
    );
}

JourneysIndex.layout = {
    breadcrumbs: [{ title: 'Journeys', href: index() }],
};
