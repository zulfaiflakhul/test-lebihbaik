<?php

namespace Tests\Feature\Auth;

use App\Enums\UserRole;
use App\Models\Division;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'rahasia123';

    private function postJsonFromFrontend(string $uri, array $payload = []): TestResponse
    {
        return $this->withHeaders(['Origin' => 'http://localhost:3000'])->postJson($uri, $payload);
    }

    private function getJsonFromFrontend(string $uri): TestResponse
    {
        return $this->withHeaders(['Origin' => 'http://localhost:3000'])->getJson($uri);
    }

    private function createUser(array $attributes = []): User
    {
        return User::factory()->create(array_merge([
            'email' => 'budi@lebihbaik.test',
            'password' => self::PASSWORD,
            'role' => UserRole::Employee,
        ], $attributes));
    }

    private function login(array $payload): TestResponse
    {
        return $this->postJsonFromFrontend('/api/auth/login', $payload);
    }

    public function test_login_berhasil_dengan_kredensial_benar(): void
    {
        $user = $this->createUser();

        $response = $this->login(['email' => 'budi@lebihbaik.test', 'password' => self::PASSWORD]);

        $response->assertOk()
            ->assertJson([
                'success' => true,
                'message' => 'Login berhasil.',
                'data' => [
                    'user' => [
                        'id' => $user->id,
                        'email' => 'budi@lebihbaik.test',
                        'role' => ['value' => 'employee', 'label' => 'Karyawan'],
                        'is_active' => true,
                    ],
                ],
            ])
            ->assertJsonMissingPath('data.user.password');

        $this->assertAuthenticatedAs($user, 'web');
    }

    public function test_login_mengirim_cookie_session_httponly(): void
    {
        $this->createUser();

        $response = $this->login(['email' => 'budi@lebihbaik.test', 'password' => self::PASSWORD]);

        $cookie = collect($response->headers->getCookies())
            ->first(fn ($c) => $c->getName() === config('session.cookie'));

        $this->assertNotNull($cookie, 'Cookie session tidak dikirim.');
        $this->assertTrue($cookie->isHttpOnly());
    }

    public function test_login_memperbarui_last_login_at(): void
    {
        $user = $this->createUser();
        $this->assertNull($user->last_login_at);

        $this->login(['email' => 'budi@lebihbaik.test', 'password' => self::PASSWORD])->assertOk();

        $this->assertNotNull($user->fresh()->last_login_at);
    }

    public function test_login_tidak_membedakan_huruf_besar_dan_spasi_pada_email(): void
    {
        $this->createUser();

        $this->login(['email' => '  BUDI@Lebihbaik.TEST ', 'password' => self::PASSWORD])
            ->assertOk()
            ->assertJsonPath('data.user.email', 'budi@lebihbaik.test');
    }

    public function test_login_menyertakan_divisi_pengguna(): void
    {
        $division = Division::create(['code' => 'IT', 'name' => 'Teknologi Informasi']);
        $this->createUser(['division_id' => $division->id]);

        $this->login(['email' => 'budi@lebihbaik.test', 'password' => self::PASSWORD])
            ->assertOk()
            ->assertJsonPath('data.user.division.code', 'IT')
            ->assertJsonPath('data.user.division.name', 'Teknologi Informasi');
    }

    public function test_login_gagal_jika_kata_sandi_salah(): void
    {
        $this->createUser();

        $this->login(['email' => 'budi@lebihbaik.test', 'password' => 'salah'])
            ->assertStatus(401)
            ->assertExactJson([
                'success' => false,
                'message' => 'Email atau kata sandi salah.',
                'data' => null,
            ]);

        $this->assertGuest('web');
    }

    public function test_login_gagal_jika_email_tidak_terdaftar_dengan_pesan_yang_sama(): void
    {
        $this->createUser();

        $this->login(['email' => 'tidak.ada@lebihbaik.test', 'password' => self::PASSWORD])
            ->assertStatus(401)
            ->assertJsonPath('message', 'Email atau kata sandi salah.');

        $this->assertGuest('web');
    }

    public function test_login_ditolak_untuk_akun_nonaktif(): void
    {
        $this->createUser(['is_active' => false]);

        $this->login(['email' => 'budi@lebihbaik.test', 'password' => self::PASSWORD])
            ->assertForbidden()
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Akun Anda dinonaktifkan. Silakan hubungi admin.');

        $this->assertGuest('web');
    }

    public function test_login_akun_nonaktif_dengan_kata_sandi_salah_tidak_membocorkan_status(): void
    {
        $this->createUser(['is_active' => false]);

        $this->login(['email' => 'budi@lebihbaik.test', 'password' => 'salah'])
            ->assertStatus(401)
            ->assertJsonPath('message', 'Email atau kata sandi salah.');
    }

    public function test_login_gagal_jika_body_kosong_dengan_pesan_bahasa_indonesia(): void
    {
        $this->login([])
            ->assertStatus(422)
            ->assertJson([
                'success' => false,
                'message' => 'Email wajib diisi.',
                'data' => null,
                'errors' => [
                    'email' => ['Email wajib diisi.'],
                    'password' => ['Kata sandi wajib diisi.'],
                ],
            ]);
    }

    public function test_login_gagal_jika_format_email_tidak_valid(): void
    {
        $this->login(['email' => 'bukan-email', 'password' => self::PASSWORD])
            ->assertStatus(422)
            ->assertJsonPath('message', 'Email harus berupa alamat email yang valid.')
            ->assertJsonValidationErrors(['email'], 'errors')
            ->assertJsonMissingPath('errors.password');
    }

    public function test_login_gagal_jika_kata_sandi_kosong(): void
    {
        $this->login(['email' => 'budi@lebihbaik.test', 'password' => ''])
            ->assertStatus(422)
            ->assertJsonPath('message', 'Kata sandi wajib diisi.')
            ->assertJsonPath('errors.password.0', 'Kata sandi wajib diisi.');
    }

    public function test_login_gagal_jika_input_melebihi_batas_panjang(): void
    {
        $this->login(['email' => 'budi@lebihbaik.test', 'password' => str_repeat('a', 256)])
            ->assertStatus(422)
            ->assertJsonPath('errors.password.0', 'Kata sandi tidak boleh lebih dari 255 karakter.');
    }

    public function test_login_gagal_jika_tipe_data_bukan_teks(): void
    {
        $this->login(['email' => ['a@b.test'], 'password' => ['x']])
            ->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['errors' => ['email', 'password']]);
    }

    public function test_email_berisi_potongan_sql_ditolak_oleh_validasi(): void
    {
        $this->createUser();

        $this->login(['email' => "' OR '1'='1' --@lebihbaik.test", 'password' => self::PASSWORD])
            ->assertStatus(422)
            ->assertJsonPath('message', 'Email harus berupa alamat email yang valid.');

        $this->assertGuest('web');
    }

    public function test_karakter_aneh_pada_kata_sandi_dan_email_valid_diperlakukan_sebagai_data(): void
    {
        $this->createUser();

        $this->login(['email' => "o'brien@lebihbaik.test", 'password' => "' OR '1'='1'; DROP TABLE users; --"])
            ->assertStatus(401)
            ->assertJsonPath('message', 'Email atau kata sandi salah.');

        $this->assertGuest('web');
        $this->assertDatabaseCount('users', 1);
    }

    public function test_login_ditolak_jika_permintaan_tidak_berasal_dari_frontend_yang_diizinkan(): void
    {
        $this->createUser();

        $this->postJson('/api/auth/login', ['email' => 'budi@lebihbaik.test', 'password' => self::PASSWORD])
            ->assertForbidden()
            ->assertJsonPath('message', 'Permintaan login harus berasal dari aplikasi web yang diizinkan.');

        $this->assertGuest('web');
    }

    public function test_login_dibatasi_setelah_lima_percobaan_per_menit(): void
    {
        $this->createUser();

        foreach (range(1, 5) as $attempt) {
            $this->login(['email' => 'budi@lebihbaik.test', 'password' => 'salah'])->assertStatus(401);
        }

        $response = $this->login(['email' => 'budi@lebihbaik.test', 'password' => self::PASSWORD]);

        $response->assertStatus(429)
            ->assertJsonPath('success', false)
            ->assertJsonPath('data', null)
            ->assertHeader('Retry-After');

        $this->assertStringStartsWith('Terlalu banyak percobaan.', $response->json('message'));
        $this->assertGuest('web');
    }

    public function test_pembatasan_login_dihitung_per_email(): void
    {
        $this->createUser();
        $this->createUser(['email' => 'sari@lebihbaik.test']);

        foreach (range(1, 5) as $attempt) {
            $this->login(['email' => 'budi@lebihbaik.test', 'password' => 'salah'])->assertStatus(401);
        }

        $this->login(['email' => 'sari@lebihbaik.test', 'password' => self::PASSWORD])->assertOk();
    }

    public function test_login_hanya_menerima_metode_post(): void
    {
        $this->getJson('/api/auth/login')
            ->assertStatus(405)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Metode permintaan tidak diizinkan untuk alamat ini.');
    }

    public function test_me_mengembalikan_data_pengguna_yang_login(): void
    {
        $user = $this->createUser(['role' => UserRole::AssetManager]);

        $this->actingAs($user, 'web')
            ->getJsonFromFrontend('/api/auth/me')
            ->assertOk()
            ->assertJson([
                'success' => true,
                'message' => 'Data pengguna berhasil diambil.',
                'data' => [
                    'user' => [
                        'id' => $user->id,
                        'role' => ['value' => 'asset_manager', 'label' => 'Manajer Aset'],
                    ],
                ],
            ]);
    }

    public function test_me_ditolak_jika_belum_login(): void
    {
        $this->getJsonFromFrontend('/api/auth/me')
            ->assertUnauthorized()
            ->assertExactJson([
                'success' => false,
                'message' => 'Sesi Anda telah berakhir. Silakan login kembali.',
                'data' => null,
            ]);
    }

    public function test_logout_berhasil_menghapus_sesi(): void
    {
        $user = $this->createUser();

        $this->actingAs($user, 'web')
            ->postJsonFromFrontend('/api/auth/logout')
            ->assertOk()
            ->assertExactJson([
                'success' => true,
                'message' => 'Logout berhasil.',
                'data' => null,
            ]);

        $this->assertGuest('web');
    }

    public function test_logout_ditolak_jika_belum_login(): void
    {
        $this->postJsonFromFrontend('/api/auth/logout')
            ->assertUnauthorized()
            ->assertJsonPath('success', false);
    }

    public function test_semua_role_dapat_login(): void
    {
        foreach (UserRole::cases() as $role) {
            $this->createUser(['email' => $role->value.'@lebihbaik.test', 'role' => $role]);
        }

        foreach (UserRole::cases() as $role) {
            $this->login(['email' => $role->value.'@lebihbaik.test', 'password' => self::PASSWORD])
                ->assertOk()
                ->assertJsonPath('data.user.role.value', $role->value);
        }
    }
}
