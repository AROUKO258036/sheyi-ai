"use client";

import React, { useState, useEffect } from "react";
import { Loader2, Cpu, Layers, Paintbrush, CheckCircle, Clock } from "lucide-react";

interface GenerationProgressProps {
  status: "En attente" | "Traitement" | "Terminé" | "Erreur";
}

export default function GenerationProgress({ status }: GenerationProgressProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Si le statut réel est "En attente" ou "Traitement"
    if (status === "En attente" || status === "Traitement") {
      setProgress(10); // Commence à 10%
      
      // On fait grimper lentement la barre pour montrer que ça travaille
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev < 85) {
            return prev + 1; // Monte doucement jusqu'à 85% maximum
          }
          return prev; // Bloque à 85% tant que le vrai statut n'est pas "Terminé"
        });
      }, 1000); // Augmente de 1% toutes les secondes

      return () => clearInterval(interval);
    } 
    
    // Si la base de données confirme que c'est prêt
    if (status === "Terminé") {
      setProgress(100);
    }
  }, [status]);

  if (status === "Erreur") {
    return (
      <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-xl text-center">
        <p className="text-red-400 text-sm font-medium">Une erreur est survenue lors de la génération.</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md shadow-xl space-y-4">
      
      {/* Titre et pourcentage */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-[10px] font-bold tracking-wider uppercase text-purple-400 font-mono">
            Génération 3D en cours
          </span>
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            {status === "En attente" && (
              <>
                <Clock className="h-4 w-4 text-amber-500 animate-pulse" />
                Dans la file d'attente des serveurs...
              </>
            )}
            {status === "Traitement" && (
              <>
                <Loader2 className="h-4 w-4 text-purple-500 animate-spin" />
                Calcul des polygones et des textures...
              </>
            )}
            {status === "Terminé" && (
              <>
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                Votre fichier 3D est prêt !
              </>
            )}
          </h3>
        </div>
        <span className="text-lg font-mono font-black text-slate-300">
          {progress}%
        </span>
      </div>

      {/* Barre visuelle */}
      <div className="relative w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            status === "Terminé"
              ? "bg-gradient-to-r from-emerald-500 to-teal-500"
              : "bg-gradient-to-r from-blue-500 to-purple-600"
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Message d'attente interactif */}
      {status !== "Terminé" && (
        <p className="text-xs text-slate-400 italic text-center animate-pulse pt-2">
          "Cette opération prend généralement entre 1 et 3 minutes. Ne fermez pas cette page."
        </p>
      )}
    </div>
  );
}