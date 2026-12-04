<?php

namespace App\Repositories\Division;

use App\Enums\LoanStatus;
use App\Models\Division;
use App\Models\Loan;
use App\Support\LikePattern;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class DivisionRepository
{
    public const SORTABLE = ['code', 'name', 'created_at'];

    /**
     * @param  array{search?: ?string, sort?: ?string, direction?: ?string}  $filters
     */
    public function paginate(array $filters, int $perPage): LengthAwarePaginator
    {
        $sort = in_array($filters['sort'] ?? null, self::SORTABLE, true) ? $filters['sort'] : 'name';
        $direction = ($filters['direction'] ?? 'asc') === 'desc' ? 'desc' : 'asc';

        return Division::query()
            ->withCount($this->memberCounts())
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
     * @param  array{code: string, name: string}  $attributes
     */
    public function create(array $attributes): Division
    {
        return Division::query()->create($attributes);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Division $division, array $attributes): Division
    {
        $division->update($attributes);

        return $division;
    }

    public function delete(Division $division): void
    {
        $division->delete();
    }

    public function find(string $id): ?Division
    {
        return Division::query()->find($id);
    }

    public function lockForUpdate(string $id): Division
    {
        return Division::query()->whereKey($id)->lockForUpdate()->firstOrFail();
    }

    public function hasUsers(Division $division): bool
    {
        return $division->users()->exists();
    }

    public function hasLoans(Division $division): bool
    {
        return Loan::query()->where('division_id', $division->getKey())->exists();
    }

    public function loadUsersCount(Division $division): Division
    {
        return $division->loadCount($this->memberCounts());
    }

    /**
     * @return array<int|string, mixed>
     */
    private function memberCounts(): array
    {
        return [
            'users',
            'loans as active_loans_count' => fn (Builder $query) => $query->whereIn('status', LoanStatus::activeValues()),
        ];
    }
}
