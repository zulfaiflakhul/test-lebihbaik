<?php

namespace App\Support\Exceptions;

use App\Support\ApiResponse;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;

final class ApiExceptionRenderer
{
    private const SERVER_ERROR = 'Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.';

    public static function render(Throwable $e, Request $request): ?JsonResponse
    {
        if (! $request->is('api/*') && ! $request->expectsJson()) {
            return null;
        }

        return match (true) {
            $e instanceof BusinessException => ApiResponse::error($e->getMessage(), $e->status()),
            $e instanceof ValidationException => self::validation($e),
            $e instanceof AuthenticationException => ApiResponse::error('Sesi Anda telah berakhir. Silakan login kembali.', 401),
            $e instanceof HttpExceptionInterface => self::http($e),
            default => ApiResponse::error(self::SERVER_ERROR, 500),
        };
    }

    private static function validation(ValidationException $e): JsonResponse
    {
        $errors = $e->errors();
        $message = collect($errors)->flatten()->first() ?? 'Data yang dikirim tidak valid.';

        return ApiResponse::error($message, 422, $errors);
    }

    private static function http(HttpExceptionInterface $e): JsonResponse
    {
        $status = $e->getStatusCode();
        $headers = $e->getHeaders();

        $message = match (true) {
            $status === 401 => 'Sesi Anda telah berakhir. Silakan login kembali.',
            $status === 403 => 'Anda tidak memiliki akses untuk melakukan tindakan ini.',
            $status === 404 => 'Data atau halaman yang diminta tidak ditemukan.',
            $status === 405 => 'Metode permintaan tidak diizinkan untuk alamat ini.',
            $status === 419 => 'Sesi keamanan tidak valid atau sudah kedaluwarsa. Muat ulang halaman lalu coba lagi.',
            $status === 429 => self::throttle($headers),
            $status >= 500 => self::SERVER_ERROR,
            default => $e->getMessage() !== '' ? $e->getMessage() : 'Permintaan tidak dapat diproses.',
        };

        return ApiResponse::error($message, $status, null, $headers);
    }

    /**
     * @param  array<string, mixed>  $headers
     */
    private static function throttle(array $headers): string
    {
        $seconds = $headers['Retry-After'] ?? null;

        return $seconds !== null
            ? "Terlalu banyak percobaan. Silakan coba lagi dalam {$seconds} detik."
            : 'Terlalu banyak percobaan. Silakan coba beberapa saat lagi.';
    }
}
