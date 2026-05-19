import { resolve4, resolve6, resolveCname, resolveMx, resolveNs, resolveTxt } from "node:dns/promises";
import type { DnsRecordSet } from "../types.js";

export async function collectDns(domain: string): Promise<DnsRecordSet> {
  const errors: string[] = [];
  const [a, aaaa, cname, ns, mx, txt] = await Promise.all([
    collect(() => resolve4(domain), errors, "A"),
    collect(() => resolve6(domain), errors, "AAAA"),
    collect(() => resolveCname(domain), errors, "CNAME"),
    collect(() => resolveNs(domain), errors, "NS"),
    collect(() => resolveMx(domain), errors, "MX"),
    collect(async () => (await resolveTxt(domain)).map((row) => row.join("")), errors, "TXT")
  ]);

  return {
    a,
    aaaa,
    cname,
    ns,
    mx: mx.map((record) => `${record.exchange} priority=${record.priority}`),
    txt,
    errors
  };
}

async function collect<T>(fn: () => Promise<T[]>, errors: string[], label: string): Promise<T[]> {
  try {
    return await fn();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    errors.push(`${label}: ${message}`);
    return [];
  }
}

