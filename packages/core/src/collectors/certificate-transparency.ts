import type { CertificateName, CtInfo } from "../types.js";

type CrtShRecord = {
  issuer_name?: string;
  name_value?: string;
  not_before?: string;
  not_after?: string;
};

export async function collectCertificateTransparency(domain: string, limit = 50): Promise<CtInfo> {
  const url = new URL("https://crt.sh/");
  url.searchParams.set("q", `%.${domain}`);
  url.searchParams.set("output", "json");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        accept: "application/json",
        "user-agent": "ScamSeed/0.1 defensive-osint"
      }
    });

    if (!response.ok) {
      return { relatedNames: [], error: `crt.sh returned HTTP ${response.status}` };
    }

    const records = (await response.json()) as CrtShRecord[];
    const byName = new Map<string, CertificateName>();

    for (const record of records) {
      for (const name of splitNames(record.name_value)) {
        if (!byName.has(name)) {
          byName.set(name, {
            name,
            issuer: record.issuer_name,
            notBefore: record.not_before,
            notAfter: record.not_after
          });
        }
      }
      if (byName.size >= limit) break;
    }

    return { relatedNames: [...byName.values()].slice(0, limit) };
  } catch (error) {
    return {
      relatedNames: [],
      error: error instanceof Error && error.name === "AbortError"
        ? "Certificate Transparency lookup timed out"
        : error instanceof Error ? error.message : String(error)
    };
  } finally {
    clearTimeout(timeout);
  }
}

function splitNames(value: string | undefined): string[] {
  return [...new Set((value ?? "")
    .split(/\n+/)
    .map((name) => name.trim().toLowerCase().replace(/^\*\./, ""))
    .filter(Boolean))];
}
