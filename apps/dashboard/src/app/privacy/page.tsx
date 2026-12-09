import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layouts/Navbar";
import { Footer } from "@/components/layouts/Footer";
import { LegalBanner } from "@/components/common/LegalBanner";

export const metadata: Metadata = {
  title: "Privacy Policy - Ordexe",
  description:
    "How Ordexe collects, uses and protects account, store, billing and shopper data, and the providers it shares data with.",
};

const linkClass = "underline font-medium text-foreground";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <LegalBanner title="Privacy Policy" date="December 9, 2026" />
        <div className="py-16 mx-auto max-w-3xl px-4 md:px-8">
          <div className="space-y-8 text-foreground/80">
            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                1. Introduction
              </h2>
              <p className="leading-relaxed mb-4">
                Welcome to Ordexe. We respect your privacy and are committed to
                protecting your personal data. This policy explains what data
                we collect when you use our website, dashboard and paid plans,
                how we use it, who we share it with and what rights you have.
                It should be read together with our{" "}
                <Link href="/terms" className={linkClass}>
                  Terms of Service
                </Link>
                .
              </p>
              <p className="leading-relaxed">
                Ordexe is for business owners and their teams. It is not meant
                for anyone under 18.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                2. The Data We Collect
              </h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Account data:</strong> your name, email address,
                  profile picture and Google account ID when you sign in with
                  Google, and your phone number if you add one.
                </li>
                <li>
                  <strong>Store data:</strong> the products, orders, customers,
                  images and files you add to your store, the team members you
                  invite (their email and role) and the custom domain you
                  connect.
                </li>
                <li>
                  <strong>Billing data:</strong> the billing details you enter
                  (name, email, phone, address, city, state, postcode and
                  country),
                  your invoices, payments and wallet history, the version of the
                  Terms you accepted with each payment, and the messages EPS
                  sends us about each payment.
                </li>
                <li>
                  <strong>Technical data:</strong> your IP address, browser type
                  and version, time zone setting, sign-in data and the requests
                  made to our servers, which our server logs record for security
                  and troubleshooting.
                </li>
                <li>
                  <strong>Cookies and browser storage:</strong> a secure cookie
                  that keeps you signed in and that scripts on a page cannot
                  read. We do not use advertising or analytics cookies. Signing
                  in loads a script from Google, and Cloudflare, which protects
                  our network, may set its own security cookies. A storefront
                  keeps a shopper&apos;s shopping bag in their browser&apos;s
                  storage so that it survives a page reload.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                3. Payments
              </h2>
              <p className="leading-relaxed mb-4">
                Payments for Ordexe plans are handled by EPS (Easy Payment
                System). You enter your card or mobile banking details on
                EPS&apos;s own payment page, and EPS processes them. Ordexe
                never sees or stores your card number or mobile wallet PIN.
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  To start a payment, we send EPS your billing name, email,
                  phone and address, and the amount to pay.
                </li>
                <li>
                  After the payment, we receive only the result: the
                  transaction reference, amount, payment method name, status and
                  date.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                4. How We Use Your Data
              </h2>
              <p className="leading-relaxed mb-4">
                We use your data to run the Service: to sign you in, host your
                store, keep it secure and support you. We use billing data to
                issue invoices and receipts, send renewal reminders, apply
                payments and wallet credit, and handle disputes and
                reconciliation with EPS.
              </p>
              <p className="leading-relaxed mb-4">
                We will only use your personal data when the law allows us to.
                Most commonly, we use it:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  where we need to perform the contract we have with you;
                </li>
                <li>
                  where it is necessary for our legitimate interests (or those
                  of a third party) and your interests and fundamental rights do
                  not override those interests; or
                </li>
                <li>where we need to comply with a legal obligation.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                5. Your Shoppers&apos; Data
              </h2>
              <p className="leading-relaxed">
                When shoppers order from your store, the store collects their
                details, such as name, phone number and delivery address. You
                decide what your store collects and are responsible for it. We
                store and process this data on your behalf only to run your
                store. Shoppers with questions about their data should contact
                the store they ordered from.
              </p>
              <p className="leading-relaxed mt-4">
                A shopper can send their order to the store on WhatsApp. That
                message is sent from the shopper&apos;s own device through
                WhatsApp, under WhatsApp&apos;s own privacy policy, and not
                through Ordexe. A store&apos;s pages are public: its products,
                descriptions, prices and images can be seen by anyone and may
                appear in search engines.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                6. Who We Share Data With
              </h2>
              <p className="leading-relaxed mb-4">
                We do not sell your personal data. We share it only with the
                providers that help us run Ordexe, and only as much as they
                need:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>EPS</strong>, to process payments, as described
                  above.
                </li>
                <li>
                  <strong>Mailtrap</strong>, our email delivery provider, which
                  sends our emails: invoices, receipts, reminders and other
                  notices.
                </li>
                <li>
                  <strong>Google</strong>, to sign you in.
                </li>
                <li>
                  <strong>Our hosting and storage providers</strong>, such as
                  Cloudflare, which store and serve the Service, protect our
                  network, issue certificates for custom domains and store your
                  images.
                </li>
                <li>
                  <strong>Your team:</strong> the people you invite to a store
                  see that store&apos;s data, as far as their role allows.
                </li>
              </ul>
              <p className="leading-relaxed mt-4">
                Some of these providers are outside Bangladesh, so your data may
                be processed in other countries. We may also share data when the
                law requires it.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                7. Dates and Times
              </h2>
              <p className="leading-relaxed">
                We store all times in UTC. Our emails show dates in your
                store&apos;s timezone; the dashboard and invoice pages show them
                in your browser&apos;s time.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                8. How Long We Keep Data
              </h2>
              <p className="leading-relaxed mb-4">
                We keep your store&apos;s data, including its billing records,
                for as long as the store exists. When a store owner deletes a
                store, deletion is scheduled as described in our{" "}
                <Link href="/terms#deleting-a-store" className={linkClass}>
                  Terms of Service
                </Link>
                . On the deletion date, everything in the store is deleted
                permanently: products, orders, customers, images and files,
                invoices and payment history, and the wallet with its credit.
                It cannot be recovered.
              </p>
              <p className="leading-relaxed">
                Any copies of the deleted data in our backups are removed
                within 30 days.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                9. Data Security
              </h2>
              <p className="leading-relaxed">
                We have put in place appropriate security measures to prevent
                your personal data from being accidentally lost, used or
                accessed in an unauthorised way, altered or disclosed. In
                addition, we limit access to your personal data to those who
                have a business need to know. Read more on our{" "}
                <Link href="/security" className={linkClass}>
                  Security
                </Link>{" "}
                page.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                10. Your Legal Rights
              </h2>
              <p className="leading-relaxed">
                Under certain circumstances, you have rights under data
                protection laws in relation to your personal data, including the
                right to request access, correction, erasure, restriction,
                transfer, to object to processing, to portability of data and
                (where the lawful ground of processing is consent) to withdraw
                consent. To use any of these rights, contact us.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                11. Changes to This Policy
              </h2>
              <p className="leading-relaxed">
                We may update this policy. Each new version has a new date at
                the top of this page.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                12. Contact Us
              </h2>
              <p className="leading-relaxed">
                If you have any questions about this privacy policy or our
                privacy practices, please contact us at{" "}
                <a href="mailto:support@ordexe.app" className={linkClass}>
                  support@ordexe.app
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
