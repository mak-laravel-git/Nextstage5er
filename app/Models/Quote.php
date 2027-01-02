<?php

namespace App\Models;

use App\Models\Concerns\HasLinkToken;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * One operator's price for a journey. The customer accepts it, then the operator confirms.
 *
 * @property int $id
 * @property int $journey_id
 * @property string|null $price Empty until the operator answers.
 * @property string|null $vehicle
 * @property int|null $seats
 * @property string|null $note
 * @property Carbon|null $accepted_at
 * @property Carbon|null $confirmed_at
 * @property-read Journey $journey
 * @property-read Operator $operator
 */
#[Fillable(['operator_id', 'price', 'vehicle', 'seats', 'note', 'accepted_at', 'confirmed_at'])]
class Quote extends Model
{
    use HasLinkToken;

    /** @return BelongsTo<Journey, $this> */
    public function journey(): BelongsTo
    {
        return $this->belongsTo(Journey::class);
    }

    /** @return BelongsTo<Operator, $this> */
    public function operator(): BelongsTo
    {
        return $this->belongsTo(Operator::class);
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['price' => 'decimal:2', 'accepted_at' => 'datetime', 'confirmed_at' => 'datetime'];
    }
}
