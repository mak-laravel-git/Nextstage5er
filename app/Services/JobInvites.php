<?php

namespace App\Services;

use App\Enums\OperatorStatus;
use App\Models\Journey;
use App\Models\Operator;
use Illuminate\Support\Collection;

/** Offers a new journey to the approved operators closest to the pick-up. */
class JobInvites
{
    public const MAX_MILES = 50;

    public const MAX_OPERATORS = 10;

    public function __construct(private PostcodeLookup $lookup, private Alerts $alerts) {}

    public function sendToNearby(Journey $journey): void
    {
        foreach ($this->nearby($journey) as $operator) {
            $this->send($journey, $operator);
        }
    }

    public function send(Journey $journey, Operator $operator): void
    {
        $quote = $journey->quotes()->firstOrCreate(['operator_id' => $operator->id]);

        if ($quote->wasRecentlyCreated) {
            $this->alerts->jobOffered($quote);
        }
    }

    /** @return Collection<int, Operator> */
    private function nearby(Journey $journey): Collection
    {
        // Without Google there is no position. The admin can still send the job by hand.
        if ($journey->pickup_lat === null || $journey->pickup_lng === null) {
            return collect();
        }

        return Operator::query()->where('status', OperatorStatus::Approved)->whereNotNull('base_postcode')->get()
            ->each(fn (Operator $operator) => $this->locate($operator))
            ->filter(fn (Operator $operator) => $operator->base_lat !== null && $operator->base_lng !== null)
            ->map(fn (Operator $operator) => [
                'operator' => $operator,
                'miles' => self::miles(
                    (float) $journey->pickup_lat, (float) $journey->pickup_lng,
                    (float) $operator->base_lat, (float) $operator->base_lng,
                ),
            ])
            ->filter(fn (array $match) => $match['miles'] <= self::MAX_MILES)
            ->sortBy('miles')
            ->take(self::MAX_OPERATORS)
            ->pluck('operator');
    }

    /** Fills in the position of operators who signed up while Google was not available. */
    private function locate(Operator $operator): void
    {
        if ($operator->base_lat === null) {
            $operator->update($this->position((string) $operator->base_postcode));
        }
    }

    /** @return array{base_lat: float|null, base_lng: float|null} */
    public function position(string $postcode): array
    {
        $found = $this->lookup->find($postcode);

        return ['base_lat' => $found['lat'], 'base_lng' => $found['lng']];
    }

    private static function miles(float $lat1, float $lng1, float $lat2, float $lng2): float
    {
        $a = sin(deg2rad($lat2 - $lat1) / 2) ** 2
            + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin(deg2rad($lng2 - $lng1) / 2) ** 2;

        return 3958.8 * 2 * asin(min(1, sqrt($a)));
    }
}
