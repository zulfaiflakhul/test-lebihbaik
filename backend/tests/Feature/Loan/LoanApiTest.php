<?php

namespace Tests\Feature\Loan;

use App\Enums\AssetStatus;
use App\Enums\LoanStatus;
use App\Enums\UserRole;
use App\Models\Asset;
use App\Models\Category;
use App\Models\Division;
use App\Models\Loan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Feature\Concerns\CreatesUsers;
use Tests\TestCase;

class LoanApiTest extends TestCase
{
    use CreatesUsers;
    use RefreshDatabase;

    protected ?Division $defaultDivision = null;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-12-03 10:00:00');
    }

    private function asset(array $attributes = []): Asset
    {
        $category = Category::firstOrCreate(['code' => 'LPT'], ['name' => 'Laptop']);

        return Asset::create($attributes + [
            'code' => 'LPT-'.fake()->unique()->numerify('####'),
            'name' => 'Laptop Dell',
            'category_id' => $category->id,
            'created_by' => ($this->createUser(UserRole::Admin))->id,
        ]);
    }

    private function division(): Division
    {
        return $this->defaultDivision ??= $this->createDivision('GEN', 'Umum');
    }

    private function payload(Asset $asset, array $overrides = []): array
    {
        return array_merge([
            'asset_id' => $asset->id,
            'borrower_name' => 'Budi Santoso',
            'division_id' => $this->division()->id,
            'loan_date' => '2026-12-03',
            'due_date' => '2026-12-10',
            'purpose' => 'Presentasi klien',
        ], $overrides);
    }

    private function switchUser(User $user): void
    {
        $this->app['auth']->forgetGuards();
        $this->actingAs($user, 'web');
    }

    private function recordLoan(Asset $asset, array $overrides = []): Loan
    {
        $this->postJson('/api/loans', $this->payload($asset, $overrides))->assertCreated();

        return Loan::query()->where('asset_id', $asset->id)->latest()->firstOrFail();
    }

    public function test_tamu_tidak_dapat_mengakses_peminjaman(): void
    {
        $this->getJson('/api/loans')->assertUnauthorized();
        $this->postJson('/api/loans', [])->assertUnauthorized();
    }

    /**
     * @return array<string, array{UserRole}>
     */
    public static function managerRoles(): array
    {
        return ['admin' => [UserRole::Admin], 'manajer aset' => [UserRole::AssetManager]];
    }

    #[DataProvider('managerRoles')]
    public function test_pengelola_aset_mencatat_peminjaman_dan_status_aset_otomatis_dipinjam(UserRole $role): void
    {
        $actor = $this->actingAsRole($role);
        $asset = $this->asset();

        $response = $this->postJson('/api/loans', $this->payload($asset))
            ->assertCreated()
            ->assertJsonPath('data.status.value', LoanStatus::Borrowed->value)
            ->assertJsonPath('data.borrower_name', 'Budi Santoso')
            ->assertJsonPath('data.division.name', 'Umum')
            ->assertJsonPath('data.loan_date', '2026-12-03')
            ->assertJsonPath('data.due_date', '2026-12-10')
            ->assertJsonPath('data.asset.id', $asset->id)
            ->assertJsonPath('data.asset.status.value', AssetStatus::Borrowed->value)
            ->assertJsonPath('data.recorded_by.id', $actor->id)
            ->assertJsonPath('data.is_overdue', false);

        $this->assertMatchesRegularExpression('/^PJM-20261203-\d{5}$/', $response->json('data.loan_number'));
        $this->assertSame(AssetStatus::Borrowed, $asset->fresh()->status);
        $this->assertDatabaseHas('loans', [
            'asset_id' => $asset->id,
            'status' => 'borrowed',
            'requested_by' => $actor->id,
            'reviewed_by' => $actor->id,
            'handover_condition' => 'good',
        ]);
    }

    public function test_peminjam_terdaftar_mengisi_nama_otomatis(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $employee = $this->createUser(UserRole::Employee, ['name' => 'Siti Aminah']);
        $asset = $this->asset();

        $this->postJson('/api/loans', $this->payload($asset, ['borrower_id' => $employee->id, 'borrower_name' => null]))
            ->assertCreated()
            ->assertJsonPath('data.borrower_name', 'Siti Aminah')
            ->assertJsonPath('data.borrower.id', $employee->id);
    }

    public function test_karyawan_tidak_dapat_mencatat_atau_mengembalikan(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $loan = $this->recordLoan($this->asset());

        $this->switchUser($this->createUser(UserRole::Employee));
        $this->postJson('/api/loans', $this->payload($this->asset()))->assertForbidden();
        $this->postJson("/api/loans/{$loan->id}/return", ['return_condition' => 'good'])->assertForbidden();

        $this->assertSame(LoanStatus::Borrowed, $loan->fresh()->status);
    }

    public function test_karyawan_hanya_melihat_peminjaman_miliknya(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $employee = $this->createUser(UserRole::Employee);
        $own = $this->recordLoan($this->asset(), ['borrower_id' => $employee->id]);
        $other = $this->recordLoan($this->asset(), ['borrower_name' => 'Orang Lain']);

        $this->switchUser($employee);
        $this->getJson('/api/loans')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $own->id);
        $this->getJson("/api/loans/{$own->id}")->assertOk();
        $this->getJson("/api/loans/{$other->id}")->assertForbidden();
    }

    public function test_kolom_wajib_kosong_ditolak_dengan_pesan_jelas(): void
    {
        $this->actingAsRole(UserRole::AssetManager);

        $this->postJson('/api/loans', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['asset_id', 'borrower_name', 'division_id', 'loan_date', 'due_date'])
            ->assertJsonPath('errors.borrower_name.0', 'Nama peminjam wajib diisi.')
            ->assertJsonPath('errors.asset_id.0', 'Aset wajib diisi.');

        $this->assertDatabaseCount('loans', 0);
    }

    public function test_data_peminjaman_tidak_valid_ditolak(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $asset = $this->asset();
        $deleted = $this->asset();
        $deleted->delete();
        $inactive = $this->createUser(UserRole::Employee, ['is_active' => false]);

        $this->postJson('/api/loans', $this->payload($asset, ['loan_date' => '2026-12-04', 'due_date' => '2026-12-05']))
            ->assertUnprocessable()
            ->assertJsonPath('errors.loan_date.0', 'Tanggal pinjam tidak boleh melebihi hari ini.');

        $this->postJson('/api/loans', $this->payload($asset, ['due_date' => '2026-12-01']))
            ->assertUnprocessable()
            ->assertJsonPath('errors.due_date.0', 'Tanggal jatuh tempo tidak boleh sebelum tanggal pinjam.');

        $this->postJson('/api/loans', $this->payload($asset, ['loan_date' => '03/12/2026']))
            ->assertUnprocessable()->assertJsonValidationErrors('loan_date');

        $this->postJson('/api/loans', $this->payload($deleted))
            ->assertUnprocessable()->assertJsonValidationErrors('asset_id');

        $this->postJson('/api/loans', $this->payload($asset, ['borrower_id' => $inactive->id]))
            ->assertUnprocessable()->assertJsonValidationErrors('borrower_id');

        $this->postJson('/api/loans', $this->payload($asset, ['borrower_name' => str_repeat('a', 101)]))
            ->assertUnprocessable()->assertJsonValidationErrors('borrower_name');

        $this->assertDatabaseCount('loans', 0);
        $this->assertSame(AssetStatus::Available, $asset->fresh()->status);
    }

    public function test_karakter_khusus_disimpan_apa_adanya_tanpa_dieksekusi(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $name = "<script>alert('x')</script>'; DROP TABLE loans; --";

        $this->postJson('/api/loans', $this->payload($this->asset(), ['borrower_name' => $name]))
            ->assertCreated()
            ->assertJsonPath('data.borrower_name', $name);

        $this->assertDatabaseCount('loans', 1);
    }

    public function test_aset_yang_tidak_tersedia_tidak_dapat_dipinjam(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $damaged = $this->asset(['status' => AssetStatus::Damaged]);
        $borrowed = $this->asset();
        $this->recordLoan($borrowed);

        $this->postJson('/api/loans', $this->payload($damaged))
            ->assertUnprocessable()
            ->assertJsonPath('errors.asset_id.0', "Aset {$damaged->code} sedang tidak tersedia (status: Rusak). Pilih aset lain.");

        $this->postJson('/api/loans', $this->payload($borrowed, ['borrower_name' => 'Peminjam Kedua']))
            ->assertUnprocessable()
            ->assertJsonPath('errors.asset_id.0', "Aset {$borrowed->code} sedang tidak tersedia (status: Dipinjam). Pilih aset lain.");

        $this->assertSame(1, Loan::query()->where('asset_id', $borrowed->id)->count());
    }

    public function test_aset_dengan_peminjaman_aktif_ditolak_walau_status_tersedia(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $asset = $this->asset();
        $this->recordLoan($asset);
        Asset::query()->whereKey($asset->id)->update(['status' => AssetStatus::Available->value]);

        $this->postJson('/api/loans', $this->payload($asset))
            ->assertUnprocessable()->assertJsonValidationErrors('asset_id');

        $this->assertSame(1, Loan::query()->where('asset_id', $asset->id)->count());
    }

    public function test_aset_dipinjam_tidak_muncul_di_daftar_aset_tersedia(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $borrowed = $this->asset();
        $available = $this->asset();
        $this->recordLoan($borrowed);

        $ids = collect($this->getJson('/api/assets?status=available')->assertOk()->json('data'))->pluck('id');

        $this->assertTrue($ids->contains($available->id));
        $this->assertFalse($ids->contains($borrowed->id));
    }

    public function test_pengembalian_kondisi_baik_membuat_aset_tersedia_lagi(): void
    {
        $actor = $this->actingAsRole(UserRole::AssetManager);
        $asset = $this->asset();
        $loan = $this->recordLoan($asset);

        $this->postJson("/api/loans/{$loan->id}/return", ['return_condition' => 'good'])
            ->assertOk()
            ->assertJsonPath('data.status.value', LoanStatus::Returned->value)
            ->assertJsonPath('data.return_condition.value', 'good')
            ->assertJsonPath('data.returned_by.id', $actor->id)
            ->assertJsonPath('data.asset.status.value', AssetStatus::Available->value);

        $this->assertNotNull($loan->fresh()->returned_at);
        $this->assertSame(AssetStatus::Available, $asset->fresh()->status);

        $this->postJson('/api/loans', $this->payload($asset, ['borrower_name' => 'Peminjam Baru']))->assertCreated();
    }

    public function test_pengembalian_rusak_wajib_catatan_dan_membuat_aset_rusak(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $asset = $this->asset();
        $loan = $this->recordLoan($asset);

        $this->postJson("/api/loans/{$loan->id}/return", ['return_condition' => 'damaged'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.return_notes.0', 'Catatan pengembalian wajib diisi untuk menjelaskan kerusakan aset.');

        $this->postJson("/api/loans/{$loan->id}/return", ['return_condition' => 'minor_damage'])
            ->assertUnprocessable()->assertJsonValidationErrors('return_condition');

        $this->postJson("/api/loans/{$loan->id}/return", ['return_condition' => 'damaged', 'return_notes' => 'Layar retak'])
            ->assertOk()
            ->assertJsonPath('data.return_notes', 'Layar retak');

        $this->assertSame(AssetStatus::Damaged, $asset->fresh()->status);
    }

    public function test_peminjaman_yang_sudah_dikembalikan_tidak_dapat_dikembalikan_lagi(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $asset = $this->asset();
        $loan = $this->recordLoan($asset);
        $this->postJson("/api/loans/{$loan->id}/return", ['return_condition' => 'good'])->assertOk();
        $this->recordLoan($asset, ['borrower_name' => 'Peminjam Kedua']);

        $this->postJson("/api/loans/{$loan->id}/return", ['return_condition' => 'good'])
            ->assertStatus(409)
            ->assertJsonPath('message', "Peminjaman {$loan->loan_number} tidak dapat dikembalikan karena berstatus Dikembalikan.");

        $this->assertSame(AssetStatus::Borrowed, $asset->fresh()->status);
    }

    public function test_aset_yang_sedang_dipinjam_tidak_dapat_diubah_statusnya_atau_dihapus(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $asset = $this->asset();
        $this->recordLoan($asset);

        $this->patchJson("/api/assets/{$asset->id}", ['status' => 'available'])->assertStatus(409);
        $this->deleteJson("/api/assets/{$asset->id}")->assertStatus(409);
    }

    public function test_daftar_peminjaman_pencarian_filter_dan_terlambat(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $projector = $this->asset(['code' => 'PRJ-001', 'name' => 'Proyektor Epson']);
        $laptop = $this->asset(['code' => 'LPT-777', 'name' => 'Laptop Asus']);
        $late = $this->recordLoan($projector, ['borrower_name' => 'Andi', 'loan_date' => '2026-11-20', 'due_date' => '2026-11-25']);
        $returned = $this->recordLoan($laptop, ['borrower_name' => 'Citra']);
        $this->postJson("/api/loans/{$returned->id}/return", ['return_condition' => 'good'])->assertOk();

        $this->getJson('/api/loans?search=proyektor')->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $late->id);
        $this->getJson('/api/loans?search=LPT-777')->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $returned->id);
        $this->getJson('/api/loans?search=citra')->assertJsonCount(1, 'data');
        $this->getJson("/api/loans?search={$late->loan_number}")->assertJsonCount(1, 'data');
        $this->getJson('/api/loans?status=returned')->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $returned->id);
        $this->getJson('/api/loans?overdue=1')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $late->id)
            ->assertJsonPath('data.0.is_overdue', true);
        $this->getJson('/api/loans?sort=loan_date&direction=asc')->assertJsonPath('data.0.id', $late->id);
        $this->getJson('/api/loans?sort=password')->assertUnprocessable();
        $this->getJson('/api/loans?status=unknown')->assertUnprocessable();
    }

    public function test_detail_peminjaman_dan_404(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $loan = $this->recordLoan($this->asset());

        $this->getJson("/api/loans/{$loan->id}")
            ->assertOk()
            ->assertJsonPath('data.loan_number', $loan->loan_number)
            ->assertJsonPath('data.division.code', 'GEN');

        $this->getJson('/api/loans/'.fake()->uuid())->assertNotFound();
        $this->getJson('/api/loans/bukan-uuid')->assertNotFound();
    }

    public function test_nomor_peminjaman_unik_dan_berurutan(): void
    {
        $this->actingAsRole(UserRole::AssetManager);
        $first = $this->recordLoan($this->asset());
        $second = $this->recordLoan($this->asset());

        $this->assertNotSame($first->loan_number, $second->loan_number);
        $this->assertGreaterThan(
            (int) substr($first->loan_number, -5),
            (int) substr($second->loan_number, -5),
        );
    }
}
