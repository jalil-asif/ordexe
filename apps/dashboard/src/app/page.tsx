import type { Metadata } from "next";
import { Navbar } from "@/components/layouts/Navbar";
import { HeroBanner } from "@/components/features/landing/HeroBanner";
import { PricingSection } from "@/components/features/landing/PricingSection";
import { Footer } from "@/components/layouts/Footer";
import { Button } from "@ordexe/ui/components/button";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Overview from "@/components/features/landing/Overview";
import KeyFeatures from "@/components/features/landing/KeyFeatures";
import Faq from "@/components/features/landing/Faq";
import HowItWorks from "@/components/features/landing/HowItWorks";
import Cta from "@/components/features/landing/Cta";

export const metadata: Metadata = {
  title: "Ordexe - Your online store, with orders on WhatsApp",
  description:
    "Launch a mobile-friendly online store in minutes, manage your catalog, and receive customer orders directly in your WhatsApp inbox, with no commissions or transaction fees.",
};

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <HeroBanner />
        <Overview />
        <KeyFeatures />
        <HowItWorks />
        <section className="w-full py-12 sm:py-16 overflow-hidden relative">
          <PricingSection />
          <div className="text-center mt-12">
            <Button variant="link" asChild>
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
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
