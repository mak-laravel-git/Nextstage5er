import type { ComponentProps } from 'react';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export const textarea =
    'w-full rounded-md border border-input bg-transparent px-3 py-2 text-base outline-none md:text-sm focus-visible:ring-3 focus-visible:ring-ring/50';

/** Labelled input for the admin edit pages. */
export default function Field({
    label,
    name,
    error,
    className,
    multiline,
    value,
    onValue,
    ...props
}: {
    label: string;
    name: string;
    error?: string;
    multiline?: boolean;
    value: string;
    onValue: (value: string) => void;
} & Omit<ComponentProps<'input'>, 'value' | 'name'>) {
    return (
        <div className={cn('grid content-start gap-2', className)}>
            <Label htmlFor={name}>{label}</Label>
            {multiline ? (
                <textarea
                    id={name}
                    rows={4}
                    className={textarea}
                    value={value}
                    onChange={(event) => onValue(event.target.value)}
                />
            ) : (
                <Input
                    id={name}
                    name={name}
                    value={value}
                    onChange={(event) => onValue(event.target.value)}
                    {...props}
                />
            )}
            <InputError message={error} />
        </div>
    );
}
