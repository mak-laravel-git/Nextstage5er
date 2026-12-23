import { Head, Link, usePage } from '@inertiajs/react';
import {
    HowItWorks,
    Promises,
    orangeButton,
    outlineButton,
} from '@/components/landing';
import { join as joinAsOperator } from '@/routes/operators';
import { create as getQuotes } from '@/routes/quotes';

/**
 * Standalone page for adverts. It has no menu, login or link to the website,
 * so the only ways on are the two buttons and WhatsApp.
 */
export default function Landing() {
    const { name, logoUrl } = usePage().props;

    return (
        <div className="flex min-h-svh flex-col bg-white text-brand-navy scheme-light">
            <Head title="Compare coach and minibus quotes" />

            <header className="mx-auto flex w-full max-w-6xl px-5 py-5">
                <img
                    src={logoUrl ?? '/images/brand/logo.png'}
                    alt={name}
                    className="h-9 w-auto sm:h-11"
                />
            </header>

            <main className="flex-1">
                <section className="bg-linear-to-b from-brand-navy from-75% to-white to-75% text-white">
                    <div className="mx-auto max-w-6xl px-5 pt-12 lg:pt-16">
                        <h1 className="max-w-3xl text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                            Coach and minibus quotes for your group, in{' '}
                            <span className="text-brand-orange">one place</span>
                        </h1>
                        <p className="mt-5 max-w-xl text-lg text-white/80">
                            Tell us your journey once and get quotes from local
                            operators
                        </p>
                        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                            <Link href={getQuotes()} className={orangeButton}>
                                Get quotes
                            </Link>
                            <Link
                                href={joinAsOperator()}
                                className={`${outlineButton} border-white/50 hover:bg-white/10`}
                            >
                                Join as an operator
                            </Link>
                        </div>
                        <img
                            src="/images/brand/hero.webp"
                            width={1672}
                            height={536}
                            alt="A Coach Hire Hub coach and minibus outside the Houses of Parliament"
                            className="mt-10 h-52 w-full rounded-2xl object-cover object-[30%_center] shadow-xl sm:h-auto"
                        />
                    </div>
                </section>

                <Promises />

                <div className="bg-brand-mist">
                    <HowItWorks />
                </div>

                <section className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-14 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
                        Where is your group going?
                    </h2>
                    <Link href={getQuotes()} className={orangeButton}>
                        Get quotes
                    </Link>
                </section>
            </main>

            <footer className="border-t-4 border-brand-orange bg-brand-navy pt-6 pb-24 text-sm text-white/75 sm:pb-6">
                <p className="mx-auto max-w-6xl px-5">
                    © {new Date().getFullYear()} {name}
                </p>
            </footer>
        </div>
    );
}
