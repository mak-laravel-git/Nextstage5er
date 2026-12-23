import { Handshake, MapPin, ShieldCheck, UsersRound } from 'lucide-react';

/** Pieces shared by the home page and the standalone advert page. */
export const orangeButton =
    'rounded-lg bg-brand-orange px-7 py-3 text-center font-semibold text-brand-navy transition-colors hover:bg-[#ff8a3d] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-orange';
export const outlineButton =
    'rounded-lg border-2 px-7 py-2.5 text-center font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-orange';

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

export function Promises() {
    return (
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
    );
}

export function HowItWorks() {
    return (
        <section
            id="how-it-works"
            className="mx-auto max-w-6xl scroll-mt-16 px-5 py-16"
        >
            <h2 className="text-3xl font-bold tracking-tight">How it works</h2>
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
    );
}
