import type { Metadata } from "next";
import { Navbar } from "@/components/layouts/Navbar";
import { PricingSection } from "@/components/features/landing/PricingSection";
import { CompareTable } from "@/components/features/landing/CompareTable";
import { Footer } from "@/components/layouts/Footer";

export const metadata: Metadata = {
  title: "Pricing - Ordexe",
  description:
    "Start free with 50 orders a month. Paid plans with unlimited orders, your own domain and a bigger team are coming soon.",
};

export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <section className="w-full py-12 sm:py-16 overflow-hidden relative">
          <PricingSection />
        </section>
        <CompareTable />
      </main>
      <Footer />
    </div>
  );
}
