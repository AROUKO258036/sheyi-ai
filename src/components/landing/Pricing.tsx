"use client";

import React from "react";
import Link from "next/link";
import { Check } from "lucide-react";

export default function Pricing() {
  const plans = [
    {
      name: "Découverte",
      price: "0",
      description: "Parfait pour tester la puissance de notre algorithme de reconstruction.",
      credits: "5 crédits offerts",
      features: ["Export au format standard GLB", "Maillage standard", "File d'attente normale", "Support communautaire"],
      cta: "Commencer gratuitement",
      highlight: false,
      href: "/signup"
    },
    {
      name: "Professionnel",
      price: "49",
      description: "Conçu pour les créateurs 3D, studios indépendants et concepteurs de jeux.",
      credits: "500 crédits / mois",
      features: ["Exports GLB, GLTF et OBJ", "Maillage Haute Densité (HD)", "Inférence prioritaire (GPU dédié)", "Support prioritaire par ticket", "Licence commerciale complète"],
      cta: "Passer à la vitesse supérieure",
      highlight: true,
      href: "/billing"
    },
    {
      name: "Entreprise",
      price: "Sur Mesure",
      description: "Pour les structures nécessitant une intégration à grande échelle.",
      credits: "Crédits Illimités",
      features: ["Accès API Dédié (REST / Webhooks)", "Algorithmes personnalisés sur mesure", "Gestion d'équipe et facturation centralisée", "SLA de disponibilité & Account Manager"],
      cta: "Contacter le support",
      highlight: false,
      href: "mailto:enterprise@3dforge.ai"
    }
  ];

  return (
    <section id="pricing" className="max-w-7xl mx-auto px-6 py-16 scroll-mt-24 space-y-12">
      <div className="text-center space-y-3">
        <h2 className="text-3xl font-bold tracking-tight">Des tarifs transparents, adaptés à vos besoins</h2>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Consommez vos crédits de génération de manière flexible et sans engagement.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
        {plans.map((plan, index) => (
          <div key={index} className={`bg-slate-900/30 border rounded-2xl p-8 flex flex-col justify-between relative transition-all ${plan.highlight ? 'border-purple-500 shadow-xl shadow-purple-500/5 bg-slate-900/50' : 'border-slate-900'}`}>
            {plan.highlight && (
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-purple-600 text-white font-semibold tracking-wider text-[10px] uppercase px-3 py-1 rounded-full">
                Recommandé
              </div>
            )}
            
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-slate-100">{plan.name}</h3>
                <p className="text-slate-400 text-xs mt-1.5 min-h-[32px]">{plan.description}</p>
              </div>

              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold tracking-tight">{plan.price === "Sur Mesure" ? "" : `${plan.price}€`}</span>
                <span className="text-slate-400 text-sm font-medium">{plan.price === "Sur Mesure" ? "Sur Mesure" : "/ mois"}</span>
              </div>

              <div className="py-2.5 px-4 bg-slate-950/60 border border-slate-800 rounded-xl text-center text-sm font-semibold text-purple-300 font-mono">
                {plan.credits}
              </div>

              <ul className="space-y-3 text-sm text-slate-300">
                {plan.features.map((feature, fIdx) => (
                  <li key={fIdx} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-8">
              <Link href={plan.href} className={`w-full font-medium py-3 px-4 rounded-xl text-center block transition-all text-sm ${plan.highlight ? 'bg-purple-600 text-white hover:bg-purple-500 shadow-md' : 'bg-slate-950 hover:bg-slate-900 text-slate-300 border border-slate-800'}`}>
                {plan.cta}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}