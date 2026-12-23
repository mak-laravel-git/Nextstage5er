import { Handshake, MapPin, ShieldCheck, UsersRound } from 'lucide-react';
import { cn } from '@/lib/utils';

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

export function Promises() {
    return (
        <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-5 px-5 py-6 lg:grid-cols-4">
            {promises.map(({ icon: Icon, label }, index) => (
                <li
                    key={label}
                    data-reveal={index}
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

/**
 * The client's own photo, which rolls in on load and drifts on scroll.
 * On large screens it is taller than its own shape, so the right is
 * trimmed, which stops before the logo on the minibus.
 */
export function HeroPhoto({ className }: { className: string }) {
    return (
        <div
            className={cn(
                'overflow-clip rounded-2xl shadow-xl motion-safe:animate-in motion-safe:duration-1000 motion-safe:ease-out motion-safe:slide-in-from-right-24',
                className,
            )}
        >
            <img
                src="/images/brand/hero.webp"
                width={1672}
                height={536}
                alt="A Coach Hire Hub coach and minibus outside the Houses of Parliament"
                className="photo-drift h-52 w-full object-cover object-[30%_center] sm:h-auto lg:aspect-[5/2] lg:object-left"
            />
        </div>
    );
}
