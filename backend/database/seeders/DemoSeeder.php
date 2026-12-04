<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\Asset;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\Division;
use App\Models\Loan;
use App\Models\User;
use App\Services\Asset\AssetService;
use App\Services\Loan\LoanService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Data contoh untuk demo. Seluruh peminjaman dan pengembalian dibuat lewat
 * LoanService (bukan insert langsung) sehingga status aset, nomor peminjaman,
 * dan audit log konsisten dengan alur aplikasi. Tanggal dibuat relatif terhadap
 * hari ini agar contoh "terlambat" dan "segera jatuh tempo" selalu relevan.
 */
class DemoSeeder extends Seeder
{
    private const DIVISIONS = [
        'IT' => 'Teknologi Informasi',
        'HR' => 'Sumber Daya Manusia',
        'FIN' => 'Keuangan',
        'OPS' => 'Operasional',
        'MKT' => 'Pemasaran',
    ];

    private const CATEGORIES = [
        'LPT' => ['Laptop', 'Laptop kerja karyawan'],
        'PRY' => ['Proyektor', 'Proyektor ruang rapat dan presentasi'],
        'KND' => ['Kendaraan Operasional', 'Mobil dan motor operasional kantor'],
        'ALT' => ['Alat Kerja', 'Peralatan teknis dan perlengkapan lapangan'],
        'NET' => ['Perangkat Jaringan', 'Router, access point, dan switch'],
        'KAM' => ['Kamera & Audio', 'Perlengkapan dokumentasi dan produksi konten'],
    ];

    /** Kode => [nama, lokasi]. Kode diawali kode kategori. */
    private const ASSETS = [
        'LPT-001' => ['Laptop Dell Latitude 5440', 'Lemari IT Lt. 2'],
        'LPT-002' => ['Laptop Lenovo ThinkPad T14', 'Lemari IT Lt. 2'],
        'LPT-003' => ['MacBook Air M2', 'Lemari IT Lt. 2'],
        'LPT-004' => ['Laptop ASUS Vivobook 14', 'Lemari IT Lt. 2'],
        'LPT-005' => ['Laptop HP ProBook 440', 'Lemari IT Lt. 2'],
        'LPT-006' => ['Laptop Acer Aspire 5', 'Lemari IT Lt. 2'],
        'PRY-001' => ['Proyektor Epson EB-X06', 'Ruang Rapat A'],
        'PRY-002' => ['Proyektor BenQ MW535', 'Ruang Rapat B'],
        'PRY-003' => ['Proyektor Epson EB-E01', 'Gudang Lt. 1'],
        'KND-001' => ['Toyota Avanza B 1234 XYZ', 'Parkir Basement'],
        'KND-002' => ['Honda Beat B 4521 KLM', 'Parkir Motor'],
        'KND-003' => ['Daihatsu Gran Max B 9087 PQR', 'Parkir Basement'],
        'ALT-001' => ['Bor Listrik Bosch GSB 550', 'Gudang Lt. 1'],
        'ALT-002' => ['Tangga Lipat Aluminium 4 m', 'Gudang Lt. 1'],
        'ALT-003' => ['Toolkit Set Lengkap 108 pcs', 'Gudang Lt. 1'],
        'ALT-004' => ['Multimeter Digital Fluke 117', 'Lemari IT Lt. 2'],
        'NET-001' => ['Router Mikrotik RB4011', 'Ruang Server'],
        'NET-002' => ['Access Point Ubiquiti U6 Lite', 'Ruang Server'],
        'NET-003' => ['Switch TP-Link 24 Port', 'Ruang Server'],
        'KAM-001' => ['Kamera Sony A6400', 'Studio Konten'],
        'KAM-002' => ['Wireless Mic Rode Wireless GO II', 'Studio Konten'],
        'KAM-003' => ['Tripod Manfrotto MT055', 'Studio Konten'],
    ];

    /** Aset yang sejak awal berstatus Rusak (tanpa peminjaman). */
    private const DAMAGED_ASSETS = ['PRY-003', 'KAM-003'];

    private const EMPLOYEES = [
        ['Budi Santoso', 'budi@lebihbaik.test', 'IT'],
        ['Citra Dewi', 'citra@lebihbaik.test', 'HR'],
        ['Dimas Pratama', 'dimas@lebihbaik.test', 'FIN'],
        ['Eka Putri', 'eka@lebihbaik.test', 'OPS'],
        ['Fajar Nugroho', 'fajar@lebihbaik.test', 'MKT'],
        ['Gita Lestari', 'gita@lebihbaik.test', 'IT'],
    ];

