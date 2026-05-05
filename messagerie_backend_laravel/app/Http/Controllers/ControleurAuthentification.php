<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Log;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;


class ControleurAuthentification extends Controller
{
    public function connexion(Request $requete)
    {
        // 1. Données envoyées par React
        $nomUtilisateur = $requete->nom_utilisateur;
        $motDePasse = $requete->password;

        $utilisateur = User::where('username', $nomUtilisateur)->first();
        if (!$utilisateur) {
            return response()->json([
                'message' => 'Nom utilisateur incorrect'
            ], 401);
        }
      
        // Vérifier bannissement
        $banni = Log::where('user_id', $utilisateur->id)
            ->where('type', 'bannissement')
            ->exists();

        if ($banni) {
            return response()->json([
                'message' => 'Vous êtes banni'
            ], 403);
        }


        // Vérifier si le mot de passe est hashé ou en clair
        $motDePasseValide = false;
        if (Hash::needsRehash($utilisateur->password)) {
            // Mot de passe en clair
            if ($motDePasse === $utilisateur->password) {
                $motDePasseValide = true;
                // Auto-hasher
                $utilisateur->password = Hash::make($motDePasse);
                $utilisateur->save();
                $user = $requete->user();
                $user->last_connection_time = now();
                $user->save();
            }
        } else {
            // Mot de passe déjà hashé
            $motDePasseValide = Hash::check($motDePasse, $utilisateur->password);
        }

        if (!$motDePasseValide) {
            return response()->json([
                'message' => ' mot de passe incorrect'
            ], 401);
        }
        $utilisateur->last_connection_time = Carbon::now();
        $utilisateur->save();

        // Création du jeton d’accès
        $jetonAcces = $utilisateur->createToken('jeton-chat')->plainTextToken;

        //logger la connexion
        Log::create([
            'user_id' => $utilisateur->id,
            'type' => 'connexion'
        ]);

        // Réponse vers le frontend
        return response()->json([
            'jeton_acces' => $jetonAcces,
            'utilisateur' => [
                'id' => $utilisateur->id,
                'username' => $utilisateur->username,
                'permission' => $utilisateur->permission
            ]
        ]);
    }

    public function deconnexion(Request $request)
    {
        $user = $request->user();
        
        // Vérifier que l'utilisateur est bien authentifié
        if (!$user) {
            return response()->json(['message' => 'Non authentifié'], 401);
        }

        try {
            // Logger la déconnexion
            Log::create([
                'user_id' => $user->id,
                'type' => 'deconnexion'
            ]);

            // Supprimer le token
            $token = $user->currentAccessToken();
            if ($token) {
                $token->delete();
            }

            // Mettre le statut à inactif
            $user->last_connection_time = null;
            $user->save();

            return response()->json(['message' => 'Déconnexion réussie']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Erreur déconnexion', 'erreur' => $e->getMessage()], 500);
        }
    }

    // Ping d'activité - met à jour last_connection_time
    public function pingActivite(Request $request)
    {
        $user = $request->user();
        
        if (!$user) {
            return response()->json(['message' => 'Non authentifié'], 401);
        }

        // Vérifier si l'utilisateur est banni
        $banni = Log::where('user_id', $user->id)
            ->where('type', 'bannissement')
            ->exists();

        if ($banni) {
            return response()->json(['message' => 'Vous êtes banni'], 403);
        }

        // Mettre à jour l'heure d'activité
        $user->last_connection_time = now();
        $user->save();

        return response()->json(['message' => 'Activité mise à jour']);
    }
}