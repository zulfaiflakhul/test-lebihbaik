<?php

namespace App\Http\Controllers\Loan;

use App\Http\Controllers\Controller;
use App\Http\Requests\Loan\IndexBorrowerRequest;
use App\Http\Resources\Loan\BorrowerResource;
use App\Models\Loan;
use App\Services\User\UserService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class BorrowerController extends Controller implements HasMiddleware
{
    public function __construct(private readonly UserService $users) {}

    /**
     * @return list<Middleware>
     */
    public static function middleware(): array
    {
        return [new Middleware('can:create,'.Loan::class)];
    }

    public function index(IndexBorrowerRequest $request): JsonResponse
    {
        $borrowers = $this->users->paginate($request->filters(), $request->perPage());

        return ApiResponse::paginated($borrowers, BorrowerResource::class, 'Data peminjam berhasil diambil.');
    }
}
