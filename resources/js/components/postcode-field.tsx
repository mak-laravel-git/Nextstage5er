import { useState } from 'react';
import { TextField } from '@/components/public-form';
import { check as postcodeCheck } from '@/routes/postcode';

export type Found = { valid: boolean; postcode: string; town: string | null };

/** Plain postcode box that shows the town it found, so mistakes stand out. */
export default function PostcodeField({
    label = 'Postcode',
    name,
    value,
    error,
    onChange,
    onFound,
}: {
    label?: string;
    name: string;
    value: string;
    error?: string;
    onChange: (value: string) => void;
    onFound?: (found: Found) => void;
}) {
    const [found, setFound] = useState<Found | null>(null);

    async function look() {
        if (!value.trim()) {
            return;
        }

        try {
            const response = await fetch(
                postcodeCheck({ query: { postcode: value } }).url,
                { headers: { Accept: 'application/json' } },
            );

            if (!response.ok) {
                return;
            }

            const result = (await response.json()) as Found;
            setFound(result);
            onFound?.(result);
        } catch {
            // The server checks the postcode again when the step is sent.
        }
    }

    return (
        <TextField
            label={label}
            name={name}
            value={value}
            error={error}
            autoCapitalize="characters"
            autoComplete="off"
            maxLength={10}
            required
            onChange={(event) => {
                setFound(null);
                onChange(event.target.value);
            }}
            onBlur={look}
            hint={
                <p aria-live="polite" className="text-sm empty:hidden">
                    {found &&
                        !found.valid &&
                        !error &&
                        'We cannot find that postcode'}
                    {found?.valid && found.town && (
                        <span className="font-medium text-emerald-700">
                            Found: {found.town}
                        </span>
                    )}
                </p>
            }
        />
    );
}
