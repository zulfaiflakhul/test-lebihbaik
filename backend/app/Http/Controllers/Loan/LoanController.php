<?php

namespace App\Http\Controllers\Loan;

use App\Http\Controllers\Controller;
use App\Http\Requests\Loan\IndexLoanRequest;
use App\Http\Requests\Loan\ReturnLoanRequest;
use App\Http\Requests\Loan\StoreLoanRequest;
use App\Http\Resources\Loan\LoanResource;
use App\Models\Loan;
use App\Services\Loan\LoanService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class LoanController extends Controller implements HasMiddleware
{
    public function __construct(private readonly LoanService $loans) {}

    /**
     * @return list<Middleware>
     */
    public static function middleware(): array
    {
        return [
            new Middleware('can:viewAny,'.Loan::class, only: ['index']),
            new Middleware('can:create,'.Loan::class, only: ['store']),
            new Middleware('can:view,loan', only: ['show']),
            new Middleware('can:return,loan', only: ['return']),
        ];
    }

    public function index(IndexLoanRequest $request): JsonResponse
    {
        $loans = $this->loans->paginate($request->filters(), $request->perPage(), $request->user());

        return ApiResponse::paginated($loans, LoanResource::class, 'Data peminjaman berhasil diambil.');
    }

    public function store(StoreLoanRequest $request): JsonResponse
    {
        $loan = $this->loans->record($request->validated(), $request->user());

        return ApiResponse::success(
            LoanResource::make($loan)->resolve($request),
            'Peminjaman berhasil dicatat. Status aset kini Dipinjam.',
            201,
        );
    }

    public function show(Request $request, Loan $loan): JsonResponse
    {
        return ApiResponse::success(
            LoanResource::make($this->loans->show($loan))->resolve($request),
            'Data peminjaman berhasil diambil.',
        );
    }

    public function return(ReturnLoanRequest $request, Loan $loan): JsonResponse
    {
        $loan = $this->loans->return($loan, $request->validated(), $request->user());

        return ApiResponse::success(
            LoanResource::make($loan)->resolve($request),
            'Pengembalian aset berhasil dicatat.',
        );
    }
}
