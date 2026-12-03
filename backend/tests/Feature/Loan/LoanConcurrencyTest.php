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
use App\Services\Loan\LoanService;
use App\Support\Exceptions\BusinessException;
use Closure;
use Illuminate\Foundation\Testing\DatabaseTruncation;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Tests\Feature\Concerns\CreatesUsers;
use Tests\TestCase;
use Throwable;

class LoanConcurrencyTest extends TestCase
{
    use CreatesUsers;
    use DatabaseTruncation;

    private const WORKERS = 6;

    protected ?Division $defaultDivision = null;

    protected function setUp(): void
    {
        if (! function_exists('pcntl_fork')) {
            $this->markTestSkipped('Ekstensi pcntl dibutuhkan untuk uji konkurensi.');
        }

        parent::setUp();
    }

    protected function tearDown(): void
    {
        $this->truncateTablesForAllConnections();

        parent::tearDown();
    }

    public function test_peminjaman_bersamaan_pada_aset_yang_sama_hanya_satu_yang_berhasil(): void
    {
        $manager = $this->createUser(UserRole::AssetManager);
        $asset = $this->asset($manager);
        $divisionId = $this->defaultDivision->id;

        $results = $this->runConcurrently(self::WORKERS, fn (int $worker) => app(LoanService::class)->record([
            'asset_id' => $asset->id,
            'borrower_name' => "Peminjam {$worker}",
            'division_id' => $divisionId,
            'loan_date' => now()->toDateString(),
            'due_date' => now()->addWeek()->toDateString(),
        ], $manager));

        $this->assertSame(1, $this->countResults($results, 'ok'), 'Tepat satu peminjaman harus berhasil: '.json_encode($results));
        $this->assertSame(self::WORKERS - 1, $this->countResults($results, 'rejected'), json_encode($results));
        $this->assertSame(1, Loan::query()->where('asset_id', $asset->id)->count());
        $this->assertSame(AssetStatus::Borrowed, $asset->fresh()->status);
    }

    public function test_pengembalian_bersamaan_hanya_diproses_sekali(): void
    {
        $manager = $this->createUser(UserRole::AssetManager);
        $asset = $this->asset($manager);
        $loan = app(LoanService::class)->record([
            'asset_id' => $asset->id,
            'borrower_name' => 'Budi',
            'division_id' => $this->defaultDivision->id,
            'loan_date' => now()->toDateString(),
            'due_date' => now()->addWeek()->toDateString(),
        ], $manager);

        $results = $this->runConcurrently(self::WORKERS, fn (int $worker) => app(LoanService::class)->return(
            Loan::query()->findOrFail($loan->id),
            $worker % 2 === 0
                ? ['return_condition' => 'good']
                : ['return_condition' => 'damaged', 'return_notes' => 'Rusak'],
            $manager,
        ));

        $this->assertSame(1, $this->countResults($results, 'ok'), json_encode($results));
        $this->assertSame(self::WORKERS - 1, $this->countResults($results, 'rejected'), json_encode($results));

        $loan = $loan->fresh();
        $this->assertSame(LoanStatus::Returned, $loan->status);
        $expected = $loan->return_condition->value === 'damaged' ? AssetStatus::Damaged : AssetStatus::Available;
        $this->assertSame($expected, $asset->fresh()->status);
    }

    private function asset(User $creator): Asset
    {
        $category = Category::create(['code' => 'LPT', 'name' => 'Laptop']);

        return Asset::create([
            'code' => 'LPT-001',
            'name' => 'Laptop Dell',
            'category_id' => $category->id,
            'created_by' => $creator->id,
        ]);
    }

    /**
     * @param  Closure(int): mixed  $task
     * @return list<string> 'ok' | 'rejected' | 'error: ...'
     */
    private function runConcurrently(int $workers, Closure $task): array
    {
        $dir = sys_get_temp_dir().'/loan-race-'.uniqid();
        mkdir($dir);
        $startAt = microtime(true) + 0.5;

        DB::disconnect();

        $pids = [];
        for ($worker = 0; $worker < $workers; $worker++) {
            $pid = pcntl_fork();

            if ($pid === 0) {
                $result = 'ok';
                try {
                    DB::reconnect();
                    DB::select('select 1');
                    time_sleep_until($startAt);
                    $task($worker);
                } catch (ValidationException|BusinessException) {
                    $result = 'rejected';
                } catch (Throwable $e) {
                    $result = 'error: '.get_class($e).': '.$e->getMessage();
                }

                file_put_contents("{$dir}/{$worker}", $result);
                DB::disconnect();
                posix_kill(getmypid(), SIGKILL);
            }

            $pids[] = $pid;
        }

        foreach ($pids as $pid) {
            pcntl_waitpid($pid, $status);
        }

        DB::reconnect();

        $results = [];
        for ($worker = 0; $worker < $workers; $worker++) {
            $results[] = @file_get_contents("{$dir}/{$worker}") ?: 'error: tidak ada hasil';
            @unlink("{$dir}/{$worker}");
        }
        @rmdir($dir);

        return $results;
    }

    /**
     * @param  list<string>  $results
     */
    private function countResults(array $results, string $kind): int
    {
        return count(array_filter($results, fn (string $result) => $result === $kind));
    }
}
