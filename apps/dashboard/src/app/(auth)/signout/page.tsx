import type { Metadata } from "next";
import SignOut from "@/components/features/auth/SignOut";

export const metadata: Metadata = {
  title: "Signing out | Ordexe",
};

export default function SignOutPage() {
  return <SignOut />;
}
