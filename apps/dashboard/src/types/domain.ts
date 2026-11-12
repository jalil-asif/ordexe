/** Mirrors `StoreDomainView` in ordexe-api (domains module). */
export const DOMAIN_STATUS = {
  PENDING: "pending",
  ACTIVE: "active",
  SUSPENDED: "suspended",
  FAILED: "failed",
} as const;

export type DomainStatus = (typeof DOMAIN_STATUS)[keyof typeof DOMAIN_STATUS];

export const DOMAIN_STATUS_LABELS: Record<DomainStatus, string> = {
  pending: "Waiting for DNS",
  active: "Connected",
  suspended: "Suspended",
  failed: "Not verified",
};

export const DOMAIN_STATUS_COLORS: Record<
  DomainStatus,
  "warning" | "success" | "secondary" | "destructive"
> = {
  pending: "warning",
  active: "success",
  suspended: "secondary",
  failed: "destructive",
};

export interface DnsRecordInstruction {
  type: "CNAME" | "TXT";
  /** Host/name field at the DNS provider ("www", "@", "_ordexe-verification.www"). */
  name: string;
  value: string;
  purpose: "routing" | "ownership";
}

export interface DnsCheck {
  status: "ok" | "missing" | "wrong";
  found: string[];
}

export interface StoreDomain {
  id: number;
  publicId: string;
  hostname: string;
  status: DomainStatus;
  isPrimary: boolean;
  isApex: boolean;
  sslStatus: string | null;
  lastCheckedAt: string | null;
  verifiedAt: string | null;
  lastError: string | null;
  createdAt: string;
  records: DnsRecordInstruction[];
  dns: DnsCheck | null;
}
