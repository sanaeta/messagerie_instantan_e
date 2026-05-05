<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\DB;

class CheckBanned
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
   public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()) {
            // On vérifie directement en SQL pour éviter les erreurs de modèles
            $estBanni = DB::table('logs')
                ->where('user_id', $request->user()->id)
                ->where('type', 'bannissement')
                ->exists();

            if ($estBanni) {
                // On supprime le token pour le déconnecter
                $request->user()->currentAccessToken()->delete();
                return response()->json(['message' => 'Compte banni'], 403);
            }
        }

        return $next($request);
    }
}
