"use client";

import React from "react";
import Viewer3D from "../../../components/workspace/viewer3d";

export default function Preview() {
  return (
    <section id="preview" className="max-w-5xl mx-auto px-6 py-12 scroll-mt-24">
      <div className="bg-slate-900/20 border border-slate-900 p-3 rounded-2xl backdrop-blur-sm">
        <Viewer3D url="https://modelviewer.dev/shared-assets/models/Astronaut.glb" />
      </div>
      <p className="text-center text-xs text-slate-500 mt-3 font-mono">
        Démo interactive : Cliquez et glissez pour faire pivoter le maillage synthétisé.
      </p>
    </section>
  );
}