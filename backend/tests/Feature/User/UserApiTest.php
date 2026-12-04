<?php

namespace Tests\Feature\User;

use App\Enums\UserRole;
use App\Models\Asset;
use App\Models\Category;
use App\Models\Division;
use App\Models\Loan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\Feature\Concerns\CreatesUsers;
use Tests\TestCase;

class UserApiTest extends TestCase
{
    use CreatesUsers;
    use RefreshDatabase;

    protected ?Division $defaultDivision = null;

    private function validPayload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'Budi Santoso',
            'email' => 'budi@lebihbaik.test',
            'password' => 'rahasia123',
            'role' => 'employee',
            'division_id' => Division::firstOrCreate(['code' => 'IT'], ['name' => 'Teknologi Informasi'])->id,
        ], $overrides);
    }

    private function createSession(User $user, string $id = 'sesi-1'): void
    {
        DB::table('sessions')->insert([
            'id' => $id,
            'user_id' => $user->id,
            'payload' => 'x',
            'last_activity' => time(),
        ]);
    }

    public function test_tamu_tidak_dapat_mengakses_pengguna(): void
    {
        $this->getJson('/api/users')->assertUnauthorized();
        $this->postJson('/api/users', [])->assertUnauthorized();
    }

    public function test_non_admin_tidak_dapat_mengakses_manajemen_pengguna(): void
    {
        $target = $this->createUser();

        foreach ([UserRole::AssetManager, UserRole::Employee] as $role) {
            $this->actingAsRole($role);

            $this->getJson('/api/users')->assertForbidden();
            $this->getJson("/api/users/{$target->id}")->assertForbidden();
            $this->postJson('/api/users', $this->validPayload())->assertForbidden();
            $this->putJson("/api/users/{$target->id}", ['name' => 'X'])->assertForbidden();
            $this->deleteJson("/api/users/{$target->id}")->assertForbidden();
        }

        $this->assertDatabaseMissing('users', ['email' => 'budi@lebihbaik.test']);
    }

    public function test_admin_dapat_menambah_pengguna(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $response = $this->postJson('/api/users', $this->validPayload(['email' => 'Budi@Lebihbaik.TEST']))
            ->assertCreated()
            ->assertJson([
                'success' => true,
                'message' => 'Pengguna berhasil ditambahkan.',
                'data' => [
                    'name' => 'Budi Santoso',
                    'email' => 'budi@lebihbaik.test',
                    'role' => ['value' => 'employee', 'label' => 'Karyawan'],
                    'is_active' => true,
                    'division' => ['code' => 'IT'],
                ],
            ])
            ->assertJsonMissingPath('data.password');

        $user = User::findOrFail($response->json('data.id'));
        $this->assertTrue(Hash::check('rahasia123', $user->password));
        $this->assertNotSame('rahasia123', $user->password);
    }

    public function test_admin_dapat_menambah_admin_tanpa_divisi_dan_pengguna_nonaktif(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->postJson('/api/users', $this->validPayload(['role' => 'admin', 'division_id' => null, 'is_active' => false]))
            ->assertCreated()
            ->assertJsonPath('data.division', null)
            ->assertJsonPath('data.is_active', false);
    }

    public function test_tambah_pengguna_gagal_jika_body_kosong(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->postJson('/api/users', [])
            ->assertStatus(422)
            ->assertJsonPath('message', 'Nama wajib diisi.')
            ->assertJsonStructure(['errors' => ['name', 'email', 'password', 'role']]);
    }

    public function test_tambah_pengguna_gagal_jika_email_duplikat_tanpa_membedakan_huruf_besar(): void
    {
        $this->createUser(UserRole::Admin, ['email' => 'budi@lebihbaik.test']);
        $this->actingAsRole(UserRole::Admin);

        $this->postJson('/api/users', $this->validPayload(['email' => 'BUDI@lebihbaik.test']))
            ->assertStatus(422)
            ->assertJsonPath('errors.email.0', 'Email sudah digunakan.');
    }

    public function test_tambah_pengguna_gagal_jika_kata_sandi_lemah(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->postJson('/api/users', $this->validPayload(['password' => 'abc1']))
            ->assertStatus(422)
            ->assertJsonPath('errors.password.0', 'Kata sandi minimal terdiri dari 8 karakter.');

        $this->postJson('/api/users', $this->validPayload(['password' => 'abcdefgh']))
            ->assertStatus(422)
            ->assertJsonPath('errors.password.0', 'Kata sandi harus mengandung setidaknya satu angka.');

        $this->postJson('/api/users', $this->validPayload(['password' => '12345678']))
            ->assertStatus(422)
            ->assertJsonPath('errors.password.0', 'Kata sandi harus mengandung setidaknya satu huruf.');
    }

    public function test_tambah_pengguna_gagal_jika_peran_atau_divisi_tidak_valid(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->postJson('/api/users', $this->validPayload(['role' => 'superuser']))
            ->assertStatus(422)
            ->assertJsonPath('errors.role.0', 'Peran yang dipilih tidak valid.');

        $this->postJson('/api/users', $this->validPayload(['division_id' => '01a237b5-141e-7093-aa35-6aa2d2bc7bb1']))
            ->assertStatus(422)
            ->assertJsonPath('errors.division_id.0', 'Divisi yang dipilih tidak valid.');

        $this->postJson('/api/users', $this->validPayload(['division_id' => 'bukan-uuid']))
            ->assertStatus(422)
            ->assertJsonPath('errors.division_id.0', 'Divisi harus berupa UUID yang valid.');
    }

    public function test_karyawan_dan_manajer_aset_wajib_memiliki_divisi(): void
    {
        $this->actingAsRole(UserRole::Admin);

        foreach (['employee', 'asset_manager'] as $role) {
            $this->postJson('/api/users', $this->validPayload(['role' => $role, 'division_id' => null]))
                ->assertStatus(422)
                ->assertJsonValidationErrors(['division_id'], 'errors');
        }
    }

    public function test_tambah_pengguna_menolak_tipe_data_yang_salah(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->postJson('/api/users', $this->validPayload(['name' => ['a'], 'email' => ['a@b.test'], 'role' => ['admin']]))
            ->assertStatus(422)
            ->assertJsonStructure(['errors' => ['name', 'email', 'role']]);
    }

    public function test_daftar_pengguna_memakai_paginasi_dan_memuat_divisi(): void
    {
        $this->createUser(UserRole::Employee, ['name' => 'Budi']);
        $this->createUser(UserRole::Employee, ['name' => 'Citra']);
        $this->actingAs($this->createUser(UserRole::Admin, ['name' => 'Zainal']), 'web');

        $this->getJson('/api/users?per_page=2')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.pagination.total', 3)
            ->assertJsonPath('meta.pagination.last_page', 2)
            ->assertJsonPath('data.0.division.code', 'GEN')
            ->assertJsonMissingPath('data.0.password');
    }

    public function test_daftar_pengguna_dapat_difilter(): void
    {
        $it = $this->createDivision('IT', 'Teknologi Informasi');
        $this->createUser(UserRole::Employee, ['name' => 'Budi', 'email' => 'budi@x.test', 'division_id' => $it->id]);
        $this->createUser(UserRole::AssetManager, ['name' => 'Sari', 'email' => 'sari@x.test', 'division_id' => $it->id]);
        $this->createUser(UserRole::Employee, ['name' => 'Dewi', 'email' => 'dewi@x.test', 'is_active' => false]);
        $this->actingAsRole(UserRole::Admin);

        $this->getJson('/api/users?role=asset_manager')->assertOk()->assertJsonPath('meta.pagination.total', 1);
        $this->getJson("/api/users?division_id={$it->id}")->assertOk()->assertJsonPath('meta.pagination.total', 2);
        $this->getJson('/api/users?is_active=0')->assertOk()->assertJsonPath('data.0.name', 'Dewi');
        $this->getJson('/api/users?is_active=false')->assertOk()->assertJsonPath('meta.pagination.total', 1);
        $this->getJson('/api/users?is_active=true')->assertOk()->assertJsonPath('meta.pagination.total', 3);
        $this->getJson('/api/users?search=SARI@X')->assertOk()->assertJsonPath('data.0.email', 'sari@x.test');
        $this->getJson('/api/users?search=dewi@x')->assertOk()->assertJsonPath('meta.pagination.total', 1);
        $this->getJson('/api/users?role=employee&is_active=1&search=budi')->assertOk()->assertJsonPath('meta.pagination.total', 1);
    }

    public function test_daftar_pengguna_dapat_diurutkan(): void
    {
        $this->createUser(UserRole::Employee, ['name' => 'Budi']);
        $this->createUser(UserRole::Employee, ['name' => 'Zainal']);
        $this->actingAsRole(UserRole::Admin);

        $this->getJson('/api/users?sort=name&direction=desc')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Zainal');
    }

    public function test_pencarian_pengguna_memperlakukan_wildcard_sebagai_teks_biasa(): void
    {
        $this->createUser(UserRole::Employee, ['name' => 'Budi']);
        $this->actingAsRole(UserRole::Admin);

        $this->getJson('/api/users?search=%25')->assertOk()->assertJsonPath('meta.pagination.total', 0);
    }

    public function test_parameter_daftar_pengguna_divalidasi(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->getJson('/api/users?sort=password&role=root&is_active=mungkin&division_id=x&per_page=0')
            ->assertStatus(422)
            ->assertJsonStructure(['errors' => ['sort', 'role', 'is_active', 'division_id', 'per_page']]);
    }

    public function test_detail_pengguna(): void
    {
        $user = $this->createUser(UserRole::Employee, ['name' => 'Budi']);
        $this->actingAsRole(UserRole::Admin);

        $this->getJson("/api/users/{$user->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonPath('data.division.code', 'GEN');

        $this->getJson('/api/users/01a237b5-141e-7093-aa35-6aa2d2bc7bb1')->assertNotFound();
        $this->getJson('/api/users/bukan-uuid')->assertNotFound();
    }

    public function test_admin_dapat_memperbarui_sebagian_data_pengguna(): void
    {
        $user = $this->createUser(UserRole::Employee, ['name' => 'Budi', 'email' => 'budi@x.test']);
        $hr = $this->createDivision('HR', 'SDM');
        $this->actingAsRole(UserRole::Admin);

        $this->patchJson("/api/users/{$user->id}", ['name' => 'Budi Baru', 'division_id' => $hr->id, 'role' => 'asset_manager'])
            ->assertOk()
            ->assertJsonPath('message', 'Pengguna berhasil diperbarui.')
            ->assertJsonPath('data.name', 'Budi Baru')
            ->assertJsonPath('data.role.value', 'asset_manager')
            ->assertJsonPath('data.division.code', 'HR')
            ->assertJsonPath('data.email', 'budi@x.test');
    }

    public function test_update_boleh_memakai_email_sendiri_tetapi_tidak_email_pengguna_lain(): void
    {
        $user = $this->createUser(UserRole::Employee, ['email' => 'budi@x.test']);
        $this->createUser(UserRole::Employee, ['email' => 'sari@x.test']);
        $this->actingAsRole(UserRole::Admin);

        $this->putJson("/api/users/{$user->id}", ['email' => 'BUDI@x.test'])->assertOk();
        $this->putJson("/api/users/{$user->id}", ['email' => 'sari@x.test'])
            ->assertStatus(422)
            ->assertJsonPath('errors.email.0', 'Email sudah digunakan.');
    }

    public function test_update_gagal_jika_peran_bukan_admin_tanpa_divisi(): void
    {
        $user = $this->createUser(UserRole::Admin);
        $this->actingAsRole(UserRole::Admin);

        $this->patchJson("/api/users/{$user->id}", ['role' => 'employee'])
            ->assertStatus(422)
            ->assertJsonPath('errors.division_id.0', 'Divisi wajib diisi untuk peran selain admin.');
        $this->assertSame(UserRole::Admin, $user->fresh()->role);

        $employee = $this->createUser(UserRole::Employee);
        $this->patchJson("/api/users/{$employee->id}", ['division_id' => null])
            ->assertStatus(422)
            ->assertJsonPath('errors.division_id.0', 'Divisi wajib diisi untuk peran selain admin.');
        $this->assertNotNull($employee->fresh()->division_id);
    }

    public function test_admin_dapat_mengubah_kata_sandi_pengguna_lain_dan_sesinya_dicabut(): void
    {
        $user = $this->createUser(UserRole::Employee);
        $this->createSession($user);
        $user->createToken('perangkat');
        $this->actingAsRole(UserRole::Admin);

        $this->patchJson("/api/users/{$user->id}", ['password' => 'baru12345'])->assertOk();

        $this->assertTrue(Hash::check('baru12345', $user->fresh()->password));
        $this->assertDatabaseMissing('sessions', ['user_id' => $user->id]);
        $this->assertDatabaseMissing('personal_access_tokens', ['tokenable_id' => $user->id]);
    }

    public function test_admin_mengubah_kata_sandi_sendiri_tidak_mencabut_sesinya(): void
    {
        $admin = $this->actingAsRole(UserRole::Admin);
        $this->createSession($admin);

        $this->patchJson("/api/users/{$admin->id}", ['password' => 'baru12345'])->assertOk();

        $this->assertDatabaseHas('sessions', ['user_id' => $admin->id]);
    }

    public function test_menonaktifkan_pengguna_mencabut_sesi_dan_tokennya(): void
    {
        $user = $this->createUser(UserRole::Employee);
        $this->createSession($user);
        $user->createToken('perangkat');
        $this->actingAsRole(UserRole::Admin);

        $this->patchJson("/api/users/{$user->id}", ['is_active' => false])
            ->assertOk()
            ->assertJsonPath('data.is_active', false);

        $this->assertDatabaseMissing('sessions', ['user_id' => $user->id]);
        $this->assertDatabaseMissing('personal_access_tokens', ['tokenable_id' => $user->id]);
    }

    public function test_admin_tidak_dapat_mengubah_peran_atau_menonaktifkan_akun_sendiri(): void
    {
        $admin = $this->actingAsRole(UserRole::Admin);

        $this->patchJson("/api/users/{$admin->id}", ['role' => 'employee', 'division_id' => $this->createDivision()->id])
            ->assertStatus(422)
            ->assertJsonPath('message', 'Anda tidak dapat mengubah peran akun Anda sendiri.');

        $this->patchJson("/api/users/{$admin->id}", ['is_active' => false])
            ->assertStatus(422)
            ->assertJsonPath('message', 'Anda tidak dapat menonaktifkan akun Anda sendiri.');

        $this->patchJson("/api/users/{$admin->id}", ['name' => 'Nama Baru'])->assertOk();

        $admin->refresh();
        $this->assertSame(UserRole::Admin, $admin->role);
        $this->assertTrue($admin->is_active);
    }

    public function test_update_pengguna_yang_tidak_ada_mengembalikan_404(): void
    {
        $this->actingAsRole(UserRole::Admin);

        $this->putJson('/api/users/01a237b5-141e-7093-aa35-6aa2d2bc7bb1', ['name' => 'X'])->assertNotFound();
    }

    public function test_admin_dapat_menghapus_pengguna_tanpa_riwayat(): void
    {
        $user = $this->createUser(UserRole::Employee);
        $this->createSession($user);
        $this->actingAsRole(UserRole::Admin);

        $this->deleteJson("/api/users/{$user->id}")
            ->assertOk()
            ->assertExactJson(['success' => true, 'message' => 'Pengguna berhasil dihapus.', 'data' => null]);

        $this->assertDatabaseMissing('users', ['id' => $user->id]);
        $this->assertDatabaseMissing('sessions', ['user_id' => $user->id]);
    }

    public function test_admin_tidak_dapat_menghapus_akun_sendiri(): void
    {
        $admin = $this->actingAsRole(UserRole::Admin);

        $this->deleteJson("/api/users/{$admin->id}")
            ->assertStatus(422)
            ->assertJsonPath('message', 'Anda tidak dapat menghapus akun Anda sendiri.');

        $this->assertDatabaseHas('users', ['id' => $admin->id]);
    }

    public function test_pengguna_dengan_riwayat_aset_tidak_dapat_dihapus(): void
    {
        $creator = $this->createUser(UserRole::AssetManager);
        $category = Category::create(['code' => 'LPT', 'name' => 'Laptop']);
        Asset::create(['code' => 'LPT-1', 'name' => 'Laptop', 'category_id' => $category->id, 'created_by' => $creator->id]);
        $this->actingAsRole(UserRole::Admin);

        $this->deleteJson("/api/users/{$creator->id}")
            ->assertStatus(409)
            ->assertJsonPath('message', 'Pengguna ini memiliki riwayat aset atau peminjaman sehingga tidak dapat dihapus. Nonaktifkan akun sebagai gantinya.');

        $this->assertDatabaseHas('users', ['id' => $creator->id]);
    }

    public function test_pengguna_dengan_riwayat_peminjaman_tidak_dapat_dihapus(): void
    {
        $admin = $this->actingAsRole(UserRole::Admin);
        $borrower = $this->createUser(UserRole::Employee);
        $category = Category::create(['code' => 'LPT', 'name' => 'Laptop']);
        $asset = Asset::create(['code' => 'LPT-1', 'name' => 'Laptop', 'category_id' => $category->id, 'created_by' => $admin->id]);
        Loan::create([
            'loan_number' => 'LN-1', 'asset_id' => $asset->id, 'borrower_id' => $borrower->id, 'borrower_name' => $borrower->name,
            'division_id' => $borrower->division_id, 'division_name' => 'Umum', 'requested_by' => $admin->id,
            'loan_date' => '2026-12-01', 'due_date' => '2026-12-05', 'purpose' => 'Tes', 'status' => 'returned',
        ]);

        $this->deleteJson("/api/users/{$borrower->id}")->assertStatus(409);

        $this->assertDatabaseHas('users', ['id' => $borrower->id]);
    }
}
