# Open Source Model

## Can this be open source safely?

Yes, but the project needs a clear boundary.

Open source helps ScamSeed because:

- trust matters in anti-fraud tools
- researchers can audit the logic
- local brand dictionaries improve through community PRs
- CERTs and NGOs can self-host
- the public can see the tool is not collecting secrets

Attackers will learn some detection logic, but that is already true with most anti-abuse systems. The advantage comes from community reporting, fast updates, and private operational data that should not live in the public repo.

## Open-source layer

Publish:

- core scanner
- collectors for public data
- local CLI
- brand dictionary schema
- safe scoring categories
- report generator
- self-hostable demo
- sample data using fake or sanitized indicators
- safety policy

## Controlled layer

Do not publish raw operational data by default:

- live user reports
- reporter reputation scores
- phone-number abuse graph
- moderation queues
- internal false-positive decisions
- bank/telco partner submissions
- exact anti-abuse thresholds for spam/gaming prevention
- takedown workflow credentials

These can exist in the hosted service or private deployments.

## Public data rules

Public reports should show:

- confidence level
- evidence type
- timestamps
- infrastructure relationships
- redacted screenshots
- related public indicators when safe

Public reports should avoid:

- victim personal data
- unverified real-person attribution
- exact reporter metadata
- private complaint PDFs
- sensitive account or phone details beyond what is needed for warning

## Evasion concern

Do not hide basic detection rules. That creates false security.

Instead:

- keep the public engine honest and auditable
- rate-limit and moderate public submissions
- keep abuse-prevention thresholds server-side
- rely on multi-signal correlation, not one magic rule
- make reports decay over time
- preserve manual review for high-impact public labels

The product should not depend on attackers being ignorant. It should depend on the network seeing campaigns faster than attackers can rotate them.

## License stance

MIT is fine for the core.

If abuse becomes a problem, consider keeping:

- core under MIT
- hosted service under commercial terms
- live feeds under API terms
- brand dictionary under a permissive data license

