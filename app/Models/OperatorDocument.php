<?php

namespace App\Models;

use App\Enums\DocumentType;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property int $operator_id
 * @property DocumentType $type
 * @property string $name
 * @property string $path
 */
#[Fillable(['type', 'name', 'path'])]
class OperatorDocument extends Model
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['type' => DocumentType::class];
    }
}
