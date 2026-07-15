"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Box, Calendar, Eye, Download, AlertTriangle, Loader2, CheckCircle2, XCircle, Clock, Cpu, Sparkles, Layers, Paintbrush } from "lucide-react";
import Viewer3D from "../../../../components/workspace/viewer3d";

interface GenerationRow {
  id: string;
  prompt: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  source_image_url: string;
  model_output_url: string | null;
  file_format: string;
  error_message: string | null;
  created_at: string;
}

/* ==========================================
   SOUS-COMPOSANT : PROGRESSION DYNAMIQUE REELLE
   ========================================== */
function GenerationProgress({ status }: { status: GenerationRow['status'] }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (status === "pending" || status === "processing") {
      setProgress(12); // Départ initial
      
      const interval = setInterval(() => {
        setProgress((prev) => {
          // Si le traitement est "processing", on avance un peu plus vite, mais on bloque à 90%
          const limit = status === "processing" ? 90 : 45;
          if (prev < limit) {
            return prev + 1;
          }
          return prev;
        });
      }, 1200);

      return () => clearInterval(interval);
    } 
    
    if (status === "completed") {
      setProgress(100);
    }
  }, [status]);

  if (status === "failed") {
    return (
      <div className="p-5 bg-red-500/10 border border-red-500/20 rounded-2xl text-center flex items-center justify-center gap-2 max-w-2xl mx-auto">
        <AlertTriangle className="h-5 w-5 text-red-400 animate-bounce" />
        <p className="text-red-400 text-sm font-medium">Échec de la reconstruction du modèle 3D.</p>
      </div>
    );
  }

  // Étape affichée selon la progression
  const getStepDetails = () => {
    if (status === "pending") {
      return { label: "Dans la file d'attente des serveurs GPU...", icon: Cpu };
    }
    if (progress < 50) {
      return { label: "Détourage et analyse de l'image source...", icon: Sparkles };
    }
    if (progress < 80) {
      return { label: "Synthèse et calcul du maillage polygonal...", icon: Layers };
    }
    return { label: "Génération et projection des textures de surface...", icon: Paintbrush };
  };

  const currentStep = getStepDetails();
  const StepIcon = currentStep.icon;

  return (
    <div className="w-full max-w-2xl mx-auto bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-md shadow-xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-[10px] font-bold tracking-wider uppercase text-purple-400 font-mono">
            Pipeline Neural Engine
          </span>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            {status === "pending" && <Clock className="h-4 w-4 text-amber-500 animate-pulse" />}
            {status === "processing" && <Loader2 className="h-4 w-4 text-purple-500 animate-spin" />}
            {status === "completed" && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
            {status === "pending" ? "Mise en file d'attente..." : status === "completed" ? "Modèle finalisé !" : "Calculs géométriques en cours..."}
          </h3>
        </div>
        <span className="text-lg font-mono font-black text-slate-200">{progress}%</span>
      </div>

      {/* Barre visuelle */}
      <div className="relative w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            status === "completed"
              ? "bg-gradient-to-r from-emerald-500 to-teal-500"
              : "bg-gradient-to-r from-blue-500 to-purple-600"
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {status !== "completed" && (
        <div className="flex items-center gap-3 p-3 bg-slate-950/40 rounded-xl border border-slate-900 text-left">
          <div className="p-1.5 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-lg">
            <StepIcon className="h-4 w-4 animate-pulse" />
          </div>
          <p className="text-xs text-slate-400 font-medium">{currentStep.label}</p>
        </div>
      )}
    </div>
  );
}


/* ==========================================
   PAGE PRINCIPALE DU DASHBOARD
   ========================================== */
