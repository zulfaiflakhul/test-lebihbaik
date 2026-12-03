<?php

namespace App\Services\Division;

use App\Models\Division;
use App\Repositories\Division\DivisionRepository;
use App\Support\Exceptions\BusinessException;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class DivisionService
{
    public function __construct(private readonly DivisionRepository $divisions) {}

    /**
     * @param  array<string, mixed>  $filters
     */
    public function paginate(array $filters, int $perPage): LengthAwarePaginator
    {
        return $this->divisions->paginate($filters, $perPage);
    }

    public function show(Division $division): Division
    {
        return $this->divisions->loadUsersCount($division);
    }

    /**
     * @param  array{code: string, name: string}  $data
     */
    public function create(array $data): Division
    {
        return $this->divisions->loadUsersCount($this->divisions->create($data));
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Division $division, array $data): Division
    {
        return $this->divisions->loadUsersCount($this->divisions->update($division, $data));
    }

    public function delete(Division $division): void
    {
        DB::transaction(function () use ($division) {
            $locked = $this->divisions->lockForUpdate($division->getKey());

            if ($this->divisions->hasUsers($locked)) {
                throw new BusinessException('Divisi tidak dapat dihapus karena masih memiliki pengguna.', 409);
            }

            if ($this->divisions->hasLoans($locked)) {
                throw new BusinessException('Divisi tidak dapat dihapus karena memiliki riwayat peminjaman.', 409);
            }

            $this->divisions->delete($locked);
        });
    }
}
