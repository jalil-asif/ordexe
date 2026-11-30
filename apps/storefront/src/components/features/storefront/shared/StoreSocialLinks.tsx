import type { SVGProps } from "react";
import { MessageCircle, Send } from "lucide-react";
import { whatsAppLink } from "@ordexe/shared/lib/whatsapp";

type Network = "whatsapp" | "telegram" | "instagram" | "facebook";

const NETWORKS: { key: Network; label: string }[] = [
  { key: "whatsapp", label: "WhatsApp" },
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "telegram", label: "Telegram" },
];

// Lucide no longer ships brand icons; these match its 24px stroke style.
function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function FacebookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

const ICONS: Record<Network, (props: SVGProps<SVGSVGElement>) => React.ReactNode> = {
  whatsapp: (props) => <MessageCircle {...props} />,
  telegram: (props) => <Send {...props} />,
  instagram: InstagramIcon,
  facebook: FacebookIcon,
};

/**
 * A link the merchant typed in Store settings, made safe and complete:
 * "facebook.com/shop" gains https://, a bare phone number in the WhatsApp
 * field becomes a wa.me link, and anything but http(s) is dropped.
 */
export function socialHref(network: Network, value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (network === "whatsapp" && /^\+?[\d\s()-]{6,}$/.test(trimmed)) {
    return whatsAppLink(trimmed);
  }
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const url = new URL(withScheme);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

interface StoreSocialLinksProps {
  communities?: Record<string, string> | null;
  storeName: string;
}

/** The store's social and community links, as a row of icons. */
export function StoreSocialLinks({ communities, storeName }: StoreSocialLinksProps) {
  const links = NETWORKS.flatMap(({ key, label }) => {
    const href = socialHref(key, communities?.[key]);
    return href ? [{ key, label, href }] : [];
  });
  if (links.length === 0) return null;

  return (
    <ul className="flex items-center justify-center gap-2" aria-label={`${storeName} on social media`}>
      {links.map(({ key, label, href }) => {
        const Icon = ICONS[key];
        return (
          <li key={key}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${storeName} on ${label}`}
              title={label}
              className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground hover:bg-subtle"
            >
              <Icon className="size-4" aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