export default function DashboardPage() {
  const [generations, setGenerations] = useState<GenerationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedModelUrl, setSelectedModelUrl] = useState<string | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<string>("glb");
  
  const supabase = createClient();

  // Recherche d'une génération actuellement active (pending ou processing)
  const activeGeneration = generations.find(
    (g) => g.status === "pending" || g.status === "processing"
  );

  useEffect(() => {
    async function fetchUserGenerations() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
          .from("generations")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (!error && data) {
          setGenerations(data as GenerationRow[]);
        }
      } catch (err) {
        console.error("Erreur lors de la récupération des données", err);
      } finally {
        setLoading(false);
      }
    }

    fetchUserGenerations();

    // Optionnel : Écoute en temps réel de Supabase pour mettre à jour la page dès que le statut change !
    const channel = supabase
      .channel("realtime-generations")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "generations" },
        () => {
          fetchUserGenerations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const getStatusBadge = (status: GenerationRow['status']) => {
    const config = {
      pending: { bg: "bg-amber-500/10 text-amber-400 border-amber-500/20", icon: <Clock className="h-3.5 w-3.5" />, label: "En attente" },
      processing: { bg: "bg-blue-500/10 text-blue-400 border-blue-500/20", icon: <Loader2 className="h-3.5 w-3.5 animate-spin" />, label: "Calcul en cours" },
      completed: { bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20", icon: <CheckCircle2 className="h-3.5 w-3.5" />, label: "Terminé" },
      failed: { bg: "bg-red-500/10 text-red-400 border-red-500/20", icon: <XCircle className="h-3.5 w-3.5" />, label: "Échec" }
    };

    const target = config[status] || config.pending;

    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${target.bg}`}>
        {target.icon}
        {target.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 p-6 text-slate-100">
      <div>
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          Historique des Générations
        </h1>
        <p className="text-slate-400 mt-2 text-sm">
          Consultez, visualisez et téléchargez l'ensemble de vos maillages 3D synthétisés.
        </p>
      </div>

      {/* --- ZONE 1 : BARRE DE PROGRESSION SI UN MODÈLE EST EN COURS --- */}
      {activeGeneration && (
        <div className="pt-2 animate-in fade-in slide-in-from-top-4 duration-300">
          <GenerationProgress status={activeGeneration.status} />
        </div>
      )}

      {/* --- ZONE 2 : INSPECTION FOCUS (MODÈLE SÉLECTIONNÉ) --- */}
      {selectedModelUrl && (
        <div className="bg-slate-900/40 border border-purple-500/30 p-5 rounded-2xl space-y-4 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-purple-300 flex items-center gap-2">
              <Box className="h-4 w-4" /> Inspecteur Géométrique Live
            </h2>
            <button onClick={() => setSelectedModelUrl(null)} className="text-xs text-slate-500 hover:text-slate-300 underline cursor-pointer">
              Fermer l'aperçu
            </button>
          </div>
          <Viewer3D url={selectedModelUrl} />
          <a href={selectedModelUrl} download={`forge_export.${selectedFormat}`} className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium py-2 px-4 rounded-xl transition-colors">
            <Download className="h-3.5 w-3.5" /> Télécharger le package .{selectedFormat.toUpperCase()}
          </a>
        </div>
      )}

      {/* --- ZONE 3 : GRILLE / HISTORIQUE --- */}
      {generations.length === 0 ? (
        <div className="w-full border border-slate-900 rounded-2xl bg-slate-950/40 p-12 text-center space-y-4">
          <div className="p-4 bg-slate-900 border border-slate-800 w-fit rounded-full mx-auto text-slate-600">
            <Box className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-400">Aucun modèle dans votre historique</p>
            <p className="text-xs text-slate-600 max-w-sm mx-auto">
              Lancez votre toute première reconstruction de maillage depuis notre espace de traitement neuronal.
            </p>
          </div>
          <Link href="/generate" className="inline-flex text-xs bg-purple-600 hover:bg-purple-500 text-white font-medium py-2 px-4 rounded-xl transition-colors">
            Créer un modèle 3D
          </Link>
        </div>
      ) : (
        <div className="border border-slate-900 rounded-2xl bg-slate-900/10 backdrop-blur-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-900 bg-slate-900/30 text-[11px] uppercase tracking-wider font-semibold text-slate-500">
                  <th className="px-6 py-4">Source</th>
                  <th className="px-6 py-4">Description / Tâche</th>
                  <th className="px-6 py-4">Statut</th>
                  <th className="px-6 py-4">Format</th>
                  <th className="px-6 py-4">Date de Création</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/50 text-xs text-slate-300">
                {generations.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="px-6 py-4">
                      <div className="h-10 w-10 rounded-lg overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
                        <img src={row.source_image_url} alt="Aperçu source" className="h-full w-full object-cover" />
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 font-medium max-w-xs truncate text-slate-200">
                      {row.prompt || "Synthèse d'objet autonome"}
                      <span className="block text-[10px] text-slate-600 font-mono mt-0.5 truncate">{row.id}</span>
                    </td>

                    <td className="px-6 py-4">{getStatusBadge(row.status)}</td>

                    <td className="px-6 py-4 font-mono uppercase text-[11px] text-slate-400">{row.file_format}</td>

                    <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(row.created_at).toLocaleDateString()}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      {row.status === "completed" && row.model_output_url ? (
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => { setSelectedModelUrl(row.model_output_url); setSelectedFormat(row.file_format); }} className="p-2 bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-lg transition-all cursor-pointer" title="Visualiser le modèle">
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <a href={row.model_output_url} download={`forge_${row.id}.${row.file_format}`} className="p-2 bg-slate-950 border border-slate-800 hover:border-slate-700 text-purple-400 rounded-lg transition-all" title="Télécharger l'asset">
                            <Download className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      ) : row.status === "failed" ? (
                        <div className="flex items-center justify-end gap-1.5 text-red-400 font-mono text-[10px]" title={row.error_message || "Erreur inconnue"}>
                          <AlertTriangle className="h-3.5 w-3.5 text-red-500" />
                          <span>Échec Inférence</span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-600 font-mono italic animate-pulse">Traitement...</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}