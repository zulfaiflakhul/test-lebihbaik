<?php

namespace App\Http\Requests\User;

use App\Enums\UserRole;
use App\Http\Requests\IndexRequest;
use App\Repositories\User\UserRepository;
use Illuminate\Validation\Rule;

class IndexUserRequest extends IndexRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return $this->paginationRules() + [
            'sort' => ['nullable', Rule::in(UserRepository::SORTABLE)],
            'role' => ['nullable', Rule::enum(UserRole::class)],
            'division_id' => ['nullable', 'uuid'],
            'is_active' => ['nullable', Rule::in(['0', '1', 'true', 'false'])],
        ];
    }

    /**
     * @return array{search: ?string, role: ?string, division_id: ?string, is_active: ?bool, sort: ?string, direction: ?string}
     */
    public function filters(): array
    {
        $isActive = $this->validated('is_active');

        return [
            'search' => $this->validated('search'),
            'role' => $this->validated('role'),
            'division_id' => $this->validated('division_id'),
            'is_active' => $isActive === null ? null : filter_var($isActive, FILTER_VALIDATE_BOOLEAN),
            'sort' => $this->validated('sort'),
            'direction' => $this->validated('direction'),
        ];
    }
}
