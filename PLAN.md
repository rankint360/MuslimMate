# MuslimMate product and delivery plan

Baseline: 2026-11-27. This plan preserves the original product direction and reconciles it with the implemented beta. Update it when scope, sequence or acceptance criteria change; record the decision in RECORD_REGISTER.md. STATUS.md is the current implementation snapshot.

## Product

MuslimMate is a privacy-first Muslim marriage platform with global language support. Positioning: “Meaningful connections. Marriage in mind.” Build an original brand and experience rather than copying competitor content/design. Differentiate through clear marriage intentions, relocation/language preferences, controlled photos, reciprocal introductions and optional family participation in a later phase. Never claim religious certification, verified identity or guaranteed outcomes without supporting processes.

Start with one or two connected communities or city clusters rather than scattered global acquisition. The original UK-led diaspora/international corridor proposal is an unvalidated launch hypothesis. Choose geography using interviews, community density, operating requirements, support coverage and payment eligibility. Global-ready architecture does not imply every market is approved for launch.

## MVP scope and current architecture decision

Implemented: English/Arabic responsive web, member profiles/preferences, discovery, saved profiles, mutual interests/matches, authorized text messaging, privacy, private reviewed photos, blocking/reports, administrator moderation, export/deletion and email-specific platform invitations.

Initial planning suggested Next.js/TypeScript with Vercel and Supabase. The delivered beta instead uses a dependency-free HTML/CSS/JavaScript frontend embedded in a Cloudflare Worker, D1 for records, R2 for photos and Sites-provided ChatGPT identity. This reduces setup for the test release. Reassess the production stack after beta evidence; migration to the originally proposed stack is not an approved implementation commitment.

Keep native apps, paid messages, public feeds, AI compatibility percentages, livestreaming and virtual gifts out of the early release. No monetization is currently enabled.

## Member and moderator journeys

1. Invited adult signs in with the exact invited ChatGPT account.
2. Creates a profile, explicitly consents to matchmaking, sets preferences and optionally uploads a photo.
3. Owner reviews profile/photo, approves or requests changes with reasons. Profile edits trigger review again.
4. Approved member discovers eligible profiles and sends interests. Reciprocal interest creates a match and opens messaging.
5. Member controls photo sharing, discovery pause, blocking and reporting; can export or delete data.
6. Administrator reviews reports, records decisions, suspends accounts where needed and controls test-group access separately through Sites sharing.

Beta acceptance: two eligible approved testers can discover each other, return interest and exchange persistent messages; other users cannot read those messages or restricted photos. English and Arabic layouts must work on actual phones/browsers. Privacy controls must be verified end to end. Automated tests currently cover core authorization; live-group and visual QA are still outstanding.

## Privacy and operations

- Religious profile data needs a reviewed lawful processing basis and applicable sensitive-data condition for each launch market. Confirm consent and withdrawal design with counsel; evaluate impact-assessment requirements.
- Minimize data. Approximate city/country, no exact location, birth date or identity documents in the beta. No public search indexing of member profiles.
- Keep photos private, approved before sharing, and checked on every request. Photo access cannot prevent screenshots. Messages are access-controlled, not end-to-end encrypted.
- Separate platform sign-in from profile approval and admin permission. Do not grant testers editor/admin privileges by default.
- Before public launch: staffed moderation, report response policy, appeals, fraud controls, age assurance, security/legal review, recovery and incident procedures, and tested backups for both D1 and R2.
- Review consumer subscription, privacy, cross-border data-transfer, local matchmaking and tax requirements before opening a market. Do not assume a payment provider supports the category in every country.

## Languages

| Wave | Languages | Release gate |
|---|---|---|
| Beta | English, Arabic | Native review plus real LTR/RTL desktop/mobile QA |
| Next | Urdu, French, Bahasa Indonesia | Measured demand and support/moderation coverage |
| Expansion | Turkish, Bengali, Bahasa Melayu | Active communities and sustainable acquisition |
| Further | German and demand-led languages | Evidence justifies maintenance/support cost |

Use structured translations, Unicode, native directionality and locale-aware dates/numbers. Keep interface language, spoken languages, country and billing currency distinct. Add canonical country/language catalogs before broader expansion. Member-written content stays original; optional machine translation must be labeled and its processor/privacy implications reviewed.

## Build phases

