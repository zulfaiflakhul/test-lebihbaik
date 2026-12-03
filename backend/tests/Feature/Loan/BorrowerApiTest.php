<?php

namespace Tests\Feature\Loan;

use App\Enums\UserRole;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Feature\Concerns\CreatesUsers;
use Tests\TestCase;

class BorrowerApiTest extends TestCase
{
    use CreatesUsers;
    use RefreshDatabase;

    public function test_tamu_tidak_dapat_mengakses_daftar_peminjam(): void
    {
        $this->getJson('/api/borrowers')->assertUnauthorized();
    }

    public function test_karyawan_tidak_dapat_mengakses_daftar_peminjam(): void
    {
        $this->actingAsRole(UserRole::Employee);

        $this->getJson('/api/borrowers')->assertForbidden();
    }

    #[DataProvider('managerRoles')]
    public function test_pengelola_aset_melihat_peminjam_aktif_tanpa_data_sensitif(UserRole $role): void
    {
        $this->actingAsRole($role);
        $this->createUser(UserRole::Employee, ['name' => 'Budi Santoso']);
        $this->createUser(UserRole::Employee, ['name' => 'Nonaktif', 'is_active' => false]);

        $response = $this->getJson('/api/borrowers?per_page=100')->assertOk();

        $borrowers = collect($response->json('data'));
        $budi = $borrowers->firstWhere('name', 'Budi Santoso');

        $this->assertNotNull($budi);
        $this->assertNull($borrowers->firstWhere('name', 'Nonaktif'));
        $this->assertSame('GEN', $budi['division']['code']);
        $this->assertSame(['id', 'name', 'division'], array_keys($budi));
    }

    /**
     * @return array<string, array{UserRole}>
     */
    public static function managerRoles(): array
    {
        return ['admin' => [UserRole::Admin], 'manajer aset' => [UserRole::AssetManager]];
    }

    public function test_daftar_peminjam_dapat_dicari_diurutkan_dan_dipaginasi(): void
    {
        $this->actingAs($this->createUser(UserRole::AssetManager, ['name' => 'Pengelola']), 'web');
        $this->createUser(UserRole::Employee, ['name' => 'Citra']);
        $this->createUser(UserRole::Employee, ['name' => 'Budi']);
        $this->createUser(UserRole::Employee, ['name' => 'Bunga']);

        $this->getJson('/api/borrowers?search=bu')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name', 'Budi')
            ->assertJsonPath('data.1.name', 'Bunga');

        $this->createUser(UserRole::Employee, ['name' => 'Zed', 'email' => 'rahasia@kantor.test']);
        $this->getJson('/api/borrowers?search=rahasia')->assertOk()->assertJsonCount(0, 'data');

        $this->getJson('/api/borrowers?per_page=2')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.pagination.total', 5);

        $this->getJson('/api/borrowers?per_page=101')->assertUnprocessable();
    }
}
