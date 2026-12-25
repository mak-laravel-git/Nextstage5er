<?php

namespace App\Rules;

use App\Services\PostcodeLookup;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class UkPostcode implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $value = is_string($value) ? $value : '';

        if (! app(PostcodeLookup::class)->find($value)['valid']) {
            $fail(PostcodeLookup::problem($value));
        }
    }
}
