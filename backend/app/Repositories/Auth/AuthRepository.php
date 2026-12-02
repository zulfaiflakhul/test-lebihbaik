<?php

namespace App\Repositories\Auth;

use App\Models\User;
use Illuminate\Support\Str;

class AuthRepository
{
    public function findByEmail(string $email): ?User
    {
        return User::query()
            ->whereRaw('LOWER(email) = ?', [Str::lower($email)])
            ->first();
    }

    public function markLoggedIn(User $user): void
    {
        $now = now();

        User::query()->whereKey($user->getKey())->update(['last_login_at' => $now]);

        $user->setAttribute('last_login_at', $now)->syncOriginalAttribute('last_login_at');
    }

    public function loadProfile(User $user): User
    {
        return $user->load('division');
    }
}
