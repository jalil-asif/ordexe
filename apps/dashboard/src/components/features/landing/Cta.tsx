import { Button } from "@ordexe/ui/components/button";
import { Contact } from "lucide-react";
import Link from "next/link";

export default function Cta() {
  return (
    <section className="py-20 w-full overflow-hidden bg-linear-to-t from-primary/10 via-background to-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="font-heading text-4xl sm:text-5xl font-medium mb-6">
          Start building your business today
        </h2>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto mb-8">
          Create your store, share the link with your customers, and receive
          every order in your WhatsApp inbox.
        </p>
        <div className="flex  gap-6 justify-center items-center">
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
            <Link href="/contact" className="flex items-center gap-3">
              <span className="size-6 rounded-full border border-primary flex items-center justify-center">
                <Contact className="size-3.5 text-primary" />
              </span>
              Contact us
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
