import { Card } from "@ordexe/ui/components/card";
import {
  CornerDownRight,
  Globe,
  MessageCircle,
  Package,
  TicketPercent,
} from "lucide-react";

const features = [
  {
    icon: MessageCircle,
    title: "Orders straight to WhatsApp.",
    description:
      "Shoppers check out on your store and the order arrives in your WhatsApp with the items, total and customer details, ready to confirm. Every order is also saved in your dashboard.",
  },
  {
    icon: Package,
    title: "Your catalog, organized.",
    description:
      "Add products with photos, variants, prices and stock, group them into categories, and import or export your catalog as CSV.",
  },
  {
    icon: TicketPercent,
    title: "Discounts and delivery your way.",
    description:
      "Create coupon codes, automatic order value discounts and free delivery offers, and set delivery options with their own fees.",
  },
  {
    icon: Globe,
    title: "Your store, your domain.",
    description:
      "Every store gets its own address at yourstore.ordexe.app. Customize the banner, sections and menu on any plan, and connect a domain you own on Business.",
  },
];

export default function KeyFeatures() {
  return (
    <section id="features" className="py-16 scroll-mt-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="flex flex-col items-center mb-14">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-6">
            <CornerDownRight className="h-4 w-4 text-muted-foreground" />
            <span>Key Features</span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl font-medium tracking-tight text-foreground text-center">
            Everything you need <br /> to sell online
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature, index) => (
            <Card
              key={feature.title}
              className={`rounded-[2rem] p-8 sm:p-10 ${(Math.floor(index / 2) + index) % 2 === 0 ? "bg-subtle ring-0!" : "bg-card"}`}
            >
              <div>
                <feature.icon className="size-8 stroke-[1.5] text-primary mb-6" />
                <h3 className="text-2xl font-medium text-foreground mb-4 leading-tight tracking-tight">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed text-base">
                  {feature.description}
                </p>
              </div>

            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
