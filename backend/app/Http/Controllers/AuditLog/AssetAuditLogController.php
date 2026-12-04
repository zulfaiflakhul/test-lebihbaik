<?php

namespace App\Http\Controllers\AuditLog;

use App\Http\Controllers\Controller;
use App\Http\Requests\AuditLog\IndexAuditLogRequest;
use App\Http\Resources\AuditLog\AuditLogResource;
use App\Models\Asset;
use App\Services\AuditLog\AuditLogService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class AssetAuditLogController extends Controller implements HasMiddleware
{
    public function __construct(private readonly AuditLogService $auditLogs) {}

    /**
     * @return list<Middleware>
     */
    public static function middleware(): array
    {
        return [new Middleware('can:viewHistory,asset')];
    }

    public function index(IndexAuditLogRequest $request, Asset $asset): JsonResponse
    {
        $logs = $this->auditLogs->paginate(
            ['asset_id' => $asset->getKey()] + $request->filters(),
            $request->perPage(),
        );

        return ApiResponse::paginated($logs, AuditLogResource::class, 'Riwayat aset berhasil diambil.');
    }
}
