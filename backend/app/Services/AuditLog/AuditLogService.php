<?php

namespace App\Services\AuditLog;

use App\Enums\AuditEvent;
use App\Models\User;
use App\Repositories\AuditLog\AuditLogRepository;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;

class AuditLogService
{
    private const EXCLUDED_FIELDS = ['id', 'created_at', 'updated_at', 'deleted_at', 'remember_token'];

    public function __construct(
        private readonly AuditLogRepository $logs,
        private readonly Request $request,
    ) {}

    /**
     * @param  array<string, mixed>  $filters
     */
    public function paginate(array $filters, int $perPage): LengthAwarePaginator
    {
        return $this->logs->paginate($filters, $perPage);
    }

    public function created(AuditEvent $event, Model $subject, string $description, ?User $actor = null): void
    {
        $this->record($event, $subject, [], $this->snapshot($subject->getAttributes()), $description, $actor);
    }

    public function deleted(AuditEvent $event, Model $subject, string $description, ?User $actor = null): void
    {
        $this->record($event, $subject, $this->snapshot($subject->getAttributes()), [], $description, $actor);
    }

    /**
     * Mencatat perubahan atribut yang benar-benar terjadi pada model; tidak mencatat apa pun bila tidak ada.
     *
     * @param  array<string, mixed>  $before  Hasil getRawOriginal() sebelum model diubah.
     */
    public function updated(AuditEvent $event, Model $subject, array $before, string $description, ?User $actor = null): void
    {
        $changes = $this->snapshot($subject->getChanges());

        if ($changes === []) {
            return;
        }

        $this->record($event, $subject, $this->snapshot(Arr::only($before, array_keys($changes))), $changes, $description, $actor);
    }

    /**
     * @param  array<string, mixed>  $old
     * @param  array<string, mixed>  $new
     */
    public function record(AuditEvent $event, Model $subject, array $old, array $new, string $description, ?User $actor = null): void
    {
        $this->logs->create([
            'user_id' => ($actor ?? $this->request->user())?->getKey(),
            'event' => $event->value,
            'auditable_type' => $subject::class,
            'auditable_id' => $subject->getKey(),
            'old_values' => $old ?: null,
            'new_values' => $new ?: null,
            'description' => $description,
            'ip_address' => $this->request->ip(),
            'user_agent' => $this->request->userAgent(),
        ]);
    }

    /**
     * @param  array<string, mixed>  $attributes
     * @return array<string, mixed>
     */
    private function snapshot(array $attributes): array
    {
        return Arr::except($attributes, self::EXCLUDED_FIELDS);
    }
}
