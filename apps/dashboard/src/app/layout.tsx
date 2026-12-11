import type { Metadata } from "next";
import { Geist_Mono, Inter, DM_Sans } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import "./globals.css";
import { APP_URL } from "@ordexe/shared/lib/constants";
import { cn } from "@ordexe/ui/lib/utils";
import { Toaster } from "@ordexe/ui/components/sonner";
import { TooltipProvider } from "@ordexe/ui/components/tooltip";

import { QueryProvider } from "@/providers/query.provider";

const dmSansHeading = DM_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
});

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

const title = "Ordexe - Your online store, with orders on WhatsApp";
const description =
  "Launch a mobile-friendly online store in minutes, manage your catalog, and receive customer orders directly in your WhatsApp inbox, with no commissions or transaction fees.";
const previewImage = {
  url: "/images/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "Ordexe: your online store, with orders on WhatsApp",
};

// Store pages set their own openGraph, which replaces this one.
export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title,
  description,
  // TEMPORARY, until launch (with the header in next.config.ts): delete this line to go live.
  robots: { index: false, follow: false },
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    type: "website",
    siteName: "Ordexe",
    title,
    description,
    images: [previewImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [previewImage.url],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        fontMono.variable,
        "font-sans",
        inter.variable,
        dmSansHeading.variable,
      )}
    >
      <body className="min-h-full flex flex-col">
        <NextTopLoader color="var(--primary)" showSpinner={false} />
        <QueryProvider>
          <TooltipProvider>{children}</TooltipProvider>
          <Toaster />
        </QueryProvider>
      </body>
    </html>
  );
}
