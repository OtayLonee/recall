
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {

    public function up(): void
    {
        // User roles
        Schema::table('users', function (Blueprint $t) {
            $t->string('role', 20)->default('student');
        });

        // Capstone projects
        Schema::create('projects', function (Blueprint $t) {
            $t->id();
            $t->string('title');
            $t->string('room_code', 48)->unique();
            $t->foreignId('leader_id')->constrained('users');

            $t->foreignId('adviser_id')
                ->nullable()
                ->constrained('users');

            $t->longText('document_content')->nullable();

            $t->string('approval_status')
                ->default('in_progress');

            $t->timestamps();
        });

        // Project members
        Schema::create('project_members', function (Blueprint $t) {
            $t->id();

            $t->foreignId('project_id')
                ->constrained()
                ->cascadeOnDelete();

            $t->foreignId('user_id')->constrained('users');
            $t->boolean('is_leader')->default(false);

            $t->unique(['project_id', 'user_id']);
            $t->timestamps();
        });

        // Adviser requests
        Schema::create('adviser_requests', function (Blueprint $t) {
            $t->id();

            $t->foreignId('project_id')
                ->constrained()
                ->cascadeOnDelete();

            $t->foreignId('adviser_id')->constrained('users');
            $t->string('status')->default('pending');
            $t->timestamps();
        });

        // Scheduled meetings
        Schema::create('meetings', function (Blueprint $t) {
            $t->id();

            $t->foreignId('project_id')
                ->constrained()
                ->cascadeOnDelete();

            $t->string('title');
            $t->dateTime('scheduled_for');
            $t->text('notes')->nullable();
            $t->foreignId('created_by')->constrained('users');
            $t->string('status')->default('pending');
            $t->timestamps();
        });

        // Interactive voice sessions
        Schema::create('voice_sessions', function (Blueprint $t) {
            $t->id();

            $t->foreignId('project_id')
                ->constrained()
                ->cascadeOnDelete();

            $t->string('room_name')->unique();
            $t->string('status')->default('active');
            $t->foreignId('started_by')->constrained('users');
            $t->timestamp('started_at');
            $t->timestamp('ended_at')->nullable();
            $t->timestamps();
        });

        // Group chat messages
        Schema::create('messages', function (Blueprint $t) {
            $t->id();

            $t->foreignId('project_id')
                ->constrained()
                ->cascadeOnDelete();

            $t->foreignId('sender_id')->constrained('users');
            $t->text('content');
            $t->timestamps();
        });

        // AI Discussion Ledger
        Schema::create('ai_discussion_ledgers', function (Blueprint $t) {
            $t->id();

            $t->foreignId('project_id')
                ->constrained()
                ->cascadeOnDelete();

            $t->foreignId('voice_session_id')
                ->nullable()
                ->constrained('voice_sessions');

            $t->foreignId('created_by')->constrained('users');
            $t->longText('transcript')->nullable();
            $t->string('source')->default('chat');

            $t->string('detected_language')
                ->default('Unknown');

            $t->longText('summary');
            $t->longText('decisions')->nullable();
            $t->longText('action_items')->nullable();
            $t->timestamps();
        });

        // Revision and approval tracking
        Schema::create('approvals', function (Blueprint $t) {
            $t->id();

            $t->foreignId('project_id')
                ->constrained()
                ->cascadeOnDelete();

            $t->string('milestone_title');
            $t->text('remarks')->nullable();
            $t->string('status')->default('pending');
            $t->boolean('student_completed')->default(false);
            $t->boolean('adviser_verified')->default(false);
            $t->unsignedInteger('revision_round')->default(1);
            $t->foreignId('reviewed_by')->constrained('users');
            $t->timestamps();
        });

        // Panel assignments
        Schema::create('panel_assignments', function (Blueprint $t) {
            $t->id();

            $t->foreignId('project_id')
                ->constrained()
                ->cascadeOnDelete();

            $t->foreignId('user_id')->constrained('users');
            $t->unique(['project_id', 'user_id']);
            $t->timestamps();
        });

        // Adviser and panel feedback
        Schema::create('feedback', function (Blueprint $t) {
            $t->id();

            $t->foreignId('project_id')
                ->constrained()
                ->cascadeOnDelete();

            $t->foreignId('author_id')->constrained('users');
            $t->text('comment');
            $t->timestamps();
        });

        // LLM-Assisted Feedback Analysis
        Schema::create('feedback_analyses', function (Blueprint $t) {
            $t->id();

            $t->foreignId('project_id')
                ->constrained()
                ->cascadeOnDelete();

            $t->foreignId('created_by')->constrained('users');
            $t->longText('analysis');
            $t->timestamps();
        });
    }

    public function down(): void
    {
        foreach ([
            'feedback_analyses',
            'feedback',
            'panel_assignments',
            'approvals',
            'ai_discussion_ledgers',
            'messages',
            'voice_sessions',
            'meetings',
            'adviser_requests',
            'project_members',
            'projects'
        ] as $name) {
            Schema::dropIfExists($name);
        }

        Schema::table('users', function (Blueprint $t) {
            $t->dropColumn('role');
        });
    }
};
