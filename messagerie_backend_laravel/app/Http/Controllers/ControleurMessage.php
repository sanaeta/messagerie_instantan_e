<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Message;
use App\Models\Log;


class ControleurMessage extends Controller
{
    // Envoyer un message
    public function envoyer(Request $request)
    {
        $user = $request->user();
        $message = Message::create([
            'user_id' => $request->user()->id,
            'content' => $request->texte
        ]);

        // Logger l'envoi du message
        Log::create([
            'user_id' => $user->id,
            'type' => 'message'
        ]);


        // Mettre à jour le temps de dernière activité
        $user->last_connection_time = now();
        $user->save();


        return response()->json($message, 201);
    }

    // Récupérer tous les messages
    public function liste()
    {
        // Récupérer tous les messages avec l'utilisateur associé
        $messages = Message::with('user')->latest()->get();

        // Transformer les messages pour le frontend
        $result = $messages->map(function ($msg) {
            return [
                'texte' => $msg->content,
                'nom' => $msg->user->username, // nom de l'utilisateur
                'created_at' => $msg->created_at
            ];
        });

        // Retourner le JSON final
        return response()->json($result);
    }
}
