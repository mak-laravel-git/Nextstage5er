import { useEffect } from 'react';

/**
 * Brings elements marked data-reveal in as they are scrolled to. A value,
 * such as data-reveal="2", delays it so that items in a row follow each other.
 *
 * Only elements still below the screen are hidden, and only by this script,
 * so nothing goes missing without JavaScript or with reduced motion.
 */
export function useReveal() {
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        const waiting = [
            ...document.querySelectorAll<HTMLElement>('[data-reveal]'),
        ].filter(
            (element) =>
                element.getBoundingClientRect().top > window.innerHeight,
        );

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (!entry.isIntersecting) {
                        continue;
                    }

                    const element = entry.target as HTMLElement;
                    observer.unobserve(element);
                    element.style.opacity = '';
                    element.animate(
                        [
                            { opacity: 0, transform: 'translateY(28px)' },
                            { opacity: 1, transform: 'none' },
                        ],
                        {
                            duration: 650,
                            delay: (Number(element.dataset.reveal) || 0) * 90,
                            easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
                            fill: 'backwards',
                        },
                    );
                }
            },
            { rootMargin: '0px 0px -10% 0px' },
        );

        for (const element of waiting) {
            element.style.opacity = '0';
            observer.observe(element);
        }

        return () => {
            observer.disconnect();

            for (const element of waiting) {
                element.style.opacity = '';
            }
        };
    }, []);
}
