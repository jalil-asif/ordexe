import { Card, CardContent } from "@ordexe/ui/components/card";
import { Button } from "@ordexe/ui/components/button";
import { MessageSquare, Mail, PhoneCall, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function ContactSection() {
  return (
    <>
      <section className="pt-16 md:pt-24 pb-50 bg-subtle relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-full bg-primary/5 blur-3xl pointer-events-none rounded-full" />

        <div className="mx-auto px-4 md:px-8 relative z-10">
          <div className="text-center max-w-2xl mx-auto">
            <h1 className="font-heading text-4xl sm:text-5xl font-medium mb-6">
              We are here for you, <br className="hidden sm:block" />
              contact us at anytime
            </h1>
            <p className="text-lg text-muted-foreground">
              Have any questions about our services or just want to{" "}
              <br className="hidden sm:block" /> talk with us? Please reach out.
            </p>
          </div>
        </div>
      </section>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto px-4 md:px-8 relative z-10 -mt-32 mb-24">
        {/* Chat Card */}
        <Card className="p-0 max-w-md mx-auto w-full">
          <CardContent className="p-6 text-center flex flex-col items-center">
            <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <MessageSquare className="size-8 text-primary" />
            </div>
            <h3 className="text-xl font-medium mb-2">Chat Now</h3>
            <p className="text-muted-foreground text-sm mb-8">
              Right from this website
            </p>
            <Button asChild className="w-full">
              <Link href="#chat">
                Start chat
                <ArrowRight className="ml-2 size-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Email Card */}
        <Card className="p-0 max-w-md mx-auto w-full">
          <CardContent className="p-6 text-center flex flex-col items-center">
            <div className="size-16 rounded-full bg-purple-500/10 flex items-center justify-center mb-4">
              <Mail className="size-8 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-xl font-medium mb-2">Email Us</h3>
            <p className="text-muted-foreground text-sm mb-8">
              From your email app
            </p>
            <div className="mt-auto w-full flex items-center justify-center min-h-9">
              <a
                href="mailto:support@ordexe.app"
                className="text-foreground font-medium hover:text-primary transition-colors text-lg"
              >
                support@ordexe.app
              </a>
            </div>
          </CardContent>
        </Card>

        {/* Phone Card */}
        <Card className="p-0 max-w-md mx-auto w-full">
          <CardContent className="p-6 text-center flex flex-col items-center">
            <div className="size-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
              <PhoneCall className="size-8 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-xl font-medium mb-2">Call or text us</h3>
            <p className="text-muted-foreground text-sm mb-8">
              From your phone
            </p>
            <div className="mt-auto w-full flex items-center justify-center min-h-9">
              <a
                href="tel:+8801234567890"
                className="text-foreground font-medium hover:text-primary transition-colors text-lg"
              >
                +880 123 456 7890
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
