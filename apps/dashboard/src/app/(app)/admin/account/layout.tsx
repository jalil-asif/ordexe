import type { Metadata } from "next";
import { PropsWithChildren } from "react";

export const metadata: Metadata = {
  title: "Account | Ordexe - Manage your personal profile and preferences.",
  description: "Manage your personal profile and preferences.",
};

export default function AccountLayout({ children }: PropsWithChildren) {
  return <div className="px-6 pb-12 max-w-3xl w-full mx-auto">{children}</div>;
}
