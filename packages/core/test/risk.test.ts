import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { findBrandMatches } from "@scamseed/brand-dictionary";
import { scoreReport } from "../src/scoring/risk.js";
import type { ScanReport } from "../src/types.js";

describe("risk scoring", () => {
  it("does not penalize official domains for large CT clusters", () => {
    const report = makeReport({
      hostname: "nequi.com.co",
      registrableDomain: "nequi.com.co",
      brandText: "https://nequi.com.co",
      ctNames: 42
    });

    const risk = scoreReport(report);

    assert.equal(risk.score, 0);
    assert.equal(risk.level, "low");
  });

  it("flags lookalike brand language outside official domains", () => {
    const report = makeReport({
      hostname: "nequi-bono-co.example",
      registrableDomain: "nequi-bono-co.example",
      brandText: "https://nequi-bono-co.example",
      ctNames: 0
    });

    const risk = scoreReport(report);

    assert.equal(risk.score, 48);
    assert.equal(risk.level, "suspicious");
    assert.ok(risk.signals.some((signal) => signal.id === "brand-lookalike"));
    assert.ok(risk.signals.some((signal) => signal.id === "scam-language"));
  });

  it("marks high risk when multiple strong signals combine", () => {
    const recentDate = new Date(Date.now() - 3 * 86_400_000).toISOString();
    const report = makeReport({
      hostname: "nequi-bono.click",
      registrableDomain: "nequi-bono.click",
      brandText: "https://nequi-bono.click",
      ctNames: 12,
      createdAt: recentDate,
      redirects: 3
    });

    const risk = scoreReport(report);

    assert.equal(risk.level, "high");
    assert.ok(risk.score >= 65);
  });

  it("adds a shortener signal when the scan starts from a known URL shortener", () => {
    const report = makeReport({
      hostname: "bit.ly",
      registrableDomain: "bit.ly",
      brandText: "https://bit.ly/nequi-bono",
      ctNames: 0,
      redirects: 2
    });

    const risk = scoreReport(report);

    assert.ok(risk.signals.some((signal) => signal.id === "url-shortener"));
  });

  it("adds homograph evidence for unicode brand lookalikes", () => {
    const report = makeReport({
      hostname: "xn--bncolombia-qbh.com",
      unicodeHostname: "b\u0430ncolombia.com",
      hasUnicodeHostname: true,
      registrableDomain: "xn--bncolombia-qbh.com",
      brandText: "https://b\u0430ncolombia.com",
      ctNames: 0
    });

    const risk = scoreReport(report);

    assert.ok(risk.signals.some((signal) => signal.id === "brand-lookalike"));
    assert.ok(risk.signals.some((signal) => signal.id === "idn-homograph"));
  });
});

function makeReport(input: {
  hostname: string;
  unicodeHostname?: string;
  hasUnicodeHostname?: boolean;
  registrableDomain: string;
  brandText: string;
  ctNames: number;
  createdAt?: string;
  redirects?: number;
}): Omit<ScanReport, "risk"> {
  return {
    scannedAt: "2026-05-18T00:00:00.000Z",
    target: {
      input: input.hostname,
      url: `https://${input.hostname}/`,
      hostname: input.hostname,
      unicodeHostname: input.unicodeHostname ?? input.hostname,
      hasUnicodeHostname: input.hasUnicodeHostname ?? false,
      registrableDomain: input.registrableDomain
    },
    redirects: Array.from({ length: input.redirects ?? 1 }, (_, index) => ({
      url: `https://${input.hostname}/${index}`,
      status: index + 1 === (input.redirects ?? 1) ? 200 : 302
    })),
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
      domain: input.registrableDomain,
      createdAt: input.createdAt,
      statuses: [],
      nameservers: [],
      rawSource: "test"
    },
    certificateTransparency: {
      relatedNames: Array.from({ length: input.ctNames }, (_, index) => ({
        name: `host-${index}.${input.registrableDomain}`
      }))
    },
    brandMatches: findBrandMatches(input.brandText, input.hostname)
  };
}
