<?php

namespace Tests\Feature\Database;

use App\Enums\AssetStatus;
use App\Enums\AuditEvent;
use App\Enums\LoanStatus;
use App\Models\Asset;
use App\Models\AuditLog;
use App\Models\Loan;
use App\Models\User;
use Database\Seeders\DemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DemoSeederTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->travelTo('2026-12-03 10:00:00');
        $this->seed(DemoSeeder::class);
    }

    public function test_status_aset_selalu_konsisten_dengan_peminjaman_aktif(): void
    {
        $assets = Asset::query()->with('activeLoan')->get();

        $this->assertCount(22, $assets);

        foreach ($assets as $asset) {
            $this->assertSame(
                $asset->activeLoan !== null,
                $asset->status === AssetStatus::Borrowed,
                "Status aset {$asset->code} tidak sesuai dengan peminjaman aktifnya.",
            );
        }

        $this->assertSame(9, $assets->where('status', AssetStatus::Borrowed)->count());
        $this->assertSame(3, $assets->where('status', AssetStatus::Damaged)->count());
        $this->assertSame(10, $assets->where('status', AssetStatus::Available)->count());
    }

    public function test_peminjaman_demo_mencakup_semua_kondisi_dengan_data_valid(): void
    {
        $this->assertSame(16, Loan::count());
        $this->assertSame(9, Loan::query()->where('status', LoanStatus::Borrowed)->count());
        $this->assertSame(7, Loan::query()->where('status', LoanStatus::Returned)->count());
        $this->assertSame(3, Loan::query()->overdue()->count());
        $this->assertSame(16, Loan::query()->distinct()->count('loan_number'));

        Loan::query()->each(function (Loan $loan) {
            $this->assertTrue($loan->due_date->gte($loan->loan_date), "{$loan->loan_number}: jatuh tempo sebelum tanggal pinjam.");
            $this->assertTrue($loan->loan_date->lte(today()), "{$loan->loan_number}: tanggal pinjam di masa depan.");
            $this->assertSame($loan->status === LoanStatus::Returned, $loan->returned_at !== null);

            if ($loan->returned_at !== null) {
                $this->assertTrue($loan->returned_at->gte($loan->loan_date), "{$loan->loan_number}: dikembalikan sebelum dipinjam.");
                $this->assertTrue($loan->returned_at->lte(now()));
            }
        });
    }

    public function test_aset_yang_dikembalikan_rusak_menjadi_rusak(): void
    {
        $loan = Loan::query()->with('asset')->where('return_condition', 'damaged')->sole();

        $this->assertSame(AssetStatus::Damaged, $loan->asset->status);
        $this->assertNotNull($loan->return_notes);
    }

    public function test_peminjam_terdaftar_dan_tamu_tercatat_benar(): void
    {
        $this->assertSame(2, Loan::query()->whereNull('borrower_id')->count());
        $this->assertSame(0, Loan::query()->whereNull('borrower_id')->whereNull('borrower_name')->count());

        $karyawan = User::query()->where('email', 'karyawan@lebihbaik.test')->firstOrFail();
        $this->assertNotNull($karyawan->division_id);
        $this->assertSame(3, Loan::query()->where('borrower_id', $karyawan->id)->count());
        $this->assertSame(2, Loan::query()->where('borrower_id', $karyawan->id)->where('status', LoanStatus::Borrowed)->count());
    }

    public function test_audit_log_tercatat_dan_tidak_berada_di_masa_depan(): void
    {
        $this->assertSame(16, AuditLog::query()->where('event', AuditEvent::LoanRecorded->value)->count());
        $this->assertSame(7, AuditLog::query()->where('event', AuditEvent::LoanReturned->value)->count());
        $this->assertSame(0, AuditLog::query()->where('created_at', '>', now())->count());
    }

    public function test_seeder_dapat_dijalankan_ulang_tanpa_menggandakan_data(): void
    {
        $counts = [Asset::count(), Loan::count(), User::count(), AuditLog::count()];

        $this->seed(DemoSeeder::class);

        $this->assertSame($counts, [Asset::count(), Loan::count(), User::count(), AuditLog::count()]);
    }
}
