"use client";

import * as React from "react";
import Link from "next/link";
import { Globe, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Image from "next/image";

const footerLinks = [
  {
    title: "Industries",
    links: [
      { label: "Luxury Fashion & Apparel", href: "#" },
      { label: "Consumer Electronics", href: "#" },
      { label: "Art & Digital Collectibles", href: "#" },
      { label: "Automotive & Mobility", href: "#" },
      { label: "Entertainment & Media", href: "#" },
    ],
  },
  {
    title: "Resources & Learning",
    links: [
      { label: "Spatial Commerce Guide", href: "#" },
      { label: "Developer Documentation", href: "#" },
      { label: "API Reference", href: "#" },
      { label: "Webinars & Workshops", href: "#" },
      { label: "Community Forum", href: "#" },
    ],
  },
  {
    title: "Company & Legal",
    links: [
      { label: "About Ordexe", href: "#" },
      { label: "Customer Case Studies", href: "#" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Security & Compliance", href: "/security" },
    ],
  },
];

export function Footer() {
  const [email, setEmail] = React.useState("");
  const [country, setCountry] = React.useState("");
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubmitted(true);
    }
  };

  return (
    <footer className="w-full bg-[#18232c] text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        {/* Top Section: Newsletter / Updates Signup (Matching Screenshot 1) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5 space-y-3">
            <h3 className="font-heading text-2xl sm:text-3xl font-medium tracking-tight text-white">
              Get the latest updates from Ordexe Business Suite.
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-slate-300">
              Provide your email address to receive the latest updates from
              Ordexe Business Suite, including spatial commerce news, feature
              drops, and exclusive event invitations.
            </p>
          </div>

          <div className="lg:col-span-7 w-full">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Input
                  type="email"
                  required
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 w-full rounded-lg bg-white px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 border-0 focus-visible:ring-2 focus-visible:ring-blue-500 shadow-sm"
                />
                <Input
                  type="text"
                  placeholder="Enter a country name..."
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="h-11 w-full rounded-lg bg-white px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 border-0 focus-visible:ring-2 focus-visible:ring-blue-500 shadow-sm"
                />
              </div>

              <p className="text-[11px] leading-relaxed text-slate-400 max-w-2xl">
                By submitting this form, you agree to receive marketing related
                electronic communications from Ordexe, including news, events,
                updates and promotional emails. You may withdraw your consent
                and unsubscribe from these at any time, for example, by clicking
                the unsubscribe link included on our emails. For more
                information about how Ordexe handles your data please read our{" "}
                <Link
                  href="/privacy"
                  className="underline text-slate-300 hover:text-white"
                >
                  Privacy Policy
                </Link>
                .
              </p>

              <div>
                {submitted ? (
                  <div className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white">
                    <Check className="h-4 w-4" />
                    <span>Subscribed successfully!</span>
                  </div>
                ) : (
                  <Button
                    type="submit"
                    className="rounded-full bg-[#0064e0] px-8 h-10 text-sm font-semibold text-white shadow-md hover:bg-blue-600 focus-visible:ring-2 focus-visible:ring-blue-400"
                  >
                    Subscribe
                  </Button>
                )}
              </div>
            </form>
          </div>
        </div>

        <Separator className="bg-slate-700/60 my-14" />

        {/* Middle Section: Multi-column Links Directory (Matching Screenshot 2) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 lg:gap-6">
          <div className="col-span-2">
            <Link href="/" className="flex items-center space-x-2.5">
              <Image
                src="/images/logo/logo.svg"
                className="h-8 w-auto"
                width={40}
                height={40}
                alt="Ordexe Logo"
              />
              <span className="text-xl font-semibold tracking-tight text-white">
                Ordexe
              </span>
            </Link>
            <p className="text-sm text-slate-400 mt-4">
              Ordexe is the leading spatial commerce platform for brands and
              collectors to create, share, and shop immersive 3D experiences.
            </p>
            <p className="text-sm text-slate-400 mt-4">
              Ordexe Business Suite lets you launch a beautiful 3D storefront,
              showcase products in immersive detail, and receive orders directly
              in WhatsApp.
            </p>
          </div>
          {footerLinks.map((section, idx) => (
            <div key={idx} className="space-y-4">
              <h4 className="text-sm font-medium text-white tracking-wide">
                {section.title}
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-sm">
                {section.links.map((link, linkIdx) => (
                  <li key={linkIdx}>
                    <Link
                      href={link.href}
                      className="text-slate-400 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <Separator className="bg-slate-700/60 my-12" />

        {/* Bottom Section: Copyright & Region Selector */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span>© 2026 Ordexe Inc. All rights reserved.</span>
            <Link href="/privacy" className="hover:text-slate-300 transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-slate-300 transition-colors">
              Terms
            </Link>
            <Link href="#" className="hover:text-slate-300 transition-colors">
              Cookies
            </Link>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="gap-2 rounded-lg border-slate-700 bg-slate-800/80 px-3.5 h-8 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>English (US)</span>
          </Button>
        </div>
      </div>
    </footer>
  );
}
