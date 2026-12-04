<?php

namespace Tests\Feature\AuditLog;

use App\Enums\AuditEvent;
use App\Enums\UserRole;
use App\Models\Asset;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\Division;
use App\Repositories\AuditLog\AuditLogRepository;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Exceptions;
use RuntimeException;
use Tests\Feature\Concerns\CreatesUsers;
use Tests\TestCase;

class AuditLogRecordingTest extends TestCase
{
    use CreatesUsers;
    use RefreshDatabase;

    protected ?Division $defaultDivision = null;

    private function lastLog(AuditEvent $event): AuditLog
    {
        return AuditLog::query()->where('event', $event->value)->latest('id')->firstOrFail();
    }

    private function assetPayload(array $overrides = []): array
    {
        return array_merge([
            'code' => 'lpt-001',
            'name' => 'Laptop Dell',
            'category_id' => Category::firstOrCreate(['code' => 'LPT'], ['name' => 'Laptop'])->id,
            'location' => 'Gudang A',
        ], $overrides);
    }

    private function createAssetViaApi(array $overrides = []): string
    {
        return $this->postJson('/api/assets', $this->assetPayload($overrides))->assertCreated()->json('data.id');
    }

    public function test_menambah_aset_mencatat_log_dengan_pelaku_dan_data_baru(): void
    {
        $admin = $this->actingAsRole(UserRole::Admin);

        $assetId = $this->createAssetViaApi();

        $log = $this->lastLog(AuditEvent::AssetCreated);
        $this->assertSame($admin->id, $log->user_id);
        $this->assertSame(Asset::class, $log->auditable_type);
        $this->assertSame($assetId, $log->auditable_id);
        $this->assertSame('Aset LPT-001 (Laptop Dell) ditambahkan.', $log->description);
        $this->assertSame('127.0.0.1', $log->ip_address);
        $this->assertNull($log->old_values);
        $this->assertSame('LPT-001', $log->new_values['code']);
        $this->assertSame('available', $log->new_values['status']);
        $this->assertArrayNotHasKey('id', $log->new_values);
        $this->assertArrayNotHasKey('created_at', $log->new_values);
    }

    public function test_mengubah_detail_aset_hanya_mencatat_kolom_yang_berubah(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $assetId = $this->createAssetViaApi();

        $this->patchJson("/api/assets/{$assetId}", ['name' => 'Laptop Dell XPS', 'location' => 'Gudang A'])->assertOk();

        $log = $this->lastLog(AuditEvent::AssetUpdated);
        $this->assertSame('Aset LPT-001 diperbarui.', $log->description);
        $this->assertSame(['name' => 'Laptop Dell'], $log->old_values);
        $this->assertSame(['name' => 'Laptop Dell XPS'], $log->new_values);
    }

    public function test_mengubah_status_aset_dicatat_sebagai_perubahan_status(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $assetId = $this->createAssetViaApi();

        $this->patchJson("/api/assets/{$assetId}", ['status' => 'damaged'])->assertOk();

        $log = $this->lastLog(AuditEvent::AssetStatusChanged);
        $this->assertSame('Status aset LPT-001 diubah dari Tersedia menjadi Rusak.', $log->description);
        $this->assertSame(['status' => 'available'], $log->old_values);
        $this->assertSame(['status' => 'damaged'], $log->new_values);
        $this->assertSame(0, AuditLog::query()->where('event', AuditEvent::AssetUpdated->value)->count());
    }

    public function test_update_tanpa_perubahan_tidak_mencatat_log(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $assetId = $this->createAssetViaApi();

        $this->patchJson("/api/assets/{$assetId}", ['name' => 'Laptop Dell'])->assertOk();

        $this->assertSame(0, AuditLog::query()->where('event', AuditEvent::AssetUpdated->value)->count());
    }

    public function test_menghapus_aset_mencatat_data_lama(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $assetId = $this->createAssetViaApi();

        $this->deleteJson("/api/assets/{$assetId}")->assertOk();

        $log = $this->lastLog(AuditEvent::AssetDeleted);
        $this->assertSame($assetId, $log->auditable_id);
        $this->assertSame('Aset LPT-001 (Laptop Dell) dihapus.', $log->description);
        $this->assertSame('Laptop Dell', $log->old_values['name']);
        $this->assertNull($log->new_values);
    }

