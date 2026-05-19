import type { RdapInfo } from "../types.js";

type RdapEvent = {
  eventAction?: string;
  eventDate?: string;
};

type RdapNameServer = {
  ldhName?: string;
  unicodeName?: string;
};

type RdapEntity = {
  roles?: string[];
  vcardArray?: unknown[];
};

type RdapResponse = {
  ldhName?: string;
  events?: RdapEvent[];
  status?: string[];
  nameservers?: RdapNameServer[];
  entities?: RdapEntity[];
  errorCode?: number;
  title?: string;
  description?: string[];
};

export async function collectRdap(domain: string): Promise<RdapInfo> {
  const endpoints = await rdapEndpointsForDomain(domain);
  let lastError = "No RDAP endpoint returned usable data";

  for (const endpoint of endpoints) {
    const result = await queryRdapEndpoint(domain, endpoint);
    if (!result.error) return result;
    lastError = result.error;
  }

  return {
    domain,
    statuses: [],
    nameservers: [],
    rawSource: endpoints.join(", "),
    error: lastError
  };
}

async function queryRdapEndpoint(domain: string, endpoint: string): Promise<RdapInfo> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(endpoint, {
      signal: controller.signal,
      headers: {
        accept: "application/rdap+json, application/json",
        "user-agent": "ScamSeed/0.1 defensive-osint"
      }
    });
    const body = await response.text();
    const data = parseRdapJson(body);

    if (!data) {
      return {
        domain,
        statuses: [],
        nameservers: [],
        rawSource: endpoint,
        error: body.trim() ? "RDAP returned a non-JSON response" : "RDAP returned an empty response"
      };
    }

    if (!response.ok || data.errorCode) {
      return {
        domain,
        statuses: [],
        nameservers: [],
        rawSource: endpoint,
        error: data.title ?? `RDAP returned HTTP ${response.status}`
      };
    }

    return {
      domain: data.ldhName?.toLowerCase() ?? domain,
      registrar: findRegistrar(data.entities),
      createdAt: findEvent(data.events, ["registration"]),
      expiresAt: findEvent(data.events, ["expiration", "expiry"]),
      updatedAt: findEvent(data.events, ["last changed", "last update", "last update of rdap database"]),
      statuses: data.status ?? [],
      nameservers: (data.nameservers ?? [])
        .map((ns) => ns.ldhName ?? ns.unicodeName)
        .filter((ns): ns is string => Boolean(ns)),
      rawSource: endpoint
    };
  } catch (error) {
    return {
      domain,
      statuses: [],
      nameservers: [],
      rawSource: endpoint,
      error: error instanceof Error ? error.message : String(error)
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function rdapEndpointsForDomain(domain: string): Promise<string[]> {
  const fallback = `https://rdap.org/domain/${encodeURIComponent(domain)}`;
  const tld = domain.split(".").at(-1);
  if (!tld) return [fallback];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch("https://data.iana.org/rdap/dns.json", {
      signal: controller.signal,
      headers: {
        accept: "application/json",
        "user-agent": "ScamSeed/0.1 defensive-osint"
      }
    });
    const data = (await response.json()) as {
      services?: [string[], string[]][];
    };
    const service = data.services?.find(([tlds]) => tlds.includes(tld));
    const urls = service?.[1] ?? [];
    const official = urls.map((baseUrl) => `${baseUrl.replace(/\/?$/, "/")}domain/${encodeURIComponent(domain)}`);
    return [...official, fallback];
  } catch {
    return [fallback];
  } finally {
    clearTimeout(timeout);
  }
}

function parseRdapJson(body: string): RdapResponse | undefined {
  try {
    return JSON.parse(body) as RdapResponse;
  } catch {
    return undefined;
  }
}

function findEvent(events: RdapEvent[] | undefined, names: string[]): string | undefined {
  const normalizedNames = names.map((name) => name.toLowerCase());
  return events?.find((event) => normalizedNames.includes(event.eventAction?.toLowerCase() ?? ""))?.eventDate;
}

function findRegistrar(entities: RdapEntity[] | undefined): string | undefined {
  const registrar = entities?.find((entity) => entity.roles?.includes("registrar"));
  const vcard = registrar?.vcardArray?.[1];
  if (!Array.isArray(vcard)) return undefined;

  const fn = vcard.find((entry) => Array.isArray(entry) && entry[0] === "fn");
  return Array.isArray(fn) && typeof fn[3] === "string" ? fn[3] : undefined;
}
