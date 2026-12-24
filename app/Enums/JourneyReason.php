<?php

namespace App\Enums;

enum JourneyReason: string
{
    case Airport = 'airport';
    case Business = 'business';
    case ChristmasParty = 'christmas_party';
    case Education = 'education';
    case EventsStaffing = 'events_staffing';
    case Festival = 'festival';
    case Football = 'football';
    case Funeral = 'funeral';
    case HenParty = 'hen_party';
    case HorseRacing = 'horse_racing';
    case Leisure = 'leisure';
    case Rugby = 'rugby';
    case Seaside = 'seaside';
    case Security = 'security';
    case StagParty = 'stag_party';
    case Wedding = 'wedding';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Airport => 'Airport transfers',
            self::Business => 'Business',
            self::ChristmasParty => 'Christmas party',
            self::Education => 'Education',
            self::EventsStaffing => 'Events staffing',
            self::Festival => 'Festival',
            self::Football => 'Football',
            self::Funeral => 'Funeral',
            self::HenParty => 'Hen party',
            self::HorseRacing => 'Horse racing',
            self::Leisure => 'Leisure',
            self::Rugby => 'Rugby',
            self::Seaside => 'Seaside',
            self::Security => 'Security',
            self::StagParty => 'Stag party',
            self::Wedding => 'Wedding',
            self::Other => 'Other',
        };
    }

    /** @return list<array{value: string, label: string}> */
    public static function options(): array
    {
        return array_map(fn (self $reason) => ['value' => $reason->value, 'label' => $reason->label()], self::cases());
    }
}
