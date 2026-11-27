# MuslimMate MVP

Project records: [Current status](STATUS.md), [Record Register](RECORD_REGISTER.md), [Product and rollout plan](PLAN.md), [Build/update instructions](AGENTS.md). Builds automatically append a record; source and records must be synchronized to [GitHub](https://github.com/rankint360/MuslimMate) after each completed build/update. This does not automatically deploy the Site.

A mobile-friendly English/Arabic Muslim marriage platform with server-side member records, protected photo uploads, and an administrator review dashboard. This release supports a small, invitation-only test group. It is not ready for public recruitment.

## Implemented

- Complete English/Arabic interface, right-to-left Arabic layouts, remembered language choice, responsive desktop/mobile navigation.
- Fictional illustrated sample profiles, clearly separated from real member data. Sample interests, saves, blocks and chat previews are intentionally tab-local and reset on reload. Sample members cannot receive real interests or messages.
- Persistent member profiles, display name and age, occupation, biography, spoken languages, partner preference, marriage timeline and relocation preference.
- Discovery scoped by mutual gender preferences, visibility and blocking; age/country/language filters, relocation filter and saved profiles.
- Server-side reciprocal interests create one match per pair. Incoming interests can be accepted by returning the interest. No conversation exists before a mutual match.
- Participant-authorized text messaging. Active conversations refresh every seven seconds; messages persist in D1. A blocked member cannot read or send messages in either direction.
- Pause discovery, block/unblock, submit reports, export own data and permanently delete a profile/withdraw matchmaking consent.
- Explicit consent and adult confirmation in onboarding, age validation on the server. Self-declared age is not age verification.
- One photo per profile, accepting JPEG/PNG/WebP up to 10 MB in the browser. The browser resizes/re-encodes to a PNG of at most 1280 pixels per side; the server enforces a 3 MB limit, validates PNG structure/checksums/dimensions, and strips ancillary metadata. Photos are kept in private R2 storage.
- Pending photos can only be viewed by their owner and administrators. Approved photos default to mutual-match visibility; members can choose visibility to all approved members. Blocking, profile review and suspension are enforced on every image request. Images are served without caching and have no public bucket URLs.
- Admin-only English/Arabic dashboard: review profiles/photos, request changes with reasons, suspend accounts, restore to review, resolve/reopen reports, and inspect the last 50 moderation actions. Queues show up to 200 records, appropriate to the initial small group. Private conversation content is not exposed to administrators.
- New profiles and edits are pending until approved. Suspended or unapproved members cannot discover profiles, match, read or send messages. Pausing discovery alone preserves existing approved conversations.
- No third-party asset requests, trackers, fonts or analytics. Illustrations are inline SVG; member avatars fall back to initials when a photo is unavailable or private.

## Architecture

- Frontend: dependency-free HTML/CSS/JavaScript with an English/Arabic dictionary.
- Backend: Cloudflare Worker ES module, same-origin API, Cloudflare D1 database and private R2 bucket.
- Identity: Sites-provided Sign in with ChatGPT. Never trust this header scheme behind an untrusted reverse proxy; production identity headers are inserted by Sites dispatch. No separate password system is implemented.
- Deploy identity/storage bindings: `.openai/hosting.json`. Append-only migrations: `drizzle/0000_muslimmate.sql`, `drizzle/0001_moderation_photos.sql` and Drizzle journal.
- Admin authorization: configure comma-separated `ADMIN_EMAILS` in the Sites runtime environment, marked secret. This is compared only against the Sites-provided authenticated email header, never a browser-submitted role. Existing site-owner account is the initial administrator; invited testers have no administrator permissions.
- Build embeds the page, styles and client script into `dist/server/index.js`.

## Run locally

Node.js 22.13+ with `node:sqlite` is required; tested with Node 26. No dependency installation is required.

```sh
npm run build
npm test
npm run dev
```

Open http://localhost:4173. Preview binds only to 127.0.0.1 and injects a local administrator identity. This identity injection is confined to `scripts/preview.mjs`, which is never included in the deployed Worker. Local data is in the ignored `.local/preview.sqlite`, photos in `.local/photos`; both are separate from hosted data. Restart the preview after rebuilding server code.

## Tests

Browser QA evidence and limits: [QA_REPORT.md](QA_REPORT.md). For isolated two-member/admin browser testing, run `node scripts/qa-preview.mjs` after building; it starts loopback-only ports 4181–4183 with ephemeral data and generates a synthetic PNG fixture under ignored `.local/qa/`. This test-only identity server is never included in the deployed Worker.

The Node test suite exercises the actual Worker API against an SQLite adapter implementing the D1 operations used by the app. Coverage includes authentication, cross-origin write rejection, age/consent checks, Arabic persistence, profile updates, reciprocal preferences, visibility, mutual matching, participant access, bilateral blocking, saved data isolation, reports, deletion, demo isolation and no-store response headers. These tests do not replace browser QA or Cloudflare-specific integration testing.

## API

All routes require the Sites-provided identity header. Every write requires a same-origin Origin header. JSON is used except for the bounded PNG upload endpoint. SQL uses bound parameters, messages/interests/reports have basic per-account limits, and responses disable caching.

| Route | Method | Purpose |
|---|---|---|
| `/api/state` | GET | Own profile, saved IDs, sent interests, block list |
| `/api/profile` | POST | Create or update own profile |
| `/api/discover` | GET | Eligible visible profiles |
| `/api/privacy` | POST | Update discovery visibility |
| `/api/interest` | POST | Send interest and create reciprocal match |
| `/api/connections` | GET | Own matches and incoming interests |
| `/api/messages?match=...` | GET | Read participant-authorized conversation |
| `/api/messages` | POST | Send participant-authorized message |
| `/api/save` | POST | Save/unsave profile |
| `/api/block` | POST | Block/unblock |
| `/api/report` | POST | Persist a report |
| `/api/export` | GET | Export own profile and submitted data |
| `/api/delete` | POST | Delete own member records and shared conversations |
| `/api/photo` | POST, image/png | Upload/replace own photo; resets photo review |
| `/api/photo/remove` | POST | Remove own photo and stored object |
| `/api/photos/:id` | GET | Serve image after owner/admin/member access check |
| `/api/admin/overview` | GET | Admin-only profiles/photos/reports/audit queues |
| `/api/admin/action` | POST | Admin-only recorded moderation decisions |

## Privacy and retention

Precise location, birth dates and identity documents are not collected. City/country and age are member-entered. Photos are optional, stored privately, and require upload consent in the interface. Administrators can inspect uploaded photos and profiles. Messages are not end-to-end encrypted. The user controls whether their approved profile appears in discovery; existing approved conversations remain accessible while paused. Blocking and suspension stop member access in both directions. Deletion removes the photo object, profile, interests, saves, matches and all messages in its conversations, including messages from the other participant. Reports submitted by other members and moderation audit records may be retained. Hosting backups and platform account data follow the hosting provider's own retention and account controls. No photo setting can prevent a recipient from taking a screenshot.

## Invite-only beta walkthrough

1. Invite specific email addresses as viewers through Sites custom sharing, preserving existing users and groups. The platform may send invitation emails. This does not grant admin access.
2. Testers visit the site URL and sign in with the exact invited email/account; each person needs their own ChatGPT account.
3. Each tester creates a profile and optionally uploads a photo under My profile. Saving profile edits sends the profile back to pending review.
4. The owner opens `/#admin` (Moderation), checks each profile/photo, and approves or requests changes. Reasons are shown to the affected member. Refresh the dashboard for newly submitted records.
5. Approved testers use Member profiles in Discover. Partner preferences must be reciprocal. With one woman seeking a man and one man seeking a woman, each sends interest to the other; a match opens text messaging.
6. Test profile pause, photo privacy, blocking/unblocking, reporting, and report resolution. Avoid account deletion unless the tester intends permanent deletion.
7. To remove a tester entirely, suspend the profile in the dashboard and remove their viewer grant from Site sharing. Uninviting alone is a platform action and does not erase their stored profile.

The app can copy its site URL but cannot send or expand platform-level invitations by itself. Email allowlisting is managed by the Sites sharing connector or settings. The Site remains on custom access, never public. Invitation delivery and acceptance are distinct; successful granting of access does not prove an email was delivered or accepted.

## Not yet implemented / public-release gates

1. Full legal/privacy documentation, operating entity and market eligibility, explicit-consent review, retention schedule, processor agreements and assessment of sensitive religious data.
2. Independent security/accessibility review, hosted multi-user/load testing, recovery drills and incident procedures.
3. Age assurance, verified email/phone onboarding, optional identity verification, abuse/fraud detection and stronger edge-level rate limiting.
4. Expanded moderation case workflow, appeals, notifications and staffed coverage. Reports appear in the admin dashboard but do not generate automatic notifications; there is no staffed emergency service.
5. Subscriptions/payment-provider approval, billing, family invitations, notifications, audio/video, advanced ranking and native apps.
6. Robust media scanning/face verification and asynchronous image processing at greater scale; backup/restore drills covering both D1 and R2, orphaned-object cleanup, and expanded moderation pagination.

The discovery ranking is recent profile update order after eligibility filtering, not an AI compatibility score. Country/language matching uses entered text; canonical localized country/language catalogs are a follow-up improvement.

## Deployment

Use the Sites source workflow to push source and package the built Worker plus hosting manifest and Drizzle migrations. Deploy the exact saved commit to the existing project ID; do not register a second Site for updates. The archive does not contain the local preview database. Do not publish the source ZIP directly as the deployment artifact.

This invitation-only release has no paid services, subscriptions or public member acquisition.
