<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('dental_case_id')
                ->constrained('dental_cases')
                ->cascadeOnDelete();

            $table->decimal('amount', 10, 2);

            $table->dateTime('payment_date');

            $table->string('payment_method')->nullable();

            $table->text('notes')->nullable();

            // Payment correction fields
            $table->string('status', 20)->default('recorded');

            $table->dateTime('voided_at')->nullable();

            $table->text('void_reason')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};