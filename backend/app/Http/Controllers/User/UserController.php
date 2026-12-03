<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Http\Requests\User\IndexUserRequest;
use App\Http\Requests\User\StoreUserRequest;
use App\Http\Requests\User\UpdateUserRequest;
use App\Http\Resources\User\UserResource;
use App\Models\User;
use App\Services\User\UserService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class UserController extends Controller implements HasMiddleware
{
    public function __construct(private readonly UserService $users) {}

    /**
     * @return list<Middleware>
     */
    public static function middleware(): array
    {
        return [
            new Middleware('can:viewAny,'.User::class, only: ['index']),
            new Middleware('can:create,'.User::class, only: ['store']),
            new Middleware('can:view,user', only: ['show']),
            new Middleware('can:update,user', only: ['update']),
            new Middleware('can:delete,user', only: ['destroy']),
        ];
    }

    public function index(IndexUserRequest $request): JsonResponse
    {
        $users = $this->users->paginate($request->filters(), $request->perPage());

        return ApiResponse::paginated($users, UserResource::class, 'Data pengguna berhasil diambil.');
    }

    public function store(StoreUserRequest $request): JsonResponse
    {
        $user = $this->users->create($request->validated());

        return ApiResponse::success(
            UserResource::make($user)->resolve($request),
            'Pengguna berhasil ditambahkan.',
            201,
        );
    }

    public function show(User $user): JsonResponse
    {
        return ApiResponse::success(
            UserResource::make($this->users->show($user))->resolve(),
            'Data pengguna berhasil diambil.',
        );
    }

    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        $user = $this->users->update($user, $request->user(), $request->validated());

        return ApiResponse::success(
            UserResource::make($user)->resolve($request),
            'Pengguna berhasil diperbarui.',
        );
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        $this->users->delete($user, $request->user());

        return ApiResponse::success(null, 'Pengguna berhasil dihapus.');
    }
}
