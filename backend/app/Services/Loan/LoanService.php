<?php

namespace App\Services\Loan;

use App\Enums\AssetStatus;
use App\Enums\AuditEvent;
use App\Enums\ItemCondition;
use App\Enums\LoanStatus;
use App\Models\Loan;
use App\Models\User;
use App\Repositories\Asset\AssetRepository;
use App\Repositories\Division\DivisionRepository;
use App\Repositories\Loan\LoanRepository;
use App\Repositories\User\UserRepository;
use App\Services\AuditLog\AuditLogService;
use App\Support\Exceptions\BusinessException;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Urutan lock: aset dulu, lalu loan — sama dengan AssetService agar tidak deadlock.
 */
class LoanService
{
    public function __construct(
        private readonly LoanRepository $loans,
        private readonly AssetRepository $assets,
        private readonly DivisionRepository $divisions,
        private readonly UserRepository $users,
        private readonly AuditLogService $audit,
    ) {}

    /**
     * @param  array<string, mixed>  $filters
     */
    public function paginate(array $filters, int $perPage, User $actor): LengthAwarePaginator
    {
        if (! $actor->canManageAssets()) {
            $filters['borrower_id'] = $actor->getKey();
        }

        return $this->loans->paginate($filters, $perPage);
    }

    public function show(Loan $loan): Loan
    {
        return $this->loans->loadRelations($loan);
    }

    /**
     * @param  array{asset_id: string, division_id: string, loan_date: string, due_date: string, borrower_id?: ?string, borrower_name?: ?string, purpose?: ?string}  $data
     */
    public function record(array $data, User $actor): Loan
    {
        try {
            $loan = DB::transaction(function () use ($data, $actor) {
                $asset = $this->assets->findForUpdate($data['asset_id']);

                if ($asset === null) {
                    throw ValidationException::withMessages(['asset_id' => 'Aset yang dipilih tidak ditemukan.']);
                }

                if ($asset->status !== AssetStatus::Available || $this->loans->hasActiveLoanForAsset($asset->getKey())) {
                    throw ValidationException::withMessages([
                        'asset_id' => "Aset {$asset->code} sedang tidak tersedia (status: {$asset->status->label()}). Pilih aset lain.",
                    ]);
                }

                $borrower = isset($data['borrower_id']) ? $this->users->find($data['borrower_id']) : null;
                $division = $this->divisions->find($data['division_id']);

                if ($division === null) {
                    throw ValidationException::withMessages(['division_id' => 'Divisi yang dipilih tidak ditemukan.']);
                }

                $now = now();

                $loan = $this->loans->create([
                    'loan_number' => $this->loans->nextLoanNumber(),
                    'asset_id' => $asset->getKey(),
                    'borrower_id' => $borrower?->getKey(),
                    'borrower_name' => ($data['borrower_name'] ?? null) ?: $borrower?->name,
                    'division_id' => $division->getKey(),
                    'division_name' => $division->name,
                    'requested_by' => $actor->getKey(),
                    'loan_date' => $data['loan_date'],
                    'due_date' => $data['due_date'],
                    'purpose' => $data['purpose'] ?? null,
                    'status' => LoanStatus::Borrowed,
                    'reviewed_by' => $actor->getKey(),
                    'reviewed_at' => $now,
                    'handover_condition' => ItemCondition::Good,
                ]);

                $assetBefore = $asset->getRawOriginal();
                $this->assets->update($asset, ['status' => AssetStatus::Borrowed]);

                $this->audit->created(
                    AuditEvent::LoanRecorded,
                    $loan,
                    "Aset {$asset->code} dipinjam oleh {$loan->borrower_name} dari divisi {$loan->division_name} ({$loan->loan_number}), jatuh tempo {$data['due_date']}.".($loan->purpose ? " Keperluan: {$loan->purpose}." : ''),
                    $actor,
                );
                $this->audit->updated(
                    AuditEvent::AssetStatusChanged,
                    $asset,
                    $assetBefore,
                    "Status aset {$asset->code} menjadi Dipinjam: dipinjam oleh {$loan->borrower_name} dari divisi {$loan->division_name} pada peminjaman {$loan->loan_number}.",
                    $actor,
                );

                return $loan;
            });
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages([
                'asset_id' => 'Aset ini baru saja dipinjam oleh peminjam lain. Pilih aset lain.',
            ]);
        }

        return $this->loans->loadRelations($loan);
    }

    /**
     * @param  array{return_condition: string, return_notes?: ?string}  $data
     */
    public function return(Loan $loan, array $data, User $actor): Loan
    {
        $loan = DB::transaction(function () use ($loan, $data, $actor) {
            $asset = $this->assets->lockForUpdate($loan->asset_id);
            $locked = $this->loans->lockForUpdate($loan->getKey());

            if (! $locked->status->canTransitionTo(LoanStatus::Returned)) {
                throw new BusinessException(
                    "Peminjaman {$locked->loan_number} tidak dapat dikembalikan karena berstatus {$locked->status->label()}.",
                    409,
                );
            }

            $condition = ItemCondition::from($data['return_condition']);
            $loanBefore = $locked->getRawOriginal();
            $assetBefore = $asset->getRawOriginal();

            $this->loans->update($locked, [
                'status' => LoanStatus::Returned,
                'returned_at' => now(),
                'return_verified_by' => $actor->getKey(),
                'return_condition' => $condition,
                'return_notes' => $data['return_notes'] ?? null,
            ]);

            $this->assets->update($asset, [
                'status' => $condition === ItemCondition::Damaged ? AssetStatus::Damaged : AssetStatus::Available,
            ]);

            $this->audit->updated(
                AuditEvent::LoanReturned,
                $locked,
                $loanBefore,
                "Aset {$asset->code} dikembalikan oleh {$locked->borrower_name} dalam kondisi {$condition->label()} ({$locked->loan_number})."
                    .($locked->return_notes ? " Catatan: {$locked->return_notes}." : ''),
                $actor,
            );
            $this->audit->updated(
                AuditEvent::AssetStatusChanged,
                $asset,
                $assetBefore,
                "Status aset {$asset->code} menjadi {$asset->status->label()} karena pengembalian {$locked->loan_number} oleh {$locked->borrower_name}."
                    .($condition === ItemCondition::Damaged && $locked->return_notes ? " Kerusakan: {$locked->return_notes}." : ''),
                $actor,
            );

            return $locked;
        });

        return $this->loans->loadRelations($loan);
    }
}
