import type { BillingCycle, SubscriptionPlanKey } from "@/types/subscription";

export type CheckoutStep = "plan" | "channel" | "pay";

export interface CheckoutState {
  step: CheckoutStep;
  planKey: SubscriptionPlanKey;
  cycle: BillingCycle;
  channelId: string | null;
}

export type CheckoutAction =
  | { type: "setCycle"; cycle: BillingCycle }
  | { type: "choosePlan"; planKey: SubscriptionPlanKey }
  | { type: "chooseChannel"; channelId: string }
  | { type: "goTo"; step: CheckoutStep };

export function checkoutReducer(
  state: CheckoutState,
  action: CheckoutAction,
): CheckoutState {
  switch (action.type) {
    case "setCycle":
      return { ...state, cycle: action.cycle };
    case "choosePlan":
      return { ...state, planKey: action.planKey, step: "channel" };
    case "chooseChannel":
      return { ...state, channelId: action.channelId };
    case "goTo":
      return { ...state, step: action.step };
  }
}

export const CHECKOUT_STEPS: { step: CheckoutStep; label: string }[] = [
  { step: "plan", label: "Plan" },
  { step: "channel", label: "Payment method" },
  { step: "pay", label: "Pay & confirm" },
];
