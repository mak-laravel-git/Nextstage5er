<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/**
 * Gives a record an unguessable token, so its link works without a login.
 *
 * @property string $token
 */
trait HasLinkToken
{
    protected static function bootHasLinkToken(): void
    {
        static::creating(fn (Model $model) => $model->setAttribute('token', Str::random(24)));
    }

    protected function initializeHasLinkToken(): void
    {
        $this->makeHidden('token');
    }
}
