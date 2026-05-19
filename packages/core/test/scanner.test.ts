import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { scanTarget } from "../src/scanner.js";
import type { ScanOptions } from "../src/scanner.js";

describe("scanTarget", () => {
  it("returns low risk for a known official domain with mocked public collectors", async () => {
    const options = mockNetwork({
      redirects: [{ status: 200 }],
      rdapCreatedAt: "2020-01-01T00:00:00Z",
      ctNames: ["nequi.com.co", "www.nequi.com.co", "ayuda.nequi.com.co"]
    });

    const report = await scanTarget("nequi.com.co", options);

    assert.equal(report.target.registrableDomain, "nequi.com.co");
    assert.equal(report.risk.level, "low");
    assert.equal(report.risk.score, 0);
    assert.equal(report.brandMatches[0]?.officialDomainMatch, true);
  });

  it("returns suspicious risk for a Nequi lookalike", async () => {
    const options = mockNetwork({
      redirects: [{ status: 0 }],
      rdapCreatedAt: undefined,
      ctNames: []
    });

    const report = await scanTarget("nequi-bono-co.example", options);

    assert.equal(report.risk.level, "suspicious");
    assert.equal(report.risk.score, 48);
    assert.equal(report.brandMatches[0]?.officialDomainMatch, false);
  });
});

function mockNetwork(options: {
  redirects: { status: number; location?: string }[];
  rdapCreatedAt?: string;
  ctNames: string[];
}): ScanOptions {
  return {
    collectors: {
      redirects: async (url) => options.redirects.map((hop) => ({ url, ...hop })),
      dns: async () => ({
        a: ["203.0.113.10"],
        aaaa: [],
        cname: [],
        ns: ["ns1.example.test"],
        mx: [],
        txt: [],
        errors: []
      }),
      rdap: async (domain) => ({
        domain,
        createdAt: options.rdapCreatedAt,
        statuses: [],
        nameservers: [],
        rawSource: "test"
      }),
      certificateTransparency: async (domain) => ({
        relatedNames: options.ctNames.map((name) => ({
          name,
          issuer: "Test CA",
          notBefore: "2026-01-01T00:00:00",
          notAfter: "2026-04-01T00:00:00"
        })).concat(
          options.ctNames.length === 0
            ? []
            : [{
                name: `extra.${domain}`,
                issuer: "Test CA",
                notBefore: "2026-01-01T00:00:00",
                notAfter: "2026-04-01T00:00:00"
              }]
        )
      })
    }
  };
}
