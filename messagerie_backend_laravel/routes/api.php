<?php

use App\Http\Controllers\ControleurAuthentification;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\UtilisateurController;
use App\Http\Controllers\ControleurMessage;
use App\Http\Middleware\CheckBanned;


Route::post('/connexion', [ControleurAuthentification::class, 'connexion']);

Route::middleware(['auth:sanctum', CheckBanned::class])->group(function () {
    
    Route::get('/utilisateur', [UtilisateurController::class, 'profil']);
    Route::get('/utilisateurs', [UtilisateurController::class, 'tousLesUtilisateurs']);

    Route::get('/messages', [ControleurMessage::class, 'liste']);
    Route::post('/messages', [ControleurMessage::class, 'envoyer']);

    Route::post('/bannir/{id}', [UtilisateurController::class,'bannir']);
    Route::post('/utilisateurs/{id}/changer-permission', [UtilisateurController::class, 'changerPermission']);
    Route::post('/deconnexion', [ControleurAuthentification::class, 'deconnexion']);
    Route::post('/ping-activite', [ControleurAuthentification::class, 'pingActivite']);

});


