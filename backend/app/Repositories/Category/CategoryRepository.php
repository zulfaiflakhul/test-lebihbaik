<?php

namespace App\Repositories\Category;

use App\Enums\AssetStatus;
use App\Models\Category;
use App\Support\LikePattern;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class CategoryRepository
{
    public const SORTABLE = ['code', 'name', 'created_at'];

    /**
     * @param  array{search?: ?string, sort?: ?string, direction?: ?string}  $filters
     */
    public function paginate(array $filters, int $perPage): LengthAwarePaginator
    {
        $sort = in_array($filters['sort'] ?? null, self::SORTABLE, true) ? $filters['sort'] : 'name';
        $direction = ($filters['direction'] ?? 'asc') === 'desc' ? 'desc' : 'asc';

        return Category::query()
            ->withCount($this->assetCounts())
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $pattern = LikePattern::contains($search);

                $query->where(fn (Builder $query) => $query
                    ->where('code', 'ILIKE', $pattern)
                    ->orWhere('name', 'ILIKE', $pattern));
            })
            ->orderBy($sort, $direction)
            ->orderBy('id')
            ->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): Category
    {
        return Category::query()->create($attributes);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Category $category, array $attributes): Category
    {
        $category->update($attributes);

        return $category;
    }

    public function delete(Category $category): void
    {
        $category->delete();
    }

    public function lockForUpdate(string $id): Category
    {
        return Category::query()->whereKey($id)->lockForUpdate()->firstOrFail();
    }

    public function hasAssets(Category $category): bool
    {
        return $category->assets()->withTrashed()->exists();
    }

    public function loadAssetsCount(Category $category): Category
    {
        return $category->loadCount($this->assetCounts());
    }

    /**
     * @return array<int|string, mixed>
     */
    private function assetCounts(): array
    {
        return [
            'assets',
            'assets as available_assets_count' => fn (Builder $query) => $query->where('status', AssetStatus::Available),
        ];
    }
}
