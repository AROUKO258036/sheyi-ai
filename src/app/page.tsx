import React from "react";
import dynamic from "next/dynamic";

import Background from "@/components/ui/Background";
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import Preview from "@/components/landing/Preview";
import Features from "@/components/landing/Features";

// Chargement paresseux (Lazy loading) des éléments sous la ligne de flottaison
const Pricing = dynamic(() => import("@/components/landing/Pricing"), { ssr: true });
const FAQ = dynamic(() => import("@/components/landing/FAQ"), { ssr: true });
const Footer = dynamic(() => import("@/components/landing/Footer"), { ssr: true });

export default function LandingPage() {
  return (
    <Background>
      <Navbar />
      <Hero />
      <Preview />
      
      <hr className="border-slate-900 max-w-7xl mx-auto my-12" />
      
      <Features />
      <Pricing />
      <FAQ />
      <Footer />
    </Background>
  );
}