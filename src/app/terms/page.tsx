import type { Metadata } from "next";
import { Navbar } from "@/components/layouts/Navbar";
import { Footer } from "@/components/layouts/Footer";
import { LegalBanner } from "@/components/common/LegalBanner";

export const metadata: Metadata = {
  title: "Terms of Service - Ordexe",
  description: "Terms of Service for Ordexe Business Suite.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary selection:text-primary-foreground">
      <Navbar />
      <main className="flex-1">
        <LegalBanner title="Terms of Service" date="August 10, 2026" />
        <div className="py-16 mx-auto max-w-3xl px-4 md:px-8">
          <div className="space-y-8 text-foreground/80">
            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                1. Agreement to Terms
              </h2>
              <p className="leading-relaxed mb-4">
                By accessing or using Ordexe Business Suite (&quot;the
                Service&quot;), you agree to be bound by these Terms of Service.
                If you disagree with any part of the terms, then you may not
                access the Service.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                2. Use License
              </h2>
              <p className="leading-relaxed mb-4">
                Permission is granted to temporarily download one copy of the
                materials (information or software) on Ordexe&apos;s website for
                personal, non-commercial transitory viewing only. This is the
                grant of a license, not a transfer of title, and under this
                license you may not:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>modify or copy the materials;</li>
                <li>
                  use the materials for any commercial purpose, or for any
                  public display (commercial or non-commercial);
                </li>
                <li>
                  attempt to decompile or reverse engineer any software
                  contained on Ordexe&apos;s website;
                </li>
                <li>
                  remove any copyright or other proprietary notations from the
                  materials; or
                </li>
                <li>
                  transfer the materials to another person or &quot;mirror&quot;
                  the materials on any other server.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                3. Disclaimer
              </h2>
              <p className="leading-relaxed mb-4">
                The materials on Ordexe&apos;s website are provided on an
                &apos;as is&apos; basis. Ordexe makes no warranties, expressed
                or implied, and hereby disclaims and negates all other
                warranties including, without limitation, implied warranties or
                conditions of merchantability, fitness for a particular purpose,
                or non-infringement of intellectual property or other violation
                of rights.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                4. Limitations
              </h2>
              <p className="leading-relaxed mb-4">
                In no event shall Ordexe or its suppliers be liable for any
                damages (including, without limitation, damages for loss of data
                or profit, or due to business interruption) arising out of the
                use or inability to use the materials on Ordexe&apos;s website,
                even if Ordexe or an Ordexe authorized representative has been
                notified orally or in writing of the possibility of such damage.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                5. Accuracy of Materials
              </h2>
              <p className="leading-relaxed mb-4">
                The materials appearing on Ordexe&apos;s website could include
                technical, typographical, or photographic errors. Ordexe does
                not warrant that any of the materials on its website are
                accurate, complete or current. Ordexe may make changes to the
                materials contained on its website at any time without notice.
                However, Ordexe does not make any commitment to update the
                materials.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                6. Governing Law
              </h2>
              <p className="leading-relaxed">
                These terms and conditions are governed by and construed in
                accordance with the laws of the applicable jurisdiction and you
                irrevocably submit to the exclusive jurisdiction of the courts
                in that State or location.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
