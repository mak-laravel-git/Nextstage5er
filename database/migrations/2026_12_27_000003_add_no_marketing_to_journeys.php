<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('journeys', fn (Blueprint $table) => $table->boolean('no_marketing')->default(false));

        // Earlier customers were never asked, so they do not get offers.
        DB::table('journeys')->update(['no_marketing' => true]);
    }

    public function down(): void
    {
        Schema::table('journeys', fn (Blueprint $table) => $table->dropColumn('no_marketing'));
    }
};
