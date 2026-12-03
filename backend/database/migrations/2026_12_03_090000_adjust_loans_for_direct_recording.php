<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE loans ALTER COLUMN purpose DROP NOT NULL');
        DB::statement('CREATE SEQUENCE IF NOT EXISTS loan_number_seq START 1');
    }

    public function down(): void
    {
        DB::statement('DROP SEQUENCE IF EXISTS loan_number_seq');
        DB::statement("UPDATE loans SET purpose = '-' WHERE purpose IS NULL");
        DB::statement('ALTER TABLE loans ALTER COLUMN purpose SET NOT NULL');
    }
};
