<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Used to find the operators near a pick-up.
        Schema::table('operators', function (Blueprint $table) {
            $table->decimal('base_lat', 10, 7)->nullable();
            $table->decimal('base_lng', 10, 7)->nullable();
        });

        // A quote without a price is a job the operator has not answered yet.
        Schema::table('quotes', function (Blueprint $table) {
            $table->decimal('price', 9, 2)->nullable()->change();
            $table->string('vehicle', 60)->nullable();
            $table->unsignedSmallInteger('seats')->nullable();
        });
    }

    public function down(): void
    {
        DB::table('quotes')->whereNull('price')->delete();

        Schema::table('quotes', function (Blueprint $table) {
            $table->decimal('price', 9, 2)->nullable(false)->change();
            $table->dropColumn(['vehicle', 'seats']);
        });
        Schema::table('operators', fn (Blueprint $table) => $table->dropColumn(['base_lat', 'base_lng']));
    }
};
