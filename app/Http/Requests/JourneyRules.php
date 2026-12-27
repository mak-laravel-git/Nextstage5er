<?php

namespace App\Http\Requests;

use App\Enums\JourneyReason;
use App\Models\Journey;
use App\Rules\UkPostcode;
use App\Services\PostcodeLookup;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;

/** Rules shared by the public journey form and the admin edit page. */
class JourneyRules
{
    public const MAX_STOPS = 8;

    /** @return array<string, mixed> */
    public static function journey(Request $request, bool $mustBeFuture = true): array
    {
        $date = ['required', 'date_format:Y-m-d', ...($mustBeFuture ? ['after_or_equal:today'] : [])];

        return [
            'trip_type' => ['required', Rule::in(['one_way', 'return'])],
            'pickup_address' => ['required', 'string', 'max:255'],
            'pickup_postcode' => ['required', 'string', 'max:10', new UkPostcode],
            'destination_address' => ['required', 'string', 'max:255'],
            'destination_postcode' => ['required', 'string', 'max:10', new UkPostcode],
            'stops' => ['nullable', 'array', 'max:'.self::MAX_STOPS],
            'stops.*.address' => ['required', 'string', 'max:255'],
            'stops.*.postcode' => ['required', 'string', 'max:10', new UkPostcode],
            'departs_date' => $date,
            'departs_time' => ['required', 'date_format:H:i', function (string $attribute, mixed $value, Closure $fail) use ($request, $mustBeFuture) {
                $departs = self::moment($request->input('departs_date'), $value);

                if ($mustBeFuture && $departs?->isPast()) {
                    $fail('Pick a time that is still to come.');
                }
            }],
            'returns_date' => ['exclude_unless:trip_type,return', ...$date],
            'returns_time' => ['exclude_unless:trip_type,return', 'required', 'date_format:H:i', function (string $attribute, mixed $value, Closure $fail) use ($request) {
                $departs = self::moment($request->input('departs_date'), $request->input('departs_time'));
                $returns = self::moment($request->input('returns_date'), $value);

                if ($departs && $returns && $returns->lessThanOrEqualTo($departs)) {
                    $fail('The return has to be after you set off.');
                }
            }],
            'passengers' => ['required', 'integer', 'min:1', 'max:1000'],
            'hand_luggage' => ['nullable', 'integer', 'min:0', 'max:1000'],
            'medium_cases' => ['nullable', 'integer', 'min:0', 'max:1000'],
            'large_cases' => ['nullable', 'integer', 'min:0', 'max:1000'],
            'reason' => ['required', Rule::enum(JourneyReason::class)],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /** @return array<string, mixed> */
    public static function contact(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'regex:/^\+?[0-9 ()-]{7,20}$/'],
            'no_marketing' => ['sometimes', 'boolean'],
        ];
    }

    /** @return array<string, string> */
    public static function attributeNames(): array
    {
        return [
            'departs_date' => 'date',
            'departs_time' => 'time',
            'returns_date' => 'return date',
            'returns_time' => 'return time',
            'stops.*.address' => 'stop address',
            'stops.*.postcode' => 'stop postcode',
        ];
    }

    private static function moment(mixed $date, mixed $time): ?Carbon
    {
        if (! is_string($date) || ! is_string($time)) {
            return null;
        }

        return rescue(fn () => Carbon::createFromFormat('Y-m-d H:i', "{$date} {$time}"), null, false);
    }

    /**
     * Turns validated input into model attributes. Towns are looked up here,
     * never taken from the browser.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    public static function attributes(array $data): array
    {
        $lookup = app(PostcodeLookup::class);
        $pickup = $lookup->find($data['pickup_postcode']);
        $destination = $lookup->find($data['destination_postcode']);

        $stops = array_values(array_map(function (array $stop) use ($lookup): array {
            $found = $lookup->find($stop['postcode']);

            return ['address' => $stop['address'], 'postcode' => $found['postcode'], 'town' => $found['town']];
        }, $data['stops'] ?? []));

        $attributes = [
            ...array_intersect_key($data, array_flip((new Journey)->getFillable())),
            'pickup_postcode' => $pickup['postcode'],
            'pickup_town' => $pickup['town'],
            'pickup_lat' => $pickup['lat'],
            'pickup_lng' => $pickup['lng'],
            'destination_postcode' => $destination['postcode'],
            'destination_town' => $destination['town'],
            'stops' => $stops,
            'departs_at' => "{$data['departs_date']} {$data['departs_time']}",
            'returns_at' => $data['trip_type'] === 'return' ? "{$data['returns_date']} {$data['returns_time']}" : null,
        ];

        foreach (['hand_luggage', 'medium_cases', 'large_cases'] as $count) {
            $attributes[$count] = (int) ($data[$count] ?? 0);
        }

        return $attributes;
    }
}
