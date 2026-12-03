<?php

namespace App\Http\Controllers\Division;

use App\Http\Controllers\Controller;
use App\Http\Requests\User\IndexUserRequest;
use App\Http\Resources\User\UserResource;
use App\Models\Division;
use App\Models\User;
use App\Services\User\UserService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class DivisionUserController extends Controller implements HasMiddleware
{
    public function __construct(private readonly UserService $users) {}

    /**
     * @return list<Middleware>
     */
    public static function middleware(): array
    {
        return [
            new Middleware('can:view,division'),
            new Middleware('can:viewAny,'.User::class),
        ];
    }

    public function index(IndexUserRequest $request, Division $division): JsonResponse
    {
        $users = $this->users->paginate(
            ['division_id' => $division->getKey()] + $request->filters(),
            $request->perPage(),
        );

        return ApiResponse::paginated($users, UserResource::class, 'Data pengguna divisi berhasil diambil.');
    }
}
