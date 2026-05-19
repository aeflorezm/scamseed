import type { BrandMatch } from "@scamseed/brand-dictionary";

export type NormalizedTarget = {
  input: string;
  url: string;
  hostname: string;
  unicodeHostname: string;
  hasUnicodeHostname: boolean;
  registrableDomain: string;
};

export type RedirectHop = {
  url: string;
  status: number;
  location?: string;
};

export type DnsRecordSet = {
  a: string[];
  aaaa: string[];
  cname: string[];
  ns: string[];
  mx: string[];
  txt: string[];
  errors: string[];
};

export type RdapInfo = {
  domain: string;
  registrar?: string;
  createdAt?: string;
  expiresAt?: string;
  updatedAt?: string;
  statuses: string[];
  nameservers: string[];
  rawSource: string;
  error?: string;
};

export type CertificateName = {
  name: string;
  issuer?: string;
  notBefore?: string;
  notAfter?: string;
};

export type CtInfo = {
  relatedNames: CertificateName[];
  error?: string;
};

export type SignalSeverity = "info" | "low" | "medium" | "high";

export type RiskSignal = {
  id: string;
  title: string;
  severity: SignalSeverity;
  points: number;
  evidence?: Record<string, unknown>;
};

export type RiskLevel = "low" | "suspicious" | "high" | "confirmed";

export type RiskSummary = {
  score: number;
  level: RiskLevel;
  signals: RiskSignal[];
};

export type ScanReport = {
  scannedAt: string;
  target: NormalizedTarget;
  redirects: RedirectHop[];
  dns: DnsRecordSet;
  rdap: RdapInfo;
  certificateTransparency: CtInfo;
  brandMatches: BrandMatch[];
  risk: RiskSummary;
};
