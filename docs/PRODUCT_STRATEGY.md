# Product Strategy

## Product shape

ScamSeed should become three things at once:

- Open-source engine for public trust and researcher adoption.
- Consumer app for fast reporting, warnings, and distribution.
- B2B feed/SDK for banks, wallets, CERTs, telcos, and fraud teams.

The product is not just "is this link phishing?"

The stronger promise is:

```text
One suspicious link, phone number, QR, or screenshot -> risk score -> campaign context -> shareable warning.
```

## Core wedge

LatAm financial fraud often starts in social channels before malware, app hardening, or account compromise matter:

- WhatsApp links
- SMS
- phone calls
- short links
- fake QR payment codes
- fake support accounts
- Telegram distribution

ScamSeed should focus on the moment where normal people can still stop the attack.

## Consumer app

The mobile app should stay small and sharp.

Primary flows:

- Share a suspicious WhatsApp/SMS link into ScamSeed.
- Scan a QR code before paying.
- Report a phone number after a suspicious call.
- Upload a screenshot of a suspicious message.
- Share a plain-language warning back to family or group chats.

The app should not feel like an enterprise dashboard. It should answer:

```text
Should I trust this?
What should I do right now?
Can I warn someone else?
```

## Waze-style reporting

Crowdsourced reports are a strong product direction, but they need confidence levels.

Possible number states:

- `new`: one or few reports, low confidence
- `reported`: multiple unique devices reported similar behavior
- `evidence_submitted`: screenshots, message text, or formal complaint uploaded
- `community_correlated`: related to known links, brands, or campaigns
- `institution_verified`: reviewed by a bank, CERT, telco, or trusted moderator

Public copy must say:

```text
This number has been reported by users as suspicious.
```

Do not say:

```text
This number belongs to a scammer.
```

## Call-risk shield

This is likely the killer consumer feature, but it should be staged carefully.

### Level 1: Heads-up notification

Low Play Store risk.

When a user is in a suspicious call or a recently reported number calls:

- show a heads-up notification
- remind the user that banks never ask for codes, passwords, or remote approvals
- offer quick actions: report, mark legitimate, open safety guide

### Level 2: Call screening

Android supports a user-selected call screening role through `CallScreeningService`.

This can power:

- risky incoming number warnings
- call labeling
- optional blocking for high-confidence spam/fraud numbers

This must be opt-in and clearly disclosed.

### Level 3: Banking-app moment warning

This is the strongest idea, but also the most sensitive.

If a user is on a risky call and opens a protected banking/wallet app, ScamSeed/Jail Mode can warn:

```text
You are on a call while opening a banking app.
Your bank will never ask for passwords, codes, or remote approvals.
Hang up if someone is guiding you.
```

Implementation options, from safest to riskiest:

- notification + deep link to warning screen
- temporary Jail Mode network lock for protected apps, with user consent
- overlay warning with explicit permission
- bank SDK native warning inside the bank app

Best long-term path:

```text
Consumer warning proves demand -> banks integrate SDK -> warning becomes native inside banking apps.
```

## SDK for banks and wallets

The SDK should not need to see credentials or transaction details.

It can expose:

- active call risk
- current number risk class
- current link/session campaign risk
- short plain-language warning copy
- optional event callback for bank fraud telemetry

The bank app owns the final UX.

This is safer than an external overlay and easier for banks to trust.

## QR and camera

The camera feature should stay narrow:

- scan payment QR
- expand embedded URL or payment payload
- compare against official brand/payment rails
- flag newly seen or suspicious destinations

Avoid:

```text
scan anything and detect fraud
```

That is too broad and weakens the product.

## Hidden links and short links

This belongs in the core engine.

ScamSeed should:

- expand known shorteners
- preserve redirect chains
- analyze the final destination
- flag unknown or nested shorteners
- detect punycode and homograph-like domains
- defer JavaScript-only redirects to a sandboxed browser worker

The warning should be understandable:

```text
This link hides its final destination behind a shortener.
Final domain: example-risky-domain.test
```

## Product order

Build in this order:

1. OSS scanner and brand dictionary.
2. Short-link expansion and report HTML.
3. Public web demo.
4. Android share-sheet app.
5. Crowdsourced number/link reports.
6. Call-risk heads-up notifications.
7. QR scanner.
8. Call screening.
9. Jail Mode integration.
10. Bank SDK.

