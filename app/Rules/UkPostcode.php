<?php

namespace App\Rules;

use App\Services\PostcodeLookup;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class UkPostcode implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || ! app(PostcodeLookup::class)->find($value)['valid']) {
            $fail('Enter a real UK postcode.');
        }
    }
}
