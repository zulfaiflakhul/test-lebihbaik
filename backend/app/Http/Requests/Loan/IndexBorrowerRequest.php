<?php

namespace App\Http\Requests\Loan;

use App\Http\Requests\IndexRequest;

class IndexBorrowerRequest extends IndexRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return $this->paginationRules();
    }

    /**
     * @return array{search: ?string, name_only: bool, is_active: bool, sort: string, direction: string}
     */
    public function filters(): array
    {
        return [
            'search' => $this->validated('search'),
            'name_only' => true,
            'is_active' => true,
            'sort' => 'name',
            'direction' => 'asc',
        ];
    }
}
