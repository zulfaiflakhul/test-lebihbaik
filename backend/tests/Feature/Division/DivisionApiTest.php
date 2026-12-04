<?php

namespace Tests\Feature\Division;

use App\Enums\UserRole;
use App\Models\Asset;
use App\Models\Category;
use App\Models\Division;
use App\Models\Loan;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Feature\Concerns\CreatesUsers;
use Tests\TestCase;

class DivisionApiTest extends TestCase
{
    use CreatesUsers;
    use RefreshDatabase;

    protected ?Division $defaultDivision = null;

    public function test_tamu_tidak_dapat_mengakses_divisi(): void
    {
        $this->getJson('/api/divisions')
            ->assertUnauthorized()
            ->assertJsonPath('success', false);
    }

    public function test_semua_role_dapat_melihat_daftar_dan_detail_divisi(): void
    {
        $division = $this->createDivision();

        foreach ([UserRole::Admin, UserRole::AssetManager, UserRole::Employee] as $role) {
            $this->actingAsRole($role);

            $this->getJson('/api/divisions')->assertOk();
            $this->getJson("/api/divisions/{$division->id}")->assertOk()->assertJsonPath('data.code', 'IT');
        }
    }

    public function test_non_admin_tidak_dapat_mengubah_data_divisi(): void
    {
        $division = $this->createDivision();

        foreach ([UserRole::AssetManager, UserRole::Employee] as $role) {
            $this->actingAsRole($role);

            $this->postJson('/api/divisions', ['code' => 'HR', 'name' => 'SDM'])
                ->assertForbidden()
                ->assertJsonPath('message', 'Anda tidak memiliki akses untuk melakukan tindakan ini.');
            $this->putJson("/api/divisions/{$division->id}", ['name' => 'Baru'])->assertForbidden();
            $this->deleteJson("/api/divisions/{$division->id}")->assertForbidden();
        }

        $this->assertDatabaseHas('divisions', ['id' => $division->id, 'name' => 'Teknologi Informasi']);
        $this->assertDatabaseMissing('divisions', ['code' => 'HR']);
    }

    public function test_admin_dapat_menambah_divisi_dengan_kode_dinormalisasi(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->postJson('/api/divisions', ['code' => 'hr-ops', 'name' => 'Sumber Daya Manusia'])
            ->assertCreated()
            ->assertJson([
                'success' => true,
                'message' => 'Divisi berhasil ditambahkan.',
                'data' => ['code' => 'HR-OPS', 'name' => 'Sumber Daya Manusia', 'users_count' => 0],
            ])
            ->assertJsonStructure(['data' => ['id', 'created_at', 'updated_at']]);

        $this->assertDatabaseHas('divisions', ['code' => 'HR-OPS']);
    }

    public function test_tambah_divisi_gagal_jika_body_kosong(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->postJson('/api/divisions', [])
            ->assertStatus(422)
            ->assertJsonPath('message', 'Kode wajib diisi.')
            ->assertJsonPath('errors.name.0', 'Nama wajib diisi.')
            ->assertJsonPath('data', null);
    }

    public function test_tambah_divisi_gagal_jika_kode_duplikat_tanpa_membedakan_huruf_besar(): void
    {
        $this->createDivision('IT');
        $this->actingAsRole(UserRole::Admin);

        $this->postJson('/api/divisions', ['code' => 'it', 'name' => 'Lain'])
            ->assertStatus(422)
            ->assertJsonPath('errors.code.0', 'Kode sudah digunakan.');
    }

    public function test_tambah_divisi_gagal_jika_format_kode_dan_panjang_nama_tidak_valid(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->postJson('/api/divisions', ['code' => 'ID SPASI', 'name' => str_repeat('a', 101)])
            ->assertStatus(422)
            ->assertJsonPath('errors.code.0', 'Kode hanya boleh berisi huruf, angka, tanda hubung, dan garis bawah tanpa spasi.')
            ->assertJsonPath('errors.name.0', 'Nama tidak boleh lebih dari 100 karakter.');
    }

