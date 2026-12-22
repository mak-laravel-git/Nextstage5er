import { usePage } from '@inertiajs/react';
import AppMark from '@/components/app-mark';

export default function AppLogo() {
    const { name } = usePage().props;

    return (
        <>
            <AppMark />
            <span className="ml-1 flex-1 truncate text-left text-sm font-semibold">
                {name}
            </span>
        </>
    );
}
