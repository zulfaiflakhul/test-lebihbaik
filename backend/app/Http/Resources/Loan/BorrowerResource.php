<?php

namespace App\Http\Resources\Loan;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin User
 */
class BorrowerResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'division' => $this->whenLoaded('division', fn () => $this->division === null ? null : [
                'id' => $this->division->id,
                'code' => $this->division->code,
                'name' => $this->division->name,
            ]),
        ];
    }
}
