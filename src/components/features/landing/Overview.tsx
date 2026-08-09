"use client";

import { useState } from "react";
import { ChevronDown, CornerDownRight } from "lucide-react";

export default function Overview() {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-8">
              <CornerDownRight className="h-4 w-4 text-muted-foreground" />
              <span>Introduction</span>
            </div>
            <h2 className="font-heading text-4xl sm:text-5xl font-medium tracking-tight text-foreground leading-[1.15]">
              Get the most out of your business with zero fees.
            </h2>
          </div>
          <div className="flex flex-col items-start space-y-4 lg:pt-8">
            <p className="text-lg leading-relaxed text-muted-foreground">
              Ordexe Business Suite is the complete platform to manage your
              WhatsApp-based e-commerce business. Create a beautiful product
              catalog in minutes, share your unique store link, and start
              receiving neatly formatted orders directly in your WhatsApp inbox.
            </p>

            <div
              className={`grid transition-[grid-template-rows] duration-300 ease-in-out w-full ${
                isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <p className="text-lg leading-relaxed text-muted-foreground pb-2">
                  There are absolutely no commissions or transaction fees,
                  allowing you to keep 100% of your profits while providing a
                  seamless shopping experience for your customers.
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-primary font-semibold hover:underline flex items-center gap-1.5 mt-2 transition-colors"
            >
              {isExpanded ? "Show less" : "Show more"}
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
