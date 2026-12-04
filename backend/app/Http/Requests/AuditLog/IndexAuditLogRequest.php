<?php

namespace App\Http\Requests\AuditLog;

use App\Enums\AuditEvent;
use App\Http\Requests\IndexRequest;
use App\Repositories\AuditLog\AuditLogRepository;
use Illuminate\Validation\Rule;

class IndexAuditLogRequest extends IndexRequest
{
    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return $this->paginationRules() + [
            'sort' => ['nullable', Rule::in(AuditLogRepository::SORTABLE)],
            'event' => ['nullable', Rule::enum(AuditEvent::class)],
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:from'],
        ];
    }

    /**
     * @return array{search: ?string, event: ?string, from: ?string, to: ?string, sort: ?string, direction: ?string}
     */
    public function filters(): array
    {
        return [
            'search' => $this->validated('search'),
            'event' => $this->validated('event'),
            'from' => $this->validated('from'),
            'to' => $this->validated('to'),
            'sort' => $this->validated('sort'),
            'direction' => $this->validated('direction'),
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return parent::attributes() + [
            'event' => 'aksi',
            'from' => 'tanggal awal',
            'to' => 'tanggal akhir',
        ];
    }
}
