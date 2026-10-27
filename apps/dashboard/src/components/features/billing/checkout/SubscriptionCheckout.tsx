"use client";

import { useReducer, useState, type ReactNode } from "react";
import { usePaymentChannels, useSubscriptionPlans } from "@/hooks/use-billing";
import { getPlanPrice } from "@/lib/subscription";
import type { PaymentRequest, StoreSubscriptionSummary } from "@/types/billing";
import type { BillingCycle, SubscriptionPlanKey } from "@/types/subscription";
import { checkoutReducer, type CheckoutState } from "./checkout-state";
import { CheckoutStepper } from "./CheckoutStepper";
import { CheckoutSummary } from "./CheckoutSummary";
import { PlanCycleStep } from "./PlanCycleStep";
import { PaymentChannelStep } from "./PaymentChannelStep";
import { PaymentInstructionsCard } from "./PaymentInstructionsCard";
import { PaymentRequestForm } from "./PaymentRequestForm";
import { PaymentUnderReviewCard } from "./PaymentUnderReviewCard";
import { PlanChangeNotice } from "./PlanChangeNotice";

interface SubscriptionCheckoutProps {
  storeId: string;
  /** Preselected plan, e.g. carried from the pricing page. Skips the plan step. */
  initialPlanKey?: SubscriptionPlanKey;
  initialCycle?: BillingCycle;
  /** Offers "Continue with Basic" on the plan step (onboarding). */
  onChooseBasic?: () => void;
  onSubmitted?: (request: PaymentRequest) => void;
  /** A request already awaiting review; shown instead of the form. */
  pendingRequest?: PaymentRequest | null;
  /** Rendered under the "under review" card, e.g. a link to the dashboard. */
  submittedFooter?: ReactNode;
  /** The store's current plan, to say what paying does to its cycle. */
  currentSubscription?: StoreSubscriptionSummary | null;
}

/**
 * Manual mobile-banking checkout: plan & cycle → payment method → pay and
 * submit the transaction ID → under review. Shared by onboarding and billing.
 */
export function SubscriptionCheckout({
  storeId,
  initialPlanKey,
  initialCycle = "yearly",
  onChooseBasic,
  onSubmitted,
  pendingRequest,
  submittedFooter,
  currentSubscription,
}: SubscriptionCheckoutProps) {
  const { plans } = useSubscriptionPlans();
  const channelsQuery = usePaymentChannels();
  const [submitted, setSubmitted] = useState<PaymentRequest | null>(null);

  const startsWithPlan = !initialPlanKey || initialPlanKey === "basic";
  const [state, dispatch] = useReducer(checkoutReducer, {
    step: startsWithPlan ? "plan" : "channel",
    planKey: startsWithPlan ? "business" : initialPlanKey,
    cycle: initialCycle,
    channelId: null,
  } satisfies CheckoutState);

  const activeRequest = submitted ?? pendingRequest ?? null;
  if (activeRequest) {
    return <PaymentUnderReviewCard request={activeRequest} footer={submittedFooter} />;
  }

  const plan = plans.find((candidate) => candidate.key === state.planKey);
  const price = plan ? getPlanPrice(plan, state.cycle) : undefined;
  const amount = price?.unitPrice ?? null;
  const channels = channelsQuery.data;
  const channelId = state.channelId ?? channels?.[0]?.id ?? null;
  const channel = channels?.find((candidate) => candidate.id === channelId);
  const backToPlan = () => dispatch({ type: "goTo", step: "plan" });

  const handleSubmitted = (request: PaymentRequest) => {
    setSubmitted(request);
    onSubmitted?.(request);
  };

  return (
    <div className="space-y-6">
      <CheckoutStepper current={state.step} />

      {state.step === "plan" && (
        <PlanCycleStep
          plans={plans}
          cycle={state.cycle}
          onCycleChange={(cycle) => dispatch({ type: "setCycle", cycle })}
          onChoosePlan={(planKey) => dispatch({ type: "choosePlan", planKey })}
          onChooseBasic={onChooseBasic}
        />
      )}

      {state.step !== "plan" && plan && (
        <CheckoutSummary
          planName={plan.name}
          cycle={price?.billingCycle ?? state.cycle}
          amount={amount}
          onChange={backToPlan}
        />
      )}

      {state.step !== "plan" && plan && (
        <PlanChangeNotice
          current={currentSubscription}
          planKey={plan.key}
          planName={plan.name}
        />
      )}

      {state.step === "channel" && (
        <PaymentChannelStep
          channels={channels}
          isLoading={channelsQuery.isLoading}
          isError={channelsQuery.isError}
          onRetry={() => channelsQuery.refetch()}
          selectedId={channelId}
          onSelect={(id) => dispatch({ type: "chooseChannel", channelId: id })}
          onBack={backToPlan}
          onContinue={() => {
            if (channelId) dispatch({ type: "chooseChannel", channelId });
            dispatch({ type: "goTo", step: "pay" });
          }}
        />
      )}

      {state.step === "pay" && channel && amount !== null && (
        <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
          <PaymentInstructionsCard channel={channel} amount={amount} />
          <PaymentRequestForm
            storeId={storeId}
            priceId={price?.id}
            channel={channel}
            onBack={() => dispatch({ type: "goTo", step: "channel" })}
            onSubmitted={handleSubmitted}
          />
        </div>
      )}
    </div>
  );
}
