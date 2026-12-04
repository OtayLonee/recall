<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('adviser_request_forms', function (Blueprint $table) {

            $table->id();

            $table->foreignId('adviser_request_id')
                ->unique()
                ->constrained('adviser_requests')
                ->cascadeOnDelete();

            $table->string('original_filename');
            $table->string('original_file_path');
            $table->string('original_sha256', 64);

            $table->string('signed_file_path')
                ->nullable();

            $table->string('signed_sha256', 64)
                ->nullable();

            $table->foreignId('signed_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->string('signer_name')
                ->nullable();

            $table->timestamp('signed_at')
                ->nullable();

            $table->timestamp('signature_consent_at')
                ->nullable();

            $table->timestamps();

        });
    }

    public function down(): void
    {
        Schema::dropIfExists('adviser_request_forms');
    }
};
