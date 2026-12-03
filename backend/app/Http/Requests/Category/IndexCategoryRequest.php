<?php

namespace App\Http\Requests\Category;

use App\Http\Requests\IndexRequest;
use App\Repositories\Category\CategoryRepository;
use Illuminate\Validation\Rule;

class IndexCategoryRequest extends IndexRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return $this->paginationRules() + [
            'sort' => ['nullable', Rule::in(CategoryRepository::SORTABLE)],
        ];
    }

    /**
     * @return array{search: ?string, sort: ?string, direction: ?string}
     */
    public function filters(): array
    {
        return [
            'search' => $this->validated('search'),
            'sort' => $this->validated('sort'),
            'direction' => $this->validated('direction'),
        ];
    }
}
