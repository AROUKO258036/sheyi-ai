"use client";

import React from "react";

export default function Background({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen selection:bg-purple-500/30 selection:text-purple-200 font-sans overflow-x-hidden relative">
      {/* Background Gradient Orbs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] pointer-events-none opacity-20 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-blue-500 via-purple-600 to-transparent blur-3xl z-0" />
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}