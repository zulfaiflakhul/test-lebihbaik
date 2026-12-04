<?php

namespace App\Http\Resources\AuditLog;

use App\Enums\AuditEvent;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin AuditLog
 */
class AuditLogResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $event = AuditEvent::tryFrom($this->event);

        return [
            'id' => $this->id,
            'event' => [
                'value' => $this->event,
                'label' => $event?->label() ?? $this->event,
            ],
            'description' => $this->description,
            'actor' => $this->whenLoaded('user', fn () => $this->user === null ? null : [
                'id' => $this->user->id,
                'name' => $this->user->name,
            ]),
            'subject' => [
                'type' => strtolower(class_basename($this->auditable_type)),
                'id' => $this->auditable_id,
            ],
            'old_values' => $this->old_values,
            'new_values' => $this->new_values,
            'ip_address' => $this->ip_address,
            'user_agent' => $this->user_agent,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
