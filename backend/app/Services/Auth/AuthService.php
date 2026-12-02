<?php

namespace App\Services\Auth;

use App\Models\User;
use App\Repositories\Auth\AuthRepository;
use App\Support\Exceptions\BusinessException;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthService
{
    public function __construct(private readonly AuthRepository $users) {}

    public function login(string $email, string $password): User
    {
        $user = $this->users->findByEmail($email);

        if ($user === null || ! Hash::check($password, $user->password)) {
            throw new BusinessException('Email atau kata sandi salah.', 401);
        }

        if (! $user->is_active) {
            throw new BusinessException('Akun Anda dinonaktifkan. Silakan hubungi admin.', 403);
        }

        Auth::guard('web')->login($user);
        $this->users->markLoggedIn($user);

        return $this->users->loadProfile($user);
    }

    public function logout(): void
    {
        Auth::guard('web')->logout();
    }

    public function profile(User $user): User
    {
        return $this->users->loadProfile($user);
    }
}
