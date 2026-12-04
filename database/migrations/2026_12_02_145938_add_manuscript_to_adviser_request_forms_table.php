<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('adviser_request_forms', function (Blueprint $table) {

            $table->string('manuscript_filename')
                ->nullable();

            $table->string('manuscript_file_path')
                ->nullable();

            $table->string('manuscript_sha256', 64)
                ->nullable();

        });
    }

    public function down(): void
    {
        Schema::table('adviser_request_forms', function (Blueprint $table) {

            $table->dropColumn([
                'manuscript_filename',
                'manuscript_file_path',
                'manuscript_sha256'
            ]);

        });
    }
};
