import { Head, Link, usePage } from '@inertiajs/react';
import { Check, Circle } from 'lucide-react';
import PageContainer from '@/components/page-container';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { edit as profile } from '@/routes/profile';
import { edit as securitySettings } from '@/routes/security';
import { dashboard } from '@/routes/user';

type Props = {
    security: {
        emailVerified: boolean;
        twoFactor: boolean;
        passkeys: number;
    };
};

export default function UserDashboard({ security }: Props) {
    const { auth } = usePage().props;

    const steps = [
        {
            title: 'Verify your email',
            done: security.emailVerified,
            status: security.emailVerified ? 'Verified' : 'Not verified',
        },
        {
            title: 'Turn on two-factor authentication',
            done: security.twoFactor,
            status: security.twoFactor ? 'On' : 'Off',
        },
        {
            title: 'Add a passkey',
            done: security.passkeys > 0,
            status: `${security.passkeys} added`,
        },
    ];
    const done = steps.filter((step) => step.done).length;

    return (
        <>
            <Head title="Dashboard" />

            <PageContainer title="Dashboard" description={auth.user.email}>
                <div className="grid gap-6 xl:grid-cols-3">
                    <Card className="shadow-none xl:col-span-2">
                        <CardHeader className="gap-3">
                            <CardTitle className="font-medium">
                                Account security, {done} of {steps.length} done
                            </CardTitle>
                            <div className="flex gap-1" aria-hidden>
                                {steps.map((step, index) => (
                                    <div
                                        key={step.title}
                                        className={`h-1.5 flex-1 rounded-full ${index < done ? 'bg-primary' : 'bg-muted'}`}
                                    />
                                ))}
                            </div>
                        </CardHeader>
                        <CardContent className="divide-y">
                            {steps.map((step) => {
                                const Icon = step.done ? Check : Circle;

                                return (
                                    <div
                                        key={step.title}
                                        className="flex items-center gap-3 py-4"
                                    >
                                        <Icon
                                            className={`size-[18px] shrink-0 ${step.done ? 'text-primary' : 'text-muted-foreground'}`}
                                            strokeWidth={1.5}
                                        />
                                        <p className="flex-1 text-sm">
                                            {step.title}
                                        </p>
                                        <span className="text-sm text-muted-foreground">
                                            {step.status}
                                        </span>
                                    </div>
                                );
                            })}
                            <div className="pt-4">
                                <Button asChild>
                                    <Link href={securitySettings()}>
                                        Security settings
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="self-start shadow-none">
                        <CardHeader>
                            <CardTitle className="font-medium">
                                Your profile
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="text-sm">
                                <p className="font-medium">{auth.user.name}</p>
                                <p className="truncate text-muted-foreground">
                                    {auth.user.email}
                                </p>
                            </div>
                            <Button asChild variant="outline">
                                <Link href={profile()}>Edit profile</Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </PageContainer>
        </>
    );
}

UserDashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: dashboard() }],
};
