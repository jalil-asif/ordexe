import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layouts/Navbar";
import { Footer } from "@/components/layouts/Footer";
import { LegalBanner } from "@/components/common/LegalBanner";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy - Ordexe",
  description:
    "How cancellations, plan changes and Ordexe credit work. Ordexe does not give cash refunds.",
};

const linkClass = "underline font-medium text-foreground";

// Part of the Terms; the date matches the Terms version the API stores with
// each payment (2026-12-09). Change both together.
export default function RefundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <LegalBanner
          title="Refund & Cancellation Policy"
          date="December 9, 2026"
        />
        <div className="py-16 mx-auto max-w-3xl px-4 md:px-8">
          <div className="space-y-8 text-foreground/80">
            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                1. Overview
              </h2>
              <p className="leading-relaxed mb-4">
                This policy explains what happens to the money you have paid
                for an Ordexe plan when you cancel or change it. It is part of
                our{" "}
                <Link href="/terms" className={linkClass}>
                  Terms of Service
                </Link>
                , and you accept it each time you pay an invoice.
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>No cash refunds.</strong> We never pay money back to
                  your card, bank account or mobile wallet.
                </li>
                <li>
                  Instead, the unused value of a plan becomes Ordexe credit in
                  your store&apos;s wallet, as described below. Credit pays your
                  future invoices.
                </li>
                <li>
                  A billing month is exactly 30 days and a billing year is
                  exactly 365 days.
                </li>
                <li>The processing charge added by EPS is never refunded.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                2. Cancelling a Plan
              </h2>
              <p className="leading-relaxed">
                Cancelling stops your plan from renewing. You keep using it
                until the end of the time you have paid for, including any
                period you renewed in advance, and then your store moves to the
                free Basic plan. Nothing is credited back, because you use the
                time you paid for. Until the plan ends, you can undo the
                cancellation by choosing &quot;Keep my plan&quot; in your billing
                settings, or replace it by choosing another plan.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                3. Moving to Basic Now
              </h2>
              <p className="leading-relaxed mb-4">
                Choosing the free Basic plan in your billing settings is a plan
                change, so it happens at once: your paid plan ends right away,
                and its unused value is added to your wallet as credit:
              </p>
              <p className="leading-relaxed mb-4 font-medium text-foreground">
                Credit = amount paid − (months used × the plan&apos;s monthly
                price)
              </p>
              <ul className="list-disc pl-5 space-y-2 mb-4">
                <li>
                  &ldquo;Amount paid&rdquo; is what the plan cost after any
                  Ordexe offer or promo code. A month an offer made free adds
                  nothing to your credit.
                </li>
                <li>The current month counts as a full month used.</li>
                <li>
                  Credit is never less than ৳0, so a plan paid one month at a time
                  gives none.
                </li>
                <li>
                  A year is made up of twelve 30-day months followed by a final
                  5-day period.
                </li>
              </ul>
              <p className="leading-relaxed mb-2">
                Examples, using the Pro plan at ৳4,990 a year and ৳499 a
                month:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  You move to Basic in month 3 of a yearly plan. Used: 3 ×
                  ৳499 = ৳1,497. Credit: ৳4,990 − ৳1,497 = ৳3,493.
                </li>
                <li>
                  You move in month 10 or later. Used: 10 × ৳499 = ৳4,990,
                  which is all of the ৳4,990 paid, so there is no credit.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                4. Periods Paid in Advance
              </h2>
              <p className="leading-relaxed">
                If you have paid for a period that has not started yet (for
                example, you renewed early), moving to Basic or to another plan
                credits that period in full.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                5. Upgrading
              </h2>
              <p className="leading-relaxed">
                Moving to a plan with a higher monthly price starts as soon as
                you pay the new invoice. The unused value of your current plan,
                worked out with the formula above, is credited and applied to
                the new invoice. On a monthly plan this is ৳0, because the
                current month counts as used.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                6. Downgrading
              </h2>
              <p className="leading-relaxed">
                Moving to a cheaper plan, or from yearly to monthly billing on
                the same plan, also starts as soon as you pay the new invoice,
                and your current plan ends then. The unused value of your
                current plan, worked out with the formula above, is credited
                and applied to the new invoice; anything left over stays in
                your wallet. You can change plans at any time, including while
                a cancellation is pending, which the new plan replaces.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                7. Other Plan Changes
              </h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Monthly to yearly on the same plan:</strong> this
                  works like a renewal. The yearly period starts when your
                  current period ends.
                </li>
                <li>
                  <strong>Moving to the free Basic plan:</strong> this happens
                  at once, with credit, as described in section 3.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                8. Duplicate and Replaced Payments
              </h2>
              <p className="leading-relaxed">
                If you pay the same invoice twice, or pay an invoice that has
                been replaced, the payment is not refunded. The invoice amount
                is added to your wallet and pays your future invoices. The
                processing charge is not added.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                9. Failed or Unfinished Payments
              </h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  If EPS reports a payment as completed later, for example
                  after you closed the payment page, we apply it to the invoice
                  automatically.
                </li>
                <li>
                  If a payment is still pending after 48 hours, we treat it as
                  unpaid and you can pay the invoice again.
                </li>
                <li>
                  If both payments go through in the end, the second one is
                  treated as a duplicate payment, as described above.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                10. Processing Charges
              </h2>
              <p className="leading-relaxed">
                EPS adds a processing charge on its payment page, depending on
                the payment method. This charge is never refunded or turned into
                credit, in any of the cases above.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                11. Using Your Credit
              </h2>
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
                  store or person. It does not expire.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                12. Deleting Your Store
              </h2>
              <p className="leading-relaxed">
                Deleting a store does not give a refund. Any credit in the
                wallet is lost permanently when the store is deleted. On a
                yearly plan, the store is kept until the year ends unless you
                move to Basic first. See{" "}
                <Link href="/terms#deleting-a-store" className={linkClass}>
                  Deleting a Store
                </Link>{" "}
                in our Terms for how deletion works.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                13. Contact Us
              </h2>
              <p className="leading-relaxed">
                If you have a question about a payment, please email us at{" "}
                <a href="mailto:support@ordexe.app" className={linkClass}>
                  support@ordexe.app
                </a>{" "}
                with your invoice number and the EPS reference.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
