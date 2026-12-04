<?php

namespace App\Repositories\Asset;

use App\Models\Asset;
use App\Support\LikePattern;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class AssetRepository
{
    public const SORTABLE = ['code', 'name', 'status', 'created_at'];

    /**
     * @param  array{search?: ?string, status?: ?string, category_id?: ?string, sort?: ?string, direction?: ?string}  $filters
     */
    public function paginate(array $filters, int $perPage): LengthAwarePaginator
    {
        $sort = in_array($filters['sort'] ?? null, self::SORTABLE, true) ? $filters['sort'] : 'created_at';
        $direction = ($filters['direction'] ?? 'desc') === 'asc' ? 'asc' : 'desc';

        return Asset::query()
            ->with(['category', 'activeLoan'])
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $pattern = LikePattern::contains($search);

                $query->where(fn (Builder $query) => $query
                    ->where('name', 'ILIKE', $pattern)
                    ->orWhere('code', 'ILIKE', $pattern));
            })
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status))
            ->when($filters['category_id'] ?? null, fn (Builder $query, string $categoryId) => $query->where('category_id', $categoryId))
            ->orderBy($sort, $direction)
            ->orderBy('id')
            ->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): Asset
    {
        return Asset::query()->create($attributes);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Asset $asset, array $attributes): Asset
    {
        $asset->update($attributes);

        return $asset;
    }

    public function delete(Asset $asset): void
    {
        $asset->delete();
    }

    public function lockForUpdate(string $id): Asset
    {
        return Asset::query()->whereKey($id)->lockForUpdate()->firstOrFail();
    }

    public function findForUpdate(string $id): ?Asset
    {
        return Asset::query()->whereKey($id)->lockForUpdate()->first();
    }

    public function hasActiveLoan(Asset $asset): bool
    {
        return $asset->activeLoan()->exists();
    }

    public function loadRelations(Asset $asset): Asset
    {
        return $asset->load(['category', 'creator', 'activeLoan', 'latestDamageLoan']);
    }
}