    /**
     * borrower: email pengguna terdaftar, atau [nama, kode divisi] untuk peminjam tamu.
     * Selisih hari dihitung dari hari ini: pinjam = hari -N, jatuh tempo = hari +N (negatif = lewat).
     * return: null = masih dipinjam; [hari kembali, kondisi, catatan].
     *
     * @var list<array{asset: string, borrower: string|array{0: string, 1: string}, loan: int, due: int, purpose: string, return?: array{0: int, 1: string, 2: ?string}}>
     */
    private const LOANS = [
        // Terlambat
        ['asset' => 'LPT-001', 'borrower' => 'karyawan@lebihbaik.test', 'loan' => -14, 'due' => -5, 'purpose' => 'Presentasi ke klien di luar kota'],
        ['asset' => 'PRY-001', 'borrower' => 'citra@lebihbaik.test', 'loan' => -10, 'due' => -3, 'purpose' => 'Pelatihan karyawan baru'],
        ['asset' => 'KND-002', 'borrower' => 'eka@lebihbaik.test', 'loan' => -9, 'due' => -2, 'purpose' => 'Pengantaran dokumen ke kantor cabang'],
        // Segera jatuh tempo
        ['asset' => 'LPT-003', 'borrower' => 'budi@lebihbaik.test', 'loan' => -4, 'due' => 0, 'purpose' => 'Desain materi kampanye'],
        ['asset' => 'KAM-001', 'borrower' => 'karyawan@lebihbaik.test', 'loan' => -5, 'due' => 2, 'purpose' => 'Dokumentasi acara kantor'],
        // Sedang dipinjam
        ['asset' => 'LPT-002', 'borrower' => 'dimas@lebihbaik.test', 'loan' => -2, 'due' => 5, 'purpose' => 'Audit laporan keuangan'],
        ['asset' => 'KND-001', 'borrower' => 'fajar@lebihbaik.test', 'loan' => -1, 'due' => 6, 'purpose' => 'Kunjungan vendor'],
        ['asset' => 'ALT-001', 'borrower' => 'gita@lebihbaik.test', 'loan' => -3, 'due' => 11, 'purpose' => 'Pemasangan rak server'],
        ['asset' => 'NET-001', 'borrower' => ['Pak Hendra (Vendor)', 'IT'], 'loan' => -1, 'due' => 13, 'purpose' => 'Konfigurasi jaringan kantor baru'],
        // Sudah dikembalikan
        ['asset' => 'LPT-004', 'borrower' => 'karyawan@lebihbaik.test', 'loan' => -30, 'due' => -23, 'purpose' => 'Kerja dari lokasi proyek', 'return' => [-23, 'good', null]],
        ['asset' => 'LPT-005', 'borrower' => 'citra@lebihbaik.test', 'loan' => -26, 'due' => -19, 'purpose' => 'Proses rekrutmen', 'return' => [-20, 'good', null]],
        ['asset' => 'PRY-002', 'borrower' => 'fajar@lebihbaik.test', 'loan' => -21, 'due' => -18, 'purpose' => 'Presentasi produk', 'return' => [-18, 'good', null]],
        ['asset' => 'KND-003', 'borrower' => 'eka@lebihbaik.test', 'loan' => -18, 'due' => -16, 'purpose' => 'Survei lokasi', 'return' => [-15, 'good', 'Dikembalikan terlambat satu hari.']],
        ['asset' => 'ALT-002', 'borrower' => 'gita@lebihbaik.test', 'loan' => -12, 'due' => -8, 'purpose' => 'Perawatan instalasi kabel', 'return' => [-8, 'good', null]],
        ['asset' => 'KAM-002', 'borrower' => 'budi@lebihbaik.test', 'loan' => -8, 'due' => -6, 'purpose' => 'Rekaman podcast internal', 'return' => [-6, 'good', null]],
        ['asset' => 'NET-002', 'borrower' => ['Pak Hendra (Vendor)', 'IT'], 'loan' => -15, 'due' => -7, 'purpose' => 'Uji coba sinyal wifi', 'return' => [-5, 'damaged', 'Casing retak setelah terjatuh, perlu perbaikan.']],
    ];

    private User $admin;

    private User $manager;

    /** @var list<string> */
    private array $seenAuditIds = [];

