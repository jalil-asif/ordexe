import { CornerDownRight } from "lucide-react";

export default function Overview() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-8">
          <CornerDownRight className="h-4 w-4 text-muted-foreground" />
          <span>Introduction</span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
          <div>
            <h2 className="font-heading text-4xl sm:text-5xl font-medium">
              Get the most out of your business with zero fees.
            </h2>
          </div>
          <div className="space-y-3 text-muted-foreground">
            <p>
              Ordexe is the complete platform to run your WhatsApp-based
              e-commerce business. Create a beautiful product catalog in
              minutes, share your unique store link, and start receiving
              neatly formatted orders directly in your WhatsApp inbox.
            </p>
            <p>
              There are no commissions or transaction fees, so you keep 100%
              of your profits while giving your customers a seamless shopping
              experience.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
