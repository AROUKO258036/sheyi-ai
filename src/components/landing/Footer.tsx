"use client";

import React from "react";
import { Box, MessageSquare } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-900 bg-slate-950 mt-12 py-12 px-6 text-sm text-slate-500">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2 font-bold text-slate-300">
          <Box className="h-5 w-5 text-blue-500" />
          3DForge AI
        </div>
        <p className="text-center md:text-left text-xs">
          &copy; 2026 3DForge AI Inc. Tous droits réservés. Construit sur une architecture Next.js extensible.
        </p>
        <div className="flex items-center gap-6 text-xs">
          <a href="#" className="hover:text-slate-400 transition-colors">Conditions</a>
          <a href="#" className="hover:text-slate-400 transition-colors">Confidentialité</a>
          <a href="mailto:support@3dforge.ai" className="hover:text-slate-400 transition-colors flex items-center gap-1">
            <MessageSquare className="h-3 w-3" /> Support
          </a>
        </div>
      </div>
    </footer>
  );
}