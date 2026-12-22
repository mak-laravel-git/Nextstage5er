<?php

namespace App\Models;

use App\Enums\OperatorStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * A coach or minibus company. Operators have no login in this milestone.
 *
 * @property int $id
 * @property string $company_name
 * @property string $contact_name
 * @property string $email
 * @property OperatorStatus $status
 * @property Carbon|null $approved_at
 */
#[Fillable([
    'company_name', 'contact_name', 'email', 'phone', 'fleet_size', 'about',
    'base_postcode', 'status', 'admin_notes', 'approved_at',
])]
class Operator extends Model
{
    /** @var array<string, string> */
    protected $attributes = ['status' => 'pending'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['status' => OperatorStatus::class, 'approved_at' => 'datetime'];
    }
}
