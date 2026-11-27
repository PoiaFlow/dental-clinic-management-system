<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('case_tooth_treatments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('dental_case_id')
                  ->constrained('dental_cases')
                  ->cascadeOnDelete();

            $table->unsignedTinyInteger('tooth_number');

            $table->foreignId('treatment_type_id')
                  ->constrained('treatment_types')
                  ->restrictOnDelete();

            $table->decimal('cost', 10, 2);
            $table->decimal('discount', 10, 2)->default(0);

            $table->string('status')->default('planned');

            $table->text('notes')->nullable();

            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('case_tooth_treatments');
    }
};
