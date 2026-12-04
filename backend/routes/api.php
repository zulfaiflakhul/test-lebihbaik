<?php

use App\Http\Controllers\Asset\AssetController;
use App\Http\Controllers\AuditLog\AssetAuditLogController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Category\CategoryController;
use App\Http\Controllers\Dashboard\DashboardController;
use App\Http\Controllers\Division\DivisionController;
use App\Http\Controllers\Division\DivisionUserController;
use App\Http\Controllers\Loan\BorrowerController;
use App\Http\Controllers\Loan\LoanController;
use App\Http\Controllers\User\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->name('auth.')->group(function () {
    Route::post('login', [AuthController::class, 'login'])
        ->middleware('throttle:login')
        ->name('login');

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('logout', [AuthController::class, 'logout'])->name('logout');
        Route::get('me', [AuthController::class, 'me'])->name('me');
    });
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::apiResource('divisions', DivisionController::class);
    Route::get('divisions/{division}/users', [DivisionUserController::class, 'index'])
        ->name('divisions.users.index');

    Route::apiResource('users', UserController::class);
    Route::apiResource('categories', CategoryController::class);
    Route::apiResource('assets', AssetController::class);
    Route::get('assets/{asset}/audit-logs', [AssetAuditLogController::class, 'index'])->name('assets.audit-logs.index');

    Route::get('borrowers', [BorrowerController::class, 'index'])->name('borrowers.index');
    Route::apiResource('loans', LoanController::class)->only(['index', 'store', 'show']);
    Route::post('loans/{loan}/return', [LoanController::class, 'return'])->name('loans.return');
});
