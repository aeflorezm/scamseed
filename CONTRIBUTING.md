# Contributing to ScamSeed

ScamSeed is defensive tooling for identifying scam infrastructure from public signals. Contributions should improve user safety, reduce false positives, and keep the project useful for researchers, CERTs, journalists, and consumer protection teams.

## Local checks

Use Node 24:

```bash
nvm use
npm ci
npm run verify
```

`npm run verify` is the required quality gate. It cleans generated TypeScript artifacts, typechecks every workspace, builds the repo, and runs the test suite.

## Project boundaries

- `packages/brand-dictionary` owns LatAm brand profiles and matching helpers.
- `packages/core` owns target normalization, public collectors, scoring, and reports.
- `apps/cli` owns command-line argument handling and terminal output.
- `docs` owns strategy, roadmap, safety, and commercial model notes.

Keep features inside the smallest package that can own them. The core package should not depend on the CLI or hosted-product code.

## Adding or changing brands

Brand dictionary pull requests should include:

- Official domains only, verified from the organization's public site.
- Official app package names only when they can be verified from app-store listings or public documentation.
- Common aliases and scam phrases in Spanish or Portuguese when relevant.
- Tests that prove official domains stay low risk and suspicious lookalikes are flagged.

Do not add private customer data, scraped victim data, personal phone numbers, or unverified accusations.

## Adding collectors

Collectors must use public sources only and must fail soft. A broken upstream should produce an `error` field or empty result, not crash the scan.

Every collector needs tests for:

- Successful parsing.
- Upstream failure.
- Empty or malformed responses.
- Timeout or network error behavior when applicable.

## Scoring rules

Scoring must stay explainable. Every signal needs:

- A stable `id`.
- Human-readable `title`.
- Severity.
- Point value.
- Evidence that can be safely shown in a report.

Avoid black-box decisions in the OSS core. If a rule could create false positives against real people or small businesses, prefer lower severity and clearer copy.

## Safety language

Use careful wording in docs and UI:

- Say "reported as suspicious" instead of "is a scammer".
- Say "matches public infrastructure signals" instead of claiming attribution to a person.
- Attribute campaigns to infrastructure, not identities, unless an official authority has published that attribution.

ScamSeed must never collect credentials, bypass authentication, scrape private groups, clone phishing pages, or publish personal victim data.
