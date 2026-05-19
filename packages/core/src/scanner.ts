import { findBrandMatches } from "@scamseed/brand-dictionary";
import { collectCertificateTransparency } from "./collectors/certificate-transparency.js";
import { collectDns } from "./collectors/dns.js";
import { collectRdap } from "./collectors/rdap.js";
import { collectRedirects } from "./collectors/redirects.js";
import { normalizeTarget } from "./collectors/target.js";
import { scoreReport } from "./scoring/risk.js";
import type { CtInfo, DnsRecordSet, RdapInfo, RedirectHop, ScanReport } from "./types.js";

export type ScanOptions = {
  maxRedirects?: number;
  collectors?: Partial<ScanCollectors>;
};

export type ScanCollectors = {
  redirects: (url: string, maxHops?: number) => Promise<RedirectHop[]>;
  dns: (domain: string) => Promise<DnsRecordSet>;
  rdap: (domain: string) => Promise<RdapInfo>;
  certificateTransparency: (domain: string) => Promise<CtInfo>;
};

export async function scanTarget(input: string, options: ScanOptions = {}): Promise<ScanReport> {
  const target = normalizeTarget(input);
  const collectors: ScanCollectors = {
    redirects: collectRedirects,
    dns: collectDns,
    rdap: collectRdap,
    certificateTransparency: collectCertificateTransparency,
    ...options.collectors
  };

  const [redirects, dns, rdap, certificateTransparency] = await Promise.all([
    collectors.redirects(target.url, options.maxRedirects),
    collectors.dns(target.registrableDomain),
    collectors.rdap(target.registrableDomain),
    collectors.certificateTransparency(target.registrableDomain)
  ]);

  const redirectText = redirects.map((hop) => `${hop.url} ${hop.location ?? ""}`).join(" ");
  const brandMatches = findBrandMatches(
    `${target.input} ${target.url} ${target.hostname} ${target.unicodeHostname} ${redirectText}`,
    target.hostname
  );

  const partial = {
    scannedAt: new Date().toISOString(),
    target,
    redirects,
    dns,
    rdap,
    certificateTransparency,
    brandMatches
  };

  const risk = scoreReport(partial);

  return {
    ...partial,
    risk
  };
}
