<?php

namespace App\Services\Asset;

use App\Enums\AssetStatus;
use App\Enums\AuditEvent;
use App\Models\Asset;
use App\Repositories\Asset\AssetRepository;
use App\Services\AuditLog\AuditLogService;
use App\Support\Exceptions\BusinessException;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class AssetService
{
    public function __construct(
        private readonly AssetRepository $assets,
        private readonly AuditLogService $audit,
    ) {}

    /**
     * @param  array<string, mixed>  $filters
     */
    public function paginate(array $filters, int $perPage): LengthAwarePaginator
    {
        return $this->assets->paginate($filters, $perPage);
    }

    public function show(Asset $asset): Asset
    {
        return $this->assets->loadRelations($asset);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, string $creatorId): Asset
    {
        $data += ['status' => AssetStatus::Available->value];
        $data['created_by'] = $creatorId;

        return DB::transaction(function () use ($data) {
            $asset = $this->assets->create($data);

            $this->audit->created(AuditEvent::AssetCreated, $asset, "Aset {$asset->code} ({$asset->name}) ditambahkan.");

            return $this->assets->loadRelations($asset);
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Asset $asset, array $data): Asset
    {
        return DB::transaction(function () use ($asset, $data) {
            $locked = $this->assets->lockForUpdate($asset->getKey());

            $statusChanged = isset($data['status']) && $data['status'] !== $locked->status->value;

            if ($statusChanged && $this->assets->hasActiveLoan($locked)) {
                throw new BusinessException('Status aset tidak dapat diubah karena aset sedang dalam proses peminjaman.', 409);
            }

            $before = $locked->getRawOriginal();
            $asset = $this->assets->update($locked, $data);

            $this->audit->updated(
                $statusChanged ? AuditEvent::AssetStatusChanged : AuditEvent::AssetUpdated,
                $asset,
                $before,
                $statusChanged
                    ? sprintf(
                        'Status aset %s diubah dari %s menjadi %s.',
                        $asset->code,
                        AssetStatus::from($before['status'])->label(),
                        $asset->status->label(),
                    )
                    : "Aset {$asset->code} diperbarui.",
            );

            return $this->assets->loadRelations($asset);
        });
    }

    public function delete(Asset $asset): void
    {
        DB::transaction(function () use ($asset) {
            $locked = $this->assets->lockForUpdate($asset->getKey());

            if ($this->assets->hasActiveLoan($locked)) {
                throw new BusinessException('Aset tidak dapat dihapus karena sedang dalam proses peminjaman.', 409);
            }

            $this->assets->delete($locked);

            $this->audit->deleted(AuditEvent::AssetDeleted, $locked, "Aset {$locked->code} ({$locked->name}) dihapus.");
        });
    }
}
