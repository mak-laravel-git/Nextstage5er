<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

/**
 * Application-wide key/value settings, cached until the next save.
 *
 * @property string $key
 * @property string|null $value
 */
#[Fillable(['key', 'value'])]
class Setting extends Model
{
    private const CACHE_KEY = 'app_settings';

    public $incrementing = false;

    protected $primaryKey = 'key';

    protected $keyType = 'string';

    /** @return array<string, string|null> */
    public static function values(): array
    {
        // rescue(): the table does not exist before the first migration.
        return rescue(
            fn () => Cache::rememberForever(self::CACHE_KEY, fn () => self::query()->pluck('value', 'key')->all()),
            [],
            false,
        );
    }

    public static function get(string $key, ?string $default = null): ?string
    {
        return self::values()[$key] ?? $default;
    }

    public static function allowsRegistration(): bool
    {
        return self::get('allow_registration', '0') === '1';
    }

    /** @param array<string, string|null> $values */
    public static function put(array $values): void
    {
        foreach ($values as $key => $value) {
            self::query()->updateOrCreate(['key' => $key], ['value' => $value]);
        }

        Cache::forget(self::CACHE_KEY);
    }
}
