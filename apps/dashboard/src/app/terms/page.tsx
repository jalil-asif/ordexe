import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layouts/Navbar";
import { Footer } from "@/components/layouts/Footer";
import { LegalBanner } from "@/components/common/LegalBanner";

export const metadata: Metadata = {
  title: "Terms of Service - Ordexe",
  description:
    "Terms of Service for Ordexe: plans, billing, cancellation, wallet credit and store deletion.",
};

const linkClass = "underline font-medium text-foreground";

// The date matches the Terms version the API stores with each payment
// (2026-11-09). Change both together.
export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <LegalBanner title="Terms of Service" date="November 9, 2026" />
        <div className="py-16 mx-auto max-w-3xl px-4 md:px-8">
          <div className="space-y-8 text-foreground/80">
            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                1. Agreement to These Terms
              </h2>
              <p className="leading-relaxed mb-4">
                These Terms of Service (&quot;Terms&quot;) apply to your use of
                Ordexe (&quot;the Service&quot;, &quot;we&quot;,
                &quot;us&quot;), including the dashboard, the storefronts we
                host for you and our paid plans. By creating an account,
                creating a store or using the Service, you agree to these
                Terms. If you do not agree, do not use the Service.
              </p>
              <p className="leading-relaxed">
                Our{" "}
                <Link href="/refund" className={linkClass}>
                  Refund &amp; Cancellation Policy
                </Link>{" "}
                is part of these Terms. Our{" "}
                <Link href="/privacy" className={linkClass}>
                  Privacy Policy
                </Link>{" "}
                explains how we handle personal data.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                2. Accounts and Stores
              </h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  You sign in to Ordexe with your Google account. Keep that
                  account secure; anything done after signing in with it is
                  treated as done by you.
                </li>
                <li>
                  The person who creates a store is its owner. The owner is
                  responsible for the store, its plan and its payments, and for
                  everything done in it, including by team members.
                </li>
                <li>
                  The owner can invite team members and give them a role. Team
                  members must follow these Terms too. Remove anyone who should
                  no longer have access.
                </li>
                <li>
                  Give us accurate information, including your billing details,
                  and keep it up to date.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                3. Plans and Billing
              </h2>
              <p className="leading-relaxed mb-4">
                Ordexe has a free Basic plan and paid plans that are billed
                monthly or yearly. Current prices are on our{" "}
                <Link href="/pricing" className={linkClass}>
                  Pricing
                </Link>{" "}
                page. We may change prices; a new price applies only to
                invoices issued after the change, never to a period you have
                already paid for.
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Billing periods:</strong> a billing month is exactly
                  30 days and a billing year is exactly 365 days. They are not
                  calendar months or years. For example, a monthly period that
                  starts on March 1 ends 30 days later, on March 31, not on
                  April 1.
                </li>
                <li>
                  <strong>No automatic renewal:</strong> our payment gateway,
                  EPS (Easy Payment System), cannot charge you automatically,
                  so plans never renew on their own. We email a renewal invoice
                  7 days before your plan ends, with reminders 3 days and 1 day
                  before.
                </li>
                <li>
                  <strong>Paying early:</strong> if you pay a renewal early,
                  the new period starts when your current period ends. You do
                  not lose any days.
                </li>
                <li>
                  <strong>No grace period:</strong> if a renewal is not paid by
                  the end of your current period, your store moves to the free
                  Basic plan at that moment. Your data is not deleted; only the
                  paid features stop.
                </li>
                <li>
                  <strong>How you pay:</strong> payments are made on EPS&apos;s
                  secure payment page by card, mobile banking (such as bKash,
                  Nagad or Rocket) or internet banking. Ordexe never sees or
                  stores your card number or mobile wallet PIN.
                </li>
                <li>
                  <strong>Processing charge:</strong> EPS adds a processing
                  charge on its payment page, depending on the method you
                  choose. It is currently 2.2% for Visa and Mastercard, 3.3% for
                  American Express and 2% for mobile banking. The charge is
                  shown on EPS&apos;s page, not on the invoice before you pay,
                  and it is never refunded. We may stop passing this charge on
                  to you; if we do, none is added.
                </li>
                <li>
                  <strong>VAT:</strong> we do not charge VAT.
                </li>
                <li>
                  <strong>Accepting these Terms:</strong> before you pay, you
                  confirm that you accept these Terms and the Refund &amp;
                  Cancellation Policy. We record the version you accepted with
                  each payment.
                </li>
                <li>
                  <strong>Invoices:</strong> each invoice is numbered
                  INV-&lt;year&gt;-&lt;number&gt;. A paid invoice shows the
                  amount paid, the payment method, the processing charge and the
                  EPS reference.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                4. Plan Changes and Cancellation
              </h2>
              <p className="leading-relaxed mb-4">
                You can cancel or change your plan at any time. We do not give
                cash refunds. In short:
              </p>
              <ul className="list-disc pl-5 space-y-2 mb-4">
                <li>
                  Cancelling: your plan stays active until the end of the time
                  you paid for, then your store moves to Basic. Nothing is
                  credited back.
                </li>
                <li>
                  Upgrades and downgrades start as soon as they are paid, and
                  the unused value of your current plan is credited.
                </li>
                <li>
                  Moving to the free Basic plan happens at once, and the unused
                  value of your paid plan is credited to your wallet.
                </li>
              </ul>
              <p className="leading-relaxed">
                The full rules, with examples, are in our{" "}
                <Link href="/refund" className={linkClass}>
                  Refund &amp; Cancellation Policy
                </Link>
                .
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                5. Wallet Credit
              </h2>
              <p className="leading-relaxed mb-4">
                Each store has a wallet that holds Ordexe credit. Credit comes
                from changing a plan or moving to Basic early, and from
                payments we cannot apply, such as a duplicate payment or a
                payment for an invoice that was replaced.
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  Credit is used automatically, first, on your store&apos;s next
                  invoice. If it covers a renewal in full, the renewal is paid
                  automatically and we still email you the invoice.
                </li>
                <li>
                  EPS cannot take a payment below ৳5. If less than ৳5 would be
                  left to pay after credit, we use slightly less credit so that
                  you pay ৳5 through EPS. The rest stays in your wallet.
                </li>
                <li>
                  Credit cannot be withdrawn as cash or transferred to another
                  store or person.
                </li>
                <li>
                  Credit does not expire, but it is lost permanently if the
                  store is deleted.
                </li>
              </ul>
            </section>

            <section id="deleting-a-store" className="scroll-mt-20">
              <h2 className="text-xl font-semibold text-foreground mb-3">
                6. Deleting a Store
              </h2>
              <p className="leading-relaxed mb-4">
                Only the store owner can delete a store. Deletion is scheduled,
                not immediate:
              </p>
              <ul className="list-disc pl-5 space-y-2 mb-4">
                <li>
                  On a paid plan, the store is deleted 3 days after the paid
                  plan ends. On a yearly plan, this means the store is kept
                  until the year ends.
                </li>
                <li>
                  On the free Basic plan, the store is deleted 3 days after you
                  ask.
                </li>
                <li>
                  To delete a store on a paid plan sooner, move it to Basic
                  first and then request deletion; the store is deleted 3 days
                  later. Any credit in the wallet, including the credit from
                  moving to Basic, is lost when the store is deleted.
                </li>
                <li>
                  While deletion is scheduled, your store keeps working, your
                  plan is not renewed and plan changes are blocked. The owner
                  can undo the deletion at any time before the date.
                </li>
              </ul>
              <p className="leading-relaxed mb-4">
                On the deletion date, everything in the store is deleted
                permanently: products, orders, customers, images and files,
                invoices and payment history, and the wallet with its credit.
                It cannot be recovered. Download any invoices you need before
                then.
              </p>
              <p className="leading-relaxed">
                Any copies of the deleted data in our backups are removed
                within 30 days.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                7. Acceptable Use
              </h2>
              <p className="leading-relaxed mb-4">
                You must not use Ordexe to:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  sell anything that is illegal in Bangladesh, or goods you do
                  not have the right to sell, such as counterfeit or stolen
                  goods;
                </li>
                <li>
                  cheat, mislead or spam shoppers or anyone else;
                </li>
                <li>
                  upload content that is unlawful or harmful, or that
                  infringes someone else&apos;s rights;
                </li>
                <li>
                  spread malware, attack or overload the Service, or try to
                  access other stores or accounts;
                </li>
                <li>
                  copy, resell or reverse engineer the Service, except where the
                  law allows it; or
                </li>
                <li>get around plan limits, payments or charges.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                8. Your Responsibility to Your Shoppers
              </h2>
              <p className="leading-relaxed mb-4">
                Ordexe provides the software you use to run your store. We are
                not a party to any order or sale between you and your shoppers.
                You are responsible for:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>your products, prices and descriptions;</li>
                <li>
                  accepting, fulfilling and delivering orders, and handling
                  returns, refunds and complaints from your shoppers;
                </li>
                <li>
                  handling your shoppers&apos; personal data lawfully; and
                </li>
                <li>
                  following the laws that apply to your business, including
                  consumer protection and tax laws.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                9. Content and Intellectual Property
              </h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  You own the content you add to your store, such as products,
                  images, text and logos. You must have the right to use it.
                </li>
                <li>
                  You allow us to store, copy, process and display your content
                  only as needed to run the Service, for example to show your
                  storefront to shoppers.
                </li>
                <li>
                  Ordexe owns the Service, including its software, design, name
                  and logo. Using the Service does not give you any rights to
                  them beyond using the Service under these Terms.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                10. Service Availability
              </h2>
              <p className="leading-relaxed mb-4">
                We work to keep Ordexe running smoothly, but we do not
                guarantee any level of uptime, or that the Service will always
                be available or free of errors. Maintenance, updates and
                problems at our providers (such as hosting, EPS or email
                delivery) can cause interruptions.
              </p>
              <p className="leading-relaxed">
                The Service is provided &quot;as is&quot; and &quot;as
                available&quot;. We may change, add or remove features over
                time.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                11. Suspension and Termination
              </h2>
              <p className="leading-relaxed mb-4">
                We may suspend or close a store or account if you break these
                Terms, if the law requires it, or to protect shoppers, other
                merchants or the Service, for example in cases of fraud. Where
                it is reasonable, we will tell you why first and give you a
                chance to fix the problem.
              </p>
              <p className="leading-relaxed">
                You can stop using Ordexe at any time by cancelling your plan
                and deleting your store as described above.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                12. Limitation of Liability
              </h2>
              <p className="leading-relaxed mb-4">
                To the extent the laws of Bangladesh allow:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  Ordexe is not liable for indirect or consequential losses,
                  such as lost profits, lost sales, lost data or business
                  interruption, even if we were told they were possible.
                </li>
                <li>
                  Ordexe is not liable for the acts of third parties, such as
                  EPS, banks, mobile wallet providers or delivery companies, or
                  for disputes between you and your shoppers.
                </li>
                <li>
                  Our total liability for any claim is limited to the amount
                  paid to Ordexe for the store in the 12 months before the
                  claim.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                13. Changes to These Terms
              </h2>
              <p className="leading-relaxed mb-4">
                We may update these Terms. Each new version has a new date at
                the top of this page. If you keep using Ordexe after a new
                version takes effect, you accept it.
              </p>
              <p className="leading-relaxed">
                Changes to prices or billing rules apply from your next invoice,
                never to a period you have already paid for.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                14. Governing Law
              </h2>
              <p className="leading-relaxed">
                These Terms are governed by the laws of Bangladesh.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                15. Contact Us
              </h2>
              <p className="leading-relaxed">
                If you have any questions about these Terms, please email us at{" "}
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
