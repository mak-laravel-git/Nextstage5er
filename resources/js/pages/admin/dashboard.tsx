import { Head, Link } from '@inertiajs/react';
import { Users } from 'lucide-react';
import PageContainer from '@/components/page-container';
import SignupChart from '@/components/signup-chart';
import StatCard from '@/components/stat-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { dashboard } from '@/routes/admin';
import { index as journeys } from '@/routes/admin/journeys';
import { index as operators } from '@/routes/admin/operators';
import { index as users } from '@/routes/admin/users';
import type { User } from '@/types';

type Props = {
    marketplace: {
        pendingOperators: number;
        approvedOperators: number;
        journeys: number;
        journeysThisWeek: number;
    };
    stats: {
        users: number;
        admins: number;
        verified: number;
        newThisWeek: number;
        newLastWeek: number;
    };
    signups: { date: string; total: number }[];
    recentUsers: Pick<User, 'id' | 'name' | 'email' | 'role'>[];
};

export default function AdminDashboard({
    marketplace,
    stats,
    signups,
    recentUsers,
}: Props) {
    const verifiedShare = Math.round(
        (stats.verified / Math.max(1, stats.users)) * 100,
    );

    return (
        <>
            <Head title="Admin dashboard" />

            <PageContainer
                title="Dashboard"
                description="Operators, journeys and accounts"
                actions={
                    <Button asChild>
                        <Link href={users()}>
                            <Users /> Manage users
                        </Link>
                    </Button>
                }
            >
                <div className="grid gap-4 sm:grid-cols-2">
                    <Link
                        href={operators({ query: { status: 'pending' } })}
                        className="rounded-xl border border-l-4 border-l-brand-orange bg-card p-5 hover:bg-muted/50"
                    >
                        <p className="text-sm text-muted-foreground">
                            Operators waiting for approval
                        </p>
                        <p className="mt-1 text-3xl font-semibold tabular-nums">
                            {marketplace.pendingOperators}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {marketplace.approvedOperators} approved
                        </p>
                    </Link>
                    <Link
                        href={journeys()}
                        className="rounded-xl border border-l-4 border-l-brand-orange bg-card p-5 hover:bg-muted/50"
                    >
                        <p className="text-sm text-muted-foreground">
                            Journey requests
                        </p>
                        <p className="mt-1 text-3xl font-semibold tabular-nums">
                            {marketplace.journeys}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {marketplace.journeysThisWeek} in the last 7 days
                        </p>
                    </Link>
                </div>

                <div className="grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        label="Total users"
                        value={stats.users}
                        context={`${stats.users - stats.admins} without admin access`}
                    />
                    <StatCard
                        label="Admins"
                        value={stats.admins}
                        context={`of ${stats.users} accounts`}
                    />
                    <StatCard
                        label="Verified email"
                        value={`${verifiedShare}%`}
                        context={`${stats.verified} of ${stats.users} accounts`}
                    />
                    <StatCard
                        label="New in 7 days"
                        value={stats.newThisWeek}
                        context={`${stats.newLastWeek} in the 7 days before`}
                    />
                </div>

                <div className="grid gap-6 xl:grid-cols-3">
                    <Card className="shadow-none xl:col-span-2">
                        <CardHeader>
                            <CardTitle className="font-medium">
                                Sign-ups, last 14 days
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <SignupChart days={signups} />
                        </CardContent>
                    </Card>

                    <Card className="shadow-none">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="font-medium">
                                Newest accounts
                            </CardTitle>
                            <Link
                                href={users()}
                                className="text-sm text-primary hover:underline"
                            >
                                All users
                            </Link>
                        </CardHeader>
                        <CardContent className="divide-y">
                            {recentUsers.map((user) => (
                                <div
                                    key={user.id}
                                    className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium">
                                            {user.name}
                                        </p>
                                        <p className="truncate text-sm text-muted-foreground">
                                            {user.email}
                                        </p>
                                    </div>
                                    <span className="font-mono text-xs text-muted-foreground">
                                        {user.role}
                                    </span>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </PageContainer>
        </>
    );
}

AdminDashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: dashboard() }],
};
