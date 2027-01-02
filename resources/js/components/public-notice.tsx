import { CircleCheck, Clock } from 'lucide-react';
import type { ReactNode } from 'react';

/** Tells the visitor where things stand at the top of a linked page. */
export default function PublicNotice({
    done = false,
    title,
    children,
}: {
    done?: boolean;
    title: string;
    children: ReactNode;
}) {
    const Icon = done ? CircleCheck : Clock;

    return (
        <div
            role="status"
            className="flex gap-3 rounded-2xl bg-white p-5 shadow-sm sm:px-8"
        >
            <Icon
                className={`mt-0.5 size-6 shrink-0 ${done ? 'text-emerald-700' : 'text-brand-orange'}`}
                aria-hidden
            />
            <div>
                <p className="font-semibold">{title}</p>
                <p className="mt-1 text-brand-navy/75">{children}</p>
            </div>
        </div>
    );
}
