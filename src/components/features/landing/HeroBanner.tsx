import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PhoneMockup } from "@/components/common/phone-mockup";
import { ArrowRight } from "lucide-react";
import { StorePreview, WhatsAppOrderBubble } from "./StorePreview";

export function HeroBanner() {
  return (
    <section className="relative">
      <div className="relative w-full overflow-hidden py-16 md:py-24 lg:py-34 bg-linear-to-b from-primary/10 via-background to-background">
        <div className="flex max-w-6xl mx-auto flex-col items-center justify-between gap-12 px-4 md:flex-row md:gap-8 md:px-8">
          <div className="flex w-full flex-col items-center lg:items-start justify-center lg:w-3/5 md:pr-8 lg:pr-16 ">
            <h1 className="mb-6 font-heading text-4xl sm:text-5xl font-medium max-w-xl max-lg:mx-auto max-lg:text-center">
              Launch a beautiful, <br className="max-lg:hidden" />
              mobile-friendly online store in minutes.
            </h1>
            <p className="mb-8 max-w-xl text-lg sm:text-xl lg:text-[1.3rem] text-foreground/80 max-lg:mx-auto max-lg:text-center">
              Easily manage your entire product catalog and receive customer
              orders directly in your WhatsApp inbox - without paying any
              commissions or transaction fees.
            </p>
            <div className="flex items-center max-lg:justify-center gap-6">
              <Button
                asChild
                className="py-7 px-10 rounded-full text-base font-semibold"
              >
                <Link href="/signup">Get started</Link>
              </Button>
              <Button
                asChild
                variant="link"
                className="text-foreground hover:no-underline hover:opacity-70 font-medium text-base px-0"
              >
                <Link href="#features" className="flex items-center gap-3">
                  <span className="size-6 rounded-full border border-primary flex items-center justify-center">
                    <ArrowRight className="size-3.5 text-primary" />
                  </span>
                  Keep exploring
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-4 md:px-8 flex justify-center lg:justify-end lg:-mt-140 max-lg:py-12">
        <figure className="relative">
          <PhoneMockup aria-hidden="true">
            <StorePreview />
          </PhoneMockup>
          <div aria-hidden="true" className="absolute bottom-24 -left-4 sm:-left-20 z-20">
            <WhatsAppOrderBubble />
          </div>
          <figcaption className="sr-only">
            A sample Ordexe store on a phone, and the order it sends to the
            store&apos;s WhatsApp.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
