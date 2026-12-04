<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Http\Resources\Loan\LoanResource;
use App\Models\Category;
use App\Services\Dashboard\DashboardService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __construct(private readonly DashboardService $dashboard) {}

    public function __invoke(Request $request): JsonResponse
    {
        $summary = $this->dashboard->summary($request->user());

        return ApiResponse::success([
            'scope' => $summary['scope'],
            'due_soon_days' => $summary['due_soon_days'],
            'assets' => $summary['assets'],
            'loans' => $summary['loans'],
            'upcoming_returns' => LoanResource::collection($summary['upcoming_returns'])->resolve($request),
            'recent_loans' => LoanResource::collection($summary['recent_loans'])->resolve($request),
            'categories' => $summary['categories']->map(fn (Category $category) => [
                'id' => $category->id,
                'code' => $category->code,
                'name' => $category->name,
                'total' => (int) $category->total,
                'available' => (int) $category->available,
            ])->values(),
        ], 'Ringkasan dashboard berhasil diambil.');
    }
}
