<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('admins', function (Blueprint $table) {
            $table->id();
            $table->string('username', 100)->unique();
            $table->string('password_hash', 255);
            $table->timestamp('created_at')->useCurrent();
            $table->string('auth_token', 64)->nullable();
            $table->dateTime('token_expiry')->nullable();
        });

        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('email', 255)->unique();
            $table->string('password_hash', 255);
            $table->timestamp('email_verified_at')->nullable();
            $table->string('full_name', 100)->nullable();
            $table->string('phone', 20)->nullable();
            $table->string('avatar_url', 500)->nullable();
            $table->dateTime('created_at')->useCurrent();
            $table->dateTime('updated_at')->useCurrent()->useCurrentOnUpdate();
        });

        Schema::create('user_roles', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('user_id', 36);
            $table->enum('role', ['admin', 'moderator', 'user'])->default('user');
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('user_status', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('user_id', 36);
            $table->enum('status', ['active', 'suspended', 'banned'])->default('active');
            $table->text('reason')->nullable();
            $table->dateTime('suspended_until')->nullable();
            $table->string('updated_by', 36)->nullable();
            $table->timestamps();
        });

        Schema::create('otp_codes', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->string('email', 255);
            $table->string('code', 6);
            $table->enum('type', ['registration', 'password_reset']);
            $table->timestamp('expires_at');
            $table->boolean('used')->default(false);
            $table->timestamps();
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('app_id');
            $table->string('app_name', 255);
            $table->decimal('amount', 10, 2);
            $table->string('currency', 3)->default('USD');
            $table->enum('status', ['pending', 'paid', 'failed', 'expired'])->default('pending');
            $table->string('payment_md5', 64)->nullable();
            $table->string('bakong_transaction_id', 100)->nullable();
            $table->dateTime('created_at')->useCurrent();
            $table->dateTime('paid_at')->nullable();
            $table->dateTime('expires_at')->nullable();
        });

        Schema::create('payment_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('order_id');
            $table->string('tran_id', 100)->nullable();
            $table->string('device_id', 50);
            $table->string('client_id', 100);
            $table->string('hash', 255);
            $table->string('request_time', 50);
            $table->text('qr_string')->nullable();
            $table->decimal('amount', 10, 2);
            $table->string('status', 20)->default('pending');
            $table->string('status_text', 50)->nullable();
            $table->timestamps();
        });

        Schema::create('tool_runs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('user_id', 36);
            $table->string('tool_slug', 50);
            $table->json('input_json')->nullable();
            $table->longText('output_text')->nullable();
            $table->timestamps();
            $table->index(['user_id', 'tool_slug']);
        });

        Schema::create('api_keys', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->unique();
            $table->string('provider', 50)->default('google');
            $table->text('api_key');
            $table->timestamps();
        });

        Schema::create('smtp_settings', function (Blueprint $table) {
            $table->id();
            $table->string('host');
            $table->integer('port')->default(587);
            $table->string('username');
            $table->text('password_encrypted');
            $table->string('secure', 10)->default('tls');
            $table->string('from_email');
            $table->string('from_name')->default('Ai Team');
            $table->string('provider_name')->default('custom');
            $table->boolean('is_active')->default(false);
            $table->timestamps();
        });

        // Sanctum personal access tokens
        Schema::create('personal_access_tokens', function (Blueprint $table) {
            $table->id();
            $table->morphs('tokenable');
            $table->string('name');
            $table->string('token', 64)->unique();
            $table->text('abilities')->nullable();
            $table->timestamp('last_used_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('personal_access_tokens');
        Schema::dropIfExists('smtp_settings');
        Schema::dropIfExists('api_keys');
        Schema::dropIfExists('tool_runs');
        Schema::dropIfExists('payment_logs');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('otp_codes');
        Schema::dropIfExists('user_status');
        Schema::dropIfExists('user_roles');
        Schema::dropIfExists('users');
        Schema::dropIfExists('admins');
    }
};
