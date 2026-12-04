<?php

namespace App\Http\Resources\Asset;

use App\Enums\AssetStatus;
use App\Http\Resources\Category\CategoryResource;
use App\Models\Asset;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Asset
 */
class AssetResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'name' => $this->name,
            'category' => CategoryResource::make($this->whenLoaded('category')),
            'status' => [
                'value' => $this->status->value,
                'label' => $this->status->label(),
            ],
            'active_loan' => $this->whenLoaded('activeLoan', fn () => $this->activeLoan === null ? null : [
                'id' => $this->activeLoan->id,
                'loan_number' => $this->activeLoan->loan_number,
                'borrower_name' => $this->activeLoan->borrower_name,
                'division_name' => $this->activeLoan->division_name,
                'loan_date' => $this->activeLoan->loan_date?->toDateString(),
                'due_date' => $this->activeLoan->due_date?->toDateString(),
                'is_overdue' => $this->activeLoan->isOverdue(),
            ]),
            'damage' => $this->whenLoaded('latestDamageLoan', function () {
                $loan = $this->latestDamageLoan;

                return $this->status !== AssetStatus::Damaged || $loan === null ? null : [
                    'loan_id' => $loan->id,
                    'loan_number' => $loan->loan_number,
                    'notes' => $loan->return_notes,
                    'reported_by' => $loan->borrower_name,
                    'reported_at' => $loan->returned_at?->toIso8601String(),
                ];
            }),
            'location' => $this->location,
            'description' => $this->description,
            'created_by' => $this->whenLoaded('creator', fn () => [
                'id' => $this->creator->id,
                'name' => $this->creator->name,
            ]),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
