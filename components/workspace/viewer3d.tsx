"use client";

import { useEffect } from "react";

export default function Viewer3D({ url }: { url: string }) {
  useEffect(() => {
    import("@google/model-viewer");
  }, []);

  return (
    <div className="w-full h-[500px] rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
      <model-viewer
        src={url}
        alt="3D Model"
        camera-controls
        auto-rotate
        shadow-intensity="1"
        style={{
          width: "100%",
          height: "100%",
        }}
      />
    </div>
  );
}