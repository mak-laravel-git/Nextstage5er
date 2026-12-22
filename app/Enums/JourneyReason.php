<?php

namespace App\Enums;

enum JourneyReason: string
{
    case School = 'school';
    case Wedding = 'wedding';
    case Airport = 'airport';
    case Sports = 'sports';
    case Corporate = 'corporate';
    case DayTrip = 'day_trip';
    case Event = 'event';
    case Party = 'party';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::School => 'School trip',
            self::Wedding => 'Wedding',
            self::Airport => 'Airport transfer',
            self::Sports => 'Sports fixture',
            self::Corporate => 'Business travel',
            self::DayTrip => 'Day trip',
            self::Event => 'Concert or event',
            self::Party => 'Stag or hen party',
            self::Other => 'Something else',
        };
    }

    /** @return list<array{value: string, label: string}> */
    public static function options(): array
    {
        return array_map(fn (self $reason) => ['value' => $reason->value, 'label' => $reason->label()], self::cases());
    }
}
