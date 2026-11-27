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
        Schema::create('case_extra_charges', function (Blueprint $table) {
            $table->id();

             $table->foreignId('dental_case_id')
                  ->constrained('dental_cases')
                  ->cascadeOnDelete();

            $table->string('description');

            $table->unsignedInteger('quantity')->default(1);
            $table->decimal('unit_cost', 10, 2);

            $table->date('charge_date');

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
        Schema::dropIfExists('case_extra_charges');
    }
};
