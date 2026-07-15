"use client";

import React, { useState, useRef } from "react";
import { Upload, Image as ImageIcon, X, Sparkles, AlertCircle } from "lucide-react";

interface UploadZoneProps {
  onGenerate: (file: File, prompt: string) => void;
  isGenerating: boolean;
}

export default function UploadZone({ onGenerate, isGenerating }: UploadZoneProps) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Gestion du drag & drop
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Traitement du fichier importé
  const processFile = (selectedFile: File) => {
    setError(null);
    
    // Validation du type de fichier (uniquement images)
    if (!selectedFile.type.startsWith("image/")) {
      setError("Veuillez sélectionner un fichier image valide (PNG, JPG, WebP).");
      return;
    }

    // Validation de la taille (max 10 Mo pour éviter de surcharger le réseau)
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("L'image est trop lourde. Limite fixée à 10 Mo.");
      return;
    }

    setFile(selectedFile);
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const removeFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Veuillez d'abord ajouter une image.");
      return;
    }
    onGenerate(file, prompt);
  };

  return (
    <div className="max-w-3xl mx-auto bg-slate-900/20 border border-slate-900 rounded-2xl p-6 md:p-8 backdrop-blur-md">
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Titre de section */}
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-400" />
            Créer un nouvel objet 3D
          </h2>
          <p className="text-slate-400 text-xs">
            Glissez une photo de votre objet pour que notre IA en génère une version tridimensionnelle texturée.
          </p>
        </div>

        {/* Zone de Drag & Drop / Preview */}
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={!previewUrl ? triggerFileInput : undefined}
          className={`relative group border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all min-h-[220px] flex flex-col items-center justify-center ${
            dragActive 
              ? "border-purple-500 bg-purple-500/5" 
              : previewUrl 
                ? "border-slate-800 bg-slate-950/40 cursor-default" 
                : "border-slate-800 hover:border-slate-700 bg-slate-950/20"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/*"
            onChange={handleChange}
            disabled={isGenerating}
          />

          {previewUrl ? (
            // Mode Prévisualisation de l'image
            <div className="relative max-w-xs mx-auto space-y-4">
              <div className="relative rounded-lg overflow-hidden border border-slate-800 shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={previewUrl} 
                  alt="Aperçu d'importation" 
                  className="max-h-48 object-contain mx-auto"
                />
                {!isGenerating && (
                  <button
                    type="button"
                    onClick={removeFile}
                    className="absolute top-2 right-2 p-1.5 bg-slate-950/80 hover:bg-red-500/80 text-slate-300 hover:text-white rounded-md transition-colors"
                    title="Supprimer l'image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-400 font-mono truncate max-w-full">
                {file?.name} ({(file!.size / (1024 * 1024)).toFixed(2)} Mo)
              </p>
            </div>
          ) : (
            // Mode Zone d'upload vide
            <div className="space-y-4">
              <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-full w-fit mx-auto text-slate-400 group-hover:text-purple-400 group-hover:border-purple-500/30 transition-all shadow-inner">
                <Upload className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-300">
                  <span className="text-purple-400 font-semibold">Cliquez pour importer</span> ou glissez-déposez
                </p>
                <p className="text-xs text-slate-500">
                  PNG, JPG ou WebP jusqu&apos;à 10 Mo (fond uni conseillé)
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Optionnel : Description textuelle additionnelle (Prompt) */}
        <div className="space-y-2">
          <label htmlFor="prompt" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Description complémentaire (Prompt d&apos;aide optionnel)
          </label>
          <input
            id="prompt"
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isGenerating}
            placeholder="Ex : Drone quadricoptère futuriste blanc avec hélices noires..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
          />
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="flex items-start gap-2.5 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs">
            <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Bouton de soumission */}
        <button
          type="submit"
          disabled={isGenerating || !file}
          className={`w-full py-3.5 px-4 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all ${
            isGenerating || !file
              ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-800/40"
              : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg shadow-purple-500/10"
          }`}
        >
          {isGenerating ? (
            <>
              <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Génération 3D en cours...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Lancer la synthèse 3D
            </>
          )}
        </button>

      </form>
    </div>
  );
}