import type { BrandMatch } from "@scamseed/brand-dictionary";
import type { RiskSignal, ScanReport } from "../types.js";

export function formatHtmlReport(report: ScanReport): string {
  const title = `ScamSeed report - ${report.target.registrableDomain}`;
  const riskClass = `risk-${report.risk.level}`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #f6f7f9;
      --panel: #ffffff;
      --text: #14171f;
      --muted: #5d6678;
      --line: #d9dee8;
      --low: #137a46;
      --suspicious: #9a5b00;
      --high: #b42318;
      --confirmed: #7a271a;
      --chip: #eef2f7;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--text);
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      line-height: 1.45;
    }
    main {
      width: min(1040px, calc(100% - 32px));
      margin: 32px auto;
    }
    header, section {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 16px;
    }
    h1, h2, h3, p { margin-top: 0; }
    h1 { font-size: clamp(28px, 4vw, 42px); line-height: 1.05; margin-bottom: 10px; }
    h2 { font-size: 18px; margin-bottom: 12px; }
    h3 { font-size: 15px; margin-bottom: 8px; }
    .muted { color: var(--muted); }
    .summary {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 16px;
      align-items: start;
    }
    .risk-badge {
      min-width: 168px;
      border-radius: 8px;
      padding: 14px 16px;
      color: #fff;
      text-align: center;
      font-weight: 800;
    }
    .risk-low { background: var(--low); }
    .risk-suspicious { background: var(--suspicious); }
    .risk-high { background: var(--high); }
    .risk-confirmed { background: var(--confirmed); }
    .risk-score { display: block; font-size: 28px; line-height: 1; margin-top: 6px; }
    dl {
      display: grid;
      grid-template-columns: 150px minmax(0, 1fr);
      gap: 8px 14px;
      margin: 0;
    }
    dt { color: var(--muted); }
    dd { margin: 0; overflow-wrap: anywhere; }
    ul { padding-left: 18px; margin: 0; }
    li + li { margin-top: 8px; }
    code {
      background: var(--chip);
      border: 1px solid var(--line);
      border-radius: 6px;
      padding: 2px 5px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.92em;
      overflow-wrap: anywhere;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }
    .signal {
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 12px;
    }
    .signal-title {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      font-weight: 700;
    }
    .pill {
      display: inline-flex;
      align-items: center;
      border-radius: 999px;
      padding: 2px 8px;
      background: var(--chip);
      color: var(--muted);
      font-size: 12px;
      white-space: nowrap;
    }
    .table-wrap { overflow-x: auto; }
    table {
      width: 100%;
      border-collapse: collapse;
      min-width: 520px;
    }
    th, td {
      border-bottom: 1px solid var(--line);
      padding: 9px 8px;
      text-align: left;
      vertical-align: top;
      overflow-wrap: anywhere;
    }
    th { color: var(--muted); font-weight: 600; }
    footer {
      color: var(--muted);
      font-size: 13px;
      margin-top: 18px;
    }
    @media (max-width: 760px) {
      main { width: min(100% - 20px, 1040px); margin: 10px auto; }
      header, section { padding: 16px; }
      .summary, .grid, dl { grid-template-columns: 1fr; }
      .risk-badge { min-width: 0; }
    }
  </style>
</head>
<body>
  <main>
    <header class="summary">
      <div>
        <p class="muted">ScamSeed defensive OSINT report</p>
        <h1>${escapeHtml(report.target.registrableDomain)}</h1>
        <dl>
          <dt>Target</dt>
          <dd><code>${escapeHtml(report.target.url)}</code></dd>
          <dt>Hostname</dt>
          <dd><code>${escapeHtml(report.target.hostname)}</code></dd>
          ${report.target.hasUnicodeHostname ? `<dt>Unicode hostname</dt><dd><code>${escapeHtml(report.target.unicodeHostname)}</code></dd>` : ""}
          <dt>Scanned at</dt>
          <dd>${escapeHtml(report.scannedAt)}</dd>
        </dl>
      </div>
      <div class="risk-badge ${riskClass}">
        ${escapeHtml(report.risk.level.toUpperCase())}
        <span class="risk-score">${report.risk.score}/100</span>
      </div>
    </header>

    <section>
      <h2>Risk Signals</h2>
      ${renderSignals(report.risk.signals)}
    </section>

    <section class="grid">
      <div>
        <h2>Brand Hints</h2>
        ${renderBrandMatches(report.brandMatches)}
      </div>
      <div>
        <h2>Registration</h2>
        ${renderRdap(report)}
      </div>
    </section>

    <section>
      <h2>Redirect Chain</h2>
      ${renderRedirects(report)}
    </section>

    <section class="grid">
      <div>
        <h2>DNS</h2>
        ${renderDns(report)}
      </div>
      <div>
        <h2>Certificate Transparency</h2>
        ${renderCt(report)}
      </div>
    </section>

    <footer>
      ScamSeed correlates public infrastructure signals. This report does not attribute activity to a person and should be reviewed before publication.
    </footer>
  </main>
