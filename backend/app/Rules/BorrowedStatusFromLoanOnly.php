<?php

namespace App\Rules;

use App\Enums\AssetStatus;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Translation\PotentiallyTranslatedString;

/**
 * Status "Dipinjam" hanya boleh berasal dari pencatatan peminjaman.
 * Lewat form aset, nilai itu hanya diterima bila status aset memang sudah Dipinjam (tidak berubah).
 */
class BorrowedStatusFromLoanOnly implements ValidationRule
{
    public function __construct(private readonly ?AssetStatus $currentStatus = null) {}

    /**
     * @param  Closure(string, ?string=): PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if ($value === AssetStatus::Borrowed->value && $this->currentStatus !== AssetStatus::Borrowed) {
            $fail('Status Dipinjam hanya dapat diatur melalui pencatatan peminjaman.');
        }
    }
}
