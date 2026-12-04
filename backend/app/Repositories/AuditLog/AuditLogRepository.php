<?php

namespace App\Repositories\AuditLog;

use App\Models\Asset;
use App\Models\AuditLog;
use App\Models\Loan;
use App\Support\LikePattern;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;

class AuditLogRepository
{
    public const SORTABLE = ['created_at', 'event'];

    /**
     * @param  array{search?: ?string, event?: ?string, asset_id?: ?string, from?: ?string, to?: ?string, sort?: ?string, direction?: ?string}  $filters
     */
    public function paginate(array $filters, int $perPage): LengthAwarePaginator
    {
        $sort = in_array($filters['sort'] ?? null, self::SORTABLE, true) ? $filters['sort'] : 'created_at';
        $direction = ($filters['direction'] ?? 'desc') === 'asc' ? 'asc' : 'desc';

        return AuditLog::query()
            ->with('user')
            ->when($filters['search'] ?? null, fn (Builder $query, string $search) => $query
                ->where('description', 'ILIKE', LikePattern::contains($search)))
            ->when($filters['event'] ?? null, fn (Builder $query, string $event) => $query->where('event', $event))
            ->when($filters['asset_id'] ?? null, fn (Builder $query, string $assetId) => $query
                ->where(fn (Builder $scope) => $scope
                    ->where(fn (Builder $asset) => $asset
                        ->where('auditable_type', Asset::class)
                        ->where('auditable_id', $assetId))
                    ->orWhere(fn (Builder $loan) => $loan
                        ->where('auditable_type', Loan::class)
                        ->whereIn('auditable_id', Loan::query()->select('id')->where('asset_id', $assetId)))))
            ->when($filters['from'] ?? null, fn (Builder $query, string $from) => $query
                ->where('created_at', '>=', Carbon::createFromFormat('Y-m-d', $from)->startOfDay()))
            ->when($filters['to'] ?? null, fn (Builder $query, string $to) => $query
                ->where('created_at', '<', Carbon::createFromFormat('Y-m-d', $to)->addDay()->startOfDay()))
            ->orderBy($sort, $direction)
            ->orderBy('id', $direction)
            ->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): AuditLog
    {
        return AuditLog::query()->create($attributes);
    }
}
