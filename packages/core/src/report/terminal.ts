import type { ScanReport } from "../types.js";

export function formatTerminalReport(report: ScanReport): string {
  const lines: string[] = [];

  lines.push("ScamSeed scan");
  lines.push("=============");
  lines.push("");
  lines.push(`Target: ${report.target.url}`);
  lines.push(`Domain: ${report.target.registrableDomain}`);
  lines.push(`Risk:   ${report.risk.level.toUpperCase()} (${report.risk.score}/100)`);
  lines.push("");

  lines.push("Signals");
  if (report.risk.signals.length === 0) {
    lines.push("- No strong suspicious signals from v0.1 collectors.");
  } else {
    for (const signal of report.risk.signals) {
      lines.push(`- [${signal.severity}] ${signal.title} (+${signal.points})`);
    }
  }
  lines.push("");

  lines.push("Brand hints");
  if (report.brandMatches.length === 0) {
    lines.push("- none");
  } else {
    for (const match of report.brandMatches) {
      const scope = match.officialDomainMatch ? "official domain" : "outside official domains";
      lines.push(`- ${match.brand.name} (${scope}) via ${match.matchedTerms.join(", ") || "domain match"}`);
    }
  }
  lines.push("");

  lines.push("Redirects");
  for (const hop of report.redirects) {
    lines.push(`- ${hop.status || "ERR"} ${hop.url}${hop.location ? ` -> ${hop.location}` : ""}`);
  }
  lines.push("");

  lines.push("DNS");
  lines.push(`- A:     ${report.dns.a.join(", ") || "none"}`);
  lines.push(`- AAAA:  ${report.dns.aaaa.join(", ") || "none"}`);
  lines.push(`- CNAME: ${report.dns.cname.join(", ") || "none"}`);
  lines.push(`- NS:    ${report.dns.ns.join(", ") || "none"}`);
  lines.push("");

  lines.push("RDAP");
  if (report.rdap.error) {
    lines.push(`- error: ${report.rdap.error}`);
  } else {
    lines.push(`- registrar: ${report.rdap.registrar ?? "unknown"}`);
    lines.push(`- created:   ${report.rdap.createdAt ?? "unknown"}`);
    lines.push(`- expires:   ${report.rdap.expiresAt ?? "unknown"}`);
    lines.push(`- statuses:  ${report.rdap.statuses.join(", ") || "none"}`);
  }
  lines.push("");

  lines.push("Certificate Transparency");
  if (report.certificateTransparency.error) {
    lines.push(`- error: ${report.certificateTransparency.error}`);
  } else {
    const names = report.certificateTransparency.relatedNames.slice(0, 10);
    lines.push(`- related names: ${report.certificateTransparency.relatedNames.length}`);
    for (const certName of names) {
      lines.push(`  - ${certName.name}`);
    }
  }

  return lines.join("\n");
}

