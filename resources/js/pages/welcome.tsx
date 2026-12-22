import { Head, Link } from '@inertiajs/react';
import { Handshake, MapPin, Plus, ShieldCheck, UsersRound } from 'lucide-react';
import PublicShell from '@/components/public-shell';
import { join as joinAsOperator } from '@/routes/operators';
import { create as getQuotes } from '@/routes/quotes';

// The four promises on the client's own banner.
const promises = [
    { icon: UsersRound, label: 'Group travel and private hire' },
    { icon: ShieldCheck, label: 'Safe and reliable transport' },
    { icon: MapPin, label: 'UK wide coverage' },
    { icon: Handshake, label: 'Travel in comfort' },
];

const steps = [
    {
        title: 'Tell us your journey',
        text: 'Pick-up, destination, any stops, date, time and how many of you are travelling',
    },
    {
        title: 'Compare quotes from local operators',
        text: 'See the price, vehicle type and passenger capacity side by side',
    },
    {
        title: 'Book and pay your deposit',
        text: 'Accept the quote that suits you and pay the deposit to confirm',
    },
];

const reasons = [
    {
        title: 'One form, several operators',
        text: 'Enter your journey once instead of ringing round company by company',
    },
    {
        title: 'Vetted before they quote',
        text: 'Every operator is checked and approved by us before receiving journeys',
    },
    {
        title: 'Your details stay private',
        text: 'Operators see the journey, and get your contact details only after you pay the deposit',
    },
];

const occasions = [
    'School trips',
    'Weddings',
    'Airport transfers',
    'Sports fixtures',
    'Business travel',
    'Day trips',
    'Concerts and events',
    'Stag and hen parties',
];

const questions = [
    {
        question: 'What do I need to get quotes?',
        answer: 'Your pick-up and destination addresses with postcodes, the date and time, passenger numbers and your luggage. Add any stops in the order you want them.',
    },
    {
        question: 'Who sees my contact details?',
        answer: 'Operators quote on your journey without your name, email or phone number. They receive them only after you have paid the deposit.',
    },
    {
        question: 'How do I pay?',
        answer: 'When you accept a quote we send you a secure payment link for the deposit.',
    },
    {
        question: 'Can I ask for wheelchair access or refreshments?',
        answer: 'Yes. Write it in the additional information box on the journey form so operators can include it in their quote.',
    },
    {
        question: 'I run coaches or minibuses. How do I join?',
        answer: 'Fill in the short operator form. We call or email you within 2 business days, and once approved you start receiving journey requests.',
    },
];

const orange =
    'rounded-lg bg-brand-orange px-7 py-3 text-center font-semibold text-brand-navy transition-colors hover:bg-[#ff8a3d] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-orange';
const outline =
    'rounded-lg border-2 px-7 py-2.5 text-center font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-orange';

