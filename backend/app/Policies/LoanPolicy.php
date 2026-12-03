<?php

namespace App\Policies;

use App\Models\Loan;
use App\Models\User;

class LoanPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Loan $loan): bool
    {
        return $user->canManageAssets() || $loan->borrower_id === $user->getKey();
    }

    public function create(User $user): bool
    {
        return $user->canManageAssets();
    }

    public function return(User $user, Loan $loan): bool
    {
        return $user->canManageAssets();
    }
}