| Phase | Original indicative timing | Deliverables/gate |
|---|---|---|
| Discovery | Weeks 1–2 | Interviews, target market, requirements and viable operating/payment path |
| Foundation | Weeks 3–4 | Brand, accessible bilingual flows, schema, identity and consent |
| Core MVP | Weeks 5–8 | Profiles, discovery, matches, chat, privacy and staff tools |
| Hardening | Weeks 9–10 | Authorization/media checks, recovery exercise, performance and billing sandbox if enabled |
| Invitation beta | Weeks 11–12 | Approved real testers, moderation workflow and useful connection evidence |
| Controlled paid release | Weeks 13–16 | Approved processor, billing lifecycle, refunds/cancellation, monitored releases |
| Expansion | Months 5–9 | More communities/languages based on safety, liquidity and economics |

These were planning ranges for two experienced developers plus part-time design/QA and an operations lead, not actual elapsed build times or delivery guarantees. The generated beta is implemented; its validation/operations gates remain. External approvals and recruiting may extend timing.

## Hosting and deployment

Retain existing Sites project identity, D1 DB and R2 BUCKET. Use append-only schema migrations, environment secrets for administration, exact-source version packaging and verified deployment results. Keep staging/local data separate from live data. Preserve invitation-only custom access unless the owner explicitly requests a change.

For future production operations: separate development/staging/production, least privilege, secrets management, automated checks, monitored gradual rollout, compatible schema migrations, rollback and restoration procedures. Proposed initial recovery objectives were eight-hour service restoration and at most 24-hour data loss; these are targets and have not been demonstrated by restore drills.

GitHub is the requested source/record destination at https://github.com/rankint360/MuslimMate. A GitHub push is not automatically a Sites deployment. Build and record updates must be synchronized after each completed change as described in AGENTS.md.

## Monetization experiments

Start with free membership and one optional Plus subscription. Keep mutual text conversations and all essential privacy/safety controls available free to support early community liquidity. Candidate paid features: expanded discovery/interest allowances, saved searches and incognito browsing. Later test concierge introductions, paid events and clearly labeled partnerships if operationally viable. Avoid selling sensitive profile data or targeting advertising from it.

Unvalidated price tests: US$14.99 monthly or US$34.99 for three months, localized only after reviewing economics, taxes and payment availability. Clearly disclose total charges, renewal and cancellation. Processor/category approval precedes billing implementation. No payment-provider contract or subscription has been created.

Illustrative scenario, not a forecast: 10,000 monthly active members × 3% paid conversion × US$12 realized monthly revenue = US$3,600 monthly subscription revenue before fees, tax, refunds, acquisition, moderation, infrastructure and engineering. Break-even subscribers = fixed monthly costs divided by contribution per subscriber.

## Budget baseline

Original custom-MVP planning ranges in USD: discovery/design $3k–$8k; engineering $20k–$50k; QA/security/deployment $5k–$12k; initial translation $1.5k–$5k; legal/privacy/payment setup $2k–$8k. Total $31.5k–$83k plus 15–20% contingency. These are estimates, not actual spending or vendor quotes.

Original early monthly allowances: infrastructure $75–$300; email/jobs/monitoring $25–$150; verification $50–$500+; moderation/support $500–$3,000+; acquisition tests $500–$3,000; maintenance separately. The delivered beta's actual hosting/usage costs have not been measured. Revalidate provider prices before a purchasing decision.

## Acquisition and measurement

Recruit through trusted community relationships, ambassadors, relevant creators and useful multilingual content. Publish genuine success stories only with permission. Expand only when each member has enough compatible, active profiles.

Track onboarding completion, eligible profiles per member, time to first mutual match, two-way conversation rate, safety reports per 1,000 conversations, handling time, paid conversion/refunds/chargebacks if enabled, acquisition cost and contribution. Interpret retention alongside successful exits; marriage-service success may mean members leave. No analytics/tracking is enabled in this beta.

## Original research references

Reviewed during the initial plan; recheck before relying on current price/policy details:

- https://www.muslima.com/ — category benchmark.
- https://supabase.com/pricing and https://vercel.com/pricing — originally proposed providers, not the implemented beta stack.
- https://stripe.com/legal/restricted-businesses — category and country eligibility.
- https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/special-category-data/what-is-special-category-data/ — sensitive religious data.
- https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/special-category-data/what-are-the-conditions-for-processing/ — processing conditions and explicit consent.
