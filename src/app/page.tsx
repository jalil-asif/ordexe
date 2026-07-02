import type { Metadata } from "next";
import { Navbar } from "@/components/layouts/Navbar";
import { HeroBanner } from "@/components/features/landing/HeroBanner";
import { LandingContent } from "@/components/features/landing/LandingContent";
import { Footer } from "@/components/layouts/Footer";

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
      </main>
      <Footer />
    </div>
  );
}
