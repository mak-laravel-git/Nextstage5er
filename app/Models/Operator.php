<?php

namespace App\Models;

use App\Enums\DocumentType;
use App\Enums\OperatorStatus;
use App\Models\Concerns\HasLinkToken;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * A coach or minibus company. Operators have no login in this milestone.
 *
 * @property int $id
 * @property string $company_name
 * @property string $contact_name
 * @property string $email
 * @property string $phone
 * @property string|null $base_postcode
 * @property string|null $base_lat
 * @property string|null $base_lng
 * @property OperatorStatus $status
 * @property Carbon|null $approved_at
 * @property Carbon|null $documents_sent_at
 */
#[Fillable([
    'company_name', 'contact_name', 'email', 'phone', 'fleet_size', 'about',
    'base_postcode', 'base_lat', 'base_lng', 'status', 'admin_notes', 'approved_at', 'documents_sent_at',
])]
class Operator extends Model
{
    use HasLinkToken;

    /** @var array<string, string> */
    protected $attributes = ['status' => 'pending'];

    /** @return HasMany<OperatorDocument, $this> */
    public function documents(): HasMany
    {
        return $this->hasMany(OperatorDocument::class);
    }

    /** @return HasMany<Quote, $this> */
    public function quotes(): HasMany
    {
        return $this->hasMany(Quote::class);
    }

    /**
     * The full list of papers, each with the file the operator sent, if any.
     *
     * @return list<array{type: string, label: string, optional: bool, file: string|null}>
     */
    public function documentList(): array
    {
        $files = $this->documents()->get()->keyBy(fn (OperatorDocument $document) => $document->type->value);

        return array_map(fn (DocumentType $type) => [
            'type' => $type->value,
            'label' => $type->label(),
            'optional' => $type->isOptional(),
            'file' => $files->get($type->value)?->name,
        ], DocumentType::cases());
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['status' => OperatorStatus::class, 'approved_at' => 'datetime', 'documents_sent_at' => 'datetime'];
    }
}
