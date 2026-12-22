<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('journeys', function (Blueprint $table) {
            $table->id();
            $table->string('trip_type', 10);
            $table->string('pickup_address');
            $table->string('pickup_postcode', 10);
            $table->string('pickup_town')->nullable();
            // Kept for matching operators by distance.
            $table->decimal('pickup_lat', 10, 7)->nullable();
            $table->decimal('pickup_lng', 10, 7)->nullable();
            $table->string('destination_address');
            $table->string('destination_postcode', 10);
            $table->string('destination_town')->nullable();
            $table->json('stops')->nullable();
            $table->dateTime('departs_at');
            $table->dateTime('returns_at')->nullable();
            $table->unsignedSmallInteger('passengers');
            $table->unsignedSmallInteger('hand_luggage')->default(0);
            $table->unsignedSmallInteger('medium_cases')->default(0);
            $table->unsignedSmallInteger('large_cases')->default(0);
            $table->string('reason', 30);
            $table->text('notes')->nullable();
            $table->string('name');
            $table->string('email');
            $table->string('phone', 30)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('journeys');
    }
};
