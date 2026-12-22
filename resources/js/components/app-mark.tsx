import { usePage } from '@inertiajs/react';
import { cn } from '@/lib/utils';

/** Uploaded logo, or the brand mark. */
export default function AppMark({ className }: { className?: string }) {
    const { logoUrl } = usePage().props;

    return (
        <img
            src={logoUrl ?? '/images/brand/mark.png'}
            alt=""
            className={cn(
                'size-8 shrink-0 rounded-md bg-white object-contain',
                className,
            )}
        />
    );
}
