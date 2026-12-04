<?php

namespace Tests\Feature\AuditLog;

use App\Enums\AuditEvent;
use App\Enums\UserRole;
use App\Models\Asset;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\Division;
use App\Models\Loan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Feature\Concerns\CreatesUsers;
use Tests\TestCase;

class AuditLogApiTest extends TestCase
{
    use CreatesUsers;
    use RefreshDatabase;

    protected ?Division $defaultDivision = null;

    private function createAsset(string $code = 'LPT-001'): Asset
    {
        $category = Category::firstOrCreate(['code' => 'LPT'], ['name' => 'Laptop']);

        return Asset::create([
            'code' => $code,
            'name' => "Aset {$code}",
            'category_id' => $category->id,
            'status' => 'available',
            'created_by' => User::factory()->create()->id,
        ]);
    }

    private function createLog(AuditEvent $event, Asset $subject, array $attributes = []): AuditLog
    {
        return AuditLog::create($attributes + [
            'event' => $event->value,
            'auditable_type' => Asset::class,
            'auditable_id' => $subject->id,
            'description' => $event->label(),
        ]);
    }

    private function createLoanLog(Asset $asset, string $description): AuditLog
    {
        $division = Division::firstOrCreate(['code' => 'IT'], ['name' => 'Teknologi Informasi']);
        $loan = Loan::create([
            'loan_number' => 'LN-'.$asset->code,
            'asset_id' => $asset->id,
            'borrower_name' => 'Budi',
            'division_id' => $division->id,
            'division_name' => $division->name,
            'requested_by' => User::factory()->create()->id,
            'loan_date' => now()->toDateString(),
            'due_date' => now()->addWeek()->toDateString(),
            'status' => 'borrowed',
        ]);

        return AuditLog::create([
            'event' => AuditEvent::LoanRecorded->value,
            'auditable_type' => Loan::class,
            'auditable_id' => $loan->id,
            'description' => $description,
        ]);
    }

    public function test_tamu_tidak_dapat_melihat_riwayat_aset(): void
    {
        $asset = $this->createAsset();

        $this->getJson("/api/assets/{$asset->id}/audit-logs")->assertUnauthorized();
    }

    public function test_karyawan_tidak_dapat_melihat_riwayat_aset(): void
    {
        $asset = $this->createAsset();
        $this->actingAsRole(UserRole::Employee);

        $this->getJson("/api/assets/{$asset->id}/audit-logs")->assertForbidden();
    }

    #[DataProvider('assetHistoryRoles')]
    public function test_admin_dan_manajer_dapat_melihat_riwayat_aset(UserRole $role): void
    {
        $asset = $this->createAsset();
        $this->createLog(AuditEvent::AssetCreated, $asset);
        $this->actingAsRole($role);

        $this->getJson("/api/assets/{$asset->id}/audit-logs")
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }

    public static function assetHistoryRoles(): array
    {
        return [
            'admin' => [UserRole::Admin],
            'manajer aset' => [UserRole::AssetManager],
        ];
    }

    public function test_riwayat_aset_memuat_struktur_lengkap(): void
    {
        $admin = $this->actingAsRole(UserRole::Admin);
        $asset = $this->createAsset();
        $this->createLog(AuditEvent::AssetUpdated, $asset, [
            'user_id' => $admin->id,
            'description' => 'Aset LPT-001 diperbarui.',
            'old_values' => ['name' => 'Lama'],
            'new_values' => ['name' => 'Baru'],
            'ip_address' => '10.0.0.1',
            'user_agent' => 'PHPUnit',
        ]);

        $this->getJson("/api/assets/{$asset->id}/audit-logs")
            ->assertOk()
            ->assertJsonPath('data.0.event.value', 'asset.updated')
            ->assertJsonPath('data.0.event.label', AuditEvent::AssetUpdated->label())
            ->assertJsonPath('data.0.description', 'Aset LPT-001 diperbarui.')
            ->assertJsonPath('data.0.actor.id', $admin->id)
            ->assertJsonPath('data.0.actor.name', $admin->name)
            ->assertJsonPath('data.0.subject.type', 'asset')
            ->assertJsonPath('data.0.subject.id', $asset->id)
            ->assertJsonPath('data.0.old_values.name', 'Lama')
            ->assertJsonPath('data.0.new_values.name', 'Baru')
            ->assertJsonPath('data.0.ip_address', '10.0.0.1')
            ->assertJsonPath('meta.pagination.total', 1);
    }

    public function test_riwayat_aset_diurutkan_dari_yang_terbaru_dan_dipaginasi(): void
    {
        $this->actingAsRole(UserRole::Admin);
        $asset = $this->createAsset();
        $this->travelTo(now()->subDays(2));
        $this->createLog(AuditEvent::AssetCreated, $asset, ['description' => 'paling lama']);
        $this->travelTo(now()->addDays(2));
        $this->createLog(AuditEvent::AssetUpdated, $asset, ['description' => 'paling baru']);

        $this->getJson("/api/assets/{$asset->id}/audit-logs?per_page=1")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.description', 'paling baru')
            ->assertJsonPath('meta.pagination.total', 2);

        $this->getJson("/api/assets/{$asset->id}/audit-logs?sort=created_at&direction=asc")
            ->assertJsonPath('data.0.description', 'paling lama');
    }

