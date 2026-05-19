import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { collectRdap } from "../src/collectors/rdap.js";

describe("collectRdap", () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it("uses IANA bootstrap endpoints and parses registrar, dates, statuses, and nameservers", async () => {
    const requested: string[] = [];
    mockFetch(async (input) => {
      const url = input.toString();
      requested.push(url);

      if (url === "https://data.iana.org/rdap/dns.json") {
        return jsonTextResponse({
          services: [[["co"], ["https://rdap.nic.co/"]]]
        });
      }

      assert.equal(url, "https://rdap.nic.co/domain/nequi.com.co");
      return jsonTextResponse({
        ldhName: "NEQUI.COM.CO",
        status: ["active"],
        events: [
          { eventAction: "registration", eventDate: "2015-01-01T00:00:00Z" },
          { eventAction: "expiration", eventDate: "2027-01-01T00:00:00Z" },
          { eventAction: "last changed", eventDate: "2026-01-01T00:00:00Z" }
        ],
        nameservers: [{ ldhName: "NS1.EXAMPLE.CO" }],
        entities: [
          {
            roles: ["registrar"],
            vcardArray: ["vcard", [["fn", {}, "text", "Example Registrar"]]]
          }
        ]
      });
    });

    const result = await collectRdap("nequi.com.co");

    assert.deepEqual(requested, [
      "https://data.iana.org/rdap/dns.json",
      "https://rdap.nic.co/domain/nequi.com.co"
    ]);
    assert.equal(result.domain, "nequi.com.co");
    assert.equal(result.registrar, "Example Registrar");
    assert.equal(result.createdAt, "2015-01-01T00:00:00Z");
    assert.equal(result.expiresAt, "2027-01-01T00:00:00Z");
    assert.equal(result.updatedAt, "2026-01-01T00:00:00Z");
    assert.deepEqual(result.statuses, ["active"]);
    assert.deepEqual(result.nameservers, ["NS1.EXAMPLE.CO"]);
  });

  it("falls back to rdap.org when IANA bootstrap fails", async () => {
    const requested: string[] = [];
    mockFetch(async (input) => {
      const url = input.toString();
      requested.push(url);

      if (url === "https://data.iana.org/rdap/dns.json") {
        throw new Error("network down");
      }

      assert.equal(url, "https://rdap.org/domain/example.test");
      return jsonTextResponse({ ldhName: "example.test", status: [], nameservers: [] });
    });

    const result = await collectRdap("example.test");

    assert.deepEqual(requested, [
      "https://data.iana.org/rdap/dns.json",
      "https://rdap.org/domain/example.test"
    ]);
    assert.equal(result.error, undefined);
    assert.equal(result.domain, "example.test");
  });

  it("returns an error for empty RDAP responses", async () => {
    mockFetch(async (input) => {
      if (input.toString() === "https://data.iana.org/rdap/dns.json") {
        return jsonTextResponse({ services: [[["test"], ["https://rdap.example/"]]] });
      }
      return textResponse("");
    });

    const result = await collectRdap("example.test");

    assert.equal(result.error, "RDAP returned an empty response");
  });
});

function mockFetch(handler: (input: string | URL) => Promise<Response>): void {
  mock.method(globalThis, "fetch", handler as typeof fetch);
}

function jsonTextResponse(value: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(value),
    json: async () => value
  } as unknown as Response;
}

function textResponse(value: string, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => value
  } as unknown as Response;
}

