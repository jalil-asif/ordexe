import { Card } from "@/components/ui/card";
import { CornerDownRight, ArrowRightCircle } from "lucide-react";
import Link from "next/link";

const features = [
  {
    title: "Orders straight to WhatsApp.",
    description:
      "Shoppers check out on your store and the order arrives in your WhatsApp with the items, total and customer details, ready to confirm. Every order is also saved in your dashboard.",
  },
  {
    title: "Your catalog, organized.",
    description:
      "Add products with photos, variants, prices and stock, group them into categories, and import or export your catalog as CSV.",
  },
  {
    title: "Discounts and delivery your way.",
    description:
      "Create coupon codes, automatic order value discounts and free delivery offers, and set delivery options with their own fees.",
  },
  {
    title: "Your store, your domain.",
    description:
      "Every store gets its own address at yourstore.ordexe.app. On Business plans, connect a domain you own and customize the banner, sections and menu.",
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
            Discover how Ordexe <br /> helps businesses
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature, index) => (
            <Card
              key={index}
              className={`rounded-[2rem] p-8 sm:p-10 ${(Math.floor(index / 2) + index) % 2 === 0 ? "bg-subtle ring-0!" : "bg-card"}`}
            >
              <div>
                <h3 className="text-2xl font-medium text-foreground mb-4 leading-tight tracking-tight">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed text-base">
                  {feature.description}
                </p>
              </div>

              <div className="mt-10">
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 text-primary hover:opacity-80 transition-opacity font-medium"
                >
                  <ArrowRightCircle className="h-6 w-6 stroke-[1.5]" />
                  Get started
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
