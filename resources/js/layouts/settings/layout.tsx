import { Link } from '@inertiajs/react';
import { Palette, ShieldCheck, UserRound } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import PageContainer from '@/components/page-container';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';

const tabs = [
    { title: 'Profile', href: edit(), icon: UserRound },
    { title: 'Security', href: editSecurity(), icon: ShieldCheck },
    { title: 'Appearance', href: editAppearance(), icon: Palette },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <PageContainer
            title="My account"
            description="Your profile, sign-in security and theme"
        >
            <nav className="flex gap-6 border-b" aria-label="Account settings">
                {tabs.map((tab) => (
                    <Link
                        key={tab.title}
                        href={tab.href}
                        className={`-mb-px flex items-center gap-2 border-b-2 pb-3 text-sm ${isCurrentOrParentUrl(tab.href) ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                    >
                        <tab.icon className="size-4" strokeWidth={1.5} />
                        {tab.title}
                    </Link>
                ))}
            </nav>

            <div className="w-full max-w-3xl space-y-6 [&>div]:rounded-xl [&>div]:border [&>div]:bg-card [&>div]:p-6">
                {children}
            </div>
        </PageContainer>
    );
}
