import { FeatureGuard } from "@/components/guards/FeatureGuard";

/** CSV history and import pages: only on plans with CSV import & export. */
export default function ImportsLayout({ children }: { children: React.ReactNode }) {
  return <FeatureGuard feature="csv-import-export">{children}</FeatureGuard>;
}