    public function test_riwayat_aset_hanya_memuat_log_aset_tersebut(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $asset = $this->createAsset('LPT-001');
        $other = $this->createAsset('LPT-002');
        $this->createLog(AuditEvent::AssetCreated, $asset, ['description' => 'milik aset ini']);
        $this->createLog(AuditEvent::AssetCreated, $other, ['description' => 'milik aset lain']);

        $this->getJson("/api/assets/{$asset->id}/audit-logs")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.description', 'milik aset ini');
    }

    public function test_riwayat_aset_memuat_log_peminjaman_aset_tersebut_saja(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $asset = $this->createAsset('LPT-001');
        $other = $this->createAsset('LPT-002');
        $this->createLoanLog($asset, 'peminjaman aset ini');
        $this->createLoanLog($other, 'peminjaman aset lain');
        $this->createLog(AuditEvent::AssetCreated, $asset, ['description' => 'aset dibuat']);

        $response = $this->getJson("/api/assets/{$asset->id}/audit-logs")
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $this->assertEqualsCanonicalizing(
            ['peminjaman aset ini', 'aset dibuat'],
            collect($response->json('data'))->pluck('description')->all(),
        );
        $this->assertContains('loan', collect($response->json('data'))->pluck('subject.type')->all());
    }

    public function test_filter_berdasarkan_aksi(): void
    {
        $this->actingAsRole(UserRole::Admin);
        $asset = $this->createAsset();
        $this->createLog(AuditEvent::AssetCreated, $asset);
        $this->createLoanLog($asset, 'peminjaman');

        $this->getJson("/api/assets/{$asset->id}/audit-logs?event=loan.recorded")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.event.value', 'loan.recorded');
    }

    public function test_filter_berdasarkan_rentang_tanggal(): void
    {
        $this->actingAsRole(UserRole::Admin);
        $asset = $this->createAsset();
        $this->travelTo('2026-11-01 10:00:00');
        $this->createLog(AuditEvent::AssetCreated, $asset, ['description' => 'awal bulan']);
        $this->travelTo('2026-11-20 23:30:00');
        $this->createLog(AuditEvent::AssetUpdated, $asset, ['description' => 'akhir hari']);
        $this->travelTo('2026-12-02 08:00:00');
        $this->createLog(AuditEvent::AssetDeleted, $asset, ['description' => 'bulan depan']);

        $this->getJson("/api/assets/{$asset->id}/audit-logs?from=2026-11-10&to=2026-11-20")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.description', 'akhir hari');

        $this->getJson("/api/assets/{$asset->id}/audit-logs?from=2026-11-20")
            ->assertJsonCount(2, 'data');
    }

    public function test_pencarian_berdasarkan_deskripsi(): void
    {
        $this->actingAsRole(UserRole::Admin);
        $asset = $this->createAsset();
        $this->createLog(AuditEvent::AssetCreated, $asset, ['description' => 'Dipinjam oleh Budi.']);
        $this->createLog(AuditEvent::AssetCreated, $asset, ['description' => 'Dipinjam oleh Siti.']);

        $this->getJson("/api/assets/{$asset->id}/audit-logs?search=budi")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.description', 'Dipinjam oleh Budi.');
    }

    public function test_pencarian_memperlakukan_wildcard_sebagai_teks_biasa(): void
    {
        $this->actingAsRole(UserRole::Admin);
        $asset = $this->createAsset();
        $this->createLog(AuditEvent::AssetCreated, $asset, ['description' => 'Diskon 100% aset']);
        $this->createLog(AuditEvent::AssetCreated, $asset, ['description' => 'Aset biasa']);

        $this->getJson("/api/assets/{$asset->id}/audit-logs?search=%25")
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }

    #[DataProvider('invalidQueries')]
    public function test_parameter_tidak_valid_ditolak(string $query, string $field): void
    {
        $this->actingAsRole(UserRole::Admin);
        $asset = $this->createAsset();

        $this->getJson("/api/assets/{$asset->id}/audit-logs?{$query}")
            ->assertUnprocessable()
            ->assertJsonValidationErrors($field);
    }

    public static function invalidQueries(): array
    {
        return [
            'aksi tidak dikenal' => ['event=asset.exploded', 'event'],
            'format tanggal salah' => ['from=01-11-2026', 'from'],
            'tanggal akhir sebelum tanggal awal' => ['from=2026-11-20&to=2026-11-10', 'to'],
            'kolom urut tidak diizinkan' => ['sort=description', 'sort'],
        ];
    }

    public function test_riwayat_aset_yang_tidak_ada_mengembalikan_404(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->getJson('/api/assets/'.fake()->uuid().'/audit-logs')->assertNotFound();
    }

    public function test_endpoint_audit_log_global_tidak_tersedia(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->getJson('/api/audit-logs')->assertNotFound();
    }
}
