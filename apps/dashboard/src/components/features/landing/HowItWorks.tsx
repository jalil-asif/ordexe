"use client";

import { CornerDownRight } from "lucide-react";

const steps = [
  {
    step: 1,
    title: "Create your store",
    description:
      "Set up your online storefront in minutes — pick a name, upload a logo, choose your brand color, and get a shareable link.",
  },
  {
    step: 2,
    title: "Add products",
    description:
      "Add your products with photos, pricing, variants, and categories. Your catalog goes live instantly on your store link.",
  },
  {
    step: 3,
    title: "Get orders on WhatsApp",
    description:
      "Customers browse your store, add to cart, and place orders. The complete order lands directly in your WhatsApp inbox.",
  },
  {
    step: 4,
    title: "Manage your customers",
    description:
      "Every customer who orders is saved with their order count and total spent. Message them on WhatsApp in one tap and grow repeat business.",
  },
];

/* ------------------------------------------------------------------ */
/*  Inline SVG illustrations — one per step                           */
/* ------------------------------------------------------------------ */

function StoreIllustration() {
  return (
    <svg
      viewBox="0 0 320 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
    >
      {/* Card background */}
      <rect
        x="40"
        y="24"
        width="240"
        height="192"
        rx="20"
        className="fill-background stroke-border"
        strokeWidth="1"
      />

      {/* Store icon circle */}
      <circle cx="160" cy="88" r="32" className="fill-muted" />
      <rect
        x="148"
        y="76"
        width="24"
        height="20"
        rx="3"
        className="fill-muted-foreground"
        opacity="0.6"
      />
      <path
        d="M144 96h32v8a4 4 0 01-4 4h-24a4 4 0 01-4-4v-8z"
        className="fill-muted-foreground"
        opacity="0.4"
      />

      {/* Store name placeholder line */}
      <rect
        x="112"
        y="136"
        width="96"
        height="10"
        rx="5"
        className="fill-muted"
      />

      {/* Store link placeholder */}
      <rect
        x="88"
        y="156"
        width="144"
        height="8"
        rx="4"
        className="fill-primary"
        opacity="0.2"
      />

      {/* Color palette dots */}
      <circle cx="128" cy="184" r="8" className="fill-primary" />
      <circle cx="152" cy="184" r="8" fill="#22c55e" opacity="0.7" />
      <circle cx="176" cy="184" r="8" fill="#f59e0b" opacity="0.7" />
      <circle cx="200" cy="184" r="8" fill="#ef4444" opacity="0.7" />

      {/* Check on selected color */}
      <path
        d="M124 184l3 3 5-6"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ProductIllustration() {
  return (
    <svg
      viewBox="0 0 320 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
    >
      {/* Card background */}
      <rect
        x="40"
        y="16"
        width="240"
        height="208"
        rx="20"
        className="fill-background stroke-border"
        strokeWidth="1"
      />

      {/* Product image area */}
      <rect
        x="60"
        y="32"
        width="200"
        height="100"
        rx="12"
        className="fill-muted"
      />
      {/* Image icon inside */}
      <path
        d="M140 72l12-16 16 24H132l8-8z"
        className="fill-muted-foreground"
        opacity="0.3"
      />
      <circle
        cx="148"
        cy="60"
        r="6"
        className="fill-muted-foreground"
        opacity="0.2"
      />

      {/* Product title placeholder */}
      <rect
        x="60"
        y="148"
        width="120"
        height="10"
        rx="5"
        className="fill-foreground"
        opacity="0.15"
      />

      {/* Category badge */}
      <rect
        x="60"
        y="168"
        width="56"
        height="18"
        rx="9"
        className="fill-primary"
        opacity="0.15"
      />
      <rect
        x="68"
        y="174"
        width="40"
        height="6"
        rx="3"
        className="fill-primary"
        opacity="0.4"
      />

      {/* Price */}
      <rect
        x="200"
        y="148"
        width="60"
        height="12"
        rx="6"
        className="fill-foreground"
        opacity="0.12"
      />
      <text
        x="210"
        y="158"
        className="fill-foreground"
        fontSize="11"
        fontWeight="600"
        opacity="0.7"
      >
        ৳ 450
      </text>

      {/* Variant dots */}
      <circle
        cx="72"
        cy="204"
        r="7"
        className="fill-foreground"
        opacity="0.12"
      />
      <circle
        cx="92"
        cy="204"
        r="7"
        className="fill-foreground"
        opacity="0.08"
      />
      <circle
        cx="112"
        cy="204"
        r="7"
        className="fill-foreground"
        opacity="0.08"
      />
    </svg>
  );
}

function WhatsAppIllustration() {
  return (
    <svg
      viewBox="0 0 320 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
    >
      {/* Phone outline */}
      <rect
        x="72"
        y="8"
        width="176"
        height="264"
        rx="24"
        className="fill-background stroke-border"
        strokeWidth="1.5"
      />
      {/* Screen */}
      <rect
        x="82"
        y="36"
        width="156"
        height="210"
        rx="4"
        className="fill-muted"
        opacity="0.4"
      />

      {/* WhatsApp header bar */}
      <rect
        x="82"
        y="36"
        width="156"
        height="36"
        rx="4"
        fill="#25D366"
        opacity="0.9"
      />
      {/* Store avatar */}
      <circle cx="104" cy="54" r="10" fill="white" opacity="0.9" />
      <rect
        x="99"
        y="50"
        width="10"
        height="7"
        rx="1.5"
        fill="#25D366"
        opacity="0.7"
      />
      {/* Store name */}
      <rect
        x="120"
        y="48"
        width="60"
        height="6"
        rx="3"
        fill="white"
        opacity="0.8"
      />
      <rect
        x="120"
        y="58"
        width="36"
        height="4"
        rx="2"
        fill="white"
        opacity="0.5"
      />

      {/* Order message bubble */}
      <rect
        x="92"
        y="84"
        width="136"
        height="120"
        rx="12"
        className="fill-background"
      />
      {/* Product image in bubble */}
      <rect
        x="100"
        y="92"
        width="120"
        height="60"
        rx="8"
        className="fill-muted"
      />
      <path
        d="M145 116l10-14 14 20H135l10-6z"
        className="fill-muted-foreground"
        opacity="0.2"
      />
      <circle
        cx="148"
        cy="108"
        r="5"
        className="fill-muted-foreground"
        opacity="0.15"
      />
      {/* Order text lines */}
      <rect
        x="100"
        y="160"
        width="80"
        height="5"
        rx="2.5"
        className="fill-foreground"
        opacity="0.15"
      />
      <rect
        x="100"
        y="170"
        width="60"
        height="5"
        rx="2.5"
        className="fill-foreground"
        opacity="0.1"
      />
      <rect
        x="100"
        y="180"
        width="100"
        height="5"
        rx="2.5"
        className="fill-foreground"
        opacity="0.1"
      />
      {/* Price in bubble */}
      <rect
        x="100"
        y="192"
        width="48"
        height="6"
        rx="3"
        fill="#25D366"
        opacity="0.3"
      />

      {/* "Send message" CTA */}
      <rect x="92" y="216" width="136" height="24" rx="12" fill="#25D366" />
      {/* WhatsApp icon in CTA */}
      <circle cx="120" cy="228" r="6" fill="white" opacity="0.3" />
      <rect
        x="134"
        y="224"
        width="64"
        height="7"
        rx="3.5"
        fill="white"
        opacity="0.85"
      />

      {/* Dynamic island */}
      <rect
        x="132"
        y="14"
        width="56"
        height="16"
        rx="8"
        className="fill-foreground"
        opacity="0.1"
      />
    </svg>
  );
}

function CrmIllustration() {
  return (
    <svg
      viewBox="0 0 320 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
    >
      {/* Card background */}
      <rect
        x="32"
        y="16"
        width="256"
        height="208"
        rx="20"
        className="fill-background stroke-border"
        strokeWidth="1"
      />

      {/* Header area */}
      <rect
        x="48"
        y="32"
        width="224"
        height="28"
        rx="8"
        className="fill-muted"
        opacity="0.6"
      />
      <rect
        x="60"
        y="41"
        width="64"
        height="8"
        rx="4"
        className="fill-foreground"
        opacity="0.15"
      />
      {/* Search bar */}
      <rect
        x="180"
        y="38"
        width="80"
        height="16"
        rx="8"
        className="fill-background"
      />
      <circle
        cx="192"
        cy="46"
        r="4"
        className="stroke-muted-foreground"
        strokeWidth="1.5"
        fill="none"
        opacity="0.4"
      />

      {/* Customer row 1 */}
      <circle cx="64" cy="84" r="12" className="fill-primary" opacity="0.2" />
      <rect
        x="84"
        y="78"
        width="80"
        height="6"
        rx="3"
        className="fill-foreground"
        opacity="0.15"
      />
      <rect
        x="84"
        y="88"
        width="48"
        height="5"
        rx="2.5"
        className="fill-muted-foreground"
        opacity="0.2"
      />
      {/* Order badge */}
      <rect
        x="216"
        y="76"
        width="48"
        height="18"
        rx="9"
        fill="#25D366"
        opacity="0.2"
      />
      <rect
        x="224"
        y="82"
        width="32"
        height="6"
        rx="3"
        fill="#25D366"
        opacity="0.5"
      />

      {/* Divider */}
      <line
        x1="48"
        y1="108"
        x2="272"
        y2="108"
        className="stroke-border"
        strokeWidth="1"
      />

      {/* Customer row 2 */}
      <circle cx="64" cy="128" r="12" className="fill-primary" opacity="0.15" />
      <rect
        x="84"
        y="122"
        width="68"
        height="6"
        rx="3"
        className="fill-foreground"
        opacity="0.12"
      />
      <rect
        x="84"
        y="132"
        width="56"
        height="5"
        rx="2.5"
        className="fill-muted-foreground"
        opacity="0.2"
      />
      {/* Order badge */}
      <rect
        x="216"
        y="120"
        width="48"
        height="18"
        rx="9"
        className="fill-primary"
        opacity="0.12"
      />
      <rect
        x="224"
        y="126"
        width="32"
        height="6"
        rx="3"
        className="fill-primary"
        opacity="0.3"
      />

      {/* Divider */}
      <line
        x1="48"
        y1="152"
        x2="272"
        y2="152"
        className="stroke-border"
        strokeWidth="1"
      />

      {/* Customer row 3 */}
      <circle cx="64" cy="172" r="12" className="fill-primary" opacity="0.1" />
      <rect
        x="84"
        y="166"
        width="88"
        height="6"
        rx="3"
        className="fill-foreground"
        opacity="0.1"
      />
      <rect
        x="84"
        y="176"
        width="40"
        height="5"
        rx="2.5"
        className="fill-muted-foreground"
        opacity="0.15"
      />
      {/* WhatsApp icon */}
      <circle cx="252" cy="172" r="12" fill="#25D366" opacity="0.15" />
      <path
        d="M248 172a5 5 0 1010 0 5 5 0 00-10 0z"
        fill="#25D366"
        opacity="0.4"
      />

      {/* Stats bar */}
      <rect
        x="48"
        y="196"
        width="56"
        height="16"
        rx="8"
        className="fill-primary"
        opacity="0.1"
      />
      <rect
        x="112"
        y="196"
        width="56"
        height="16"
        rx="8"
        fill="#25D366"
        opacity="0.1"
      />
      <rect
        x="176"
        y="196"
        width="56"
        height="16"
        rx="8"
        className="fill-muted"
        opacity="0.4"
      />
    </svg>
  );
}

const illustrations = [
  StoreIllustration,
  ProductIllustration,
  WhatsAppIllustration,
  CrmIllustration,
];

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function HowItWorks() {
  return (
    <section className="py-16 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        {/* Section header */}
        <div className="flex flex-col items-center mb-16">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-6">
            <CornerDownRight className="h-4 w-4 text-muted-foreground" />
            <span>How It Works</span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl font-medium tracking-tight text-foreground text-center">
            Get started in 4 simple steps
          </h2>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical center line — desktop only */}
          <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-border -translate-x-1/2" />

          <div className="flex flex-col gap-16 md:gap-24">
            {steps.map((item, index) => {
              const Illustration = illustrations[index];
              const isEven = index % 2 === 0;

              return (
                <div key={item.step} className="relative">
                  {/* Step circle on the center line — desktop */}
                  <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 z-10 size-10 rounded-full bg-primary text-primary-foreground items-center justify-center text-sm font-semibold shadow-sm">
                    {item.step}
                  </div>

                  {/* Content row */}
                  <div
                    className={`flex flex-col md:grid md:grid-cols-2 md:gap-16 items-center ${
                      isEven ? "" : "md:[direction:rtl]"
                    }`}
                  >
                    {/* Text column */}
                    <div
                      className={`md:[direction:ltr] ${
                        isEven
                          ? "md:text-right md:pr-16"
                          : "md:text-left md:pl-16"
                      }`}
                    >
                      {/* Mobile step indicator */}
                      <div className="flex md:hidden items-center gap-3 mb-4">
                        <span className="size-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold shadow-sm shrink-0">
                          {item.step}
                        </span>
                        <div className="h-px flex-1 bg-border" />
                      </div>

                      <h3 className="text-2xl font-medium text-foreground mb-3 leading-tight tracking-tight">
                        {item.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed text-base max-w-md md:max-w-none">
                        {item.description}
                      </p>
                    </div>

                    {/* Illustration column */}
                    <div
                      className={`md:[direction:ltr] mt-8 md:mt-0 w-full max-w-sm md:max-w-none ${
                        isEven ? "md:pl-16" : "md:pr-16"
                      }`}
                    >
                      <div className="rounded-2xl bg-subtle p-6 sm:p-8">
                        <Illustration />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
