import type { RedirectHop } from "../types.js";

const userAgent = "ScamSeed/0.1 defensive-osint";
const timeoutMs = 8000;

export async function collectRedirects(startUrl: string, maxHops = 6): Promise<RedirectHop[]> {
  const hops: RedirectHop[] = [];
  let current = startUrl;

  for (let index = 0; index < maxHops; index += 1) {
    try {
      const response = await fetchRedirectHeadFirst(current);

      const location = response.headers.get("location") ?? undefined;
      hops.push({ url: current, status: response.status, location });

      if (!location || response.status < 300 || response.status >= 400) break;
      current = new URL(location, current).toString();
    } catch (error) {
      hops.push({
        url: current,
        status: 0,
        location: error instanceof Error ? error.message : "request failed"
      });
      break;
    }
  }

  return hops;
}

async function fetchRedirectHeadFirst(url: string): Promise<Response> {
  const headResponse = await fetchWithTimeout(url, "HEAD");
  if (headResponse.status !== 405 && headResponse.status !== 501) return headResponse;
  return fetchWithTimeout(url, "GET");
}

async function fetchWithTimeout(url: string, method: "GET" | "HEAD"): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      method,
      redirect: "manual",
      signal: controller.signal,
      headers: {
        "user-agent": userAgent,
        ...(method === "GET" ? { range: "bytes=0-0" } : {})
      }
    });
  } finally {
    clearTimeout(timeout);
  }
}
