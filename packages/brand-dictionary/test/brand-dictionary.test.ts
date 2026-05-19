import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { findBrandMatches, getBrandProfiles, normalize } from "../src/index.js";

describe("brand dictionary", () => {
  it("normalizes accents, separators, and casing", () => {
    assert.equal(normalize("Clave_Dinámica   NEQUI"), "clave dinamica nequi");
  });

  it("normalizes common leetspeak and unicode confusables used in lookalikes", () => {
    assert.equal(normalize("bancol0mbia"), "bancolombia");
    assert.equal(normalize("b\u0430ncolombia"), "bancolombia");
  });

  it("marks known official domains as official matches", () => {
    const matches = findBrandMatches("https://www.nequi.com.co", "www.nequi.com.co");
    const nequi = matches.find((match) => match.brand.id === "nequi");

    assert.ok(nequi);
    assert.equal(nequi.officialDomainMatch, true);
  });

  it("matches brand terms outside official domains", () => {
    const matches = findBrandMatches("https://nequi-bono-co.example", "nequi-bono-co.example");
    const nequi = matches.find((match) => match.brand.id === "nequi");

    assert.ok(nequi);
    assert.equal(nequi.officialDomainMatch, false);
    assert.deepEqual(nequi.matchedTerms, ["nequi"]);
  });

  it("covers a broader LatAm seed dictionary", () => {
    assert.ok(getBrandProfiles().length >= 30);
  });

  it("does not flag one regional official domain as another regional brand", () => {
    const matches = findBrandMatches("https://www.santander.com.mx", "www.santander.com.mx");

    assert.equal(matches.some((match) => match.brand.id === "santander-mx" && match.officialDomainMatch), true);
    assert.equal(matches.some((match) => match.brand.id === "santander-br"), false);
  });
});
