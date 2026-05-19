import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { extractRegistrableDomain, normalizeTarget } from "../src/collectors/target.js";

describe("target normalization", () => {
  it("adds https to bare domains", () => {
    const target = normalizeTarget("nequi.com.co");

    assert.equal(target.url, "https://nequi.com.co/");
    assert.equal(target.hostname, "nequi.com.co");
    assert.equal(target.unicodeHostname, "nequi.com.co");
    assert.equal(target.hasUnicodeHostname, false);
    assert.equal(target.registrableDomain, "nequi.com.co");
  });

  it("handles common LatAm multipart suffixes", () => {
    assert.equal(extractRegistrableDomain("login.nequi.com.co"), "nequi.com.co");
    assert.equal(extractRegistrableDomain("www.bbva.com.mx"), "bbva.com.mx");
    assert.equal(extractRegistrableDomain("www.gov.co"), "www.gov.co");
    assert.equal(extractRegistrableDomain("sub.domain.example.com"), "example.com");
  });

  it("keeps unicode hostname evidence while normalizing the ascii hostname", () => {
    const target = normalizeTarget("https://b\u0430ncolombia.com");

    assert.equal(target.hostname.startsWith("xn--"), true);
    assert.equal(target.unicodeHostname, "b\u0430ncolombia.com");
    assert.equal(target.hasUnicodeHostname, true);
  });
});
