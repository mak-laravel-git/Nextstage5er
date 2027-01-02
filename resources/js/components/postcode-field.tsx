import { CircleAlert, CircleCheck } from 'lucide-react';
import { useRef, useState } from 'react';
import { TextField } from '@/components/public-form';
import { check as postcodeCheck } from '@/routes/postcode';

export type Found = {
    valid: boolean;
    postcode: string;
    town: string | null;
    message: string | null;
};

/** Postcode box that turns green or red once the postcode has been checked. */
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
    const latest = useRef(value);

    // A fresh check replaces the error from the last time the form was sent.
    const problem = found ? found.message : error;
    const statusId = `${name}-status`;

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

            // Ignore an answer for a postcode that has been changed since.
            if (latest.current !== value) {
                return;
            }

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
            aria-invalid={Boolean(problem)}
            aria-describedby={statusId}
            className={
                found?.valid ? '[&_input]:border-emerald-600' : undefined
            }
            autoCapitalize="characters"
            autoComplete="off"
            maxLength={10}
            required
            onChange={(event) => {
                latest.current = event.target.value;
                setFound(null);
                onChange(event.target.value);
            }}
            onBlur={look}
            hint={
                <p
                    id={statusId}
                    aria-live="polite"
                    className={`flex items-start gap-1.5 text-sm font-medium empty:hidden [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0 ${problem ? 'text-red-600' : 'text-emerald-700'}`}
                >
                    {problem ? (
                        <>
                            <CircleAlert aria-hidden />
                            {problem}
                        </>
                    ) : (
                        found?.valid && (
                            <>
                                <CircleCheck aria-hidden />
                                {found.town
                                    ? `Verified: ${found.town}`
                                    : 'Valid UK postcode format'}
                            </>
                        )
                    )}
                </p>
            }
        />
    );
}
