import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { dashboard, home, login, privacy, terms } from '@/routes';
import { join as joinAsOperator } from '@/routes/operators';
import { create as getQuotes } from '@/routes/quotes';

const sections = [
    { label: 'How it works', hash: 'how-it-works' },
    { label: 'Why us', hash: 'why-us' },
    { label: 'Questions', hash: 'questions' },
];

/** Header and footer of the public pages. Fixed light brand colours. */
export default function PublicShell({ children }: { children: ReactNode }) {
    const { auth, name, logoUrl } = usePage().props;

    return (
        <div className="flex min-h-svh flex-col bg-white text-brand-navy scheme-light">
            <header className="sticky top-0 z-40 border-b border-brand-navy/10 bg-white">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
                    <Link href={home()} className="shrink-0">
                        <img
                            src={logoUrl ?? '/images/brand/logo.png'}
                            alt={name}
                            className="h-7 w-auto sm:h-9"
                        />
                    </Link>

                    <nav
                        aria-label="Page sections"
                        className="hidden gap-7 text-sm font-medium lg:flex"
                    >
                        {sections.map((section) => (
                            <a
                                key={section.hash}
                                href={`/#${section.hash}`}
                                className="underline-offset-8 hover:underline hover:decoration-brand-orange hover:decoration-2"
                            >
                                {section.label}
                            </a>
                        ))}
                    </nav>

                    <div className="flex items-center gap-4">
                        <Link
                            href={auth.user ? dashboard() : login()}
                            className="py-2.5 text-sm font-medium whitespace-nowrap underline-offset-4 hover:underline"
                        >
                            {auth.user ? 'Dashboard' : 'Log in'}
                        </Link>
                        <Link
                            href={getQuotes()}
                            className="hidden rounded-lg bg-brand-orange px-4 py-2 text-sm font-semibold text-brand-navy transition-colors hover:bg-[#ff8a3d] sm:block"
                        >
                            Get quotes
                        </Link>
                    </div>
                </div>
            </header>

            <main className="flex-1">{children}</main>

            <footer className="border-t-4 border-brand-orange bg-brand-navy text-sm text-white/75">
                <div className="mx-auto max-w-6xl px-5 py-10 pb-24 sm:pb-10">
                    <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
                        <img
                            src="/images/brand/logo-full-light.png"
                            alt={name}
                            className="h-14 w-auto self-start"
                        />
                        <nav
                            aria-label="Footer"
                            className="flex flex-col sm:flex-row sm:gap-6"
                        >
                            <Link
                                href={getQuotes()}
                                className="py-1.5 hover:text-white"
                            >
                                Get quotes
                            </Link>
                            <Link
                                href={joinAsOperator()}
                                className="py-1.5 hover:text-white"
                            >
                                Join as an operator
                            </Link>
                            {sections.map((section) => (
                                <a
                                    key={section.hash}
                                    href={`/#${section.hash}`}
                                    className="py-1.5 hover:text-white"
                                >
                                    {section.label}
                                </a>
                            ))}
                        </nav>
                    </div>
                    <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/15 pt-6">
                        <p>
                            © {new Date().getFullYear()} {name}
                        </p>
                        <Link href={terms()} className="hover:text-white">
                            Terms and conditions
                        </Link>
                        <Link href={privacy()} className="hover:text-white">
                            Privacy
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
