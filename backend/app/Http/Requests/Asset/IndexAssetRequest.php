<?php

namespace App\Http\Requests\Asset;

use App\Enums\AssetStatus;
use App\Http\Requests\IndexRequest;
use App\Repositories\Asset\AssetRepository;
use Illuminate\Validation\Rule;

class IndexAssetRequest extends IndexRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return $this->paginationRules() + [
            'sort' => ['nullable', Rule::in(AssetRepository::SORTABLE)],
            'status' => ['nullable', Rule::enum(AssetStatus::class)],
            'category_id' => ['nullable', 'uuid'],
        ];
    }

    /**
     * @return array{search: ?string, status: ?string, category_id: ?string, sort: ?string, direction: ?string}
     */
    public function filters(): array
    {
        return [
            'search' => $this->validated('search'),
            'status' => $this->validated('status'),
            'category_id' => $this->validated('category_id'),
            'sort' => $this->validated('sort'),
            'direction' => $this->validated('direction'),
        ];
    }
}
