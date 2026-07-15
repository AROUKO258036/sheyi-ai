"use client";

import React from "react";
import { Zap, Layers, Shield } from "lucide-react";

export default function Features() {
  return (
    <section id="features" className="max-w-7xl mx-auto px-6 py-12 scroll-mt-24 space-y-12">
      <div className="text-center space-y-3">
        <h2 className="text-3xl font-bold tracking-tight">Une infrastructure pensée pour la performance</h2>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Gagnez des centaines d'heures de modélisation grâce à nos outils automatisés de re-topologie.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl space-y-4 hover:border-slate-800 transition-colors">
          <div className="p-3 bg-blue-600/10 border border-blue-500/20 text-blue-400 w-fit rounded-xl">
            <Zap className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-semibold text-slate-200">Inférence Ultra-Rapide</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Vos coordonnées géométriques complexes et cartes UV de normales sont synthétisées en moins de 10 secondes par requête.
          </p>
        </div>

        <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl space-y-4 hover:border-slate-800 transition-colors">
          <div className="p-3 bg-purple-600/10 border border-purple-500/20 text-purple-400 w-fit rounded-xl">
            <Layers className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-semibold text-slate-200">Topologie Multi-Format</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Téléchargez instantanément vos maillages au format propre GLB, GLTF ou OBJ directement intégrables dans Blender, Unity et Unreal Engine.
          </p>
        </div>

        <div className="bg-slate-900/30 border border-slate-900 p-6 rounded-2xl space-y-4 hover:border-slate-800 transition-colors">
          <div className="p-3 bg-pink-600/10 border border-pink-500/20 text-pink-400 w-fit rounded-xl">
            <Shield className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-semibold text-slate-200">Architecture Modulaire</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Passez d'un environnement de simulation (mock) à de vrais générateurs IA d'entreprise (Tripo, Hunyuan3D) en modifiant une seule ligne de code.
          </p>
        </div>
      </div>
    </section>
  );
}