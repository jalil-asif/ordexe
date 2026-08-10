import type { Metadata } from "next";
import { Navbar } from "@/components/layouts/Navbar";
import { Footer } from "@/components/layouts/Footer";
import Faq from "@/components/features/landing/Faq";
import ContactSection from "@/components/features/landing/ContactSection";

export const metadata: Metadata = {
  title: "Contact Us - Ordexe Business Suite",
  description:
    "Have any questions about our services or just want to talk with us? Please reach out to the Ordexe team.",
};

export default function ContactPage() {
  return (
    <div>
      <Navbar />
      <ContactSection />
      <Faq />
      <Footer />
    </div>
  );
}
