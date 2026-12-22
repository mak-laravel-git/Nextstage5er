<?php

namespace App\Models;

use App\Enums\JourneyReason;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $trip_type
 * @property list<array{address: string, postcode: string, town: string|null}>|null $stops
 * @property Carbon $departs_at
 * @property Carbon|null $returns_at
 * @property JourneyReason $reason
 */
#[Fillable([
    'trip_type', 'pickup_address', 'pickup_postcode', 'pickup_town', 'pickup_lat', 'pickup_lng',
    'destination_address', 'destination_postcode', 'destination_town', 'stops', 'departs_at', 'returns_at',
    'passengers', 'hand_luggage', 'medium_cases', 'large_cases', 'reason', 'notes', 'name', 'email', 'phone',
])]
class Journey extends Model
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'stops' => 'array',
            'departs_at' => 'datetime',
            'returns_at' => 'datetime',
            'reason' => JourneyReason::class,
        ];
    }
}
