import { Form, Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import AppMark from '@/components/app-mark';
import InputError from '@/components/input-error';
import PageContainer from '@/components/page-container';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { edit, update } from '@/routes/admin/settings';

type Props = {
    settings: {
        app_name: string;
        support_email: string | null;
        allow_registration: boolean;
        whatsapp_number: string | null;
    };
};

function Section({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <section className="grid gap-4 p-6 md:grid-cols-[16rem_1fr] md:gap-8">
            <div className="space-y-1">
                <h2 className="text-sm font-medium">{title}</h2>
                <p className="text-sm text-muted-foreground">{description}</p>
            </div>
            <div className="max-w-md space-y-4">{children}</div>
        </section>
    );
}

export default function ApplicationSettings({ settings }: Props) {
    return (
        <>
            <Head title="Application settings" />

            <PageContainer
                title="Application settings"
                description="These apply to everyone who uses the application"
            >
                <Form
                    {...update.form()}
                    options={{ preserveScroll: true }}
                    className="divide-y rounded-xl border bg-card"
                >
                    {({ processing, errors }) => (
                        <>
                            <Section
                                title="General"
                                description="The name in the sidebar and browser tab, and where people can reach you"
                            >
                                <div className="grid gap-2">
                                    <Label htmlFor="app_name">
                                        Application name
                                    </Label>
                                    <Input
                                        id="app_name"
                                        name="app_name"
                                        defaultValue={settings.app_name}
                                        required
                                        maxLength={60}
                                    />
                                    <InputError message={errors.app_name} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="support_email">
                                        Support email
                                    </Label>
                                    <Input
                                        id="support_email"
                                        name="support_email"
                                        type="email"
                                        defaultValue={
                                            settings.support_email ?? ''
                                        }
                                    />
                                    <InputError
                                        message={errors.support_email}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="whatsapp_number">
                                        WhatsApp number, with country code
                                    </Label>
                                    <Input
                                        id="whatsapp_number"
                                        name="whatsapp_number"
                                        type="tel"
                                        placeholder="+44 7700 900000"
                                        defaultValue={
                                            settings.whatsapp_number ?? ''
                                        }
                                    />
                                    <InputError
                                        message={errors.whatsapp_number}
                                    />
                                </div>
                            </Section>

                            <Section
                                title="Logo"
                                description="PNG, JPG or WebP, up to 1 MB"
                            >
                                <div className="flex items-center gap-4">
                                    <AppMark className="size-14 text-xl" />
                                    <Input
                                        id="logo"
                                        name="logo"
                                        type="file"
                                        aria-label="Logo file"
                                        accept="image/png,image/jpeg,image/webp"
                                    />
                                </div>
                                <InputError message={errors.logo} />
                            </Section>

                            <Section
                                title="Registration"
                                description="Turn this off to stop new sign-ups"
                            >
                                <div className="flex items-center gap-3">
                                    <Checkbox
                                        id="allow_registration"
                                        name="allow_registration"
                                        value="1"
                                        defaultChecked={
                                            settings.allow_registration
                                        }
                                    />
                                    <Label htmlFor="allow_registration">
                                        Allow new users to register
                                    </Label>
                                </div>
                            </Section>

                            <div className="flex justify-end px-6 py-4">
                                <Button disabled={processing}>
                                    Save settings
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </PageContainer>
        </>
    );
}

ApplicationSettings.layout = {
    breadcrumbs: [{ title: 'Application settings', href: edit() }],
};
