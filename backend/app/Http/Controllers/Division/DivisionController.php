<?php

namespace App\Http\Controllers\Division;

use App\Http\Controllers\Controller;
use App\Http\Requests\Division\IndexDivisionRequest;
use App\Http\Requests\Division\StoreDivisionRequest;
use App\Http\Requests\Division\UpdateDivisionRequest;
use App\Http\Resources\Division\DivisionResource;
use App\Models\Division;
use App\Services\Division\DivisionService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class DivisionController extends Controller implements HasMiddleware
{
    public function __construct(private readonly DivisionService $divisions) {}

    /**
     * @return list<Middleware>
     */
    public static function middleware(): array
    {
        return [
            new Middleware('can:viewAny,'.Division::class, only: ['index']),
            new Middleware('can:create,'.Division::class, only: ['store']),
            new Middleware('can:view,division', only: ['show']),
            new Middleware('can:update,division', only: ['update']),
            new Middleware('can:delete,division', only: ['destroy']),
        ];
    }

    public function index(IndexDivisionRequest $request): JsonResponse
    {
        $divisions = $this->divisions->paginate($request->filters(), $request->perPage());

        return ApiResponse::paginated($divisions, DivisionResource::class, 'Data divisi berhasil diambil.');
    }

    public function store(StoreDivisionRequest $request): JsonResponse
    {
        $division = $this->divisions->create($request->validated());

        return ApiResponse::success(
            DivisionResource::make($division)->resolve($request),
            'Divisi berhasil ditambahkan.',
            201,
        );
    }

    public function show(Division $division): JsonResponse
    {
        return ApiResponse::success(
            DivisionResource::make($this->divisions->show($division))->resolve(),
            'Data divisi berhasil diambil.',
        );
    }

    public function update(UpdateDivisionRequest $request, Division $division): JsonResponse
    {
        $division = $this->divisions->update($division, $request->validated());

        return ApiResponse::success(
            DivisionResource::make($division)->resolve($request),
            'Divisi berhasil diperbarui.',
        );
    }

    public function destroy(Division $division): JsonResponse
    {
        $this->divisions->delete($division);

        return ApiResponse::success(null, 'Divisi berhasil dihapus.');
    }
}
