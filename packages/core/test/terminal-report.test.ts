import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { findBrandMatches } from "@scamseed/brand-dictionary";
import { formatTerminalReport } from "../src/report/terminal.js";
import type { ScanReport } from "../src/types.js";

describe("formatTerminalReport", () => {
  it("renders core scan sections and risk signals", () => {
    const report = makeReport();

    const output = formatTerminalReport(report);

    assert.match(output, /ScamSeed scan/);
    assert.match(output, /Risk:\s+SUSPICIOUS \(48\/100\)/);
    assert.match(output, /Mentions Nequi outside known official domains/);
    assert.match(output, /Brand hints/);
    assert.match(output, /Nequi \(outside official domains\)/);
    assert.match(output, /Certificate Transparency/);
    assert.match(output, /login\.nequi-bono\.test/);
  });
});

function makeReport(): ScanReport {
  return {
    scannedAt: "2026-05-18T00:00:00.000Z",
    target: {
      input: "nequi-bono.test",
      url: "https://nequi-bono.test/",
      hostname: "nequi-bono.test",
      unicodeHostname: "nequi-bono.test",
      hasUnicodeHostname: false,
      registrableDomain: "nequi-bono.test"
    },
    redirects: [
      { url: "https://short.test/a", status: 302, location: "https://nequi-bono.test/" },
      { url: "https://nequi-bono.test/", status: 200 }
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
      domain: "nequi-bono.test",
      registrar: "Example Registrar",
      createdAt: "2026-05-01T00:00:00Z",
      expiresAt: "2027-05-01T00:00:00Z",
      statuses: ["active"],
      nameservers: ["ns1.example.test"],
      rawSource: "test"
    },
    certificateTransparency: {
      relatedNames: [{ name: "login.nequi-bono.test" }]
    },
    brandMatches: findBrandMatches("https://nequi-bono.test", "nequi-bono.test"),
    risk: {
      score: 48,
      level: "suspicious",
      signals: [
        {
          id: "brand-lookalike",
          title: "Mentions Nequi outside known official domains",
          severity: "high",
          points: 30
        }
      ]
    }
  };
}