    public function test_daftar_divisi_memakai_paginasi_dan_menghitung_pengguna(): void
    {
        $it = $this->createDivision('IT', 'Teknologi Informasi');
        $this->createDivision('HR', 'SDM');
        $this->createDivision('FIN', 'Keuangan');
        $this->createUser(UserRole::Employee, ['division_id' => $it->id]);
        $this->actingAsRole(UserRole::Admin);

        $this->getJson('/api/divisions?per_page=2&sort=code&direction=asc')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.code', 'FIN')
            ->assertJsonPath('meta.pagination.total', 3)
            ->assertJsonPath('meta.pagination.per_page', 2)
            ->assertJsonPath('meta.pagination.last_page', 2)
            ->assertJsonPath('meta.pagination.current_page', 1);

        $this->getJson('/api/divisions?per_page=2&sort=code&direction=asc&page=2')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.code', 'IT');

        $this->getJson('/api/divisions?search=teknologi')
            ->assertOk()
            ->assertJsonPath('data.0.users_count', 1);
    }

    public function test_daftar_divisi_dapat_diurutkan_menurun(): void
    {
        $this->createDivision('A', 'Alpha');
        $this->createDivision('B', 'Beta');
        $this->createDivision('C', 'Gamma');
        $this->actingAsRole(UserRole::Admin);

        $this->getJson('/api/divisions?sort=name&direction=desc')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Gamma')
            ->assertJsonPath('data.2.name', 'Alpha');
    }

    public function test_pencarian_divisi_memperlakukan_karakter_wildcard_sebagai_teks_biasa(): void
    {
        $this->createDivision('AB', 'Alpha');
        $this->createDivision('C_D', 'Core_Dev');
        $this->actingAsRole(UserRole::Admin);

        $this->getJson('/api/divisions?search=_')
            ->assertOk()
            ->assertJsonPath('meta.pagination.total', 1)
            ->assertJsonPath('data.0.code', 'C_D');

        $this->getJson('/api/divisions?search=%25')
            ->assertOk()
            ->assertJsonPath('meta.pagination.total', 0);
    }

    public function test_parameter_daftar_divisi_divalidasi(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->getJson('/api/divisions?per_page=101&sort=password&direction=sideways&page=0')
            ->assertStatus(422)
            ->assertJsonStructure(['errors' => ['per_page', 'sort', 'direction', 'page']]);
    }

    public function test_detail_divisi_tidak_ditemukan_atau_id_tidak_valid_mengembalikan_404(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->getJson('/api/divisions/01a237b5-141e-7093-aa35-6aa2d2bc7bb1')
            ->assertNotFound()
            ->assertJsonPath('message', 'Data atau halaman yang diminta tidak ditemukan.');
        $this->getJson('/api/divisions/bukan-uuid')->assertNotFound();
    }

    public function test_admin_dapat_memperbarui_sebagian_data_divisi(): void
    {
        $division = $this->createDivision('IT', 'Teknologi Informasi');
        $this->actingAsRole(UserRole::Admin);

        $this->patchJson("/api/divisions/{$division->id}", ['name' => 'IT & Infrastruktur'])
            ->assertOk()
            ->assertJsonPath('message', 'Divisi berhasil diperbarui.')
            ->assertJsonPath('data.name', 'IT & Infrastruktur')
            ->assertJsonPath('data.code', 'IT');

        $this->putJson("/api/divisions/{$division->id}", ['code' => 'it', 'name' => 'IT Baru'])
            ->assertOk()
            ->assertJsonPath('data.code', 'IT');
    }

    public function test_ubah_divisi_gagal_jika_kode_dipakai_divisi_lain_atau_nilai_kosong(): void
    {
        $this->createDivision('HR', 'SDM');
        $division = $this->createDivision('IT', 'Teknologi Informasi');
        $this->actingAsRole(UserRole::Admin);

        $this->patchJson("/api/divisions/{$division->id}", ['code' => 'hr'])
            ->assertStatus(422)
            ->assertJsonPath('errors.code.0', 'Kode sudah digunakan.');

        $this->patchJson("/api/divisions/{$division->id}", ['name' => ''])
            ->assertStatus(422)
            ->assertJsonPath('errors.name.0', 'Nama wajib diisi.');
    }

    public function test_admin_dapat_menghapus_divisi_kosong(): void
    {
        $division = $this->createDivision();
        $this->actingAsRole(UserRole::Admin);

        $this->deleteJson("/api/divisions/{$division->id}")
            ->assertOk()
            ->assertExactJson(['success' => true, 'message' => 'Divisi berhasil dihapus.', 'data' => null]);

        $this->assertDatabaseMissing('divisions', ['id' => $division->id]);
    }

