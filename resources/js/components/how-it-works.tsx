import { useEffect, useRef, useState } from 'react';
import type { JourneyScene } from '@/lib/journey-scene';
import { cn } from '@/lib/utils';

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

/**
 * The three steps as three stops on a road. Scrolling drives the coach.
 * With reduced motion or a very short screen it is a normal section with a
 * still picture, and without WebGL just the steps. See .journey in app.css.
 */
export function HowItWorks() {
    const section = useRef<HTMLElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const line = useRef<HTMLSpanElement>(null);
    const [active, setActive] = useState(0);
    const [plain, setPlain] = useState(false);

    useEffect(() => {
        const element = section.current;
        const surface = canvas.current;

        if (!element || !surface || plain) {
            return;
        }

        const pinned = window.matchMedia(
            '(prefers-reduced-motion: no-preference) and (min-height: 34rem)',
        );
        let scene: JourneyScene | undefined;
        let stopped = false;
        let loading = false;
        let visible = false;

        const update = () => {
            const room = element.offsetHeight - window.innerHeight;
            const progress = pinned.matches
                ? Math.min(
                      Math.max(-element.getBoundingClientRect().top / room, 0),
                      1,
                  )
                : 0;

            scene?.setProgress(progress);
            setActive(Math.round(progress * 2));

            if (line.current) {
                line.current.style.transform = `scaleY(${progress})`;
            }
        };

        // Three.js is a separate download, fetched shortly before it is needed.
        const load = async () => {
            loading = true;

            try {
                const { createJourneyScene } =
                    await import('@/lib/journey-scene');

                if (stopped) {
                    return;
                }

                scene = createJourneyScene(surface, !pinned.matches);
                scene.setVisible(visible);
                update();
                surface.style.opacity = '1';
            } catch {
                if (!stopped) {
                    setPlain(true);
                }
            }
        };

        const observer = new IntersectionObserver(
            ([entry]) => {
                visible = entry.isIntersecting;
                scene?.setVisible(visible);

                if (visible && !loading) {
                    void load();
                }
            },
            { rootMargin: '600px 0px' },
        );
        observer.observe(element);
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        update();

        return () => {
            stopped = true;
            observer.disconnect();
            window.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
            scene?.dispose();
        };
    }, [plain]);

    return (
        <section
            ref={section}
            id="how-it-works"
            className={cn('bg-brand-mist', !plain && 'journey')}
        >
            <div className="journey-stage relative flex flex-col overflow-hidden">
                <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-20 pb-4 lg:my-auto lg:py-20">
                    <div className="lg:max-w-sm">
                        <h2 className="text-3xl font-bold tracking-tight lg:text-4xl">
                            How it works
                        </h2>
                        <ol className="relative mt-6 space-y-4 lg:mt-10 lg:space-y-9">
                            <span
                                aria-hidden
                                className="absolute top-5 bottom-12 left-[1.1875rem] w-0.5 bg-brand-navy/15"
                            >
                                <span
                                    ref={line}
                                    className="block h-full origin-top bg-brand-orange"
                                    style={{ transform: 'scaleY(0)' }}
                                />
                            </span>
                            {steps.map((step, index) => (
                                <li key={step.title} className="relative pl-14">
                                    <span
                                        className={cn(
                                            'absolute left-0 flex size-10 items-center justify-center rounded-full font-semibold transition-colors duration-300',
                                            !plain && index === active
                                                ? 'bg-brand-orange text-brand-navy'
                                                : 'bg-brand-navy text-white',
                                        )}
                                    >
                                        {index + 1}
                                    </span>
                                    <h3 className="pt-1.5 text-lg leading-snug font-semibold">
                                        {step.title}
                                    </h3>
                                    <p className="mt-1 text-sm text-brand-navy/75 lg:text-base">
                                        {step.text}
                                    </p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>
                {!plain && (
                    <canvas
                        ref={canvas}
                        aria-hidden
                        className="journey-canvas opacity-0 transition-opacity duration-700"
                    />
                )}
            </div>
        </section>
    );
}
