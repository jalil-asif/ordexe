import { Badge } from "@/components/ui/badge";
import { Activity, BaggageClaim, Crown, UserRoundCog } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import Image from "next/image";

export default function Third() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="py-16 bg-subtle lg:rounded-e-4xl px-6 flex flex-col items-start justify-between gap-6">
        <div className="w-full text-center lg:text-start">
          <Link href="/" className="text-2xl font-semibold">
            <span className="text-3xl bg-gradient-to-b from-primary via-primary/70 to-primary bg-clip-text text-transparent">
              O
            </span>
            rdexe
          </Link>
        </div>
        <div className="w-full text-center lg:text-start">
          <Badge variant="outline">
            Lancing this summer
            <Crown data-icon="inline-end" />
          </Badge>
          <h1 className="text-3xl font-heading md:text-5xl font-medium pt-10 mb-4">
            The Smarter Way to <br />
            Run Your Online Store
          </h1>
          <p className="max-w-lg mx-auto lg:mx-0">
            Unify your storefront, CRM, and customer communication with
            intelligent tools designed to help you scale faster.
          </p>
          <div className="max-w-md mx-auto lg:mx-0 mt-10">
            <div className="relative h-16 rounded-full border border-border">
              <Input
                id="input-button-group"
                className="h-full border-0 rounded-full ps-6 pe-38"
                placeholder="Your Email"
              />
              <Button className="h-[calc(100%-0.5rem)] mt-1 w-36 me-1 rounded-full absolute right-0 top-0 bg-foreground hover:bg-foreground/90">
                Subscribe
              </Button>
            </div>
          </div>
          <div className="flex items-center w-full justify-center lg:justify-start gap-6 pt-8">
            <div className="flex items-center gap-2">
              <BaggageClaim className="text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Online Store
              </span>
            </div>
            <div className="flex items-center gap-2">
              <UserRoundCog className="text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Built-in CRM
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Activity className="text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                AI Chat Support
              </span>
            </div>
          </div>
        </div>
        <div className="text-center lg:text-start w-full">
          <a
            href="mailto:info@ordexe.app"
            className="text-muted-foreground text-sm hover:text-foreground"
          >
            info@ordexe.app
          </a>
          <p className="text-sm text-muted-foreground">
            &copy; 2026 Ordexe. All rights reserved.
          </p>
        </div>
      </div>
      <div className="hidden lg:block p-10">
        <div className="h-full flex items-center justify-center">
          {/* <div className="h-full flex items-center justify-center text-2xl font-medium text-primary-foreground">
            Image Placeholder
          </div> */}
          {/* <Image
            className="h-150 grayscale-100"
            src="/order-food.svg"
            alt="Image Placeholder"
            width={500}
            height={500}
          /> */}
          <Image
            className="h-150"
            src="/online-shopping.svg"
            alt="Image Placeholder"
            width={500}
            height={500}
          />
        </div>
      </div>
    </div>
  );
}
