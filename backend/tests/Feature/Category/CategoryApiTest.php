<?php

namespace Tests\Feature\Category;

use App\Enums\UserRole;
use App\Models\Asset;
use App\Models\Category;
use App\Models\Division;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Feature\Concerns\CreatesUsers;
use Tests\TestCase;

class CategoryApiTest extends TestCase
{
    use CreatesUsers;
    use RefreshDatabase;

    protected ?Division $defaultDivision = null;

    public function test_tamu_tidak_dapat_mengakses_kategori(): void
    {
        $this->getJson('/api/categories')->assertUnauthorized();
        $this->postJson('/api/categories', [])->assertUnauthorized();
    }

    public function test_karyawan_hanya_dapat_melihat_kategori(): void
    {
        $category = Category::create(['code' => 'LPT', 'name' => 'Laptop']);
        $this->actingAsRole(UserRole::Employee);

        $this->getJson('/api/categories')->assertOk();
        $this->getJson("/api/categories/{$category->id}")->assertOk();
        $this->postJson('/api/categories', ['code' => 'MJA', 'name' => 'Meja'])->assertForbidden();
        $this->putJson("/api/categories/{$category->id}", ['name' => 'X'])->assertForbidden();
        $this->deleteJson("/api/categories/{$category->id}")->assertForbidden();
    }

    public function test_admin_dan_manajer_aset_dapat_menambah_kategori(): void
    {
        foreach ([UserRole::Admin, UserRole::AssetManager] as $i => $role) {
            $this->actingAsRole($role);

            $this->postJson('/api/categories', ['code' => " mja{$i} ", 'name' => "Meja {$i}", 'description' => 'Perabot'])
                ->assertCreated()
                ->assertJson([
                    'success' => true,
                    'message' => 'Kategori berhasil ditambahkan.',
                    'data' => ['code' => "MJA{$i}", 'name' => "Meja {$i}", 'description' => 'Perabot', 'assets_count' => 0],
                ]);
        }
    }

    public function test_tambah_kategori_gagal_jika_kolom_wajib_kosong(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->postJson('/api/categories', [])
            ->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonPath('errors.code.0', 'Kode wajib diisi.')
            ->assertJsonPath('errors.name.0', 'Nama wajib diisi.');
    }

    public function test_tambah_kategori_menolak_kode_atau_nama_duplikat_dan_format_salah(): void
    {
        Category::create(['code' => 'LPT', 'name' => 'Laptop']);
        $this->actingAsRole(UserRole::Admin);

        $this->postJson('/api/categories', ['code' => 'lpt', 'name' => 'Laptop'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['code', 'name'], 'errors');

        $this->postJson('/api/categories', ['code' => 'A B', 'name' => 'Baru'])
            ->assertStatus(422)
            ->assertJsonPath('errors.code.0', 'Kode hanya boleh berisi huruf, angka, tanda hubung, dan garis bawah tanpa spasi.');

        $this->postJson('/api/categories', ['code' => ['x'], 'name' => ['y']])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['code', 'name'], 'errors');
    }

    public function test_daftar_kategori_paginasi_pencarian_dan_urutan(): void
    {
        Category::create(['code' => 'LPT', 'name' => 'Laptop']);
        Category::create(['code' => 'MJA', 'name' => 'Meja']);
        Category::create(['code' => 'KRS', 'name' => 'Kursi']);
        $this->actingAsRole(UserRole::Employee);

        $this->getJson('/api/categories?per_page=2&sort=code&direction=asc')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.code', 'KRS')
            ->assertJsonPath('meta.pagination.total', 3)
            ->assertJsonPath('meta.pagination.last_page', 2);

        $this->getJson('/api/categories?search=LAP')->assertOk()->assertJsonPath('meta.pagination.total', 1);
        $this->getJson('/api/categories?search=%25')->assertOk()->assertJsonPath('meta.pagination.total', 0);
        $this->getJson('/api/categories?sort=description')->assertStatus(422)->assertJsonValidationErrors(['sort'], 'errors');
    }

