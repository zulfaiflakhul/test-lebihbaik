<?php

namespace App\Models;

use App\Enums\ItemCondition;
use App\Enums\LoanStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;

#[Fillable([
    'loan_number',
    'asset_id',
    'borrower_id',
    'borrower_name',
    'division_id',
    'division_name',
    'requested_by',
    'loan_date',
    'due_date',
    'purpose',
    'status',
    'reviewed_by',
    'reviewed_at',
    'review_notes',
    'handover_condition',
    'return_requested_at',
    'return_verified_by',
    'returned_at',
    'return_condition',
    'return_notes',
])]
class Loan extends Model
{
    use HasUuids;

    protected function casts(): array
    {
        return [
            'loan_date' => 'date',
            'due_date' => 'date',
            'status' => LoanStatus::class,
            'reviewed_at' => 'datetime',
            'return_requested_at' => 'datetime',
            'returned_at' => 'datetime',
            'handover_condition' => ItemCondition::class,
            'return_condition' => ItemCondition::class,
        ];
    }

    public function asset(): BelongsTo
    {
        return $this->belongsTo(Asset::class)->withTrashed();
    }

    public function borrower(): BelongsTo
    {
        return $this->belongsTo(User::class, 'borrower_id');
    }

    public function division(): BelongsTo
    {
        return $this->belongsTo(Division::class);
    }

    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requested_by');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function returnVerifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'return_verified_by');
    }

    public function auditLogs(): MorphMany
    {
        return $this->morphMany(AuditLog::class, 'auditable');
    }

    public function scopeActive(Builder $query): void
    {
        $query->whereIn('status', LoanStatus::activeValues());
    }

    public function scopeOverdue(Builder $query): void
    {
        $query->where('status', LoanStatus::Borrowed)->whereDate('due_date', '<', today());
    }

    public function isOverdue(): bool
    {
        return $this->status === LoanStatus::Borrowed && $this->due_date->lt(today());
    }
}