export default function Welcome() {
    return (
        <PublicShell>
            <Head title="Compare coach and minibus quotes">
                <meta
                    name="description"
                    content="Compare coach and minibus hire quotes from local UK operators in one place."
                />
            </Head>

            <section className="bg-brand-mist">
                <div className="mx-auto max-w-6xl px-5 py-10 lg:py-14">
                    <div className="grid items-end gap-6 lg:grid-cols-[3fr_2fr] lg:gap-12">
                        <h1 className="text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                            Compare coach and minibus quotes in{' '}
                            <span className="text-brand-orange">one place</span>
                        </h1>
                        <div className="space-y-5">
                            <p className="text-lg text-brand-navy/75">
                                Tell us your journey once and get quotes from
                                local operators
                            </p>
                            <div className="flex flex-col gap-3 sm:flex-row">
                                <Link href={getQuotes()} className={orange}>
                                    Get quotes
                                </Link>
                                <Link
                                    href={joinAsOperator()}
                                    className={`${outline} border-brand-navy hover:bg-brand-navy hover:text-white`}
                                >
                                    Join as an operator
                                </Link>
                            </div>
                        </div>
                    </div>

                    <img
                        src="/images/brand/hero.webp"
                        width={1672}
                        height={536}
                        alt="A Coach Hire Hub coach and minibus outside the Houses of Parliament"
                        className="mt-9 h-52 w-full rounded-2xl object-cover object-[30%_center] shadow-xl sm:h-auto"
                    />
                </div>
            </section>

            <div className="bg-brand-navy text-white">
                <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-5 px-5 py-6 lg:grid-cols-4">
                    {promises.map(({ icon: Icon, label }) => (
                        <li
                            key={label}
                            className="flex items-center gap-3 text-sm font-medium"
                        >
                            <Icon
                                className="size-6 shrink-0 text-brand-orange"
                                aria-hidden
                            />
                            {label}
                        </li>
                    ))}
                </ul>
            </div>

            <section
                id="how-it-works"
                className="mx-auto max-w-6xl scroll-mt-16 px-5 py-16"
            >
                <h2 className="text-3xl font-bold tracking-tight">
                    How it works
                </h2>
                <ol className="mt-10 grid gap-8 md:grid-cols-3">
                    {steps.map((step, index) => (
                        <li key={step.title} className="relative">
                            {index < steps.length - 1 && (
                                <span
                                    aria-hidden
                                    className="absolute top-5 -right-6 left-14 hidden border-t-2 border-dotted border-brand-orange md:block"
                                />
                            )}
                            <span className="flex size-10 items-center justify-center rounded-full bg-brand-navy font-semibold text-white">
                                {index + 1}
                            </span>
                            <h3 className="mt-5 text-lg font-semibold">
                                {step.title}
                            </h3>
                            <p className="mt-2 max-w-xs text-brand-navy/70">
                                {step.text}
                            </p>
                        </li>
                    ))}
                </ol>
            </section>

            <section id="why-us" className="scroll-mt-16 bg-brand-mist">
                <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 lg:grid-cols-2">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">
                            Why book through us
                        </h2>
                        <dl className="mt-8 space-y-6">
                            {reasons.map((reason) => (
                                <div
                                    key={reason.title}
                                    className="border-l-4 border-brand-orange pl-5"
                                >
                                    <dt className="text-lg font-semibold">
                                        {reason.title}
                                    </dt>
                                    <dd className="mt-1 text-brand-navy/70">
                                        {reason.text}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>

                    <div className="self-start rounded-2xl bg-white p-7 shadow-sm">
                        <h2 className="text-xl font-semibold">
                            Coaches and minibuses for any occasion
                        </h2>
                        <ul className="mt-5 flex flex-wrap gap-2">
                            {occasions.map((occasion) => (
                                <li
                                    key={occasion}
                                    className="rounded-full border border-brand-navy/15 px-4 py-2 text-sm"
                                >
                                    {occasion}
                                </li>
                            ))}
                        </ul>
                        <Link
                            href={getQuotes()}
                            className={`${orange} mt-7 block`}
                        >
                            Get quotes for your trip
                        </Link>
                    </div>
                </div>
            </section>

            <section
                id="questions"
                className="mx-auto max-w-3xl scroll-mt-16 px-5 py-16"
            >
                <h2 className="text-3xl font-bold tracking-tight">
                    Common questions
                </h2>
                <div className="mt-8 divide-y divide-brand-navy/10 border-y border-brand-navy/10">
                    {questions.map((item) => (
                        <details key={item.question} className="group">
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                                {item.question}
                                <Plus
                                    className="size-5 shrink-0 text-brand-orange transition-transform group-open:rotate-45"
                                    aria-hidden
                                />
                            </summary>
                            <p className="pb-5 text-brand-navy/70">
                                {item.answer}
                            </p>
                        </details>
                    ))}
                </div>
            </section>

            <section className="border-t border-white/10 bg-brand-navy text-white">
                <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-12 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight">
                            Run coaches or minibuses?
                        </h2>
                        <p className="mt-1 text-white/75">
                            Join as an operator and receive journey requests
                            near you
                        </p>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <Link href={joinAsOperator()} className={orange}>
                            Join as an operator
                        </Link>
                        <Link
                            href={getQuotes()}
                            className={`${outline} border-white/50 hover:bg-white/10`}
                        >
                            Get quotes
                        </Link>
                    </div>
                </div>
            </section>
        </PublicShell>
    );
}
