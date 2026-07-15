"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-16 text-center space-y-8">
      <div className="inline-flex items-center gap-2 bg-purple-950/40 border border-purple-800/40 px-3 py-1.5 rounded-full text-xs font-medium text-purple-300 tracking-wide backdrop-blur-sm">
        <Sparkles className="h-3.5 w-3.5" />
        Moteur Géométrique Neuronal v2.5 En Ligne
      </div>
      
      <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-4xl mx-auto leading-[1.1]">
        Transformez vos images en modèles{" "}
        <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          3D de Production
        </span>
      </h1>
      
      <p className="text-slate-400 text-base md:text-xl max-w-2xl mx-auto font-normal leading-relaxed">
        Générez des maillages texturés de qualité industrielle (GLB, OBJ) à partir d'une simple image en moins de 10 secondes grâce à notre pipeline optimisé.
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
        <Link href="/generate" className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-medium py-3.5 px-6 rounded-xl transition-all shadow-lg shadow-purple-500/10 flex items-center justify-center gap-2 group">
          Forger un modèle maintenant
          <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
        </Link>
        <a href="#preview" className="w-full sm:w-auto bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 font-medium py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2">
          Voir la démo WebGL
        </a>
      </div>
    </section>
  );
}