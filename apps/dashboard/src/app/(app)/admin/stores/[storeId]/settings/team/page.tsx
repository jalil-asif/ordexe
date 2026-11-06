import { Metadata } from "next";
import { TeamView } from "@/components/features/team/TeamView";

export const metadata: Metadata = {
  title: "Team | Ordexe",
  description: "Manage your store team members and invitations",
};

export default async function TeamPage({
  params,
}: {
  params: Promise<{ storeId: string }>;
}) {
  const resolvedParams = await params;

  return (
    <div className="flex-1 space-y-4 mt-6">
      <TeamView storePublicId={resolvedParams.storeId} />
    </div>
  );
}
