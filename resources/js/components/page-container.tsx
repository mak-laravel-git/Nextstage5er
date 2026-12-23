import type { ReactNode } from 'react';

/** Standard body of a dashboard page: title, description, actions, content. */
export default function PageContainer({
    title,
    description,
    actions,
    children,
}: {
    title: string;
    description?: string;
    actions?: ReactNode;
    children: ReactNode;
}) {
    return (
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 p-4 pb-24 md:p-8 md:pb-24">
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-2xl font-medium tracking-tight">
                        {title}
                    </h1>
                    {description && (
                        <p className="text-sm text-muted-foreground">
                            {description}
                        </p>
                    )}
                </div>
                {actions}
            </header>
            <div className="flex flex-col gap-6">{children}</div>
        </div>
    );
}
