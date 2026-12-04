<?php

namespace App\Repositories\Dashboard;

use App\Enums\AssetStatus;
use App\Enums\LoanStatus;
use App\Models\Asset;
use App\Models\Category;
use App\Models\Loan;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;

class DashboardRepository
{
    /**
     * @return array{total: int, available: int, borrowed: int, damaged: int}
     */
    public function assetStatusCounts(): array
    {
        $counts = Asset::query()
            ->selectRaw('status, COUNT(*) AS aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        $result = ['total' => (int) $counts->sum()];

        foreach (AssetStatus::cases() as $status) {
            $result[$status->value] = (int) ($counts[$status->value] ?? 0);
        }

        return $result;
    }

    /**
     * @return array{active: int, overdue: int, due_soon: int, borrowed_this_month: int, returned_this_month: int}
     */
    public function loanCounts(?string $borrowerId, Carbon $today, Carbon $dueSoonUntil): array
    {
        $row = $this->loanScope($borrowerId)
            ->toBase()
            ->selectRaw('COUNT(*) FILTER (WHERE status = ?) AS active', [LoanStatus::Borrowed->value])
            ->selectRaw('COUNT(*) FILTER (WHERE status = ? AND due_date < ?) AS overdue', [LoanStatus::Borrowed->value, $today->toDateString()])
            ->selectRaw('COUNT(*) FILTER (WHERE status = ? AND due_date BETWEEN ? AND ?) AS due_soon', [LoanStatus::Borrowed->value, $today->toDateString(), $dueSoonUntil->toDateString()])
            ->selectRaw('COUNT(*) FILTER (WHERE loan_date >= ?) AS borrowed_this_month', [$today->copy()->startOfMonth()->toDateString()])
            ->selectRaw('COUNT(*) FILTER (WHERE returned_at >= ?) AS returned_this_month', [$today->copy()->startOfMonth()])
            ->first();

        return [
            'active' => (int) $row->active,
            'overdue' => (int) $row->overdue,
            'due_soon' => (int) $row->due_soon,
            'borrowed_this_month' => (int) $row->borrowed_this_month,
            'returned_this_month' => (int) $row->returned_this_month,
        ];
    }

    /**
     * @return Collection<int, Loan>
     */
    public function upcomingReturns(?string $borrowerId, Carbon $dueSoonUntil, int $limit): Collection
    {
        return $this->loanScope($borrowerId)
            ->with('asset.category')
            ->where('status', LoanStatus::Borrowed)
            ->whereDate('due_date', '<=', $dueSoonUntil)
            ->orderBy('due_date')
            ->orderBy('loan_number')
            ->limit($limit)
            ->get();
    }

    /**
     * @return Collection<int, Loan>
     */
    public function recentLoans(?string $borrowerId, int $limit): Collection
    {
        return $this->loanScope($borrowerId)
            ->with('asset.category')
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->limit($limit)
            ->get();
    }

    /**
     * @return Collection<int, Category>
     */
    public function categoryBreakdown(int $limit): Collection
    {
        return Category::query()
            ->select(['id', 'code', 'name'])
            ->withCount([
                'assets as total',
                'assets as available' => fn (Builder $query) => $query->where('status', AssetStatus::Available),
            ])
            ->orderByDesc('total')
            ->orderBy('name')
            ->limit($limit)
            ->get();
    }

    private function loanScope(?string $borrowerId): Builder
    {
        return Loan::query()->when($borrowerId, fn (Builder $query, string $id) => $query->where('borrower_id', $id));
    }
}
