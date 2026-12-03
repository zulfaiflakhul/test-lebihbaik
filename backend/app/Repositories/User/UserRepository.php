<?php

namespace App\Repositories\User;

use App\Models\Asset;
use App\Models\Loan;
use App\Models\User;
use App\Support\LikePattern;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class UserRepository
{
    public const SORTABLE = ['name', 'email', 'role', 'created_at', 'last_login_at'];

    /**
     * @param  array{search?: ?string, name_only?: bool, role?: ?string, division_id?: ?string, is_active?: ?bool, sort?: ?string, direction?: ?string}  $filters
     */
    public function paginate(array $filters, int $perPage): LengthAwarePaginator
    {
        $sort = in_array($filters['sort'] ?? null, self::SORTABLE, true) ? $filters['sort'] : 'name';
        $direction = ($filters['direction'] ?? 'asc') === 'desc' ? 'desc' : 'asc';

        return User::query()
            ->with('division')
            ->when($filters['search'] ?? null, function (Builder $query, string $search) use ($filters) {
                $pattern = LikePattern::contains($search);

                $query->where(fn (Builder $query) => $query
                    ->where('name', 'ILIKE', $pattern)
                    ->unless($filters['name_only'] ?? false, fn (Builder $query) => $query->orWhere('email', 'ILIKE', $pattern)));
            })
            ->when($filters['role'] ?? null, fn (Builder $query, string $role) => $query->where('role', $role))
            ->when($filters['division_id'] ?? null, fn (Builder $query, string $id) => $query->where('division_id', $id))
            ->when(($filters['is_active'] ?? null) !== null, fn (Builder $query) => $query->where('is_active', $filters['is_active']))
            ->orderBy($sort, $direction)
            ->orderBy('id')
            ->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): User
    {
        return User::query()->create($attributes);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(User $user, array $attributes): User
    {
        $user->update($attributes);

        return $user;
    }

    public function delete(User $user): void
    {
        $user->delete();
    }

    public function find(string $id): ?User
    {
        return User::query()->find($id);
    }

    public function lockForUpdate(string $id): User
    {
        return User::query()->whereKey($id)->lockForUpdate()->firstOrFail();
    }

    public function hasHistory(User $user): bool
    {
        $id = $user->getKey();

        return Asset::withTrashed()->where('created_by', $id)->exists()
            || Loan::query()
                ->where(fn (Builder $query) => $query
                    ->where('borrower_id', $id)
                    ->orWhere('requested_by', $id)
                    ->orWhere('reviewed_by', $id)
                    ->orWhere('return_verified_by', $id))
                ->exists();
    }

    public function revokeAccess(User $user): void
    {
        DB::table('sessions')->where('user_id', $user->getKey())->delete();
        $user->tokens()->delete();
    }

    public function loadDivision(User $user): User
    {
        return $user->load('division');
    }
}
