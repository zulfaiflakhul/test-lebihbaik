<?php

namespace App\Http\Requests\Loan;

use App\Enums\LoanStatus;
use App\Http\Requests\IndexRequest;
use App\Repositories\Loan\LoanRepository;
use Illuminate\Validation\Rule;

class IndexLoanRequest extends IndexRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return $this->paginationRules() + [
            'sort' => ['nullable', Rule::in(LoanRepository::SORTABLE)],
            'status' => ['nullable', Rule::enum(LoanStatus::class)],
            'division_id' => ['nullable', 'uuid'],
            'asset_id' => ['nullable', 'uuid'],
            'overdue' => ['nullable', Rule::in(['0', '1', 'true', 'false'])],
        ];
    }

    /**
     * @return array{search: ?string, status: ?string, division_id: ?string, asset_id: ?string, overdue: bool, sort: ?string, direction: ?string}
     */
    public function filters(): array
    {
        return [
            'search' => $this->validated('search'),
            'status' => $this->validated('status'),
            'division_id' => $this->validated('division_id'),
            'asset_id' => $this->validated('asset_id'),
            'overdue' => filter_var($this->validated('overdue', false), FILTER_VALIDATE_BOOLEAN),
            'sort' => $this->validated('sort'),
            'direction' => $this->validated('direction'),
        ];
    }
}
