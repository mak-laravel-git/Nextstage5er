<?php

namespace App\Enums;

/** The papers every new operator is asked for, in the client's order. */
enum DocumentType: string
{
    case Company = 'company';
    case Bank = 'bank';
    case Licence = 'licence';
    case Liability = 'liability';
    case FleetInsurance = 'fleet_insurance';
    case Fleet = 'fleet';

    public function label(): string
    {
        return match ($this) {
            self::Company => 'General company details, including company registration number',
            self::Bank => 'Company bank details',
            self::Licence => 'Operator licence number and details',
            self::Liability => 'Public liability insurance certificate and information, covering up to £10 million',
            self::FleetInsurance => 'Fleet insurance certificate and information',
            self::Fleet => 'Fleet information, including vehicle registration number',
        };
    }

    public function isOptional(): bool
    {
        return $this === self::Fleet;
    }
}
