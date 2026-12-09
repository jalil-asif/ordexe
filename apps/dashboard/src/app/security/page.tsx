import type { Metadata } from "next";
import { Navbar } from "@/components/layouts/Navbar";
import { Footer } from "@/components/layouts/Footer";
import { LegalBanner } from "@/components/common/LegalBanner";

export const metadata: Metadata = {
  title: "Security - Ordexe",
  description: "How Ordexe protects your store, your customers and your account.",
};

// Every statement here must stay true of the running system; do not add
// certifications or audits until they exist.
export default function SecurityPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <LegalBanner title="Security" date="December 9, 2026" />
        <div className="py-16 mx-auto max-w-3xl px-4 md:px-8">
          <div className="space-y-8 text-foreground/80">
            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                1. Encrypted connections
              </h2>
              <p className="leading-relaxed">
                Every page and API request, including storefronts on your own
                domain, is served over HTTPS. Traffic is encrypted between your
                visitors and Cloudflare and again between Cloudflare and our
                servers.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                2. Your account
              </h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  You sign in with Google, so Ordexe never stores a password
                  for you. Google&apos;s own protections, such as two-step
                  verification, apply to your Ordexe sign-in.
                </li>
                <li>
                  Sessions are kept in secure, HTTP-only cookies that scripts on
                  a page cannot read.
                </li>
                <li>
                  You can sign out of every device at once from your account
                  settings.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                3. Your store&apos;s data
              </h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  Each store&apos;s products, orders and customers are kept
                  separate; every request is checked against the store it
                  belongs to.
                </li>
                <li>
                  Only the store owner can manage billing and plans. Team
                  members get a role (admin, staff or viewer) that limits what
                  they can see and change.
                </li>
                <li>
                  Your storefront shows shoppers only what they need: prices,
                  photos and descriptions, and whether a product is sold out or
                  has only a few left. Cost prices, exact stock counts and
                  customer details stay in your dashboard.
                </li>
                <li>
                  Product images are stored on Cloudflare R2. The database is
                  backed up regularly.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                4. Payments
              </h2>
              <p className="leading-relaxed">
                Ordexe never sees or stores card numbers or mobile-wallet PINs.
                Plans are paid on the secure page of EPS (Easy Payment System),
                a licensed Bangladeshi payment gateway; Ordexe receives only the
                result and confirms every payment with EPS directly before
                applying it. Shoppers pay stores cash on delivery.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                5. Abuse protection
              </h2>
              <p className="leading-relaxed">
                Sign-in, checkout and other sensitive actions are rate limited,
                and the service sits behind Cloudflare&apos;s network
                protection.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                6. Report a security issue
              </h2>
              <p className="leading-relaxed">
                If you believe you have found a security vulnerability in
                Ordexe, please email us at{" "}
                <a
                  href="mailto:support@ordexe.app"
                  className="underline font-medium text-foreground"
                >
                  support@ordexe.app
                </a>
                . Please do not disclose it publicly until we have had a chance
                to fix it.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
