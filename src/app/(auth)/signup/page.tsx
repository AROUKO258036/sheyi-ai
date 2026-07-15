"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { motion } from "framer-motion";
import { Box, Mail, Lock, User, Loader2, AlertCircle, Sparkles } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";

// Schéma étendu pour valider la création de compte
const signupSchema = z.object({
  fullName: z.string().min(2, "Le nom doit contenir au moins 2 caractères."),
  email: z.string().email("Format d'adresse email invalide."),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères."),
});

type SignupFormData = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const supabase = createClient();

  const { register, handleSubmit, formState: { errors } } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: SignupFormData) => {
    setIsLoading(true);
    setServerError(null);

    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.fullName,
        }
      }
    });

    if (error) {
      setServerError(error.message);
      setIsLoading(false);
    } else {
      setIsSuccess(true);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Orb de background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] pointer-events-none opacity-10 bg-blue-600 rounded-full blur-3xl" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-md bg-slate-900/40 border border-slate-800 p-8 rounded-2xl backdrop-blur-xl shadow-2xl relative z-10 space-y-6">
        
        {/* En-tête de la marque */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 font-bold text-xl tracking-tight bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            <Box className="h-6 w-6 text-blue-500" />
            3DForge AI
          </div>
          <h2 className="text-xl font-bold text-slate-100 tracking-tight">Créer un compte industriel</h2>
          <p className="text-xs text-slate-400">Obtenez immédiatement 5 crédits de calcul à l'inscription.</p>
        </div>

        {serverError && (
          <div className="p-3.5 bg-red-950/30 border border-red-800/50 rounded-xl flex items-center gap-2.5 text-red-300 text-xs">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        {isSuccess ? (
          <div className="p-5 bg-purple-950/30 border border-purple-800/40 rounded-xl text-center space-y-3">
            <div className="p-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 w-fit rounded-xl mx-auto shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-200">Vérifiez votre boîte de réception</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Un lien de confirmation vous a été envoyé pour activer vos droits et vos crédits de maillage 3D.
            </p>
            <div className="pt-2">
              <Link href="/login" className="text-xs text-purple-400 hover:text-purple-300 font-semibold transition-colors">
                Retour à la page de connexion
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Nom Complet</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input type="text" {...register("fullName")} className="w-full bg-slate-950/60 border border-slate-800 focus:border-purple-500/50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 outline-none transition-colors placeholder:text-slate-600" placeholder="John Doe" disabled={isLoading} />
              </div>
              {errors.fullName && <p className="text-[11px] text-red-400 font-medium pl-1">{errors.fullName.message}</p>}
            </div>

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

            <button type="submit" disabled={isLoading} className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-white font-medium py-2.5 px-4 rounded-xl text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-purple-500/10 mt-2">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Créer mon compte"}
            </button>
          </form>
        )}

        {!isSuccess && (
          <p className="text-center text-xs text-slate-500">
            Vous possédez déjà un profil ?{" "}
            <Link href="/login" className="text-purple-400 hover:text-purple-300 font-medium transition-colors">
              Se connecter
            </Link>
          </p>
        )}

      </motion.div>
    </div>
  );
}