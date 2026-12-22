import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';

export type Paginated<T> = {
    data: T[];
    prev_page_url: string | null;
    next_page_url: string | null;
    total: number;
    from: number | null;
    to: number | null;
};

export default function Pager({ page }: { page: Paginated<unknown> }) {
    return (
        <div className="flex items-center justify-between gap-4 border-t px-4 py-3 text-sm">
            <span className="text-muted-foreground tabular-nums">
                {page.from ?? 0} to {page.to ?? 0} of {page.total}
            </span>
            <div className="flex gap-2">
                {[
                    ['Previous', page.prev_page_url],
                    ['Next', page.next_page_url],
                ].map(([label, url]) =>
                    url ? (
                        <Button key={label} variant="outline" size="sm" asChild>
                            <Link href={url} preserveScroll>
                                {label}
                            </Link>
                        </Button>
                    ) : (
                        <Button
                            key={label}
                            variant="outline"
                            size="sm"
                            disabled
                        >
                            {label}
                        </Button>
                    ),
                )}
            </div>
        </div>
    );
}
