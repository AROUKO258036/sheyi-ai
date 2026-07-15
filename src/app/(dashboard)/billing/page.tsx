"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { CreditCard, Check, Sparkles, Zap, Shield, Loader2, AlertCircle } from "lucide-react";

interface BillingData {
  balance: number;
  plan_tier: string;
  status: string;
  current_period_end: string | null;
}

export default function BillingPage() {
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [billing, setBilling] = useState<BillingData>({
    balance: 5,
    plan_tier: "free",
    status: "active",
    current_period_end: null
  });

  const supabase = createClient();

  useEffect(() => {
    async function fetchBillingTelemetry() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Récupération jointe des crédits et de l'abonnement
        const { data: credits } = await supabase.from("credits").select("balance").eq("user_id", user.id).single();
        const { data: sub } = await supabase.from("subscriptions").select("plan_tier, status, current_period_end").eq("user_id", user.id).single();

        setBilling({
          balance: credits?.balance ?? 5,
          plan_tier: sub?.plan_tier ?? "free",
          status: sub?.status ?? "inactive",
          current_period_end: sub?.current_period_end ?? null
        });
      } catch (err) {
        setError("Impossible de charger les données de facturation.");
      } finally {
        setLoading(false);
      }
    }

    fetchBillingTelemetry();
  }, []);

  const handleCheckoutRedirect = async (tierName: string) => {
    setActionLoading(tierName);
    setError(null);

    try {
      // Simulation d'initialisation de session de paiement Stripe Checkout
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      // En production, vous appelleriez une route d'API ou une Server Action Stripe :
      // window.location.href = checkoutUrl;
      alert(`Redirection Stripe Checkout simulée pour l'offre ${tierName}.`);
    } catch {
      setError("Erreur lors de l'initialisation de la passerelle de paiement.");
    } finally {
      setActionLoading(null);
    }
  };

  const pricingTiers = [
    {
      id: "pro",
      name: "Pro",
      price: "49€",
      credits: "500 crédits / mois",
      description: "Idéal pour les créateurs 3D indépendants et les petits studios.",
      features: ["Formats GLB, GLTF & OBJ", "Maillage Haute Densité (HD)", "Inférence GPU prioritaire", "Support par ticket"]
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price: "249€",
      credits: "Crédits Illimités",
      description: "Pour les grandes structures ayant des besoins d'intégration API.",
      features: ["Accès API REST complet", "Modèles d'IA personnalisés", "Gestion d'équipe unifiée", "SLA et support 24/7 dédié"]
    }
  ];

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 p-6 text-slate-100">
      <div>
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          Abonnements & Facturation
        </h1>
        <p className="text-slate-400 mt-2 text-sm">
          Gérez vos forfaits de calcul neuronal et suivez votre solde de génération de maillage.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-950/30 border border-red-800/50 rounded-xl flex items-center gap-3 text-red-300 text-sm">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* --- RECAPITULATIF DU COMPTE --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Offre Actuelle</span>
          <div className="mt-4">
            <span className="text-2xl font-bold capitalize text-purple-300">{billing.plan_tier}</span>
            <p className="text-xs text-slate-500 mt-1">Statut : {billing.status}</p>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Crédits Disponibles</span>
          <div className="mt-4">
            <span className="text-3xl font-extrabold font-mono text-emerald-400">{billing.balance}</span>
            <p className="text-xs text-slate-500 mt-1">1 génération = 1 crédit</p>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Prochaine Échéance</span>
          <div className="mt-4">
            <span className="text-sm font-medium text-slate-300">
              {billing.current_period_end ? new Date(billing.current_period_end).toLocaleDateString() : "Aucun renouvellement actif"}
            </span>
            <p className="text-xs text-slate-500 mt-1">Mis à jour automatiquement via Stripe</p>
          </div>
        </div>
      </div>

      {/* --- PLANS DISPONIBLES --- */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-slate-200">Mettre votre forfait à niveau</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pricingTiers.map((tier) => {
            const isCurrent = billing.plan_tier === tier.id;
            return (
              <div key={tier.id} className={`bg-slate-900/20 border rounded-2xl p-6 flex flex-col justify-between relative ${isCurrent ? 'border-purple-500 bg-slate-900/40 shadow-lg shadow-purple-500/5' : 'border-slate-800/80'}`}>
                {isCurrent && (
                  <div className="absolute top-4 right-4 bg-purple-500/20 border border-purple-500 text-purple-300 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded">
                    Plan Actif
                  </div>
                )}
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-100">{tier.name}</h3>
                    <p className="text-xs text-slate-400 mt-1">{tier.description}</p>
                  </div>

                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold">{tier.price}</span>
                    <span className="text-xs text-slate-500">/ mois</span>
                  </div>

                  <div className="py-2 px-3 bg-slate-950/60 border border-slate-800 rounded-lg text-center text-xs font-semibold text-purple-300 font-mono">
                    {tier.credits}
                  </div>

                  <ul className="space-y-2 text-xs text-slate-300">
                    {tier.features.map((f, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6">
                  <button onClick={() => handleCheckoutRedirect(tier.name)} disabled={isCurrent || actionLoading !== null} className={`w-full py-2.5 px-4 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-2 cursor-pointer ${isCurrent ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50' : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-md'}`}>
                    {actionLoading === tier.name ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <CreditCard className="h-4 w-4" />
                        {isCurrent ? "Votre forfait actuel" : `Souscrire à l'offre ${tier.name}`}
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}