    public function run(AssetService $assets, LoanService $loans): void
    {
        if (Asset::query()->exists() || Loan::query()->exists()) {
            $this->command?->warn('Data demo dilewati: sudah ada aset atau peminjaman di database.');

            return;
        }

        $this->call(UserSeeder::class);

        DB::transaction(function () use ($assets, $loans) {
            $this->admin = User::query()->where('email', 'admin@lebihbaik.test')->firstOrFail();
            $this->manager = User::query()->where('email', 'manager@lebihbaik.test')->firstOrFail();
            app('request')->setUserResolver(fn () => $this->admin);

            $divisions = $this->seedDivisions();
            $categories = $this->seedCategories();
            $this->seedUsers($divisions);

            $this->seenAuditIds = AuditLog::query()->pluck('id')->all();
            $created = $this->seedAssets($assets, $categories);
            $this->backdateNewAuditLogs(today()->subDays(45)->setTime(9, 0));

            $this->seedLoans($loans, $created, $divisions);
        });

        $this->command?->info('Data demo dibuat: '.Asset::count().' aset, '.Loan::count().' peminjaman.');
    }

    /**
     * @return array<string, Division>
     */
    private function seedDivisions(): array
    {
        $divisions = [];

        foreach (self::DIVISIONS as $code => $name) {
            $divisions[$code] = Division::query()->firstOrCreate(['code' => $code], ['name' => $name]);
        }

        return $divisions;
    }

    /**
     * @return array<string, Category>
     */
    private function seedCategories(): array
    {
        $categories = [];

        foreach (self::CATEGORIES as $code => [$name, $description]) {
            $categories[$code] = Category::query()->firstOrCreate(
                ['code' => $code],
                ['name' => $name, 'description' => $description],
            );
        }

        return $categories;
    }

    /**
     * @param  array<string, Division>  $divisions
     */
    private function seedUsers(array $divisions): void
    {
        User::query()->where('email', 'manager@lebihbaik.test')->update(['division_id' => $divisions['OPS']->id]);
        User::query()->where('email', 'karyawan@lebihbaik.test')->update(['division_id' => $divisions['IT']->id]);

        foreach (self::EMPLOYEES as [$name, $email, $division]) {
            User::query()->updateOrCreate(
                ['email' => $email],
                [
                    'name' => $name,
                    'role' => UserRole::Employee,
                    'division_id' => $divisions[$division]->id,
                    'password' => 'password',
                    'email_verified_at' => now(),
                    'is_active' => true,
                ],
            );
        }
    }

    /**
     * @param  array<string, Category>  $categories
     * @return array<string, Asset>
     */
    private function seedAssets(AssetService $assets, array $categories): array
    {
        $created = [];

        foreach (self::ASSETS as $code => [$name, $location]) {
            $created[$code] = $assets->create([
                'code' => $code,
                'name' => $name,
                'category_id' => $categories[substr($code, 0, 3)]->id,
                'status' => in_array($code, self::DAMAGED_ASSETS, true) ? 'damaged' : 'available',
                'location' => $location,
            ], $this->admin->getKey());
        }

        return $created;
    }

    /**
     * @param  array<string, Asset>  $assets
     * @param  array<string, Division>  $divisions
     */
    private function seedLoans(LoanService $loans, array $assets, array $divisions): void
    {
        $users = User::query()->get()->keyBy('email');

        foreach (self::LOANS as $scenario) {
            $borrower = $scenario['borrower'];
            $registered = is_string($borrower) ? $users[$borrower] : null;
            $division = $registered !== null ? $registered->division : $divisions[$borrower[1]];
            $loanedAt = today()->addDays($scenario['loan'])->setTime(9, 0);

            $loan = $loans->record([
                'asset_id' => $assets[$scenario['asset']]->getKey(),
                'division_id' => $division->getKey(),
                'borrower_id' => $registered?->getKey(),
                'borrower_name' => $registered === null ? $borrower[0] : null,
                'loan_date' => $loanedAt->toDateString(),
                'due_date' => today()->addDays($scenario['due'])->toDateString(),
                'purpose' => $scenario['purpose'],
            ], $this->manager);

            $this->backdateNewAuditLogs($loanedAt);
            $returnedAt = null;

            if (isset($scenario['return'])) {
                [$days, $condition, $notes] = $scenario['return'];
                $returnedAt = today()->addDays($days)->setTime(16, 0);

                $loans->return($loan, ['return_condition' => $condition, 'return_notes' => $notes], $this->manager);
                $this->backdateNewAuditLogs($returnedAt);
            }

            Loan::query()->whereKey($loan->getKey())->update([
                'created_at' => $loanedAt,
                'reviewed_at' => $loanedAt,
                'returned_at' => $returnedAt,
                'updated_at' => $returnedAt ?? $loanedAt,
            ]);
        }
    }

    private function backdateNewAuditLogs(Carbon $when): void
    {
        AuditLog::query()->whereNotIn('id', $this->seenAuditIds)->update(['created_at' => $when]);

        $this->seenAuditIds = AuditLog::query()->pluck('id')->all();
    }
}
