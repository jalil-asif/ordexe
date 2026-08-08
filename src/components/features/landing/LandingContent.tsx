"use client";

import * as React from "react";
import {
  CornerDownRight,
  ChevronDown,
  Store,
  TrendingUp,
  MessageSquare,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";

const sidebarNavItems = [
  { id: "overview", label: "Overview" },
  { id: "case-studies", label: "Case studies" },
  { id: "get-started", label: "Get started" },
  { id: "tips", label: "Tips" },
  { id: "help", label: "Help" },
];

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

export function LandingContent() {
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);

  return (
    <section className="w-full py-12 sm:py-16 bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <Tabs
          defaultValue="overview"
          orientation="vertical"
          className="flex flex-col md:flex-row gap-12 md:gap-16 items-start"
        >
          {/* Left Sidebar Menu */}
          <TabsList
            variant="line"
            className="w-full md:w-60 shrink-0 flex flex-col items-stretch justify-start h-auto !bg-transparent !p-0 !rounded-none !border-0 !border-t !border-border/80 !space-y-0"
          >
            {sidebarNavItems.map((item) => (
              <TabsTrigger
                key={item.id}
                value={item.id}
                className="!flex !w-full !items-center !justify-between !py-4 !px-0 !text-left !text-base !font-normal !text-muted-foreground !transition-colors !border-0 !border-b !border-border/80 !rounded-none !bg-transparent !shadow-none hover:!text-foreground data-[state=active]:!font-semibold data-[state=active]:!text-foreground data-active:!font-semibold data-active:!text-foreground !cursor-pointer after:!hidden"
              >
                <span>{item.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Right Content Area */}
          <div className="flex-1 min-w-0 w-full">
            {/* Overview Tab */}
            <TabsContent value="overview" className="mt-0">
              <div className="rounded-2xl bg-muted/40 p-6 sm:p-10 lg:p-12 border border-border/50 relative overflow-hidden">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-6">
                  <CornerDownRight className="h-4 w-4 text-muted-foreground" />
                  <span>Introduction</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                  <div className="lg:col-span-7 space-y-6">
                    <h2 className="font-heading text-3xl sm:text-4xl font-medium tracking-tight text-foreground">
                      What is Ordexe Business Suite?
                    </h2>
                    <p className="text-base sm:text-lg leading-relaxed text-muted-foreground">
                      Ordexe Business Suite is a centralized platform where you
                      can manage all of your immersive 3D storefronts, branded
                      avatars, and spatial marketing activities. It unifies the
                      tools that help you connect with customers across web,
                      mobile, and virtual reality environments.
                    </p>
                    <p className="text-base sm:text-lg leading-relaxed text-muted-foreground">
                      Whether you&apos;re managing on desktop or mobile, Ordexe
                      makes it effortless to track customer engagement,
                      synchronize live 3D catalog inventory, and review spatial
                      analytics to optimize your virtual storefronts in real
                      time.
                    </p>
                  </div>

                  {/* Interactive UI Mockup Card */}
                  <div className="lg:col-span-5 flex justify-center">
                    <div className="w-full max-w-sm rounded-2xl bg-background border border-border/80 shadow-xl overflow-hidden">
                      <div className="p-4 border-b border-border/60 flex items-center justify-between bg-card/50">
                        <div className="flex items-center gap-2.5">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" />
                            <AvatarFallback className="text-xs bg-primary/10 text-primary font-semibold">
                              AX
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-xs font-semibold text-foreground">
                              Aura Storefront
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              Active Visitor • 3D Lounge
                            </p>
                          </div>
                        </div>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                          Live
                        </span>
                      </div>

                      <div className="p-4 space-y-3 bg-muted/20 text-xs">
                        <div className="bg-card p-3 rounded-xl border border-border/50 max-w-[85%] text-foreground shadow-sm">
                          Hi! Can I try on the new Autumn hoodie avatar
                          wearable?
                        </div>
                        <div className="bg-primary text-primary-foreground p-3 rounded-xl max-w-[85%] ml-auto shadow-sm">
                          Yes! Sending the 3D wearable link to your spatial
                          inventory now.
                        </div>
                      </div>

                      <div className="p-3 border-t border-border/60 bg-card flex items-center justify-around text-center">
                        <div className="flex flex-col items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity">
                          <div className="h-9 w-9 rounded-full bg-emerald-500/15 text-emerald-600 flex items-center justify-center">
                            <Store className="h-4 w-4" />
                          </div>
                          <span className="text-[10px] font-medium text-muted-foreground">
                            Catalog
                          </span>
                        </div>
                        <div className="flex flex-col items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity">
                          <div className="h-9 w-9 rounded-full bg-blue-500/15 text-blue-600 flex items-center justify-center">
                            <MessageSquare className="h-4 w-4" />
                          </div>
                          <span className="text-[10px] font-medium text-muted-foreground">
                            Replies
                          </span>
                        </div>
                        <div className="flex flex-col items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity">
                          <div className="h-9 w-9 rounded-full bg-purple-500/15 text-purple-600 flex items-center justify-center">
                            <TrendingUp className="h-4 w-4" />
                          </div>
                          <span className="text-[10px] font-medium text-muted-foreground">
                            Analytics
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Case Studies Tab */}
            <TabsContent value="case-studies" className="mt-0 space-y-8">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <CornerDownRight className="h-4 w-4 text-muted-foreground" />
                <span>Case studies</span>
              </div>
              <h2 className="font-heading text-3xl sm:text-4xl font-medium tracking-tight text-foreground max-w-2xl">
                See how forward-thinking brands scale with Ordexe.
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="rounded-2xl border border-border/80 p-6 sm:p-8 space-y-4 bg-card/40">
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                    Apparel & Fashion
                  </span>
                  <h3 className="text-xl font-medium text-foreground">
                    Aura Spatial boosted dwell time by 3.4x
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    By replacing static 2D product grids with interactive 3D
                    avatar showrooms, Aura Spatial increased average customer
                    session duration and drove a 42% lift in direct conversion.
                  </p>
                </div>
                <div className="rounded-2xl border border-border/80 p-6 sm:p-8 space-y-4 bg-card/40">
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                    Consumer Tech
                  </span>
                  <h3 className="text-xl font-medium text-foreground">
                    Veloce Labs synchronized 5,000+ SKUs
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Using Ordexe Business Suite&apos;s real-time API connector,
                    Veloce automated catalog updates across 12 distinct spatial
                    storefronts instantly without manual asset re-uploading.
                  </p>
                </div>
              </div>
            </TabsContent>

            {/* Get Started Tab */}
            <TabsContent value="get-started" className="mt-0 space-y-8">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <CornerDownRight className="h-4 w-4 text-muted-foreground" />
                <span>Get started</span>
              </div>
              <h2 className="font-heading text-3xl sm:text-4xl font-medium tracking-tight text-foreground">
                Launch your virtual storefront in 3 steps.
              </h2>
              <div className="space-y-6 pt-2 max-w-2xl">
                {[
                  {
                    step: "01",
                    title: "Connect your catalog",
                    desc: "Link your existing store inventory via Shopify, WooCommerce, or custom REST APIs in a few clicks.",
                  },
                  {
                    step: "02",
                    title: "Customize your spatial environment",
                    desc: "Select a curated 3D architectural template or import custom GLTF/USDZ environments tailored to your brand identity.",
                  },
                  {
                    step: "03",
                    title: "Publish and analyze",
                    desc: "Deploy your storefront instantly across mobile, desktop, and VR devices while monitoring live foot traffic.",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-6 p-6 rounded-xl border border-border/80 bg-card/30"
                  >
                    <span className="text-2xl font-semibold text-muted-foreground/50">
                      {item.step}
                    </span>
                    <div>
                      <h4 className="text-base font-semibold text-foreground">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* Tips Tab */}
            <TabsContent value="tips" className="mt-0 space-y-8">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <CornerDownRight className="h-4 w-4 text-muted-foreground" />
                <span>Tips</span>
              </div>
              <h2 className="font-heading text-3xl sm:text-4xl font-medium tracking-tight text-foreground">
                Best practices for spatial commerce success.
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                {[
                  "Optimize 3D mesh polygon counts under 50k for ultra-fast mobile browser loading times.",
                  "Schedule limited-edition digital wearable drops during peak weekend shopping hours.",
                  "Review spatial analytics heatmaps weekly to reposition high-margin items in high-traffic zones.",
                  "Enable automated quick-replies in Ordexe Messenger to engage customers instantly upon store entry.",
                ].map((tip, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3.5 p-5 rounded-xl border border-border/80 bg-card/20"
                  >
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {tip}
                    </p>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* Help / FAQ Tab */}
            <TabsContent value="help" className="mt-0 space-y-8">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <CornerDownRight className="h-4 w-4 text-muted-foreground" />
                <span>FAQ</span>
              </div>

              <h2 className="font-heading text-3xl sm:text-4xl font-medium tracking-tight text-foreground max-w-2xl">
                Get answers to frequently asked questions about Ordexe Business
                Suite.
              </h2>

              <div className="divide-y divide-border/80 border-t border-b border-border/80 max-w-3xl pt-2">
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
                        <span className="text-base sm:text-lg">
                          {item.question}
                        </span>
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
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </section>
  );
}
