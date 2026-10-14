import type { Metadata } from "next";
import { PlatformPaymentsView } from "@/components/features/platform/payments/PlatformPaymentsView";

export const metadata: Metadata = {
  title: "Payment reviews | Ordexe",
  description: "Review and approve subscription payments",
};

export default function PlatformPaymentsPage() {
  return <PlatformPaymentsView />;
}
