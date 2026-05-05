<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->timestamp('timestamp')->useCurrent(); // moment de l'événement
            $table->string('type'); // type de log (connexion, déconnexion, message, bannissement, MAJ statut, etc.)
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('logs');
    }
};
