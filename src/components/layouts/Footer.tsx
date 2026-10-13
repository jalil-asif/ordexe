import Link from "next/link";
import Image from "next/image";
import { Separator } from "@/components/ui/separator";
import { NewsletterForm } from "@/components/layouts/NewsletterForm";

interface FooterLink {
  label: string;
  href: string;
}

interface FooterLinkGroup {
  title: string;
  links: FooterLink[];
}

const FOOTER_LINK_GROUPS: FooterLinkGroup[] = [
  {
    title: "Product",
    links: [
      { label: "Pricing", href: "/pricing" },
      { label: "Compare plans", href: "/pricing#compare-plans" },
      { label: "Sign in", href: "/signin" },
      { label: "Create your store", href: "/signup" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Contact us", href: "/contact" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Security", href: "/security" },
    ],
  },
];

const LEGAL_LINKS: FooterLink[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Security", href: "/security" },
];

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-[#18232c] text-slate-300 pt-14 pb-10 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center space-x-2.5">
              <Image
                src="/images/logo/logo.svg"
                className="h-8 w-auto"
                width={40}
                height={40}
                alt="Ordexe Logo"
                loading="eager"
              />
              <span className="text-xl font-semibold tracking-tight text-white">
                Ordexe
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400 max-w-xs">
              Launch your online store, accept local and card payments, and
              manage every order from one place.
            </p>
          </div>

          {/* Links */}
          {FOOTER_LINK_GROUPS.map((group) => (
            <nav
              key={group.title}
              aria-label={group.title}
              className="lg:col-span-2 space-y-4"
            >
              <h4 className="text-sm font-medium text-white tracking-wide">
                {group.title}
              </h4>
              <ul className="space-y-2.5 text-sm">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-slate-400 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* Newsletter */}
          <div className="md:col-span-2 lg:col-span-4 space-y-4">
            <h4 className="text-sm font-medium text-white tracking-wide">
              Stay in the loop
            </h4>
            <p className="text-sm text-slate-400">
              Get product updates and new feature announcements in your inbox.
            </p>
            <NewsletterForm />
          </div>
        </div>

        <Separator className="bg-slate-700/60 my-10" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span>© {currentYear} Ordexe. All rights reserved.</span>
          <div className="flex items-center gap-x-6">
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-slate-300 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
