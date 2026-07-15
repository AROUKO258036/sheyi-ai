"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { Box, Mail, Lock, Loader2, AlertCircle, ArrowRight } from "lucide-react";

// Schéma de validation strict
const loginSchema = z.object({
  email: z.string().email("Format d'adresse email invalide."),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères."),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const supabase = createClient();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setServerError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      setServerError("Identifiants incorrects ou introuvables.");
      setIsLoading(false);
    } else {
      router.push("/generate");
      router.refresh();
    }
  };

  const handleGoogleLogin = async () => {
    setServerError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) setServerError("Échec de l'initialisation de la session Google.");
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Orb de background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] pointer-events-none opacity-10 bg-purple-600 rounded-full blur-3xl" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-md bg-slate-900/40 border border-slate-800 p-8 rounded-2xl backdrop-blur-xl shadow-2xl relative z-10 space-y-6">
        
        {/* En-tête de la marque */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 font-bold text-xl tracking-tight bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            <Box className="h-6 w-6 text-blue-500" />
            3DForge AI
          </div>
          <h2 className="text-xl font-bold text-slate-100 tracking-tight">Ravi de vous revoir</h2>
          <p className="text-xs text-slate-400">Connectez-vous pour accéder à votre forge géométrique.</p>
        </div>

        {serverError && (
          <div className="p-3.5 bg-red-950/30 border border-red-800/50 rounded-xl flex items-center gap-2.5 text-red-300 text-xs">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        {/* Formulaire natif contrôlé */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Adresse Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input type="email" {...register("email")} className="w-full bg-slate-950/60 border border-slate-800 focus:border-purple-500/50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 outline-none transition-colors placeholder:text-slate-600" placeholder="nom@exemple.com" disabled={isLoading} />
            </div>
            {errors.email && <p className="text-[11px] text-red-400 font-medium pl-1">{errors.email.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input type="password" {...register("password")} className="w-full bg-slate-950/60 border border-slate-800 focus:border-purple-500/50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 outline-none transition-colors placeholder:text-slate-600" placeholder="••••••••" disabled={isLoading} />
            </div>
            {errors.password && <p className="text-[11px] text-red-400 font-medium pl-1">{errors.password.message}</p>}
          </div>

          <button type="submit" disabled={isLoading} className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-white font-medium py-2.5 px-4 rounded-xl text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-purple-500/10">
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Se connecter <ArrowRight className="h-4 w-4" /></>}
          </button>
        </form>

        <div className="relative flex items-center justify-center py-2 text-xs">
          <div className="absolute w-full border-t border-slate-800 z-0" />
          <span className="bg-slate-950 px-3 text-slate-500 z-10 font-medium">OU</span>
        </div>

        {/* Bouton SSO OAuth externe */}
        <button type="button" onClick={handleGoogleLogin} disabled={isLoading} className="w-full bg-slate-950/60 hover:bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 text-sm font-medium py-2.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2.5 cursor-pointer">
          <svg className="h-4 w-4" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
          </svg>
          Continuer avec Google
        </button>

        <p className="text-center text-xs text-slate-500">
          Nouveau sur la plateforme ?{" "}
          <Link href="/signup" className="text-purple-400 hover:text-purple-300 font-medium transition-colors">
            Créer un compte
          </Link>
        </p>

      </motion.div>
    </div>
  );
}