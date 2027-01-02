<?php

namespace App\Services;

use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

/**
 * Checks a UK postcode and finds its town with the Google Maps Geocoding API.
 * Without an API key only the format is checked and no town is returned.
 */
class PostcodeLookup
{
    private const PATTERN = '/^(GIR 0AA|[A-PR-UWYZ][A-HK-Y]?\d[A-Z\d]? \d[ABD-HJLNP-UW-Z]{2})$/';

    public static function normalise(string $postcode): string
    {
        $compact = strtoupper((string) preg_replace('/\s+/', '', $postcode));

        return strlen($compact) > 3 ? substr($compact, 0, -3).' '.substr($compact, -3) : $compact;
    }

    /** Tells the customer what is wrong with a postcode that find() turned down. */
    public static function problem(string $postcode): string
    {
        // UK postcodes always start with a letter, most other countries use digits.
        return preg_match('/^\d[A-Z\d-]{3,}$/', str_replace(' ', '', self::normalise($postcode))) === 1
            ? "We don't cover this country. Please enter a UK postcode."
            : 'This is not a valid UK postcode.';
    }

    /** @return array{valid: bool, postcode: string, town: string|null, lat: float|null, lng: float|null} */
    public function find(string $postcode): array
    {
        $postcode = self::normalise($postcode);
        $result = ['valid' => false, 'postcode' => $postcode, 'town' => null, 'lat' => null, 'lng' => null];

        if (preg_match(self::PATTERN, $postcode) !== 1) {
            return $result;
        }

        $result['valid'] = true;
        $key = config('services.google.maps_key');

        if (blank($key)) {
            return $result;
        }

        if ($cached = Cache::get("postcode:{$postcode}")) {
            return $cached;
        }

        $response = rescue(fn () => Http::timeout(5)->get('https://maps.googleapis.com/maps/api/geocode/json', [
            'components' => "postal_code:{$postcode}|country:GB",
            'key' => $key,
        ])->json());

        // A failed or refused request must not block the customer.
        if (! in_array($response['status'] ?? null, ['OK', 'ZERO_RESULTS'], true)) {
            logger()->warning('Postcode lookup failed', ['status' => $response['status'] ?? null]);

            return $result;
        }

        $match = Arr::first(
            (array) ($response['results'] ?? []),
            fn (mixed $item) => is_array($item) && in_array('postal_code', (array) ($item['types'] ?? []), true),
        );

        if ($match === null) {
            $result['valid'] = false;
        } else {
            $parts = (array) ($match['address_components'] ?? []);
            $ofType = fn (string $type) => Arr::first(
                $parts,
                fn (mixed $part) => is_array($part) && in_array($type, (array) ($part['types'] ?? []), true),
            );
            $town = $ofType('postal_town') ?? $ofType('locality');

            $result['town'] = $town['long_name'] ?? null;
            $result['lat'] = $match['geometry']['location']['lat'] ?? null;
            $result['lng'] = $match['geometry']['location']['lng'] ?? null;
        }

        Cache::put("postcode:{$postcode}", $result, now()->addDays(30));

        return $result;
    }
}
