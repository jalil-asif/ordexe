"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PhoneMockup } from "@/components/common/phone-mockup";
import { ChevronRight } from "lucide-react";

export function HeroBanner() {
  return (
    <section className="relative">
      <div
        className="relative w-full overflow-hidden py-16 md:py-24 lg:py-34 bg-no-repeat bg-cover bg-center"
        style={{
          backgroundImage:
            "url('http://static.xx.fbcdn.net/mci_ab/public/cms/?ab_b=e&ab_page=CMS&ab_entry=1439059026804439&version=1782846489&transcode_extension=webp')",
        }}
      >
        <div className="flex max-w-6xl mx-auto flex-col items-center justify-between gap-12 px-4 md:flex-row md:gap-8 md:px-8">
          <div className="flex w-full flex-col items-center lg:items-start justify-center lg:w-1/2 md:pr-8 lg:pr-16 ">
            <h1 className="mb-6 font-heading text-3xl sm:text-4xl font-medium text-foreground">
              Ordexe Business <br className="max-lg:hidden" />
              Suite
            </h1>
            <p className="mb-8 max-w-xl text-base sm:text-lg text-foreground max-lg:mx-auto max-lg:text-center">
              Manage all of your immersive 3D storefronts, branded avatars, and
              spatial customer analytics from one unified platform with Ordexe
              Business Suite.
            </p>
            <div>
              <Button asChild className="py-6 px-10">
                <Link href="/signup">Get started</Link>
              </Button>
              <Button
                asChild
                variant="link"
                className="ms-3 text-muted-foreground hover:no-underline hover:opacity-70 font-normal"
              >
                <Link href="#signup" className="flex items-center gap-2">
                  <span className="size-5 rounded-full border border-primary flex items-center justify-center">
                    <ChevronRight className="size-3 text-primary" />
                  </span>
                  Keep learning
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-4 md:px-8 flex justify-center lg:justify-end lg:-mt-125 max-lg:py-12">
        <PhoneMockup>
          <video
            src="/videos/1.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover z-10 relative"
          />
        </PhoneMockup>
      </div>
    </section>
  );
}
