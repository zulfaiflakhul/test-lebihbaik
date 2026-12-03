<?php

namespace App\Http\Requests\Division;

use App\Http\Requests\IndexRequest;
use App\Repositories\Division\DivisionRepository;
use Illuminate\Validation\Rule;

class IndexDivisionRequest extends IndexRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return $this->paginationRules() + [
            'sort' => ['nullable', Rule::in(DivisionRepository::SORTABLE)],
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
