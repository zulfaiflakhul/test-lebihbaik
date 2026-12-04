<?php

namespace Tests\Feature\Asset;

use App\Enums\AssetStatus;
use App\Enums\UserRole;
use App\Models\Asset;
use App\Models\Category;
use App\Models\Division;
use App\Models\Loan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Feature\Concerns\CreatesUsers;
use Tests\TestCase;

class AssetApiTest extends TestCase
{
    use CreatesUsers;
    use RefreshDatabase;

    protected ?Division $defaultDivision = null;

    private function category(string $code = 'LPT', string $name = 'Laptop'): Category
    {
        return Category::firstOrCreate(['code' => $code], ['name' => $name]);
    }

    private function asset(User $creator, array $attributes = []): Asset
    {
        return Asset::create($attributes + [
            'code' => 'LPT-'.fake()->unique()->numerify('####'),
            'name' => 'Laptop Dell',
            'category_id' => $this->category()->id,
            'created_by' => $creator->id,
        ]);
    }

    private function activeLoan(Asset $asset, User $borrower): Loan
    {
        return Loan::create([
            'loan_number' => 'LN-'.fake()->unique()->numerify('####'), 'asset_id' => $asset->id, 'borrower_id' => $borrower->id,
            'borrower_name' => $borrower->name, 'division_id' => $borrower->division_id, 'division_name' => 'Umum',
            'requested_by' => $borrower->id, 'loan_date' => '2026-12-01', 'due_date' => '2026-12-05',
            'purpose' => 'Tes', 'status' => 'borrowed',
        ]);
    }

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'code' => 'lpt-001',
            'name' => 'Laptop Dell Latitude',
            'category_id' => $this->category()->id,
            'status' => 'available',
            'location' => 'Gudang A',
            'description' => 'Laptop kerja',
        ], $overrides);
    }

    public function test_tamu_tidak_dapat_mengakses_aset(): void
    {
        $this->getJson('/api/assets')->assertUnauthorized();
        $this->postJson('/api/assets', [])->assertUnauthorized();
    }

    public function test_karyawan_hanya_dapat_melihat_aset(): void
    {
        $manager = $this->createUser(UserRole::AssetManager);
        $asset = $this->asset($manager);
        $this->actingAsRole(UserRole::Employee);

        $this->getJson('/api/assets')->assertOk();
        $this->getJson("/api/assets/{$asset->id}")->assertOk();
        $this->postJson('/api/assets', $this->payload())->assertForbidden();
        $this->putJson("/api/assets/{$asset->id}", ['name' => 'X'])->assertForbidden();
        $this->deleteJson("/api/assets/{$asset->id}")->assertForbidden();

        $this->assertDatabaseCount('assets', 1);
    }

    #[DataProvider('rolePengelola')]
    public function test_pengelola_aset_dapat_menambah_aset(UserRole $role): void
    {
        $user = $this->actingAsRole($role);

        $this->postJson('/api/assets', $this->payload(['code' => ' lpt-001 ']))
            ->assertCreated()
            ->assertJson([
                'success' => true,
                'message' => 'Aset berhasil ditambahkan.',
                'data' => [
                    'code' => 'LPT-001',
                    'name' => 'Laptop Dell Latitude',
                    'status' => ['value' => 'available', 'label' => 'Tersedia'],
                    'category' => ['code' => 'LPT'],
                    'created_by' => ['id' => $user->id],
                ],
            ]);

        $this->assertDatabaseHas('assets', ['code' => 'LPT-001', 'created_by' => $user->id]);
    }

    /**
     * @return array<string, array{UserRole}>
     */
    public static function rolePengelola(): array
    {
        return ['admin' => [UserRole::Admin], 'manajer aset' => [UserRole::AssetManager]];
    }

    public function test_status_default_tersedia_dan_dapat_diisi_rusak(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->postJson('/api/assets', ['code' => 'A1', 'name' => 'Proyektor', 'category_id' => $this->category()->id])
            ->assertCreated()
            ->assertJsonPath('data.status.value', 'available')
            ->assertJsonPath('data.location', null);

        $this->postJson('/api/assets', $this->payload(['code' => 'A2', 'status' => 'damaged']))
            ->assertCreated()
            ->assertJsonPath('data.status.label', 'Rusak');
    }

    public function test_tambah_aset_gagal_jika_kolom_wajib_kosong(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->postJson('/api/assets', [])
            ->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonPath('errors.code.0', 'Kode aset wajib diisi.')
            ->assertJsonPath('errors.name.0', 'Nama barang wajib diisi.')
            ->assertJsonPath('errors.category_id.0', 'Kategori wajib diisi.');

        $this->postJson('/api/assets', $this->payload(['name' => '', 'code' => '']))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'code'], 'errors');

        $this->assertDatabaseCount('assets', 0);
    }

    public function test_tambah_aset_menolak_data_tidak_valid(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->postJson('/api/assets', $this->payload(['status' => 'hilang']))
            ->assertStatus(422)
            ->assertJsonPath('errors.status.0', 'Status yang dipilih tidak valid.');

        $this->postJson('/api/assets', $this->payload(['category_id' => '01a237b5-141e-7093-aa35-6aa2d2bc7bb1']))
            ->assertStatus(422)
            ->assertJsonPath('errors.category_id.0', 'Kategori yang dipilih tidak valid.');

        $this->postJson('/api/assets', $this->payload(['category_id' => 'x']))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['category_id'], 'errors');

        $this->postJson('/api/assets', $this->payload(['code' => 'A B']))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['code'], 'errors');

        $this->postJson('/api/assets', $this->payload(['name' => str_repeat('a', 151)]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name'], 'errors');

        $this->postJson('/api/assets', $this->payload(['name' => ['x'], 'location' => ['y']]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'location'], 'errors');
    }

    public function test_kode_aset_harus_unik_termasuk_aset_terhapus(): void
    {
        $admin = $this->actingAsRole(UserRole::Admin);
        $asset = $this->asset($admin, ['code' => 'LPT-001']);

        $this->postJson('/api/assets', $this->payload(['code' => 'lpt-001']))
            ->assertStatus(422)
            ->assertJsonPath('errors.code.0', 'Kode aset sudah digunakan.');

        $asset->delete();

        $this->postJson('/api/assets', $this->payload(['code' => 'LPT-001']))
            ->assertStatus(422)
            ->assertJsonPath('errors.code.0', 'Kode aset sudah digunakan.');
    }

    public function test_daftar_aset_memuat_kategori_dan_paginasi(): void
    {
        $admin = $this->createUser(UserRole::Admin);
        foreach (range(1, 3) as $i) {
            $this->asset($admin, ['code' => "A{$i}"]);
        }
        $this->actingAsRole(UserRole::Employee);

        $this->getJson('/api/assets?per_page=2')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.category.code', 'LPT')
            ->assertJsonPath('meta.pagination.total', 3)
            ->assertJsonPath('meta.pagination.last_page', 2);
    }

    public function test_daftar_aset_dapat_dicari_berdasarkan_nama_atau_kode(): void
    {
        $admin = $this->createUser(UserRole::Admin);
        $this->asset($admin, ['code' => 'LPT-001', 'name' => 'Laptop Dell']);
        $this->asset($admin, ['code' => 'PRJ-001', 'name' => 'Proyektor Epson']);
        $this->actingAsRole(UserRole::Employee);

        $this->getJson('/api/assets?search=dell')->assertOk()->assertJsonPath('meta.pagination.total', 1)->assertJsonPath('data.0.code', 'LPT-001');
        $this->getJson('/api/assets?search=prj-0')->assertOk()->assertJsonPath('meta.pagination.total', 1)->assertJsonPath('data.0.name', 'Proyektor Epson');
        $this->getJson('/api/assets?search=-001')->assertOk()->assertJsonPath('meta.pagination.total', 2);
        $this->getJson('/api/assets?search=%25')->assertOk()->assertJsonPath('meta.pagination.total', 0);
        $this->getJson('/api/assets?search=_')->assertOk()->assertJsonPath('meta.pagination.total', 0);
    }

    public function test_daftar_aset_dapat_difilter_berdasarkan_status_dan_kategori(): void
    {
        $admin = $this->createUser(UserRole::Admin);
        $furniture = $this->category('MJA', 'Meja');
        $this->asset($admin, ['code' => 'A1', 'status' => 'available']);
        $this->asset($admin, ['code' => 'A2', 'status' => 'borrowed']);
        $this->asset($admin, ['code' => 'A3', 'status' => 'damaged', 'category_id' => $furniture->id]);
        $this->asset($admin, ['code' => 'A4', 'status' => 'available', 'category_id' => $furniture->id]);
        $this->actingAsRole(UserRole::Employee);

        $this->getJson('/api/assets?status=available')->assertOk()->assertJsonPath('meta.pagination.total', 2);
        $this->getJson('/api/assets?status=borrowed')->assertOk()->assertJsonPath('data.0.code', 'A2');
        $this->getJson('/api/assets?status=damaged')->assertOk()->assertJsonPath('data.0.code', 'A3');
        $this->getJson("/api/assets?category_id={$furniture->id}")->assertOk()->assertJsonPath('meta.pagination.total', 2);
        $this->getJson("/api/assets?category_id={$furniture->id}&status=available&search=a4")
            ->assertOk()
            ->assertJsonPath('meta.pagination.total', 1)
            ->assertJsonPath('data.0.code', 'A4');
    }

    public function test_daftar_aset_dapat_diurutkan_dan_parameter_divalidasi(): void
    {
        $admin = $this->createUser(UserRole::Admin);
        $this->asset($admin, ['code' => 'B1']);
        $this->asset($admin, ['code' => 'A1']);
        $this->actingAsRole(UserRole::Employee);

        $this->getJson('/api/assets?sort=code&direction=asc')->assertOk()->assertJsonPath('data.0.code', 'A1');
        $this->getJson('/api/assets?sort=code&direction=desc')->assertOk()->assertJsonPath('data.0.code', 'B1');

        $this->getJson('/api/assets?sort=password&status=hilang&category_id=x&per_page=0&direction=acak')
            ->assertStatus(422)
            ->assertJsonValidationErrors(['sort', 'status', 'category_id', 'per_page', 'direction'], 'errors');
    }

    public function test_aset_terhapus_tidak_muncul_di_daftar(): void
    {
        $admin = $this->createUser(UserRole::Admin);
        $this->asset($admin, ['code' => 'A1'])->delete();
        $this->asset($admin, ['code' => 'A2']);
        $this->actingAsRole(UserRole::Employee);

        $this->getJson('/api/assets')->assertOk()->assertJsonPath('meta.pagination.total', 1);
    }

    public function test_detail_aset_dan_404(): void
    {
        $admin = $this->createUser(UserRole::Admin);
        $asset = $this->asset($admin, ['code' => 'A1']);
        $this->actingAsRole(UserRole::Employee);

        $this->getJson("/api/assets/{$asset->id}")
            ->assertOk()
            ->assertJsonPath('data.code', 'A1')
            ->assertJsonPath('data.category.code', 'LPT')
            ->assertJsonPath('data.created_by.id', $admin->id);

        $this->getJson('/api/assets/01a237b5-141e-7093-aa35-6aa2d2bc7bb1')->assertNotFound();
        $this->getJson('/api/assets/bukan-uuid')->assertNotFound();
    }

    public function test_daftar_dan_detail_aset_memuat_peminjaman_aktif(): void
    {
        $admin = $this->createUser(UserRole::Admin);
        $borrowed = $this->asset($admin, ['code' => 'A1', 'status' => AssetStatus::Borrowed]);
        $free = $this->asset($admin, ['code' => 'A2']);
        $loan = $this->activeLoan($borrowed, $this->createUser(UserRole::Employee));
        $this->actingAsRole(UserRole::Employee);

        $items = collect($this->getJson('/api/assets')->assertOk()->json('data'))->keyBy('code');

        $this->assertSame($loan->id, $items['A1']['active_loan']['id']);
        $this->assertSame('2026-12-05', $items['A1']['active_loan']['due_date']);
        $this->assertNull($items['A2']['active_loan']);

        $this->getJson("/api/assets/{$borrowed->id}")->assertJsonPath('data.active_loan.loan_number', $loan->loan_number);
        $this->getJson("/api/assets/{$free->id}")->assertJsonPath('data.active_loan', null);
    }

    public function test_manajer_aset_dapat_memperbarui_detail_dan_status(): void
    {
        $manager = $this->actingAsRole(UserRole::AssetManager);
        $asset = $this->asset($manager, ['code' => 'A1']);
        $furniture = $this->category('MJA', 'Meja');

        $this->patchJson("/api/assets/{$asset->id}", ['status' => 'damaged', 'location' => 'Bengkel'])
            ->assertOk()
            ->assertJsonPath('message', 'Aset berhasil diperbarui.')
            ->assertJsonPath('data.status.value', 'damaged')
            ->assertJsonPath('data.location', 'Bengkel')
            ->assertJsonPath('data.name', 'Laptop Dell');

        $this->putJson("/api/assets/{$asset->id}", ['code' => 'a1', 'name' => 'Meja Kerja', 'category_id' => $furniture->id, 'location' => null])
            ->assertOk()
            ->assertJsonPath('data.category.code', 'MJA')
            ->assertJsonPath('data.location', null);

        $this->assertSame(AssetStatus::Damaged, $asset->fresh()->status);
    }

    public function test_status_dipinjam_tidak_dapat_diatur_manual_saat_tambah_aset(): void
    {
        $this->actingAsRole(UserRole::AssetManager);

        $this->postJson('/api/assets', $this->payload(['status' => 'borrowed']))
            ->assertStatus(422)
            ->assertJsonPath('errors.status.0', 'Status Dipinjam hanya dapat diatur melalui pencatatan peminjaman.');

        $this->assertDatabaseMissing('assets', ['code' => 'LPT-001']);
    }

    public function test_status_dipinjam_tidak_dapat_diatur_manual_saat_ubah_aset(): void
    {
        $manager = $this->actingAsRole(UserRole::AssetManager);

        foreach (['available', 'damaged'] as $status) {
            $asset = $this->asset($manager, ['status' => $status]);

            $this->patchJson("/api/assets/{$asset->id}", ['status' => 'borrowed'])
                ->assertStatus(422)
                ->assertJsonPath('errors.status.0', 'Status Dipinjam hanya dapat diatur melalui pencatatan peminjaman.');

            $this->assertSame(AssetStatus::from($status), $asset->fresh()->status);
        }
    }

    public function test_update_aset_menolak_data_tidak_valid(): void
    {
        $manager = $this->actingAsRole(UserRole::AssetManager);
        $asset = $this->asset($manager, ['code' => 'A1']);
        $this->asset($manager, ['code' => 'A2']);

        $this->patchJson("/api/assets/{$asset->id}", ['name' => ''])->assertStatus(422)->assertJsonValidationErrors(['name'], 'errors');
        $this->patchJson("/api/assets/{$asset->id}", ['status' => 'hilang'])->assertStatus(422)->assertJsonValidationErrors(['status'], 'errors');
        $this->patchJson("/api/assets/{$asset->id}", ['category_id' => null])->assertStatus(422)->assertJsonValidationErrors(['category_id'], 'errors');
        $this->patchJson("/api/assets/{$asset->id}", ['code' => 'a2'])->assertStatus(422)->assertJsonPath('errors.code.0', 'Kode aset sudah digunakan.');
        $this->putJson('/api/assets/01a237b5-141e-7093-aa35-6aa2d2bc7bb1', ['name' => 'X'])->assertNotFound();
    }

    public function test_status_aset_yang_sedang_dipinjam_tidak_dapat_diubah_tetapi_detail_lain_bisa(): void
    {
        $manager = $this->actingAsRole(UserRole::AssetManager);
        $asset = $this->asset($manager, ['status' => 'borrowed']);
        $this->activeLoan($asset, $this->createUser());

        $this->patchJson("/api/assets/{$asset->id}", ['status' => 'damaged'])
            ->assertStatus(409)
            ->assertJsonPath('message', 'Status aset tidak dapat diubah karena aset sedang dalam proses peminjaman.');

        $this->assertSame(AssetStatus::Borrowed, $asset->fresh()->status);

        $this->patchJson("/api/assets/{$asset->id}", ['status' => 'borrowed', 'location' => 'Lantai 2'])
            ->assertOk()
            ->assertJsonPath('data.location', 'Lantai 2');
    }

    public function test_hapus_aset_adalah_soft_delete(): void
    {
        $admin = $this->actingAsRole(UserRole::Admin);
        $asset = $this->asset($admin);

        $this->deleteJson("/api/assets/{$asset->id}")
            ->assertOk()
            ->assertExactJson(['success' => true, 'message' => 'Aset berhasil dihapus.', 'data' => null]);

        $this->assertSoftDeleted('assets', ['id' => $asset->id]);
        $this->getJson("/api/assets/{$asset->id}")->assertNotFound();
        $this->deleteJson("/api/assets/{$asset->id}")->assertNotFound();
    }

    public function test_aset_dalam_proses_peminjaman_tidak_dapat_dihapus(): void
    {
        $admin = $this->actingAsRole(UserRole::Admin);
        $asset = $this->asset($admin, ['status' => 'borrowed']);
        $this->activeLoan($asset, $this->createUser());

        $this->deleteJson("/api/assets/{$asset->id}")
            ->assertStatus(409)
            ->assertJsonPath('message', 'Aset tidak dapat dihapus karena sedang dalam proses peminjaman.');

        $this->assertNotSoftDeleted('assets', ['id' => $asset->id]);
    }

    public function test_aset_dengan_peminjaman_selesai_dapat_dihapus(): void
    {
        $admin = $this->actingAsRole(UserRole::Admin);
        $asset = $this->asset($admin);
        $loan = $this->activeLoan($asset, $this->createUser());
        $loan->update(['status' => 'returned']);

        $this->deleteJson("/api/assets/{$asset->id}")->assertOk();
        $this->assertSoftDeleted('assets', ['id' => $asset->id]);
    }
}
