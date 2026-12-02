<?php

namespace App\Enums;

enum LoanStatus: string
{
    case Pending = 'pending';
    case Borrowed = 'borrowed';
    case ReturnPending = 'return_pending';
    case Returned = 'returned';
    case Rejected = 'rejected';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Menunggu persetujuan',
            self::Borrowed => 'Dipinjam',
            self::ReturnPending => 'Menunggu verifikasi pengembalian',
            self::Returned => 'Dikembalikan',
            self::Rejected => 'Ditolak',
            self::Cancelled => 'Dibatalkan',
        };
    }

    public function isActive(): bool
    {
        return in_array($this, self::active(), true);
    }

    /**
     * @return list<self>
     */
    public static function active(): array
    {
        return [self::Pending, self::Borrowed, self::ReturnPending];
    }

    /**
     * @return list<string>
     */
    public static function activeValues(): array
    {
        return array_map(fn (self $status) => $status->value, self::active());
    }

    /**
     * @return list<self>
     */
    public function allowedTransitions(): array
    {
        return match ($this) {
            self::Pending => [self::Borrowed, self::Rejected, self::Cancelled],
            self::Borrowed => [self::ReturnPending, self::Returned],
            self::ReturnPending => [self::Returned],
            default => [],
        };
    }

    public function canTransitionTo(self $next): bool
    {
        return in_array($next, $this->allowedTransitions(), true);
    }
}
