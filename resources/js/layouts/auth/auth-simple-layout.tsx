import { Link, usePage } from '@inertiajs/react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { name } = usePage().props;

    return (
        <div className="grid min-h-svh bg-background lg:grid-cols-[7fr_minmax(28rem,5fr)]">
            <div className="flex flex-col p-6 md:p-10 lg:order-last">
                <div className="m-auto flex w-full max-w-sm flex-col gap-8 py-8">
                    <Link href={home()} className="self-start rounded-md">
                        <img
                            src="/images/brand/logo.png"
                            alt={name}
                            className="h-9 w-auto dark:hidden"
                        />
                        <img
                            src="/images/brand/logo-full-light.png"
                            alt={name}
                            className="hidden h-12 w-auto dark:block"
                        />
                    </Link>

                    <div className="space-y-2">
                        <h1 className="text-3xl font-medium tracking-tight">
                            {title}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {description}
                        </p>
                    </div>

                    <div>{children}</div>
                </div>

                <p className="text-center text-xs text-muted-foreground">
                    © {new Date().getFullYear()} {name}
                </p>
            </div>

            <aside className="relative hidden overflow-hidden bg-brand-navy text-white lg:block">
                <img
                    src="/images/brand/hero.webp"
                    alt=""
                    className="absolute inset-0 size-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-brand-navy via-brand-navy/60 to-transparent" />

                <div className="relative flex h-full flex-col justify-end p-12">
                    <div className="max-w-xl space-y-3">
                        <p className="text-4xl leading-tight font-medium tracking-tight text-balance">
                            Coach and minibus hire, compared
                        </p>
                        <p className="text-base text-white/80">
                            Manage operators, journeys and settings for Coach
                            Hire Hub
                        </p>
                    </div>
                </div>
            </aside>
        </div>
    );
}
