<?php

namespace App\Services\User;

use App\Enums\UserRole;
use App\Models\User;
use App\Repositories\User\UserRepository;
use App\Support\Exceptions\BusinessException;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class UserService
{
    public function __construct(private readonly UserRepository $users) {}

    /**
     * @param  array<string, mixed>  $filters
     */
    public function paginate(array $filters, int $perPage): LengthAwarePaginator
    {
        return $this->users->paginate($filters, $perPage);
    }

    public function show(User $user): User
    {
        return $this->users->loadDivision($user);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): User
    {
        $this->assertDivisionAssigned(UserRole::from($data['role']), $data['division_id'] ?? null);

        $user = $this->users->create($data + ['is_active' => true]);

        return $this->users->loadDivision($user);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(User $target, User $actor, array $data): User
    {
        return DB::transaction(function () use ($target, $actor, $data) {
            $user = $this->users->lockForUpdate($target->getKey());

            $role = isset($data['role']) ? UserRole::from($data['role']) : $user->role;
            $divisionId = array_key_exists('division_id', $data) ? $data['division_id'] : $user->division_id;
            $isActive = $data['is_active'] ?? $user->is_active;

            $this->assertDivisionAssigned($role, $divisionId);
            $this->assertNotSelfDowngrade($user, $actor, $role, $isActive);

            $user = $this->users->update($user, $data);

            if (! $user->is_active || (isset($data['password']) && ! $user->is($actor))) {
                $this->users->revokeAccess($user);
            }

            return $this->users->loadDivision($user);
        });
    }

    public function delete(User $target, User $actor): void
    {
        DB::transaction(function () use ($target, $actor) {
            $user = $this->users->lockForUpdate($target->getKey());

            if ($user->is($actor)) {
                throw new BusinessException('Anda tidak dapat menghapus akun Anda sendiri.', 422);
            }

            if ($this->users->hasHistory($user)) {
                throw new BusinessException(
                    'Pengguna ini memiliki riwayat aset atau peminjaman sehingga tidak dapat dihapus. Nonaktifkan akun sebagai gantinya.',
                    409,
                );
            }

            $this->users->revokeAccess($user);
            $this->users->delete($user);
        });
    }

    private function assertDivisionAssigned(UserRole $role, ?string $divisionId): void
    {
        if ($role !== UserRole::Admin && $divisionId === null) {
            throw ValidationException::withMessages([
                'division_id' => 'Divisi wajib diisi untuk peran selain admin.',
            ]);
        }
    }

    private function assertNotSelfDowngrade(User $user, User $actor, UserRole $role, bool $isActive): void
    {
        if (! $user->is($actor)) {
            return;
        }

        if ($role !== $user->role) {
            throw new BusinessException('Anda tidak dapat mengubah peran akun Anda sendiri.', 422);
        }

        if (! $isActive) {
            throw new BusinessException('Anda tidak dapat menonaktifkan akun Anda sendiri.', 422);
        }
    }
}
