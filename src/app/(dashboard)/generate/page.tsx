"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Upload, Box, Sliders, Sparkles, Loader2, AlertCircle, Coins, Image as ImageIcon, FileCode, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function GeneratePage() {
  const router = useRouter();
  const supabase = createClient();

  // États du formulaire
  const [prompt, setPrompt] = useState("");
  const [fileFormat, setFileFormat] = useState("glb");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // États de l'interface et crédits
  const [userCredits, setUserCredits] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function fetchUserProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Récupération des crédits dans la table profiles
      const { data, error } = await supabase
        .from("profiles")
        .select("credits")
        .eq("id", user.id)
        .single();

      if (!error && data) {
        setUserCredits(data.credits);
      }
    }
    fetchUserProfile();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleTriggerGeneration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt && !imageFile) {
      setError("Veuillez fournir une description textuelle ou une image source.");
      return;
    }

    if (userCredits !== null && userCredits < 1) {
      setError("Crédits insuffisants. Veuillez recharger votre compte.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Session utilisateur introuvable.");

      let sourceImageUrl = "";

      // 1. Upload de l'image source si elle existe
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from("uploads")
          .upload(fileName, imageFile);

        if (uploadError) throw new Error("Échec du téléversement de l'image.");
        
        const { data: { publicUrl } } = supabase.storage
          .from("uploads")
          .getPublicUrl(fileName);
          
        sourceImageUrl = publicUrl;
      }

      // 2. Insertion de la tâche dans la table 'generations'
      // Déclenche un webhook / trigger Edge Function pour le traitement de l'IA
      const { error: insertError } = await supabase
        .from("generations")
        .insert({
          user_id: user.id,
          prompt: prompt,
          source_image_url: sourceImageUrl,
          file_format: fileFormat,
          status: "pending"
        });

      if (insertError) throw insertError;

      // 3. Déduction locale des crédits pour fluidité UI
      if (userCredits !== null) setUserCredits(userCredits - 1);

      setSuccess(true);
      setTimeout(() => {
        router.push("/dashboard");
      }, 2000);

    } catch (err: any) {
      setError(err.message || "Une erreur est survenue lors de l'initialisation de la tâche.");
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 text-slate-100 space-y-8">
      {/* Header Espace Client */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            Générateur de Maillages IA
          </h1>
          <p className="text-slate-400 mt-1 text-sm">
            Convertissez vos descriptions ou images en modèles 3D exploitables (GLB, OBJ, FBX).
          </p>
        </div>

        {/* Badge d'affichage dynamique des crédits restants */}
        <div className="flex items-center gap-2.5 bg-slate-900/50 border border-slate-800 px-4 py-2 rounded-xl w-fit">
          <Coins className="h-4 w-4 text-amber-400" />
          <div className="text-xs">
            <span className="text-slate-400 font-medium">Solde :</span>{" "}
            <span className="font-bold text-slate-100">
              {userCredits !== null ? `${userCredits} crédits` : "Chargement..."}
            </span>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {success ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="border border-purple-500/30 bg-purple-950/20 p-8 rounded-2xl text-center space-y-4 backdrop-blur-sm max-w-md mx-auto">
            <div className="p-3 bg-purple-500/10 border border-purple-500/20 text-purple-400 w-fit rounded-full mx-auto animate-bounce">
              <CheckCircle className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold">Tâche soumise avec succès !</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Le pipeline de calcul géométrique traite votre fichier. Redirection vers votre tableau de bord en cours...
            </p>
            <Loader2 className="h-4 w-4 animate-spin text-purple-500 mx-auto mt-2" />
          </motion.div>
        ) : (
          <form onSubmit={handleTriggerGeneration} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Colonne Gauche et Milieu : Médias & Paramètres de requêtes */}
            <div className="lg:col-span-2 space-y-6">
              {error && (
                <div className="p-3.5 bg-red-950/30 border border-red-800/50 rounded-xl flex items-center gap-2.5 text-red-300 text-xs">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Module 1: Image-to-3D Upload */}
              <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 space-y-4">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-blue-400" /> Option 1 : Image Source (Image-to-3D)
                </label>
                <div onDragOver={(e) => e.preventDefault()} onDrop={handleDrop} className="border-2 border-dashed border-slate-800 hover:border-purple-500/40 rounded-xl p-8 text-center transition-colors relative group bg-slate-950/30 cursor-pointer">
                  <input type="file" accept="image/*" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" disabled={isLoading} />
                  {imagePreview ? (
                    <div className="space-y-3">
                      <img src={imagePreview} alt="Aperçu upload" className="h-32 mx-auto object-contain rounded-lg border border-slate-800 bg-slate-950" />
                      <p className="text-[11px] text-purple-400 font-medium">Cliquez ou glissez pour remplacer l'image</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="p-3 bg-slate-900 w-fit rounded-xl mx-auto group-hover:text-purple-400 transition-colors border border-slate-800">
                        <Upload className="h-5 w-5" />
                      </div>
                      <p className="text-xs text-slate-300 font-medium">Glissez-déposez votre image isolée (PNG, JPG)</p>
                      <p className="text-[10px] text-slate-500">Arrière-plan transparent ou uni recommandé pour un meilleur rendu.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Module 2: Text-to-3D Prompt */}
              <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 space-y-3">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-purple-400" /> Option 2 : Description textuelle (Text-to-3D)
                </label>
                <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} disabled={isLoading} rows={4} className="w-full bg-slate-950/60 border border-slate-800 focus:border-purple-500/50 rounded-xl p-4 text-sm text-slate-200 outline-none transition-colors placeholder:text-slate-600 resize-none" placeholder="Ex: Un casque de moto futuriste cyberpunk, détails en fibre de carbone, angles agressifs, photoréaliste..." />
              </div>
            </div>

            {/* Colonne Droite : Paramètres d'Export & Soumission */}
            <div className="space-y-6">
              <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 space-y-6">
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-900 pb-3">
                  <Sliders className="h-4 w-4 text-purple-400" /> Configuration d'Export
                </h3>

                {/* Sélecteur de Format Fichier */}
                <div className="space-y-2">
                  <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <FileCode className="h-3.5 w-3.5" /> Format de Sortie Target
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["glb", "obj", "fbx"].map((format) => (
                      <button key={format} type="button" onClick={() => setFileFormat(format)} className={`py-2 px-3 text-xs font-mono rounded-lg border uppercase transition-all font-semibold ${fileFormat === format ? "bg-purple-600/10 border-purple-500 text-purple-300 shadow-md shadow-purple-500/5" : "bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700"}`}>
                        .{format}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-slate-950/50 border border-slate-900 rounded-xl space-y-1.5 text-[11px] text-slate-400">
                  <p className="font-semibold text-slate-300">Métriques de calcul estimées :</p>
                  <p>• Temps de rendu : ~2 à 4 minutes</p>
                  <p>• Coût d'inférence : <span className="text-amber-400 font-bold">1 crédit</span></p>
                  <p>• Géométrie : Quad/Tris maillés optimisés</p>
                </div>

                {/* Bouton Principal de Soumission de la Tâche */}
                <button type="submit" disabled={isLoading} className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-white font-medium py-3 px-4 rounded-xl text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-purple-500/10">
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Inférence en cours...
                    </>
                  ) : (
                    <>
                      <Box className="h-4 w-4" />
                      Forger le modèle 3D
                    </>
                  )}
                </button>
              </div>
            </div>

          </form>
        )}
      </AnimatePresence>
    </div>
  );
}