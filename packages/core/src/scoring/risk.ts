import type { RiskLevel, RiskSignal, RiskSummary, ScanReport } from "../types.js";
import { extractRegistrableDomain } from "../collectors/target.js";

const suspiciousTlds = new Set([
  "bond",
  "cfd",
  "click",
  "cyou",
  "icu",
  "live",
  "monster",
  "mov",
  "quest",
  "sbs",
  "site",
  "top",
  "work",
  "xyz",
  "zip"
]);
const knownShortenerDomains = new Set([
  "bit.ly",
  "buff.ly",
  "cutt.ly",
  "dub.sh",
  "goo.gl",
  "is.gd",
  "lnk.bio",
  "ow.ly",
  "rebrand.ly",
  "shorturl.at",
  "t.co",
  "tiny.cc",
  "tinyurl.com",
  "trib.al",
  "v.gd",
  "wa.link"
]);
const suspiciousWords = [
  "bono",
  "premio",
  "sorteo",
  "regalo",
  "subsidio",
  "devolucion",
  "clave",
  "dinamica",
  "verifica",
  "verificacion",
  "actualiza",
  "bloqueada",
  "bloqueado",
  "suspendida",
  "suspendido",
  "seguridad",
  "desbloqueo",
  "login"
];

export function scoreReport(report: Omit<ScanReport, "risk">): RiskSummary {
  const signals: RiskSignal[] = [];
  const hostText = `${report.target.hostname} ${report.target.url}`.toLowerCase();
  const knownOfficialDomain = report.brandMatches.some((match) => match.officialDomainMatch);
  const brandMatchesOutsideOfficialDomains = report.brandMatches.filter(
    (match) => !match.officialDomainMatch && match.matchedTerms.length > 0
  );

  for (const match of brandMatchesOutsideOfficialDomains) {
    signals.push({
      id: "brand-lookalike",
      title: `Mentions ${match.brand.name} outside known official domains`,
      severity: "high",
      points: 30,
      evidence: {
        brand: match.brand.name,
        matchedTerms: match.matchedTerms,
        officialDomains: match.brand.officialDomains
      }
    });
  }

  if (brandMatchesOutsideOfficialDomains.length > 0 && report.target.hasUnicodeHostname) {
    signals.push({
      id: "idn-homograph",
      title: "Uses internationalized hostname characters in a brand-like domain",
      severity: "high",
      points: 22,
      evidence: {
        hostname: report.target.hostname,
        unicodeHostname: report.target.unicodeHostname,
        brands: brandMatchesOutsideOfficialDomains.map((match) => match.brand.name)
      }
    });
  }

  const shorteners = findShorteners(report);
  if (shorteners.length > 0) {
    signals.push({
      id: "url-shortener",
      title: "Uses a known URL shortener before the final destination",
      severity: "medium",
      points: 10,
      evidence: { domains: shorteners }
    });
  }

  const matchedSuspiciousWords = suspiciousWords.filter((word) => hostText.includes(word));
  if (matchedSuspiciousWords.length > 0) {
    signals.push({
      id: "scam-language",
      title: "Contains common scam campaign language",
      severity: "medium",
      points: 18,
      evidence: { words: matchedSuspiciousWords }
    });
  }

  const tld = report.target.registrableDomain.split(".").at(-1);
  if (tld && suspiciousTlds.has(tld)) {
    signals.push({
      id: "high-abuse-tld",
      title: `Uses high-abuse or disposable-looking TLD .${tld}`,
      severity: "medium",
      points: 12,
      evidence: { tld }
    });
  }

  if (report.rdap.createdAt) {
    const ageDays = ageInDays(report.rdap.createdAt);
    if (ageDays !== undefined && ageDays <= 30) {
      signals.push({
        id: "new-domain",
        title: "Domain was registered recently",
        severity: "high",
        points: 25,
        evidence: { createdAt: report.rdap.createdAt, ageDays }
      });
    } else if (ageDays !== undefined && ageDays <= 90) {
      signals.push({
        id: "young-domain",
        title: "Domain is relatively new",
        severity: "medium",
        points: 14,
        evidence: { createdAt: report.rdap.createdAt, ageDays }
      });
    }
  }

  if (report.redirects.length > 2) {
    signals.push({
      id: "redirect-chain",
      title: "Uses a multi-hop redirect chain",
      severity: "low",
      points: 8,
      evidence: { hops: report.redirects.length }
    });
  }

  if (!knownOfficialDomain && report.certificateTransparency.relatedNames.length >= 10) {
    signals.push({
      id: "ct-cluster",
      title: "Certificate Transparency shows a larger related-name cluster",
      severity: "low",
      points: 8,
      evidence: { relatedNames: report.certificateTransparency.relatedNames.length }
    });
  }

  if (report.dns.a.length === 0 && report.dns.aaaa.length === 0 && report.dns.cname.length === 0) {
    signals.push({
      id: "no-address-records",
      title: "No address records resolved during scan",
      severity: "info",
      points: 0,
      evidence: { errors: report.dns.errors.slice(0, 3) }
    });
  }

  const score = Math.min(100, signals.reduce((total, signal) => total + signal.points, 0));

  return {
    score,
    level: riskLevel(score, signals),
    signals
  };
}

function riskLevel(score: number, signals: RiskSignal[]): RiskLevel {
  if (score >= 65) return "high";
  if (score >= 25) return "suspicious";
  return "low";
}

function findShorteners(report: Omit<ScanReport, "risk">): string[] {
  const domains = new Set<string>();
  addUrlDomain(domains, report.target.url);

  for (const hop of report.redirects) {
    addUrlDomain(domains, hop.url);
    if (hop.location) {
      try {
        addUrlDomain(domains, new URL(hop.location, hop.url).toString());
      } catch {
        // Ignore malformed Location headers; collectors preserve the raw value for reports.
      }
    }
  }

  return [...domains].filter((domain) => knownShortenerDomains.has(domain));
}

function addUrlDomain(domains: Set<string>, value: string): void {
  try {
    const hostname = new URL(value).hostname.toLowerCase().replace(/\.$/, "");
    domains.add(extractRegistrableDomain(hostname));
  } catch {
    // Non-URL evidence is not useful for shortener scoring.
  }
}

function ageInDays(value: string): number | undefined {
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) return undefined;
  return Math.max(0, Math.floor((Date.now() - timestamp) / 86_400_000));
}
