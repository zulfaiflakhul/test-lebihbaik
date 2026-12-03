<?php

namespace App\Services\Category;

use App\Models\Category;
use App\Repositories\Category\CategoryRepository;
use App\Support\Exceptions\BusinessException;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class CategoryService
{
    public function __construct(private readonly CategoryRepository $categories) {}

    /**
     * @param  array<string, mixed>  $filters
     */
    public function paginate(array $filters, int $perPage): LengthAwarePaginator
    {
        return $this->categories->paginate($filters, $perPage);
    }

    public function show(Category $category): Category
    {
        return $this->categories->loadAssetsCount($category);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Category
    {
        return $this->categories->loadAssetsCount($this->categories->create($data));
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Category $category, array $data): Category
    {
        return $this->categories->loadAssetsCount($this->categories->update($category, $data));
    }

    public function delete(Category $category): void
    {
        DB::transaction(function () use ($category) {
            $locked = $this->categories->lockForUpdate($category->getKey());

            if ($this->categories->hasAssets($locked)) {
                throw new BusinessException('Kategori tidak dapat dihapus karena masih memiliki aset.', 409);
            }

            $this->categories->delete($locked);
        });
    }
}
