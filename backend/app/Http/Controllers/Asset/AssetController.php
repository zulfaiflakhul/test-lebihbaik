<?php

namespace App\Http\Controllers\Asset;

use App\Http\Controllers\Controller;
use App\Http\Requests\Asset\IndexAssetRequest;
use App\Http\Requests\Asset\StoreAssetRequest;
use App\Http\Requests\Asset\UpdateAssetRequest;
use App\Http\Resources\Asset\AssetResource;
use App\Models\Asset;
use App\Services\Asset\AssetService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class AssetController extends Controller implements HasMiddleware
{
    public function __construct(private readonly AssetService $assets) {}

    /**
     * @return list<Middleware>
     */
    public static function middleware(): array
    {
        return [
            new Middleware('can:viewAny,'.Asset::class, only: ['index']),
            new Middleware('can:create,'.Asset::class, only: ['store']),
            new Middleware('can:view,asset', only: ['show']),
            new Middleware('can:update,asset', only: ['update']),
            new Middleware('can:delete,asset', only: ['destroy']),
        ];
    }

    public function index(IndexAssetRequest $request): JsonResponse
    {
        $assets = $this->assets->paginate($request->filters(), $request->perPage());

        return ApiResponse::paginated($assets, AssetResource::class, 'Data aset berhasil diambil.');
    }

    public function store(StoreAssetRequest $request): JsonResponse
    {
        $asset = $this->assets->create($request->validated(), $request->user()->getKey());

        return ApiResponse::success(
            AssetResource::make($asset)->resolve($request),
            'Aset berhasil ditambahkan.',
            201,
        );
    }

    public function show(Asset $asset): JsonResponse
    {
        return ApiResponse::success(
            AssetResource::make($this->assets->show($asset))->resolve(),
            'Data aset berhasil diambil.',
        );
    }

    public function update(UpdateAssetRequest $request, Asset $asset): JsonResponse
    {
        $asset = $this->assets->update($asset, $request->validated());

        return ApiResponse::success(
            AssetResource::make($asset)->resolve($request),
            'Aset berhasil diperbarui.',
        );
    }

    public function destroy(Asset $asset): JsonResponse
    {
        $this->assets->delete($asset);

        return ApiResponse::success(null, 'Aset berhasil dihapus.');
    }
}