    public function test_divisi_yang_masih_memiliki_pengguna_tidak_dapat_dihapus(): void
    {
        $division = $this->createDivision();
        $this->createUser(UserRole::Employee, ['division_id' => $division->id]);
        $this->actingAsRole(UserRole::Admin);

        $this->deleteJson("/api/divisions/{$division->id}")
            ->assertStatus(409)
            ->assertJsonPath('message', 'Divisi tidak dapat dihapus karena masih memiliki pengguna.');

        $this->assertDatabaseHas('divisions', ['id' => $division->id]);
    }

    public function test_divisi_dengan_riwayat_peminjaman_tidak_dapat_dihapus(): void
    {
        $division = $this->createDivision();
        $admin = $this->actingAsRole(UserRole::Admin);
        $category = Category::create(['code' => 'LPT', 'name' => 'Laptop']);
        $asset = Asset::create([
            'code' => 'LPT-0001', 'name' => 'Laptop', 'category_id' => $category->id, 'created_by' => $admin->id,
        ]);
        Loan::create([
            'loan_number' => 'LN-1', 'asset_id' => $asset->id, 'borrower_name' => 'Budi',
            'division_id' => $division->id, 'division_name' => $division->name, 'requested_by' => $admin->id,
            'loan_date' => '2026-12-01', 'due_date' => '2026-12-05', 'purpose' => 'Tes', 'status' => 'returned',
        ]);

        $this->deleteJson("/api/divisions/{$division->id}")
            ->assertStatus(409)
            ->assertJsonPath('message', 'Divisi tidak dapat dihapus karena memiliki riwayat peminjaman.');
    }

    public function test_admin_dapat_melihat_pengguna_dalam_divisi(): void
    {
        $it = $this->createDivision('IT', 'Teknologi Informasi');
        $hr = $this->createDivision('HR', 'SDM');
        $this->createUser(UserRole::Employee, ['division_id' => $it->id, 'name' => 'Budi']);
        $this->createUser(UserRole::AssetManager, ['division_id' => $it->id, 'name' => 'Sari']);
        $this->createUser(UserRole::Employee, ['division_id' => $hr->id, 'name' => 'Dewi']);
        $this->actingAsRole(UserRole::Admin);

        $this->getJson("/api/divisions/{$it->id}/users")
            ->assertOk()
            ->assertJsonPath('meta.pagination.total', 2)
            ->assertJsonPath('data.0.name', 'Budi')
            ->assertJsonPath('data.0.division.code', 'IT');

        $this->getJson("/api/divisions/{$it->id}/users?role=asset_manager")
            ->assertOk()
            ->assertJsonPath('meta.pagination.total', 1)
            ->assertJsonPath('data.0.name', 'Sari');

        $this->getJson("/api/divisions/{$it->id}/users?division_id={$hr->id}")
            ->assertOk()
            ->assertJsonPath('meta.pagination.total', 2);
    }

    public function test_non_admin_tidak_dapat_melihat_pengguna_dalam_divisi(): void
    {
        $division = $this->createDivision();
        $this->actingAsRole(UserRole::Employee);

        $this->getJson("/api/divisions/{$division->id}/users")->assertForbidden();
    }

    public function test_pengguna_divisi_yang_tidak_ada_mengembalikan_404(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->getJson('/api/divisions/01a237b5-141e-7093-aa35-6aa2d2bc7bb1/users')->assertNotFound();
    }

    public function test_divisi_memuat_jumlah_peminjaman_aktif(): void
    {
        $admin = $this->actingAsRole(UserRole::Admin);
        $division = $this->createDivision('OPS', 'Operasional');
        $category = Category::create(['code' => 'LPT', 'name' => 'Laptop']);

        foreach (['borrowed' => 'A1', 'returned' => 'A2'] as $status => $code) {
            $asset = Asset::create(['code' => $code, 'name' => 'Laptop', 'category_id' => $category->id, 'created_by' => $admin->id]);
            Loan::create([
                'loan_number' => "LN-{$code}", 'asset_id' => $asset->id, 'borrower_name' => 'Budi',
                'division_id' => $division->id, 'division_name' => $division->name, 'requested_by' => $admin->id,
                'loan_date' => '2026-12-01', 'due_date' => '2026-12-05', 'status' => $status,
            ]);
        }

        $this->getJson("/api/divisions/{$division->id}")->assertJsonPath('data.active_loans_count', 1);
        $this->getJson('/api/divisions?search=operasional')->assertJsonPath('data.0.active_loans_count', 1);
    }
}
