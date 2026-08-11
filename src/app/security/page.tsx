import type { Metadata } from "next";
import { Navbar } from "@/components/layouts/Navbar";
import { Footer } from "@/components/layouts/Footer";
import { LegalBanner } from "@/components/common/LegalBanner";

export const metadata: Metadata = {
  title: "Security & Compliance - Ordexe",
  description: "Security and Compliance information for Ordexe Business Suite.",
};

export default function SecurityPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary selection:text-primary-foreground">
      <Navbar />
      <main className="flex-1">
        <LegalBanner title="Security & Compliance" date="August 10, 2026" />
        <div className="py-16 mx-auto max-w-3xl px-4 md:px-8">
          <div className="space-y-8 text-foreground/80">
            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                1. Security Architecture
              </h2>
              <p className="leading-relaxed mb-4">
                At Ordexe, we take security seriously. Our platform is built on
                modern, secure infrastructure designed to protect your data and
                ensure high availability. We employ industry-standard
                encryption, continuous monitoring, and automated threat
                detection to safeguard your business operations.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                2. Data Protection
              </h2>
              <p className="leading-relaxed mb-4">
                We implement robust data protection measures across all layers
                of our service:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Encryption in Transit:</strong> All data transmitted
                  between your clients and our servers is encrypted using TLS
                  1.3 or higher.
                </li>
                <li>
                  <strong>Encryption at Rest:</strong> All customer data is
                  encrypted at rest using AES-256 encryption.
                </li>
                <li>
                  <strong>Access Controls:</strong> We use principle of least
                  privilege (PoLP) and robust multi-factor authentication (MFA)
                  for internal access to production systems.
                </li>
                <li>
                  <strong>Data Backups:</strong> Automated daily backups with
                  cross-region replication for disaster recovery.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                3. Compliance Certifications
              </h2>
              <p className="leading-relaxed mb-4">
                We are committed to meeting and exceeding industry compliance
                standards. Our compliance program includes:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>SOC 2 Type II:</strong> We undergo annual audits to
                  verify our security, availability, and confidentiality
                  controls.
                </li>
                <li>
                  <strong>GDPR Compliance:</strong> We adhere to the General
                  Data Protection Regulation for our European customers.
                </li>
                <li>
                  <strong>CCPA Compliance:</strong> We comply with the
                  California Consumer Privacy Act requirements for data privacy.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                4. Vulnerability Management
              </h2>
              <p className="leading-relaxed mb-4">
                We maintain a proactive approach to vulnerability management:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  Regular automated vulnerability scanning of our infrastructure
                  and applications.
                </li>
                <li>
                  Annual penetration testing conducted by independent
                  third-party security firms.
                </li>
                <li>
                  A responsible disclosure program encouraging security
                  researchers to report vulnerabilities safely.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-foreground mb-3">
                5. Report a Security Issue
              </h2>
              <p className="leading-relaxed">
                If you believe you have found a security vulnerability in
                Ordexe, please report it to us immediately at info@ordexe.com.
                We request that you do not publicly disclose the issue until we
                have had a chance to address it.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
