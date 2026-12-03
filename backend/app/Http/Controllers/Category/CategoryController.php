<?php

namespace App\Http\Controllers\Category;

use App\Http\Controllers\Controller;
use App\Http\Requests\Category\IndexCategoryRequest;
use App\Http\Requests\Category\StoreCategoryRequest;
use App\Http\Requests\Category\UpdateCategoryRequest;
use App\Http\Resources\Category\CategoryResource;
use App\Models\Category;
use App\Services\Category\CategoryService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class CategoryController extends Controller implements HasMiddleware
{
    public function __construct(private readonly CategoryService $categories) {}

    /**
     * @return list<Middleware>
     */
    public static function middleware(): array
    {
        return [
            new Middleware('can:viewAny,'.Category::class, only: ['index']),
            new Middleware('can:create,'.Category::class, only: ['store']),
            new Middleware('can:view,category', only: ['show']),
            new Middleware('can:update,category', only: ['update']),
            new Middleware('can:delete,category', only: ['destroy']),
        ];
    }

    public function index(IndexCategoryRequest $request): JsonResponse
    {
        $categories = $this->categories->paginate($request->filters(), $request->perPage());

        return ApiResponse::paginated($categories, CategoryResource::class, 'Data kategori berhasil diambil.');
    }

    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $category = $this->categories->create($request->validated());

        return ApiResponse::success(
            CategoryResource::make($category)->resolve($request),
            'Kategori berhasil ditambahkan.',
            201,
        );
    }

    public function show(Category $category): JsonResponse
    {
        return ApiResponse::success(
            CategoryResource::make($this->categories->show($category))->resolve(),
            'Data kategori berhasil diambil.',
        );
    }

    public function update(UpdateCategoryRequest $request, Category $category): JsonResponse
    {
        $category = $this->categories->update($category, $request->validated());

        return ApiResponse::success(
            CategoryResource::make($category)->resolve($request),
            'Kategori berhasil diperbarui.',
        );
    }

    public function destroy(Category $category): JsonResponse
    {
        $this->categories->delete($category);

        return ApiResponse::success(null, 'Kategori berhasil dihapus.');
    }
}