    public function test_detail_kategori_dan_404(): void
    {
        $category = Category::create(['code' => 'LPT', 'name' => 'Laptop']);
        $this->actingAsRole(UserRole::Employee);

        $this->getJson("/api/categories/{$category->id}")->assertOk()->assertJsonPath('data.code', 'LPT');
        $this->getJson('/api/categories/01a237b5-141e-7093-aa35-6aa2d2bc7bb1')->assertNotFound();
        $this->getJson('/api/categories/bukan-uuid')->assertNotFound();
    }

    public function test_update_sebagian_dan_unik_mengabaikan_diri_sendiri(): void
    {
        $category = Category::create(['code' => 'LPT', 'name' => 'Laptop']);
        Category::create(['code' => 'MJA', 'name' => 'Meja']);
        $this->actingAsRole(UserRole::AssetManager);

        $this->patchJson("/api/categories/{$category->id}", ['description' => 'Perangkat kerja'])
            ->assertOk()
            ->assertJsonPath('message', 'Kategori berhasil diperbarui.')
            ->assertJsonPath('data.name', 'Laptop')
            ->assertJsonPath('data.description', 'Perangkat kerja');

        $this->putJson("/api/categories/{$category->id}", ['code' => 'lpt', 'name' => 'Laptop'])->assertOk();
        $this->putJson("/api/categories/{$category->id}", ['name' => 'Meja'])->assertStatus(422)->assertJsonValidationErrors(['name'], 'errors');
        $this->putJson("/api/categories/{$category->id}", ['name' => ''])->assertStatus(422)->assertJsonValidationErrors(['name'], 'errors');
    }

    public function test_hapus_kategori_tanpa_aset(): void
    {
        $category = Category::create(['code' => 'LPT', 'name' => 'Laptop']);
        $this->actingAsRole(UserRole::Admin);

        $this->deleteJson("/api/categories/{$category->id}")
            ->assertOk()
            ->assertExactJson(['success' => true, 'message' => 'Kategori berhasil dihapus.', 'data' => null]);

        $this->assertDatabaseMissing('categories', ['id' => $category->id]);
    }

    public function test_kategori_yang_memiliki_aset_termasuk_yang_terhapus_tidak_dapat_dihapus(): void
    {
        $admin = $this->actingAsRole(UserRole::Admin);
        $category = Category::create(['code' => 'LPT', 'name' => 'Laptop']);
        $asset = Asset::create(['code' => 'LPT-1', 'name' => 'Laptop', 'category_id' => $category->id, 'created_by' => $admin->id]);

        $this->deleteJson("/api/categories/{$category->id}")
            ->assertStatus(409)
            ->assertJsonPath('message', 'Kategori tidak dapat dihapus karena masih memiliki aset.');

        $asset->delete();

        $this->deleteJson("/api/categories/{$category->id}")->assertStatus(409);
        $this->assertDatabaseHas('categories', ['id' => $category->id]);
    }

    public function test_kategori_memuat_jumlah_aset_total_dan_tersedia(): void
    {
        $admin = $this->actingAsRole(UserRole::Admin);
        $category = Category::create(['code' => 'LPT', 'name' => 'Laptop']);

        foreach (['available', 'available', 'borrowed', 'damaged'] as $index => $status) {
            Asset::create([
                'code' => "LPT-{$index}", 'name' => 'Laptop', 'category_id' => $category->id,
                'status' => $status, 'created_by' => $admin->id,
            ]);
        }

        $this->getJson('/api/categories')
            ->assertOk()
            ->assertJsonPath('data.0.assets_count', 4)
            ->assertJsonPath('data.0.available_assets_count', 2);

        $this->getJson("/api/categories/{$category->id}")
            ->assertJsonPath('data.assets_count', 4)
            ->assertJsonPath('data.available_assets_count', 2);
    }
}
