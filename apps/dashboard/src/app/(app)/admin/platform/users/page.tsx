import type { Metadata } from "next";
import { PlatformUsersView } from "@/components/features/platform/users/PlatformUsersView";

export const metadata: Metadata = {
  title: "Users | Ordexe",
  description: "Manage Ordexe accounts",
};

export default function PlatformUsersPage() {
  return <PlatformUsersView />;
}
