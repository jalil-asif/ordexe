import type { Metadata } from "next";
import { Navbar } from "@/components/layouts/Navbar";
import { HeroBanner } from "@/components/features/landing/HeroBanner";
import { LandingContent } from "@/components/features/landing/LandingContent";
import { PricingSection } from "@/components/features/landing/PricingSection";
import { Footer } from "@/components/layouts/Footer";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Ordexe Business Suite - All-in-One Metaverse Business Management",
  description:
    "Manage all of your immersive 3D storefronts, custom branded avatars, and real-time spatial analytics from one unified platform with Ordexe Business Suite.",
};

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary selection:text-primary-foreground">
      <Navbar />
      <main className="flex-1">
        <HeroBanner />
        <LandingContent />
        <section className="w-full py-12 sm:py-16 overflow-hidden relative">
          <PricingSection />
          <div className="text-center">
            <Button variant="link">
              <Link
                href="/pricing#compare-plans"
                className="flex items-center gap-2"
              >
                Compare Plans
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
