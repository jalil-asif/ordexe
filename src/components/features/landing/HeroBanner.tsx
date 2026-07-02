"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export function HeroBanner() {
  return (
    <section
      className="relative w-full overflow-hidden py-16 md:py-24 lg:py-28 bg-no-repeat bg-cover bg-center"
      style={{
        backgroundImage:
          "url('http://static.xx.fbcdn.net/mci_ab/public/cms/?ab_b=e&ab_page=CMS&ab_entry=1439059026804439&version=1782846489&transcode_extension=webp')",
      }}
    >
      <div className="flex max-w-7xl mx-auto flex-col items-center justify-between gap-12 px-4 md:flex-row md:gap-8 md:px-8">
        <div className="flex w-full flex-col items-start justify-center md:w-1/2 md:pr-8 lg:pr-16">
          <h1 className="mb-6 font-heading text-4xl font-medium text-foreground">
            Ordexe Business <br />
            Suite
          </h1>
          <p className="mb-8 max-w-xl text-lg text-foreground">
            Manage all of your immersive 3D storefronts, branded avatars, and
            spatial customer analytics from one unified platform with Ordexe
            Business Suite.
          </p>
          <div>
            <Button asChild className="py-6 px-10">
              <Link href="/signup">Get started</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
