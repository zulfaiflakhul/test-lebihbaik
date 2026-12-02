<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\Auth\AuthUserResource;
use App\Services\Auth\AuthService;
use App\Support\ApiResponse;
use App\Support\Exceptions\BusinessException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(private readonly AuthService $authService) {}

    public function login(LoginRequest $request): JsonResponse
    {
        if (! $request->hasSession()) {
            throw new BusinessException('Permintaan login harus berasal dari aplikasi web yang diizinkan.', 403);
        }

        $user = $this->authService->login(
            $request->validated('email'),
            $request->validated('password'),
        );

        $request->session()->regenerate();

        return ApiResponse::success(
            ['user' => AuthUserResource::make($user)->resolve($request)],
            'Login berhasil.',
        );
    }

    public function logout(Request $request): JsonResponse
    {
        $this->authService->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return ApiResponse::success(null, 'Logout berhasil.');
    }

    public function me(Request $request): JsonResponse
    {
        $user = $this->authService->profile($request->user());

        return ApiResponse::success(
            ['user' => AuthUserResource::make($user)->resolve($request)],
            'Data pengguna berhasil diambil.',
        );
    }
}
