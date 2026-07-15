"use client";

import Link from "next/link";
import { Box } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-900 bg-slate-950/70 backdrop-blur-md px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5 font-bold text-xl tracking-tight bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          <Box className="h-6 w-6 text-blue-500" />
          3DForge AI
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
          <a href="#features" className="hover:text-slate-200 transition-colors">
            Fonctionnalités
          </a>

          <a href="#preview" className="hover:text-slate-200 transition-colors">
            Aperçu Live
          </a>

          <a href="#pricing" className="hover:text-slate-200 transition-colors">
            Tarifs
          </a>

          <a href="#faq" className="hover:text-slate-200 transition-colors">
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-sm font-medium text-slate-400 hover:text-slate-200 transition-colors"
          >
            Connexion
          </Link>

          <Link
            href="/signup"
            className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-sm font-medium px-4 py-2 rounded-xl transition-colors"
          >
            Créer un compte
          </Link>
        </div>
      </div>
    </header>
  );
}