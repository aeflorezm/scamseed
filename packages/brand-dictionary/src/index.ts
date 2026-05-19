export type BrandProfile = {
  id: string;
  name: string;
  countries: string[];
  category: "bank" | "wallet" | "payment" | "government" | "marketplace";
  officialDomains: string[];
  officialAppPackages: string[];
  aliases: string[];
  scamKeywords: string[];
};

export type BrandMatch = {
  brand: BrandProfile;
  matchedTerms: string[];
  officialDomainMatch: boolean;
};

const profiles: BrandProfile[] = [
  {
    id: "nequi",
    name: "Nequi",
    countries: ["CO"],
    category: "wallet",
    officialDomains: ["nequi.com.co"],
    officialAppPackages: ["com.nequi.MobileApp"],
    aliases: ["nequi"],
    scamKeywords: [
      "bono nequi",
      "premio nequi",
      "nequi oficial",
      "clave dinamica",
      "actualiza nequi",
      "desbloquea nequi"
    ]
  },
  {
    id: "daviplata",
    name: "Daviplata",
    countries: ["CO"],
    category: "wallet",
    officialDomains: ["daviplata.com"],
    officialAppPackages: ["com.davivienda.daviplataapp"],
    aliases: ["daviplata", "davi plata"],
    scamKeywords: [
      "bono daviplata",
      "premio daviplata",
      "daviplata oficial",
      "actualiza daviplata"
    ]
  },
  {
    id: "davivienda",
    name: "Davivienda",
    countries: ["CO"],
    category: "bank",
    officialDomains: ["davivienda.com"],
    officialAppPackages: [],
    aliases: ["davivienda", "banco davivienda"],
    scamKeywords: ["bono davivienda", "premio davivienda", "clave davivienda", "actualiza davivienda"]
  },
  {
    id: "banco-de-bogota",
    name: "Banco de Bogota",
    countries: ["CO"],
    category: "bank",
    officialDomains: ["bancodebogota.com", "bancodebogota.com.co"],
    officialAppPackages: [],
    aliases: ["banco de bogota", "bancodebogota"],
    scamKeywords: ["bono banco de bogota", "premio banco de bogota", "clave banco de bogota"]
  },
  {
    id: "bancolombia",
    name: "Bancolombia",
    countries: ["CO"],
    category: "bank",
    officialDomains: ["bancolombia.com", "grupobancolombia.com"],
    officialAppPackages: ["com.todo1.mobile"],
    aliases: ["bancolombia", "grupo bancolombia"],
    scamKeywords: [
      "seguridad bancolombia",
      "actualizacion bancolombia",
      "cuenta bloqueada bancolombia",
      "clave dinamica bancolombia"
    ]
  },
  {
    id: "bbva-colombia",
    name: "BBVA Colombia",
    countries: ["CO"],
    category: "bank",
    officialDomains: ["bbva.com.co"],
    officialAppPackages: [],
    aliases: ["bbva colombia"],
    scamKeywords: ["bono bbva", "premio bbva", "clave bbva", "actualiza bbva"]
  },
  {
    id: "av-villas",
    name: "Banco AV Villas",
    countries: ["CO"],
    category: "bank",
    officialDomains: ["avvillas.com.co"],
    officialAppPackages: [],
    aliases: ["av villas", "avvillas", "banco av villas"],
    scamKeywords: ["bono av villas", "premio av villas", "clave av villas"]
  },
  {
    id: "banco-popular-co",
    name: "Banco Popular Colombia",
    countries: ["CO"],
    category: "bank",
    officialDomains: ["bancopopular.com.co"],
    officialAppPackages: [],
    aliases: ["banco popular", "bancopopular"],
    scamKeywords: ["bono banco popular", "premio banco popular", "clave banco popular"]
  },
  {
    id: "scotiabank-colpatria",
    name: "Scotiabank Colpatria",
    countries: ["CO"],
    category: "bank",
    officialDomains: ["scotiabankcolpatria.com"],
    officialAppPackages: [],
    aliases: ["scotiabank colpatria", "colpatria"],
    scamKeywords: ["bono colpatria", "premio colpatria", "clave colpatria"]
  },
  {
    id: "movii",
    name: "MOVii",
    countries: ["CO"],
    category: "wallet",
    officialDomains: ["movii.com.co"],
    officialAppPackages: [],
    aliases: ["movii"],
    scamKeywords: ["bono movii", "premio movii", "subsidio movii"]
  },
  {
    id: "runt",
    name: "RUNT",
    countries: ["CO"],
    category: "government",
    officialDomains: ["runt.gov.co"],
    officialAppPackages: [],
    aliases: ["runt"],
    scamKeywords: ["multa runt", "comparendo runt", "actualiza runt"]
  },
  {
    id: "mercado-pago",
    name: "Mercado Pago",
    countries: ["AR", "BR", "CL", "CO", "MX", "PE", "UY"],
    category: "payment",
    officialDomains: ["mercadopago.com", "mercadolibre.com"],
    officialAppPackages: ["com.mercadopago.wallet"],
    aliases: ["mercado pago", "mercadopago", "mpago"],
    scamKeywords: [
      "cuenta suspendida mercado pago",
      "verifica mercado pago",
      "premio mercado pago"
    ]
  },
  {
    id: "nubank",
    name: "Nubank",
    countries: ["BR", "CO", "MX"],
    category: "bank",
    officialDomains: ["nubank.com.br", "nubank.com.co", "nu.com.mx"],
    officialAppPackages: ["com.nu.production"],
    aliases: ["nubank", "nu bank", "nu"],
    scamKeywords: ["premio nubank", "tarjeta nu", "verifica nubank"]
  },
  {
    id: "itau",
    name: "Itau",
    countries: ["BR"],
    category: "bank",
    officialDomains: ["itau.com.br"],
    officialAppPackages: [],
    aliases: ["itau", "itau unibanco"],
    scamKeywords: ["pix itau", "premio itau", "conta bloqueada itau"]
  },
  {
    id: "bradesco",
    name: "Bradesco",
    countries: ["BR"],
    category: "bank",
    officialDomains: ["bradesco.com.br"],
    officialAppPackages: [],
    aliases: ["bradesco", "banco bradesco"],
    scamKeywords: ["pix bradesco", "premio bradesco", "conta bloqueada bradesco"]
  },
  {
    id: "banco-do-brasil",
    name: "Banco do Brasil",
    countries: ["BR"],
    category: "bank",
    officialDomains: ["bb.com.br"],
    officialAppPackages: [],
    aliases: ["banco do brasil", "bb brasil"],
    scamKeywords: ["pix banco do brasil", "premio banco do brasil", "conta bloqueada bb"]
  },
  {
    id: "caixa",
    name: "Caixa",
    countries: ["BR"],
    category: "bank",
    officialDomains: ["caixa.gov.br"],
    officialAppPackages: [],
    aliases: ["caixa", "caixa economica"],
    scamKeywords: ["pix caixa", "auxilio caixa", "premio caixa", "conta bloqueada caixa"]
  },
  {
    id: "santander-br",
    name: "Santander Brasil",
    countries: ["BR"],
    category: "bank",
    officialDomains: ["santander.com.br"],
    officialAppPackages: [],
    aliases: ["santander brasil"],
    scamKeywords: ["pix santander", "premio santander", "conta bloqueada santander"]
  },
  {
    id: "inter-br",
    name: "Inter",
    countries: ["BR"],
    category: "bank",
    officialDomains: ["inter.co", "bancointer.com.br"],
    officialAppPackages: [],
    aliases: ["banco inter"],
    scamKeywords: ["pix inter", "premio inter", "conta bloqueada inter"]
  },
  {
    id: "c6-bank",
    name: "C6 Bank",
    countries: ["BR"],
    category: "bank",
    officialDomains: ["c6bank.com.br"],
    officialAppPackages: [],
    aliases: ["c6 bank", "c6bank"],
    scamKeywords: ["pix c6", "premio c6", "conta bloqueada c6"]
  },
  {
    id: "picpay",
    name: "PicPay",
    countries: ["BR"],
    category: "wallet",
    officialDomains: ["picpay.com"],
    officialAppPackages: [],
    aliases: ["picpay", "pic pay"],
    scamKeywords: ["pix picpay", "premio picpay", "conta bloqueada picpay"]
  },
  {
    id: "bbva-mexico",
    name: "BBVA Mexico",
    countries: ["MX"],
    category: "bank",
    officialDomains: ["bbva.mx"],
    officialAppPackages: [],
    aliases: ["bbva mexico", "bbva bancomer", "bancomer"],
    scamKeywords: ["premio bbva", "clave bbva", "cuenta bloqueada bbva"]
  },
  {
    id: "banorte",
    name: "Banorte",
    countries: ["MX"],
    category: "bank",
    officialDomains: ["banorte.com"],
    officialAppPackages: [],
    aliases: ["banorte", "banco mercantil del norte"],
    scamKeywords: ["premio banorte", "clave banorte", "cuenta bloqueada banorte"]
  },
  {
    id: "santander-mx",
    name: "Santander Mexico",
    countries: ["MX"],
    category: "bank",
    officialDomains: ["santander.com.mx"],
    officialAppPackages: [],
    aliases: ["santander mexico"],
    scamKeywords: ["premio santander", "clave santander", "cuenta bloqueada santander"]
  },
  {
    id: "banamex",
    name: "Banamex",
    countries: ["MX"],
    category: "bank",
    officialDomains: ["banamex.com", "citibanamex.com.mx"],
    officialAppPackages: [],
    aliases: ["banamex", "citibanamex", "citi banamex"],
    scamKeywords: ["premio banamex", "clave banamex", "cuenta bloqueada banamex"]
  },
  {
    id: "yape",
    name: "Yape",
    countries: ["PE"],
    category: "wallet",
    officialDomains: ["yape.com.pe"],
    officialAppPackages: ["com.bcp.innovacxion.yapeapp"],
    aliases: ["yape"],
    scamKeywords: ["bono yape", "premio yape", "verifica yape"]
  },
  {
    id: "bcp",
    name: "BCP",
    countries: ["PE"],
    category: "bank",
    officialDomains: ["viabcp.com"],
    officialAppPackages: [],
    aliases: ["bcp", "banco de credito del peru"],
    scamKeywords: ["bono bcp", "premio bcp", "clave bcp", "cuenta bloqueada bcp"]
  },
  {
    id: "interbank-pe",
    name: "Interbank",
    countries: ["PE"],
    category: "bank",
    officialDomains: ["interbank.pe"],
    officialAppPackages: [],
    aliases: ["interbank"],
    scamKeywords: ["bono interbank", "premio interbank", "clave interbank"]
  },
  {
    id: "bancoestado",
    name: "BancoEstado",
    countries: ["CL"],
    category: "bank",
    officialDomains: ["bancoestado.cl"],
    officialAppPackages: [],
    aliases: ["bancoestado", "banco estado", "cuentarut", "cuenta rut"],
    scamKeywords: ["bono bancoestado", "premio bancoestado", "clave bancoestado"]
  },
  {
    id: "modo",
    name: "MODO",
    countries: ["AR"],
    category: "wallet",
    officialDomains: ["modo.com.ar"],
    officialAppPackages: [],
    aliases: ["modo"],
    scamKeywords: ["premio modo", "cuenta bloqueada modo", "verifica modo"]
  },
  {
    id: "pix",
    name: "Pix",
    countries: ["BR"],
    category: "payment",
    officialDomains: ["bcb.gov.br"],
    officialAppPackages: [],
    aliases: ["pix"],
    scamKeywords: ["pix premiado", "resgate pix", "pix bloqueado"]
  },
  {
    id: "dian",
    name: "DIAN",
    countries: ["CO"],
    category: "government",
    officialDomains: ["dian.gov.co"],
    officialAppPackages: [],
    aliases: ["dian"],
    scamKeywords: ["devolucion dian", "multa dian", "impuestos dian"]
  }
];

