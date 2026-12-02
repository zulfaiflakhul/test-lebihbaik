<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('loans', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('loan_number')->unique();
            $table->foreignUuid('asset_id')->constrained()->restrictOnDelete();
            $table->foreignUuid('borrower_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('borrower_name');
            $table->foreignUuid('division_id')->constrained()->restrictOnDelete();
            $table->string('division_name');
            $table->foreignUuid('requested_by')->constrained('users')->restrictOnDelete();
            $table->date('loan_date');
            $table->date('due_date');
            $table->text('purpose');
            $table->string('status')->default('pending');
            $table->foreignUuid('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->text('review_notes')->nullable();
            $table->string('handover_condition')->nullable();
            $table->timestamp('return_requested_at')->nullable();
            $table->foreignUuid('return_verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('returned_at')->nullable();
            $table->string('return_condition')->nullable();
            $table->text('return_notes')->nullable();
            $table->timestamps();

            $table->index('status');
            $table->index('borrower_id');
            $table->index('division_id');
            $table->index('due_date');
        });

        DB::statement("ALTER TABLE loans ADD CONSTRAINT loans_status_check CHECK (status IN ('pending', 'borrowed', 'return_pending', 'returned', 'rejected', 'cancelled'))");
        DB::statement("ALTER TABLE loans ADD CONSTRAINT loans_handover_condition_check CHECK (handover_condition IN ('good', 'minor_damage'))");
        DB::statement("ALTER TABLE loans ADD CONSTRAINT loans_return_condition_check CHECK (return_condition IN ('good', 'damaged'))");
        DB::statement('ALTER TABLE loans ADD CONSTRAINT loans_due_date_check CHECK (due_date >= loan_date)');
        DB::statement("ALTER TABLE loans ADD CONSTRAINT loans_rejected_notes_check CHECK (status <> 'rejected' OR review_notes IS NOT NULL)");
        DB::statement("CREATE UNIQUE INDEX loans_one_active_per_asset ON loans (asset_id) WHERE status IN ('pending', 'borrowed', 'return_pending')");
    }

    public function down(): void
    {
        Schema::dropIfExists('loans');
    }
};
