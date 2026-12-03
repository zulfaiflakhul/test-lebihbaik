<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

abstract class IndexRequest extends FormRequest
{
    private const DEFAULT_PER_PAGE = 15;

    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, list<mixed>>
     */
    protected function paginationRules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:100'],
            'direction' => ['nullable', Rule::in(['asc', 'desc'])],
            'per_page' => ['nullable', 'integer', 'between:1,100'],
            'page' => ['nullable', 'integer', 'min:1'],
        ];
    }

    public function perPage(): int
    {
        $perPage = $this->integer('per_page');

        return $perPage > 0 ? $perPage : self::DEFAULT_PER_PAGE;
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'search' => 'pencarian',
            'sort' => 'kolom urutan',
            'direction' => 'arah urutan',
            'per_page' => 'jumlah per halaman',
            'page' => 'halaman',
        ];
    }
}
