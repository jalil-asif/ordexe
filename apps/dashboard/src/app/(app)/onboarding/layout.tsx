import { StoreCreationGuard } from "@/components/guards/StoreCreationGuard";

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return <StoreCreationGuard>{children}</StoreCreationGuard>;
}
