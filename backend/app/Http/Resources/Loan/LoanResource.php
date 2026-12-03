<?php

namespace App\Http\Resources\Loan;

use App\Http\Resources\Asset\AssetResource;
use App\Models\Loan;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Loan
 */
class LoanResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'loan_number' => $this->loan_number,
            'asset' => AssetResource::make($this->whenLoaded('asset')),
            'borrower' => $this->whenLoaded('borrower', fn () => self::person($this->borrower)),
            'borrower_name' => $this->borrower_name,
            'division' => [
                'id' => $this->division_id,
                'name' => $this->division_name,
                'code' => $this->whenLoaded('division', fn () => $this->division?->code),
            ],
            'status' => [
                'value' => $this->status->value,
                'label' => $this->status->label(),
            ],
            'is_overdue' => $this->isOverdue(),
            'loan_date' => $this->loan_date?->toDateString(),
            'due_date' => $this->due_date?->toDateString(),
            'purpose' => $this->purpose,
            'recorded_by' => $this->whenLoaded('requester', fn () => self::person($this->requester)),
            'returned_at' => $this->returned_at?->toIso8601String(),
            'return_condition' => $this->return_condition === null ? null : [
                'value' => $this->return_condition->value,
                'label' => $this->return_condition->label(),
            ],
            'return_notes' => $this->return_notes,
            'returned_by' => $this->whenLoaded('returnVerifier', fn () => self::person($this->returnVerifier)),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }

    /**
     * @return array{id: string, name: string}|null
     */
    private static function person(?User $user): ?array
    {
        return $user === null ? null : ['id' => $user->id, 'name' => $user->name];
    }
}
