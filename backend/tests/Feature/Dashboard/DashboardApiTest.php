<?php

namespace Tests\Feature\Dashboard;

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
use Tests\Feature\Concerns\CreatesUsers;
use Tests\TestCase;

class DashboardApiTest extends TestCase
{
    use CreatesUsers;
    use RefreshDatabase;

    protected ?Division $defaultDivision = null;

    private ?User $admin = null;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-12-15 10:00:00');
    }

    private function asset(AssetStatus $status = AssetStatus::Available, string $categoryCode = 'LPT'): Asset
    {
        $category = Category::firstOrCreate(['code' => $categoryCode], ['name' => "Kategori {$categoryCode}"]);

        return Asset::create([
            'code' => 'AST-'.fake()->unique()->numerify('####'),
            'name' => 'Aset Uji',
            'category_id' => $category->id,
            'status' => $status,
            'created_by' => ($this->admin ??= $this->createUser(UserRole::Admin))->id,
        ]);
    }

    private function loan(string $dueDate, array $attributes = []): Loan
    {
        $returned = ($attributes['status'] ?? LoanStatus::Borrowed) === LoanStatus::Returned;
        $asset = $this->asset($returned ? AssetStatus::Available : AssetStatus::Borrowed);
        $division = $this->defaultDivision ??= $this->createDivision('GEN', 'Umum');

        return Loan::create($attributes + [
            'loan_number' => 'PJM-'.fake()->unique()->numerify('#####'),
            'asset_id' => $asset->id,
            'borrower_name' => 'Budi',
            'division_id' => $division->id,
            'division_name' => $division->name,
            'requested_by' => ($this->admin ??= $this->createUser(UserRole::Admin))->id,
            'loan_date' => '2026-12-10',
            'due_date' => $dueDate,
            'status' => LoanStatus::Borrowed,
        ]);
    }

    public function test_guest_cannot_access_dashboard(): void
    {
        $this->getJson('/api/dashboard')->assertUnauthorized();
    }

    public function test_manager_sees_asset_and_loan_summary(): void
    {
        $this->asset();
        $this->asset(AssetStatus::Damaged, 'PRY');
        $overdue = $this->loan('2026-12-14');
        $dueSoon = $this->loan('2026-12-18');
        $this->loan('2026-12-30');
        $this->loan('2026-12-12', [
            'status' => LoanStatus::Returned,
            'returned_at' => '2026-12-12 09:00:00',
            'return_condition' => 'good',
        ]);

        $this->actingAsRole(UserRole::AssetManager);

        $response = $this->getJson('/api/dashboard')->assertOk();

        $response->assertJsonPath('data.scope', 'all')
            ->assertJsonPath('data.assets', ['total' => 6, 'available' => 2, 'borrowed' => 3, 'damaged' => 1])
            ->assertJsonPath('data.loans', [
                'active' => 3,
                'overdue' => 1,
                'due_soon' => 1,
                'borrowed_this_month' => 4,
                'returned_this_month' => 1,
            ])
            ->assertJsonCount(2, 'data.upcoming_returns')
            ->assertJsonPath('data.upcoming_returns.0.id', $overdue->id)
            ->assertJsonPath('data.upcoming_returns.0.is_overdue', true)
            ->assertJsonPath('data.upcoming_returns.1.id', $dueSoon->id)
            ->assertJsonCount(4, 'data.recent_loans')
            ->assertJsonPath('data.categories.0.code', 'LPT')
            ->assertJsonPath('data.categories.0.total', 5)
            ->assertJsonPath('data.categories.0.available', 2);
    }

    public function test_employee_only_sees_own_loans(): void
    {
        $employee = $this->createUser(UserRole::Employee);
        $own = $this->loan('2026-12-14', ['borrower_id' => $employee->id, 'borrower_name' => $employee->name]);
        $this->loan('2026-12-13');

        $this->actingAs($employee, 'web');

        $this->getJson('/api/dashboard')
            ->assertOk()
            ->assertJsonPath('data.scope', 'own')
            ->assertJsonPath('data.assets.total', 2)
            ->assertJsonPath('data.loans.active', 1)
            ->assertJsonPath('data.loans.overdue', 1)
            ->assertJsonCount(1, 'data.upcoming_returns')
            ->assertJsonPath('data.upcoming_returns.0.id', $own->id)
            ->assertJsonCount(1, 'data.recent_loans');
    }
}
