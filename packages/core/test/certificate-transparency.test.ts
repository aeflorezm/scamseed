import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { collectCertificateTransparency } from "../src/collectors/certificate-transparency.js";

describe("collectCertificateTransparency", () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it("deduplicates names, strips wildcards, and respects the limit", async () => {
    mockFetch(async () => jsonResponse([
      {
        name_value: "*.nequi-bono.test\nlogin.nequi-bono.test",
        issuer_name: "Test CA",
        not_before: "2026-01-01T00:00:00",
        not_after: "2026-04-01T00:00:00"
      },
      {
        name_value: "login.nequi-bono.test\npay.nequi-bono.test",
        issuer_name: "Test CA 2"
      }
    ]));

    const result = await collectCertificateTransparency("nequi-bono.test", 2);

    assert.deepEqual(result.relatedNames.map((entry) => entry.name), [
      "nequi-bono.test",
      "login.nequi-bono.test"
    ]);
    assert.equal(result.relatedNames[0]?.issuer, "Test CA");
    assert.equal(result.error, undefined);
  });

  it("returns a clear error for non-ok responses", async () => {
    mockFetch(async () => ({ ok: false, status: 502 } as Response));

    const result = await collectCertificateTransparency("nequi-bono.test");

    assert.deepEqual(result.relatedNames, []);
    assert.equal(result.error, "crt.sh returned HTTP 502");
  });
});

function mockFetch(handler: (input: string | URL) => Promise<Response>): void {
  mock.method(globalThis, "fetch", handler as typeof fetch);
}

function jsonResponse(value: unknown): Response {
  return {
    ok: true,
    status: 200,
    json: async () => value
  } as unknown as Response;
}

