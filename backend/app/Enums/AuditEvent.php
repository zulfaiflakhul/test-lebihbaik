<?php

namespace App\Enums;

enum AuditEvent: string
{
    case AssetCreated = 'asset.created';
    case AssetUpdated = 'asset.updated';
    case AssetStatusChanged = 'asset.status_changed';
    case AssetDeleted = 'asset.deleted';
    case LoanRecorded = 'loan.recorded';
    case LoanReturned = 'loan.returned';

    public function label(): string
    {
        return match ($this) {
            self::AssetCreated => 'Aset ditambahkan',
            self::AssetUpdated => 'Aset diperbarui',
            self::AssetStatusChanged => 'Status aset berubah',
            self::AssetDeleted => 'Aset dihapus',
            self::LoanRecorded => 'Peminjaman dicatat',
            self::LoanReturned => 'Pengembalian dicatat',
        };
    }
}
