import type { Metadata } from "next";
import { Geist_Mono, Inter, DM_Sans } from "next/font/google";
import "./globals.css";
import { cn } from "@ordexe/ui/lib/utils";
import { Toaster } from "@ordexe/ui/components/sonner";
import { TooltipProvider } from "@ordexe/ui/components/tooltip";
import { QueryProvider } from "@/providers/query.provider";

// Same font variables as the dashboard; the theme in @ordexe/ui uses them.
const dmSansHeading = DM_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
});

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

// Each store's layout sets its own title, canonical URL and preview.
export const metadata: Metadata = {
  title: "Store",
  icons: { icon: "/favicon.ico" },
  // TEMPORARY, until launch (with the header in next.config.ts): delete this line to go live.
  robots: { index: false, follow: false },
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
        <QueryProvider>
          <TooltipProvider>{children}</TooltipProvider>
          <Toaster />
        </QueryProvider>
      </body>
    </html>
  );
}