    public function test_aksi_yang_ditolak_tidak_mencatat_log(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $assetId = $this->createAssetViaApi();
        $this->postJson('/api/loans', [
            'asset_id' => $assetId,
            'borrower_name' => 'Budi',
            'division_id' => $this->createDivision('FIN', 'Keuangan')->id,
            'loan_date' => now()->toDateString(),
            'due_date' => now()->addWeek()->toDateString(),
        ])->assertCreated();
        $logsBefore = AuditLog::query()->count();

        $this->deleteJson("/api/assets/{$assetId}")->assertStatus(409);
        $this->postJson('/api/assets', $this->assetPayload(['name' => '']))->assertUnprocessable();

        $this->assertSame($logsBefore, AuditLog::query()->count());
    }

    public function test_perubahan_dibatalkan_jika_audit_log_gagal_ditulis(): void
    {
        Exceptions::fake();
        $this->actingAsRole(UserRole::Admin);
        $payload = $this->assetPayload();
        $this->mock(AuditLogRepository::class)
            ->shouldReceive('create')
            ->andThrow(new RuntimeException('Audit log gagal ditulis.'));

        $this->postJson('/api/assets', $payload)->assertStatus(500);

        $this->assertDatabaseCount('assets', 0);
        Exceptions::assertReported(RuntimeException::class);
    }

    public function test_peminjaman_dan_pengembalian_dicatat_beserta_perubahan_status_aset(): void
    {
        $manager = $this->actingAsRole(UserRole::AssetManager);
        $assetId = $this->createAssetViaApi();
        $loan = $this->postJson('/api/loans', [
            'asset_id' => $assetId,
            'borrower_name' => 'Budi',
            'division_id' => $this->createDivision('FIN', 'Keuangan')->id,
            'loan_date' => now()->toDateString(),
            'due_date' => now()->addWeek()->toDateString(),
        ])->assertCreated()->json('data');

        $recorded = $this->lastLog(AuditEvent::LoanRecorded);
        $borrowed = $this->lastLog(AuditEvent::AssetStatusChanged);
        $this->assertSame($manager->id, $recorded->user_id);
        $this->assertSame($loan['id'], $recorded->auditable_id);
        $this->assertSame("Aset LPT-001 dipinjam oleh Budi dari divisi Keuangan ({$loan['loan_number']}), jatuh tempo ".now()->addWeek()->toDateString().'.', $recorded->description);
        $this->assertSame("Status aset LPT-001 menjadi Dipinjam: dipinjam oleh Budi dari divisi Keuangan pada peminjaman {$loan['loan_number']}.", $borrowed->description);
        $this->assertSame($assetId, $borrowed->auditable_id);
        $this->assertSame(['status' => 'available'], $borrowed->old_values);
        $this->assertSame(['status' => 'borrowed'], $borrowed->new_values);

        $this->postJson("/api/loans/{$loan['id']}/return", ['return_condition' => 'damaged', 'return_notes' => 'Layar retak'])->assertOk();

        $returned = $this->lastLog(AuditEvent::LoanReturned);
        $damaged = $this->lastLog(AuditEvent::AssetStatusChanged);
        $this->assertSame("Aset LPT-001 dikembalikan oleh Budi dalam kondisi Rusak ({$loan['loan_number']}). Catatan: Layar retak.", $returned->description);
        $this->assertSame("Status aset LPT-001 menjadi Rusak karena pengembalian {$loan['loan_number']} oleh Budi. Kerusakan: Layar retak.", $damaged->description);
        $this->getJson("/api/assets/{$assetId}")->assertOk()
            ->assertJsonPath('data.damage.notes', 'Layar retak')
            ->assertJsonPath('data.damage.loan_number', $loan['loan_number']);
        $this->assertSame('borrowed', $returned->old_values['status']);
        $this->assertSame('returned', $returned->new_values['status']);
        $this->assertSame(['status' => 'borrowed'], $damaged->old_values);
        $this->assertSame(['status' => 'damaged'], $damaged->new_values);
    }
}
