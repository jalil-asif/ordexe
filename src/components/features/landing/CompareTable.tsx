"use client";

import * as React from "react";
import { Check, Minus, Info } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const features = [
  {
    category: "Core Features",
    items: [
      {
        name: "3D Storefronts",
        tooltip: "Number of active virtual storefronts",
        free: "1",
        pro: "3",
        enterprise: "Unlimited",
      },
      {
        name: "Monitors",
        tooltip: "Active spatial monitors",
        free: "10",
        pro: "20",
        enterprise: "100",
      },
      {
        name: "Team Seats",
        free: "Up to 3",
        pro: "Up to 6",
        enterprise: "Unlimited",
      },
      { name: "Status Pages", free: "1", pro: "3", enterprise: "15" },
    ],
  },
  {
    category: "Analytics & Data",
    items: [
      {
        name: "Automatic Data Enrichment",
        free: true,
        pro: true,
        enterprise: true,
      },
      { name: "3-minute checks", free: true, pro: false, enterprise: false },
      { name: "30-second checks", free: false, pro: true, enterprise: true },
      {
        name: "Spatial Heatmaps",
        tooltip: "Track where users move in 3D",
        free: false,
        pro: true,
        enterprise: true,
      },
      {
        name: "Custom Event Tracking",
        free: false,
        pro: false,
        enterprise: true,
      },
    ],
  },
  {
    category: "Support & Integrations",
    items: [
      { name: "E-mail alerts", free: true, pro: true, enterprise: true },
      {
        name: "Unlimited phone calls",
        free: false,
        pro: true,
        enterprise: true,
      },
      {
        name: "Integrations",
        tooltip: "Third-party connections via API",
        free: "Basic",
        pro: "50+",
        enterprise: "200+",
      },
      {
        name: "Dedicated Success Manager",
        free: false,
        pro: false,
        enterprise: true,
      },
    ],
  },
];

export function CompareTable() {
  return (
    <section className="w-full py-12 md:py-16">
      <div className="mx-auto max-w-5xl px-4 md:px-8">
        <div className="text-center mb-12">
          <h2
            id="compare-plans"
            className="font-heading text-2xl sm:text-3xl font-medium"
          >
            Compare Plans
          </h2>
          <p className="mt-3 text-muted-foreground text-sm sm:text-base">
            Find the perfect plan tailored to your business needs.
          </p>
        </div>

        <TooltipProvider>
          <div className="rounded-2xl overflow-hidden">
            <Table className="w-full min-w-150 border-0 shadow-none">
              <TableHeader>
                <TableRow className="hover:bg-transparent border-b-border/60">
                  <TableHead className="text-foreground font-semibold text-base py-5">
                    Features
                  </TableHead>
                  <TableHead className="text-center text-foreground font-semibold text-base py-5">
                    Free
                  </TableHead>
                  <TableHead className="w-[20%] text-center text-primary font-semibold text-base py-5 bg-primary/5">
                    Pro
                  </TableHead>
                  <TableHead className="w-[20%] text-center text-foreground font-semibold text-base py-5">
                    Enterprise
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {features.map((category, idx) => (
                  <React.Fragment key={idx}>
                    {/* Category Header Row */}
                    <TableRow className="hover:bg-transparent bg-muted/30 border-b-border/60">
                      <TableCell
                        colSpan={4}
                        className="font-semibold text-sm py-3 text-foreground sticky left-0"
                      >
                        {category.category}
                      </TableCell>
                    </TableRow>
                    {/* Feature Rows */}
                    {category.items.map((item, i) => (
                      <TableRow
                        key={i}
                        className="hover:bg-muted/30 transition-colors border-b-border/50 last:border-b-0"
                      >
                        <TableCell className="py-4 ">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-muted-foreground">
                              {item.name}
                            </span>
                            {item.tooltip && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Info className="h-4 w-4 text-muted-foreground/40 hover:text-foreground transition-colors cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent
                                  side="right"
                                  className="max-w-50 text-xs"
                                >
                                  <p>{item.tooltip}</p>
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </TableCell>

                        {/* Free Col */}
                        <TableCell className="py-4 text-center align-middle">
                          {typeof item.free === "boolean" ? (
                            item.free ? (
                              <Check className="h-5 w-5 mx-auto text-emerald-500" />
                            ) : (
                              <Minus className="h-5 w-5 mx-auto text-muted-foreground/30" />
                            )
                          ) : (
                            <span className="text-sm font-medium text-foreground">
                              {item.free}
                            </span>
                          )}
                        </TableCell>

                        {/* Pro Col */}
                        <TableCell className="py-4 text-center align-middle bg-primary/5">
                          {typeof item.pro === "boolean" ? (
                            item.pro ? (
                              <Check className="h-5 w-5 mx-auto text-emerald-500" />
                            ) : (
                              <Minus className="h-5 w-5 mx-auto text-muted-foreground/30" />
                            )
                          ) : (
                            <span className="text-sm font-medium text-foreground">
                              {item.pro}
                            </span>
                          )}
                        </TableCell>

                        {/* Enterprise Col */}
                        <TableCell className="py-4 text-center align-middle">
                          {typeof item.enterprise === "boolean" ? (
                            item.enterprise ? (
                              <Check className="h-5 w-5 mx-auto text-emerald-500" />
                            ) : (
                              <Minus className="h-5 w-5 mx-auto text-muted-foreground/30" />
                            )
                          ) : (
                            <span className="text-sm font-medium text-foreground">
                              {item.enterprise}
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </div>
        </TooltipProvider>
      </div>
    </section>
  );
}
