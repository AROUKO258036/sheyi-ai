"use client";

import React, { useState } from "react";
import { HelpCircle, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function FAQ() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const faqs = [
    {
      q: "Quels types d'images puis-je uploader sur la plateforme ?",
      a: "Notre modèle neuronal est optimisé pour les images d'objets isolés sur fond neutre (PNG, JPG, WebP jusqu'à une résolution 4K). Cependant, l'algorithme gère également les structures complexes en analysant les ombres et les contrastes de hautes fréquences."
    },
    {
      q: "Comment fonctionne le système de crédits ?",
      a: "Chaque génération de modèle 3D réussie déduit exactement 1 crédit de votre solde. Si la génération échoue pour une raison technique ou une image corrompue, aucun crédit n'est prélevé. Les crédits Pro sont renouvelés automatiquement chaque mois."
    },
    {
      q: "Puis-je remplacer le moteur de génération par mon propre modèle ?",
      a: "Absolument. L'architecture globale de 3DForge AI est modulaire. Grâce à l'interface abstraite de nos services internes, vous pouvez débrancher notre pipeline simulé pour y connecter instantanément des API comme Hunyuan3D, Tripo AI ou Stable Fast 3D."
    }
  ];

  return (
    <section id="faq" className="max-w-4xl mx-auto px-6 py-16 scroll-mt-24 space-y-12">
      <div className="text-center space-y-3">
        <div className="p-2.5 bg-slate-900 border border-slate-800 text-slate-400 w-fit rounded-xl mx-auto shadow-sm">
          <HelpCircle className="h-5 w-5" />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Questions fréquemment posées</h2>
      </div>

      <div className="border border-slate-900 rounded-2xl bg-slate-900/10 overflow-hidden divide-y divide-slate-900/60 backdrop-blur-sm">
        {faqs.map((faq, idx) => {
          const isOpen = activeFaq === idx;
          return (
            <div key={idx} className="transition-colors">
              <button onClick={() => setActiveFaq(isOpen ? null : idx)} className="w-full px-6 py-5 flex items-center justify-between text-left font-medium text-slate-200 hover:text-slate-100 group transition-colors">
                <span className="text-sm md:text-base pr-4">{faq.q}</span>
                <ChevronDown className={`h-4 w-4 text-slate-500 group-hover:text-slate-400 transition-transform duration-200 flex-shrink-0 ${isOpen ? 'rotate-180 text-purple-400' : ''}`} />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2, ease: "easeInOut" }}>
                    <div className="px-6 pb-5 text-sm text-slate-400 leading-relaxed font-normal">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}