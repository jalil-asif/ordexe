"use client";

import * as React from "react";
import { CornerDownRight } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@ordexe/ui/components/accordion";

const faqItems = [
  {
    question: "Is Ordexe free?",
    answer:
      "Yes. The Basic plan is free forever and needs no card. Paid plans raise the limits on orders and product images, and add features such as connecting your own domain. See Pricing for details.",
  },
  {
    question: "How do my customers place an order?",
    answer:
      "They open your store link, add products to their bag and check out with their name and phone number. No app or account is needed. The order is saved in your dashboard and sent to your WhatsApp.",
  },
  {
    question: "Do my customers need WhatsApp?",
    answer:
      "It helps, but it isn't required. Every order is saved in your dashboard the moment the customer checks out. Customers with WhatsApp then tap once to send you the order details, and you can reply to confirm.",
  },
  {
    question: "Do you take a commission on my sales?",
    answer:
      "No. Ordexe charges no commission or transaction fees. Your customers pay you cash on delivery.",
  },
  {
    question: "Can I use my own domain?",
    answer:
      "Every store gets a free address at yourstore.ordexe.app. On the Pro plan you can also connect a domain you own, such as www.yourshop.com.",
  },
  {
    question: "What happens when I reach 30 orders on Basic?",
    answer:
      "Your shoppers can still order: nothing is turned away. But the orders after the 30th, in each 30-day period (counted from the day your plan started), are locked: you see that they are there and their total, and they open when you upgrade to Pro.",
  },
  {
    question: "Can my staff help manage the store?",
    answer:
      "Yes, on the Growth plan. Invite staff from your store settings. Basic and Pro are for you alone, and Growth has no limit on staff accounts.",
  },
];

export default function Faq() {
  return (
    <section className="py-16">
      <div className="max-w-5xl mx-auto px-4 md:px-8">
        <div className="flex flex-col items-center mb-14">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-6">
            <CornerDownRight className="h-4 w-4 text-muted-foreground" />
            <span>FAQ</span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl font-medium tracking-tight text-foreground text-center">
            Common Questions
          </h2>
        </div>

        <div className="pt-2">
          <Accordion type="single" collapsible>
            {faqItems.map((item, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-lg">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-base">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
