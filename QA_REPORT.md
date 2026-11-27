# MuslimMate bilingual desktop/mobile QA

Date: 2026-11-27, America/Los_Angeles. Scope: the invitation beta plus the corrections in this update. The report distinguishes browser observations from automated/API coverage and live-hosting verification.

## Environments

- Live Site: read-only inspection of the owner dashboard in the existing authenticated session, English and Arabic, desktop and phone-sized layouts. No live member profiles, photos, messages or invitation grants were changed during testing.
- Isolated browser workflow: three local origins for two fictional members and a separate admin; the real built Worker and frontend, in-memory SQLite via the D1 adapter, and private in-memory bucket implementing the used R2 operations. Identities are injected only by the local QA server; no production authentication was bypassed.
- Desktop: live dashboard at a requested 1440px override; member chat measured at 1280px. Mobile: member flow measured at 390px; admin also checked at 320px. Screenshots, accessibility trees and read-only DOM measurements were inspected.
- Mobile checks are responsive desktop-browser viewport checks, not physical iOS/Android, touch keyboard, camera, Safari or cross-browser certification.

## Observed browser results

| Check | Result and evidence |
|---|---|
| English desktop profile | Created fictional QA Amina, age/preferences/languages/bio persisted; pending review shown |
| Arabic mobile profile | Created fictional Yusuf profile using Arabic labels, Arabic bio and Arabic comma-delimited languages; correct reciprocal partner preferences persisted |
| PNG uploads | Actual file chooser, consent, browser processing and upload form used in both languages; stored image displayed to owner; photo initially pending |
| Admin profiles | Separate administrator saw both profiles; approved them through the dashboard; pending count fell to zero |
| Admin photos | Approved both PNGs through the Arabic mobile dashboard; counts/statuses updated |
| Photo rejection | Requested a photo change with a reason in admin; member's refreshed photo status and reason updated without clearing an unsaved occupation edit |
| Photo replacement | Selected PNG remained uploadable across an Arabic-to-English language switch; replacement returned to pending review |
| JPEG conversion | Actual JPEG fixture selected and uploaded after browser recovery; displayed image measured 160×120, status pending; unsaved occupation remained `PRESERVE QA DRAFT` after the corrected upload |
| One-sided interest | First member's interest persisted; recipient saw incoming interest before a match existed |
| Reciprocal matching | Recipient returned interest in Arabic; match appeared and messaging opened |
| Photo privacy | Counterpart showed an initials avatar before mutual matching; approved counterpart photo appeared on the match card after reciprocal interest |
| Messaging | Arabic message delivered to English session; English reply appeared in Arabic session by polling; messages survived page reload |
| Language-switch draft | Reproduced loss of an unsent message, then verified the same Arabic draft survived switching UI language and was sent successfully after correction |
| Desktop Arabic chat | Verified at measured 1280px, RTL document, both language messages visible and all message bubbles using automatic text direction |
| Tester admin denial | Navigating a member session to /#admin displayed administrator-only access denial; no moderation data was shown |
| Narrow admin header | Original 390px Arabic header overflowed (document width 395px and negative-position profile button). After correction: at 390px document width 375px; at 320px document width 305px in both languages; actions fit within viewport |
| Admin localization | Corrected and verified Arabic/English admin document titles |

## Corrections

1. Mobile header no longer duplicates the profile button already present in bottom navigation; smaller-width sizing keeps language/admin actions visible. Discovery toolbar can wrap.
2. Language changes preserve form text, selections, consent boxes, selected files and message drafts. Drafts remain memory-only; they are not sent or stored in persistent browser storage by this feature.
3. Message drafts also survive incidental chat rerenders. Message text uses `dir=auto` for mixed-language conversation content; compose input uses 16px text.
4. Review status has an explicit refresh action. Background refresh updates profile review/photo status fragments without replacing the edit form and refreshes changed discovery/connections data.
5. Uploading/removing a photo preserves unrelated unsaved profile-form fields while resetting the upload form appropriately.
6. Approved-status guidance and avatar accessibility labels are accurate; the admin title follows the selected language.
7. Messages sharing a one-second timestamp now sort by insertion sequence as well as timestamp, avoiding reversed send order.

## Automated validation

36 tests pass: the previous 32 plus same-second message ordering, localized admin title, input/consent restoration and non-destructive review refresh. Existing tests cover reciprocal eligibility, approval gates, participant access, bilateral blocking, suspension, private/pending photos, metadata stripping, replacement/deletion, report moderation and cross-origin upload rejection. The Worker builds and generated server syntax is valid.

One new test initially failed because its own assertion referenced an IIFE-local variable; the harness was corrected and the full suite passed. A JPEG browser call later stalled in automation and was not counted as passing; after recovering the browser, the image was selected/uploaded in separate steps and its dimensions and retained draft were verified.

## Remaining limits

- Invited-user sign-in with two real accounts and the complete workflow against live Cloudflare D1/R2 were not exercised. Local success does not prove those provider integrations or invitation delivery/acceptance.
- No physical-device, Safari/Firefox, screen-reader, load, security-penetration, camera capture or large real-photo survey was performed. PNG and JPEG uploads were observed; WebP remains accepted by code but was not separately uploaded in this browser run.
- The photo-removal draft fix uses the same input preservation path as upload; deletion/authorization are covered by automated tests, but photo removal was not performed in the browser recheck.
- The isolated server was stopped and its test tabs closed after QA. Its profiles/messages/bucket were in memory; no synthetic accounts were added to production. Local fixture images are ignored under `.local/qa/`.

## Reproduce

Run `npm run build`, then `node scripts/qa-preview.mjs`. Open http://localhost:4181/#profile, http://localhost:4182/#profile and http://localhost:4183/#admin in separate tabs. The first two are fictional member identities; the third is the QA administrator. Create reciprocal test profiles, upload the generated `.local/qa/upload-fixture.png`, approve in admin, exchange interests and messages, then check language changes and privacy settings. Stop the process when done; data is intentionally ephemeral. Never deploy this identity-injecting QA server.

Builds update the register automatically. Follow AGENTS.md for recording results, GitHub synchronization and separate hosting deployment. Deployment outcome for this update is recorded in STATUS.md and the Record Register.

## Publication and live smoke check

Sites version 4 successfully deployed from source cbaaf35736736358bdb7951120cf865545ff21b1. The live owner dashboard was reloaded and verified in English and Arabic at 390px: localized admin titles were correct, document width measured 375px in both languages, and moderation queues loaded normally. No live test profiles or uploads were created. The prior language preference and normal viewport were restored. This confirms delivery of the corrected frontend, not a real-account live multi-user upload/matching/messaging test.
