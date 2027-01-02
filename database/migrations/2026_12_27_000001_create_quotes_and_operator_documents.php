<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        // The token is the secret part of the links sent by email and SMS.
        foreach (['operators', 'journeys'] as $name) {
            Schema::table($name, fn (Blueprint $table) => $table->string('token', 24)->nullable()->unique());

            foreach (DB::table($name)->pluck('id') as $id) {
                DB::table($name)->where('id', $id)->update(['token' => Str::random(24)]);
            }
        }

        Schema::table('operators', fn (Blueprint $table) => $table->timestamp('documents_sent_at')->nullable());

        Schema::create('operator_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('operator_id')->constrained()->cascadeOnDelete();
            $table->string('type', 30);
            $table->string('name');
            $table->string('path');
            $table->timestamps();
            $table->unique(['operator_id', 'type']);
        });

        Schema::create('quotes', function (Blueprint $table) {
            $table->id();
            $table->string('token', 24)->unique();
            $table->foreignId('journey_id')->constrained()->cascadeOnDelete();
            $table->foreignId('operator_id')->constrained()->cascadeOnDelete();
            $table->decimal('price', 9, 2);
            $table->string('note', 1000)->nullable();
            $table->timestamp('accepted_at')->nullable();
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamps();
            $table->unique(['journey_id', 'operator_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quotes');
        Schema::dropIfExists('operator_documents');
        Schema::table('operators', fn (Blueprint $table) => $table->dropColumn('documents_sent_at'));

        foreach (['operators', 'journeys'] as $name) {
            Schema::table($name, function (Blueprint $table) {
                $table->dropUnique(['token']);
                $table->dropColumn('token');
            });
        }
    }
};
