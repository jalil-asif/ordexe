"use client";

import * as React from "react";
import { CornerDownRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";

const faqItems = [
  {
    question: "Is Ordexe Business Suite free?",
    answer:
      "Yes, creating an account and connecting your first 3D storefront is free. We offer scalable plans as your virtual foot traffic and spatial catalog requirements grow.",
  },
  {
    question: "When should I use Ordexe Business Suite?",
    answer:
      "Use Ordexe Business Suite whenever you want to manage immersive virtual storefronts, synchronize 3D product inventory, track customer spatial analytics, or deploy branded wearable drops from a centralized platform.",
  },
  {
    question: "How does this differ from traditional e-commerce dashboards?",
    answer:
      "Unlike traditional 2D store dashboards, Ordexe is built natively for 3D spatial commerce. It provides real-time 3D viewport management, spatial heatmap tracking, and interactive avatar engagement metrics alongside your standard catalog tools.",
  },
  {
    question: "Do my customers need specialized hardware or headsets?",
    answer:
      "No. All Ordexe environments run natively in standard web browsers across desktop and mobile devices, while also offering seamless compatibility with VR and spatial headsets.",
  },
];

export default function Faq() {
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);

  return (
    <section className="py-16">
      <div className="max-w-5xl mx-auto px-4 md:px-8">
        <div className="flex flex-col items-center mb-14">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-6">
            <CornerDownRight className="h-4 w-4 text-muted-foreground" />
            <span>FAQ</span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl font-medium tracking-tight text-foreground text-center">
            Get answers to frequently asked questions{" "}
            <br className="max-md:hidden" /> about Ordexe Business Suite.
          </h2>
        </div>

        <div className="divide-y divide-border/80 border-t border-b border-border/80 pt-2">
          {faqItems.map((item, index) => {
            const isOpen = openFaq === index;
            return (
              <Collapsible
                key={index}
                open={isOpen}
                onOpenChange={() => setOpenFaq(isOpen ? null : index)}
                className="py-5"
              >
                <CollapsibleTrigger className="flex w-full items-center justify-between text-left font-medium text-foreground transition-colors hover:text-primary cursor-pointer">
                  <span className="text-base sm:text-lg">{item.question}</span>
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 ml-4",
                      isOpen && "rotate-180 text-foreground",
                    )}
                  />
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-3.5 text-sm sm:text-base leading-relaxed text-muted-foreground pr-8">
                  {item.answer}
                </CollapsibleContent>
              </Collapsible>
            );
          })}
        </div>
      </div>
    </section>
  );
}
