# ScamSeed

**EN:** LatAm scam campaign intelligence from one suspicious link.

**ES:** Inteligencia antifraude LatAm desde un enlace sospechoso.

ScamSeed maps scam campaigns from one suspicious link. It correlates public infrastructure signals so people, researchers, journalists, CERTs, and financial teams can understand suspicious links without collecting credentials or private victim data.

ScamSeed mapea campañas de estafa a partir de un solo enlace sospechoso. Correlaciona señales públicas de infraestructura para ayudar a usuarios, investigadores, periodistas, CERTs y equipos financieros sin recolectar credenciales ni datos privados de víctimas.

It starts as an open-source CLI and core engine for defensive OSINT:

```bash
scamseed scan https://suspicious-domain.example
```

## v0.1 scope

- Normalize a URL or domain.
- Resolve redirects with a HEAD-first collector.
- Collect DNS records.
- Collect RDAP registration metadata.
- Query Certificate Transparency via crt.sh.
- Match LatAm financial brand hints across a 30+ profile seed dictionary.
- Flag known URL shorteners and IDN/homograph brand lookalikes.
- Generate confidence-scored signals.
- Print a terminal report, JSON, or standalone HTML report.

## What ScamSeed is not

ScamSeed does not collect credentials, clone phishing kits, bypass auth, scrape private groups, or attribute campaigns to real people. It only correlates public infrastructure and user-submitted indicators.

## Setup

```bash
nvm use
npm install
npm run verify
```

`npm run verify` is the local and CI quality gate: clean generated artifacts, typecheck all workspaces, build, and run tests.

## Run

```bash
npm run scan -- nequi-bono-co.example
npm --silent run scan -- https://nequi-bono-co.example --json > report.json
npm --silent run scan -- nequi-bono-co.example --html report.html
```

## Monorepo

```text
packages/brand-dictionary  LatAm brand profiles and match helpers
packages/core              scanner, collectors, scoring, reports
apps/cli                   scamseed command-line interface
```

The architecture keeps IO at the edges. Collectors are injected into the scanner for tests, scoring is deterministic and explainable, and brand matching lives in its own package so community PRs can expand LatAm coverage without touching the engine.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before adding brands, collectors, or scoring rules.

## Safety

Read [SECURITY.md](SECURITY.md) before adding collectors or publishing reports.

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md).

## Product strategy

- [docs/PRODUCT_STRATEGY.md](docs/PRODUCT_STRATEGY.md)
- [docs/OPEN_SOURCE_MODEL.md](docs/OPEN_SOURCE_MODEL.md)
- [docs/BUSINESS_MODEL.md](docs/BUSINESS_MODEL.md)
