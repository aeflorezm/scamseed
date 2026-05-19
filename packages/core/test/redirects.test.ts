import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { collectRedirects } from "../src/collectors/redirects.js";

describe("collectRedirects", () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it("follows manual redirects and resolves relative locations", async () => {
    const requested: string[] = [];
    mockFetch(async (input, init) => {
      const url = input.toString();
      requested.push(`${init?.method ?? "GET"} ${url}`);

      if (requested.length === 1) return redirectResponse(302, "/step-two");
      return redirectResponse(200);
    });

    const hops = await collectRedirects("https://short.test/a");

    assert.deepEqual(requested, [
      "HEAD https://short.test/a",
      "HEAD https://short.test/step-two"
    ]);
    assert.deepEqual(hops, [
      { url: "https://short.test/a", status: 302, location: "/step-two" },
      { url: "https://short.test/step-two", status: 200, location: undefined }
    ]);
  });

  it("stops at maxHops", async () => {
    mockFetch(async () => redirectResponse(302, "/next"));

    const hops = await collectRedirects("https://short.test/a", 2);

    assert.equal(hops.length, 2);
    assert.equal(hops.every((hop) => hop.status === 302), true);
  });

  it("records fetch failures without throwing", async () => {
    mockFetch(async () => {
      throw new Error("blocked");
    });

    const hops = await collectRedirects("https://short.test/a");

    assert.deepEqual(hops, [
      { url: "https://short.test/a", status: 0, location: "blocked" }
    ]);
  });

  it("falls back to ranged GET when HEAD is not supported", async () => {
    const methods: Array<string | undefined> = [];
    mockFetch(async (_input, init) => {
      methods.push(init?.method);
      return methods.length === 1 ? redirectResponse(405) : redirectResponse(200);
    });

    const hops = await collectRedirects("https://short.test/a");

    assert.deepEqual(methods, ["HEAD", "GET"]);
    assert.deepEqual(hops, [
      { url: "https://short.test/a", status: 200, location: undefined }
    ]);
  });
});

function mockFetch(handler: (input: string | URL, init?: RequestInit) => Promise<Response>): void {
  mock.method(globalThis, "fetch", handler as typeof fetch);
}

function redirectResponse(status: number, location?: string): Response {
  return {
    status,
    headers: {
      get(name: string) {
        return name.toLowerCase() === "location" ? location ?? null : null;
      }
    }
  } as unknown as Response;
}
