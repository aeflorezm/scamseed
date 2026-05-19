import type { NormalizedTarget } from "../types.js";
import { domainToASCII, domainToUnicode } from "node:url";

const multiPartSuffixes = [
  "com.co",
  "com.mx",
  "com.br",
  "com.ar",
  "com.pe",
  "com.cl",
  "com.ec",
  "com.uy",
  "com.py",
  "com.bo",
  "com.ve",
  "com.do",
  "gov.co",
  "gob.co",
  "gov.br",
  "gob.mx",
  "gov.pe",
  "gob.pe",
  "gov.cl",
  "gob.cl"
];

export function normalizeTarget(input: string): NormalizedTarget {
  const trimmed = input.trim();
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const url = new URL(withScheme);
  const hostname = domainToASCII(url.hostname).toLowerCase().replace(/\.$/, "");
  const unicodeHostname = domainToUnicode(hostname).toLowerCase().replace(/\.$/, "");

  return {
    input: trimmed,
    url: url.toString(),
    hostname,
    unicodeHostname,
    hasUnicodeHostname: hostname !== unicodeHostname || /[^\x00-\x7F]/.test(unicodeHostname),
    registrableDomain: extractRegistrableDomain(hostname)
  };
}

export function extractRegistrableDomain(hostname: string): string {
  const parts = hostname.split(".").filter(Boolean);
  if (parts.length <= 2) return hostname;

  for (const suffix of multiPartSuffixes) {
    if (hostname.endsWith(`.${suffix}`)) {
      const suffixParts = suffix.split(".");
      const domainParts = parts.slice(-(suffixParts.length + 1));
      return domainParts.join(".");
    }
  }

  return parts.slice(-2).join(".");
}
