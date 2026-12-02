<?php

namespace App\Enums;

enum ItemCondition: string
{
    case Good = 'good';
    case MinorDamage = 'minor_damage';
    case Damaged = 'damaged';

    public function label(): string
    {
        return match ($this) {
            self::Good => 'Baik',
            self::MinorDamage => 'Rusak ringan',
            self::Damaged => 'Rusak',
        };
    }
}
