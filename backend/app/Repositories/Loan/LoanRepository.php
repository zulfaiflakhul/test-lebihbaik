<?php

namespace App\Repositories\Loan;

use App\Enums\LoanStatus;
use App\Models\Loan;
use App\Support\LikePattern;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class LoanRepository
{
    public const SORTABLE = ['loan_number', 'borrower_name', 'loan_date', 'due_date', 'returned_at', 'created_at'];

    private const LIST_RELATIONS = ['asset.category'];

    private const DETAIL_RELATIONS = ['asset.category', 'borrower', 'division', 'requester', 'returnVerifier'];

    /**
     * @param  array{search?: ?string, status?: ?string, division_id?: ?string, asset_id?: ?string, borrower_id?: ?string, overdue?: ?bool, sort?: ?string, direction?: ?string}  $filters
     */
    public function paginate(array $filters, int $perPage): LengthAwarePaginator
    {
        $sort = in_array($filters['sort'] ?? null, self::SORTABLE, true) ? $filters['sort'] : 'created_at';
        $direction = ($filters['direction'] ?? 'desc') === 'asc' ? 'asc' : 'desc';

        return Loan::query()
            ->with(self::LIST_RELATIONS)
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $pattern = LikePattern::contains($search);

                $query->where(fn (Builder $query) => $query
                    ->where('loan_number', 'ILIKE', $pattern)
                    ->orWhere('borrower_name', 'ILIKE', $pattern)
                    ->orWhereHas('asset', fn (Builder $query) => $query
                        ->where(fn (Builder $query) => $query
                            ->where('name', 'ILIKE', $pattern)
                            ->orWhere('code', 'ILIKE', $pattern))));
            })
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status))
            ->when($filters['division_id'] ?? null, fn (Builder $query, string $id) => $query->where('division_id', $id))
            ->when($filters['asset_id'] ?? null, fn (Builder $query, string $id) => $query->where('asset_id', $id))
            ->when($filters['borrower_id'] ?? null, fn (Builder $query, string $id) => $query->where('borrower_id', $id))
            ->when($filters['overdue'] ?? false, fn (Builder $query) => $query->overdue())
            ->orderBy($sort, $direction)
            ->orderBy('id')
            ->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): Loan
    {
        return Loan::query()->create($attributes);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Loan $loan, array $attributes): Loan
    {
        $loan->update($attributes);

        return $loan;
    }

    public function lockForUpdate(string $id): Loan
    {
        return Loan::query()->whereKey($id)->lockForUpdate()->firstOrFail();
    }

    public function hasActiveLoanForAsset(string $assetId): bool
    {
        return Loan::query()
            ->where('asset_id', $assetId)
            ->whereIn('status', LoanStatus::activeValues())
            ->exists();
    }

    public function nextLoanNumber(): string
    {
        $sequence = (int) DB::scalar("SELECT nextval('loan_number_seq')");

        return sprintf('PJM-%s-%05d', now()->format('Ymd'), $sequence);
    }

    public function loadRelations(Loan $loan): Loan
    {
        return $loan->load(self::DETAIL_RELATIONS);
    }
}
