<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case AssetManager = 'asset_manager';
    case Employee = 'employee';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Admin',
            self::AssetManager => 'Manajer Aset',
            self::Employee => 'Karyawan',
        };
    }
}
