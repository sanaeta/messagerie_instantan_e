<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Log;
use Carbon\Carbon;
use Laravel\Sanctum\PersonalAccessToken;
use Illuminate\Support\Facades\DB;


class UtilisateurController extends Controller
{
    // Récupérer l'utilisateur connecté
    public function profil(Request $request)
    {
        $user = $request->user();
        return response()->json([
            'utilisateur' => $user
        ]);
    }

    // Récupérer tous les utilisateurs

public function tousLesUtilisateurs()
{
    try {
        $users = User::all();
        $resultat = [];

        foreach ($users as $user) {
            // bannissement = offline
            $estBanni = Log::where('user_id', $user->id)
                ->where('type', 'bannissement')
                ->exists();

            if ($estBanni) {
                $resultat[] = [
                    'id' => $user->id,
                    'username' => $user->username,
                    'status' => 'offline',
                    'banni' => true,
                    'permission' => $user->permission
                ];
                continue;
            }

            // token présent ? (logout supprime)
            $hasValidToken = $user->tokens()->exists();
            if (!$hasValidToken) {
                $resultat[] = [
                    'id' => $user->id,
                    'username' => $user->username,
                    'status' => 'offline',
                    'banni' => false,
                    'permission' => $user->permission
                ];
                continue;
            }

            // statut selon dernière activité
            $status = 'offline';
            if ($user->last_connection_time) {
                $seconds = Carbon::parse($user->last_connection_time)->diffInSeconds(now());
                if ($seconds < 300) { //5min
                    $status = 'online';
                } elseif ($seconds < 1200) { //20min
                    $status = 'away';
                }
            }

            $resultat[] = [
                'id' => $user->id,
                'username' => $user->username,
                'status' => $status,
                'banni' => false,
                'permission' => $user->permission
            ];
        }

        return response()->json($resultat);
    } catch (\Exception $e) {
        \Log::error('Erreur tousLesUtilisateurs: ' . $e->getMessage());
        return response()->json([]);
    }
}

    public function bannir(Request $request, $id)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['message' => 'Non authentifié'], 401);
        }

        // Vérifier rôle
        if ($request->user()->permission > 2) {
            return response()->json(['message' => 'Interdit'], 400);
        }

        // Vérifier déjà banni
        $dejaBanni = Log::where('user_id', $id)
            ->where('type', 'bannissement')
            ->exists();

        if ($dejaBanni) {
            return response()->json(['message' => 'Déjà banni'], 400);
        }

        Log::create([
            'user_id' => $id,
            'type' => 'bannissement'
        ]);

        return response()->json([
            'message' => 'Utilisateur banni'
        ]);
    }

    public function changerPermission(Request $request, $id)
{
    // 1. Vérifier si l'utilisateur connecté est un Administrateur (permission 1)
    if ($request->user()->permission != 1) {
        return response()->json(['message' => 'Action interdite. Seul l\'administrateur peut changer les rôles.'], 403);
    }

    // 2. Valider que la permission envoyée est bien 1, 2 ou 3
    $request->validate([
        'permission' => 'required|in:1,2,3'
    ]);

    // 3. Trouver l'utilisateur cible
    $cible = User::find($id);
    if (!$cible) {
        return response()->json(['message' => 'Utilisateur non trouvé'], 404);
    }

    // 4. Mettre à jour la permission
    $cible->permission = $request->permission;
    $cible->save();

    // 5. Logger l'action (Optionnel pour ton JOUR 6)
    Log::create([
        'user_id' => $request->user()->id,
        'type' => 'changement_role_de_user_' . $id . '_vers_' . $request->permission
    ]);

    return response()->json(['message' => 'Rôle mis à jour avec succès']);
}
}
