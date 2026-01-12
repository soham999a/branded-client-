"use client";

import { Header } from "@/components/common/Header";
import Link from "next/link";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { Security } from "@/components/landing/Security";
import { Pricing } from "@/components/landing/Pricing";

import { Footer } from "@/components/common/Footer";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Header />

      <main className="flex-grow pt-16">
        <Hero />

        <Features />

        <Security />

        <Pricing />
      </main>

      <Footer />
    </div>
  );
}
