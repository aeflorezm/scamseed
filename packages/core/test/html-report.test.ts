import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { findBrandMatches } from "@scamseed/brand-dictionary";
import { formatHtmlReport } from "../src/report/html.js";
import type { ScanReport } from "../src/types.js";

describe("formatHtmlReport", () => {
  it("renders a standalone HTML report with core scan sections", () => {
    const output = formatHtmlReport(makeReport());

    assert.match(output, /^<!doctype html>/);
    assert.match(output, /ScamSeed defensive OSINT report/);
    assert.match(output, /SUSPICIOUS/);
    assert.match(output, /48\/100/);
    assert.match(output, /Risk Signals/);
    assert.match(output, /Brand Hints/);
    assert.match(output, /Redirect Chain/);
    assert.match(output, /Certificate Transparency/);
  });

  it("escapes report-controlled values", () => {
    const output = formatHtmlReport(makeReport({
      hostname: "evil.example",
      signalTitle: "<script>alert(1)</script>"
    }));

    assert.doesNotMatch(output, /<script>alert\(1\)<\/script>/);
    assert.match(output, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  });
});

function makeReport(overrides: {
  hostname?: string;
  signalTitle?: string;
} = {}): ScanReport {
  const hostname = overrides.hostname ?? "nequi-bono.test";
  const signalTitle = overrides.signalTitle ?? "Mentions Nequi outside known official domains";

  return {
    scannedAt: "2026-05-18T00:00:00.000Z",
    target: {
      input: hostname,
      url: `https://${hostname}/`,
      hostname,
      unicodeHostname: hostname,
      hasUnicodeHostname: false,
      registrableDomain: hostname
    },
    redirects: [
      { url: "https://short.test/a", status: 302, location: `https://${hostname}/` },
      { url: `https://${hostname}/`, status: 200 }
    ],
    dns: {
      a: ["203.0.113.10"],
      aaaa: [],
      cname: [],
      ns: ["ns1.example.test"],
      mx: [],
      txt: [],
      errors: []
    },
    rdap: {
      domain: hostname,
      registrar: "Example Registrar",
      createdAt: "2026-05-01T00:00:00Z",
      expiresAt: "2027-05-01T00:00:00Z",
      statuses: ["active"],
      nameservers: ["ns1.example.test"],
      rawSource: "test"
    },
    certificateTransparency: {
      relatedNames: [{ name: `login.${hostname}` }]
    },
    brandMatches: findBrandMatches(`https://${hostname}`, hostname),
    risk: {
      score: 48,
      level: "suspicious",
      signals: [
        {
          id: "brand-lookalike",
          title: signalTitle,
          severity: "high",
          points: 30,
          evidence: { domain: hostname }
        }
      ]
    }
  };
}
