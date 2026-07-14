import { ShieldAlertIcon } from "lucide-react";

export function WhatsAppRoutingNotice() {
  return (
    <div className="rounded-2xl border border-border bg-subtle p-5">
      <div className="flex items-start gap-3 text-sm text-foreground">
        <ShieldAlertIcon className="size-5 shrink-0 text-primary mt-0.5" />
        <div>
          <p className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">
            WhatsApp Order Routing
          </p>
          <p className="text-xs mt-1 leading-relaxed text-muted-foreground">
            When customers complete checkout, their order details are formatted
            and sent directly to your WhatsApp business phone number. Keeping
            Phone / WhatsApp required ensures instant order verification.
          </p>
        </div>
      </div>
    </div>
  );
}
