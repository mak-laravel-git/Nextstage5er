import type { ComponentProps, ReactNode } from 'react';
import InputError from '@/components/input-error';
import { cn } from '@/lib/utils';

/** Controls for the public forms. Always light, whatever the visitor's theme. */
const control =
    'w-full rounded-lg border border-brand-navy/25 bg-white px-3.5 py-2.5 text-base text-brand-navy outline-none placeholder:text-brand-navy/40 focus-visible:border-brand-navy focus-visible:ring-3 focus-visible:ring-brand-orange/50 aria-invalid:border-red-600';

type FieldProps = {
    label: string;
    name: string;
    error?: string;
    optional?: boolean;
    hint?: ReactNode;
    className?: string;
};

function Wrapper({
    label,
    name,
    error,
    optional,
    hint,
    className,
    children,
}: FieldProps & { children: ReactNode }) {
    return (
        <div className={cn('space-y-1.5', className)}>
            <label htmlFor={name} className="block text-sm font-semibold">
                {label}
                {optional && (
                    <span className="font-normal text-brand-navy/60">
                        {' '}
                        (optional)
                    </span>
                )}
            </label>
            {children}
            {hint}
            <InputError message={error} />
        </div>
    );
}

export function TextField({
    label,
    name,
    error,
    optional,
    hint,
    className,
    ...props
}: FieldProps & Omit<ComponentProps<'input'>, 'name' | 'className'>) {
    return (
        <Wrapper {...{ label, name, error, optional, hint, className }}>
            <input
                id={name}
                name={name}
                aria-invalid={Boolean(error)}
                className={control}
                {...props}
            />
        </Wrapper>
    );
}

export function TextAreaField({
    label,
    name,
    error,
    optional,
    hint,
    className,
    ...props
}: FieldProps & Omit<ComponentProps<'textarea'>, 'name' | 'className'>) {
    return (
        <Wrapper {...{ label, name, error, optional, hint, className }}>
            <textarea
                id={name}
                name={name}
                rows={4}
                aria-invalid={Boolean(error)}
                className={control}
                {...props}
            />
        </Wrapper>
    );
}

export function SelectField({
    label,
    name,
    error,
    optional,
    hint,
    className,
    children,
    ...props
}: FieldProps & Omit<ComponentProps<'select'>, 'name' | 'className'>) {
    return (
        <Wrapper {...{ label, name, error, optional, hint, className }}>
            <select
                id={name}
                name={name}
                aria-invalid={Boolean(error)}
                className={control}
                {...props}
            >
                {children}
            </select>
        </Wrapper>
    );
}

export const primaryButton =
    'rounded-lg bg-brand-orange px-7 py-3 font-semibold text-brand-navy transition-colors hover:bg-[#ff8a3d] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-orange disabled:opacity-60';
export const secondaryButton =
    'rounded-lg border-2 border-brand-navy/25 px-6 py-2.5 font-semibold transition-colors hover:bg-brand-navy/5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-orange';