</body>
</html>`;
}

function renderSignals(signals: RiskSignal[]): string {
  if (signals.length === 0) {
    return `<p class="muted">No strong suspicious signals from v0.1 collectors.</p>`;
  }

  return `<div class="grid">${signals.map((signal) => `
    <article class="signal">
      <div class="signal-title">
        <span>${escapeHtml(signal.title)}</span>
        <span class="pill">${escapeHtml(signal.severity)} +${signal.points}</span>
      </div>
      ${signal.evidence ? `<pre><code>${escapeHtml(JSON.stringify(signal.evidence, null, 2))}</code></pre>` : ""}
    </article>`).join("")}</div>`;
}

function renderBrandMatches(matches: BrandMatch[]): string {
  if (matches.length === 0) return `<p class="muted">No LatAm brand hints matched.</p>`;

  return `<ul>${matches.map((match) => {
    const scope = match.officialDomainMatch ? "official domain" : "outside official domains";
    const terms = match.matchedTerms.length > 0 ? match.matchedTerms.join(", ") : "domain match";
    return `<li><strong>${escapeHtml(match.brand.name)}</strong> <span class="pill">${escapeHtml(scope)}</span><br><span class="muted">via ${escapeHtml(terms)}</span></li>`;
  }).join("")}</ul>`;
}

function renderRdap(report: ScanReport): string {
  if (report.rdap.error) {
    return `<p class="muted">RDAP error: ${escapeHtml(report.rdap.error)}</p>`;
  }

  return `<dl>
    <dt>Registrar</dt><dd>${escapeHtml(report.rdap.registrar ?? "unknown")}</dd>
    <dt>Created</dt><dd>${escapeHtml(report.rdap.createdAt ?? "unknown")}</dd>
    <dt>Expires</dt><dd>${escapeHtml(report.rdap.expiresAt ?? "unknown")}</dd>
    <dt>Status</dt><dd>${escapeHtml(report.rdap.statuses.join(", ") || "none")}</dd>
    <dt>Source</dt><dd><code>${escapeHtml(report.rdap.rawSource)}</code></dd>
  </dl>`;
}

function renderRedirects(report: ScanReport): string {
  if (report.redirects.length === 0) return `<p class="muted">No redirect hops recorded.</p>`;

  return `<div class="table-wrap"><table>
    <thead><tr><th>Status</th><th>URL</th><th>Location</th></tr></thead>
    <tbody>
      ${report.redirects.map((hop) => `<tr><td>${hop.status || "ERR"}</td><td><code>${escapeHtml(hop.url)}</code></td><td>${hop.location ? `<code>${escapeHtml(hop.location)}</code>` : "none"}</td></tr>`).join("")}
    </tbody>
  </table></div>`;
}

function renderDns(report: ScanReport): string {
  return `<dl>
    <dt>A</dt><dd>${renderList(report.dns.a)}</dd>
    <dt>AAAA</dt><dd>${renderList(report.dns.aaaa)}</dd>
    <dt>CNAME</dt><dd>${renderList(report.dns.cname)}</dd>
    <dt>NS</dt><dd>${renderList(report.dns.ns)}</dd>
    <dt>MX</dt><dd>${renderList(report.dns.mx)}</dd>
    <dt>Errors</dt><dd>${renderList(report.dns.errors.slice(0, 4))}</dd>
  </dl>`;
}

function renderCt(report: ScanReport): string {
  if (report.certificateTransparency.error) {
    return `<p class="muted">CT error: ${escapeHtml(report.certificateTransparency.error)}</p>`;
  }

  const names = report.certificateTransparency.relatedNames.slice(0, 12).map((entry) => entry.name);
  return `<p class="muted">${report.certificateTransparency.relatedNames.length} related names found.</p>${renderList(names)}`;
}

function renderList(items: string[]): string {
  if (items.length === 0) return "none";
  return items.map((item) => `<code>${escapeHtml(item)}</code>`).join(" ");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
