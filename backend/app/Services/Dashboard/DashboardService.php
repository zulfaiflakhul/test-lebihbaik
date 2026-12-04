<?php

namespace App\Services\Dashboard;

use App\Models\Category;
use App\Models\Loan;
use App\Models\User;
use App\Repositories\Dashboard\DashboardRepository;
use Illuminate\Database\Eloquent\Collection;

class DashboardService
{
    public const DUE_SOON_DAYS = 3;

    private const LIST_LIMIT = 6;

    public function __construct(private readonly DashboardRepository $dashboard) {}

    /**
     * @return array{
     *     scope: string,
     *     due_soon_days: int,
     *     assets: array{total: int, available: int, borrowed: int, damaged: int},
     *     loans: array{active: int, overdue: int, due_soon: int, borrowed_this_month: int, returned_this_month: int},
     *     upcoming_returns: Collection<int, Loan>,
     *     recent_loans: Collection<int, Loan>,
     *     categories: Collection<int, Category>,
     * }
     */
    public function summary(User $actor): array
    {
        $borrowerId = $actor->canManageAssets() ? null : $actor->getKey();
        $today = today();
        $dueSoonUntil = $today->copy()->addDays(self::DUE_SOON_DAYS);

        return [
            'scope' => $borrowerId === null ? 'all' : 'own',
            'due_soon_days' => self::DUE_SOON_DAYS,
            'assets' => $this->dashboard->assetStatusCounts(),
            'loans' => $this->dashboard->loanCounts($borrowerId, $today, $dueSoonUntil),
            'upcoming_returns' => $this->dashboard->upcomingReturns($borrowerId, $dueSoonUntil, self::LIST_LIMIT),
            'recent_loans' => $this->dashboard->recentLoans($borrowerId, self::LIST_LIMIT),
            'categories' => $this->dashboard->categoryBreakdown(self::LIST_LIMIT),
        ];
    }
}