export function getBrandProfiles(): BrandProfile[] {
  return profiles;
}

export function findBrandMatches(input: string, hostname: string): BrandMatch[] {
  const haystack = normalize(`${hostname} ${input}`);

  return profiles
    .map((brand) => {
      const terms = [...brand.aliases, ...brand.scamKeywords];
      const matchedTerms = terms.filter((term) => haystack.includes(normalize(term)));
      const officialDomainMatch = brand.officialDomains.some((domain) =>
        hostname === domain || hostname.endsWith(`.${domain}`)
      );

      if (matchedTerms.length === 0 && !officialDomainMatch) return null;

      return {
        brand,
        matchedTerms,
        officialDomainMatch
      };
    })
    .filter((match): match is BrandMatch => Boolean(match));
}

export function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[\u0400-\u04FF\u0370-\u03FF]/g, (char) => confusableChars[char] ?? char)
    .replace(/[013457]/g, (char) => leetChars[char] ?? char)
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const leetChars: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t"
};

const confusableChars: Record<string, string> = {
  "\u0430": "a",
  "\u0410": "a",
  "\u0435": "e",
  "\u0415": "e",
  "\u043E": "o",
  "\u041E": "o",
  "\u0440": "p",
  "\u0420": "p",
  "\u0441": "c",
  "\u0421": "c",
  "\u0443": "y",
  "\u0423": "y",
  "\u0445": "x",
  "\u0425": "x",
  "\u0456": "i",
  "\u0406": "i",
  "\u0458": "j",
  "\u0408": "j",
  "\u0455": "s",
  "\u0405": "s",
  "\u03B1": "a",
  "\u0391": "a",
  "\u03B5": "e",
  "\u0395": "e",
  "\u03BF": "o",
  "\u039F": "o",
  "\u03C1": "p",
  "\u03A1": "p",
  "\u03C7": "x",
  "\u03A7": "x",
  "\u03BD": "v",
  "\u039D": "n",
  "\u03BC": "m",
  "\u039C": "m"
};
