<?php

namespace App\Models;

use App\Enums\JourneyReason;
use App\Models\Concerns\HasLinkToken;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $trip_type
 * @property string $pickup_postcode
 * @property string|null $pickup_town
 * @property string|null $pickup_lat
 * @property string|null $pickup_lng
 * @property string $destination_postcode
 * @property string|null $destination_town
 * @property int $passengers
 * @property int $hand_luggage
 * @property int $medium_cases
 * @property int $large_cases
 * @property list<array{address: string, postcode: string, town: string|null}>|null $stops
 * @property Carbon $departs_at
 * @property Carbon|null $returns_at
 * @property JourneyReason $reason
 * @property string $email
 * @property string|null $phone
 * @property string|null $notes
 * @property bool $no_marketing
 */
#[Fillable([
    'trip_type', 'pickup_address', 'pickup_postcode', 'pickup_town', 'pickup_lat', 'pickup_lng',
    'destination_address', 'destination_postcode', 'destination_town', 'stops', 'departs_at', 'returns_at',
    'passengers', 'hand_luggage', 'medium_cases', 'large_cases', 'reason', 'notes', 'name', 'email', 'phone',
    'no_marketing',
])]
class Journey extends Model
{
    use HasLinkToken;

    /** @return HasMany<Quote, $this> */
    public function quotes(): HasMany
    {
        return $this->hasMany(Quote::class);
    }

    /**
     * What the customer and the operator both see. Never the customer's contact details.
     *
     * @return array<string, mixed>
     */
    public function summary(): array
    {
        $place = fn (string $postcode, ?string $town) => $town ? "{$town}, {$postcode}" : $postcode;

        return [
            'pickup' => $place($this->pickup_postcode, $this->pickup_town),
            'stops' => array_map(fn (array $stop) => $place($stop['postcode'], $stop['town'] ?? null), $this->stops ?? []),
            'destination' => $place($this->destination_postcode, $this->destination_town),
            'departs' => $this->departs_at->format('D j M Y, H:i'),
            'returns' => $this->returns_at?->format('D j M Y, H:i'),
            'passengers' => $this->passengers,
            'luggage' => "{$this->hand_luggage} hand, {$this->medium_cases} medium, {$this->large_cases} large",
            'reason' => $this->reason->label(),
        ];
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'stops' => 'array',
            'departs_at' => 'datetime',
            'returns_at' => 'datetime',
            'reason' => JourneyReason::class,
            'no_marketing' => 'boolean',
        ];
    }
}
