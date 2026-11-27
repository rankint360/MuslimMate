# MuslimMate live invited-account test

Started: 2026-11-27 (America/Los_Angeles). Current application: Sites version 4. This run is separate from the isolated local tests in QA_REPORT.md. No test below is passed merely because a local equivalent passed.

## Session setup

- Keep the site owner's existing authenticated session open at https://muslimmate-mvp.mah-malik-0485.chatgpt.site/#admin for moderation.
- Tester A: first invited account, desktop browser, English initially. Use a separate Chrome/Edge profile or private session so the owner stays signed in elsewhere.
- Tester B: second invited account, physical phone browser, Arabic initially. Sign in with the exact invited email/account.
- Tester email addresses and private account details are deliberately omitted from this public document. Their assignment is coordinated privately in chat.
- Separate tabs in the same browser profile usually share sign-in state; they are not two independent accounts. Multiple Chrome incognito windows also share the same incognito session. A desktop private session plus a physical phone avoids that collision.
- Authentication must be completed by the account holders. Do not put passwords, OTPs, cookies, tokens or member photos into GitHub or the test report.

## Guided test sequence

| Step | Action | Expected result | Current result |
|---|---|---|---|
| 1 | Each tester opens the live URL and completes sign-in with the invited account | Both enter; neither sees administrator controls | Pending tester sign-in |
| 2 | Record actual phone OS/browser and desktop browser; choose English on desktop and Arabic on phone | Interface labels and direction follow language; no clipped controls or horizontal overflow | Pending |
| 3 | Each tester creates a clearly labeled test profile with adult eligibility and explicit consent | Profile persists after reload; review status is pending | Pending |
| 4 | Use compatible test partner preferences, e.g. Woman seeking Man and Man seeking Woman, with suitable ages and permissive search filters | Both will be eligible for each other after approval | Pending |
| 5 | Upload a permitted test portrait on each device; include a phone-gallery JPEG/PNG and, if offered, camera capture | Consent/upload works; photo displays to its owner with pending status; no unintended orientation/cropping issue | Pending |
| 6 | Owner refreshes profile/photo queues and reviews the two named test records | Both real submitted profiles/photos appear in hosted storage-backed queues | Pending |
| 7 | Owner approves profiles/photos; testers refresh review status | Approval appears on both devices without clearing unsaved edits | Pending |
| 8 | Select Member profiles rather than fictional samples, then discover each other | Each sees the other; default match-only photos remain restricted before matching | Pending |
| 9 | Tester A sends interest; Tester B opens Connections | Incoming interest appears; private messaging remains unavailable before reciprocity | Pending |
| 10 | Tester B returns interest | One mutual match appears in both accounts; approved match-only photos become visible | Pending |
| 11 | A sends “Desktop live test A”; B replies “اختبار مباشر من الهاتف B” | Each receives the other message once, with readable mixed-language text | Pending |
| 12 | Reload both pages and reopen the conversation | Matching and message history persist against live D1/R2 | Pending |
| 13 | Type an unsent draft, switch UI language, then return | Draft remains; nothing is sent automatically | Pending |
| 14 | On phone, focus the message field and use the virtual keyboard; scroll, send and dismiss keyboard | Composer/send action remain usable; no hidden or unreachable controls | Pending |
| 15 | Swap language assignments, then if practical use each invited account on the other device in separate sessions | English/Arabic and account identity work on both desktop and the physical phone | Pending |

Use test-only descriptions and avoid unnecessary sensitive details. The participants must choose their own profile consent and permitted upload. Do not change real profile facts without their direction. Do not delete accounts or photos as cleanup without the affected participant's instruction.

## Evidence and issue handling

- Record stage, observed result, actual device/browser, language and reproduction steps. Use neutral tester labels, not private emails or profile data, in the public records.
- Distinguish directly observed browser evidence from participant-reported phone results. A resized desktop viewport does not verify the physical phone or virtual keyboard.
- If sign-in is denied, confirm the account matches the existing invitation. Preserve custom access; do not make the Site public or bypass authentication.
- If no candidate appears, check both profile approvals, reciprocal partner preferences, profile visibility, filters and blocks before diagnosing a matching defect.
- If a photo fails, note format, approximate dimensions/file size and error text; use a permitted test image, not a private image in GitHub.
- For a confirmed application defect: reproduce, fix, run relevant checks, append the Record Register/update STATUS, synchronize source and records to GitHub, deploy through Sites without widening access, and repeat the failed live step.

## Current observation

On 2026-11-27 the hosting connector confirmed Sites version 4 with custom access: owner plus two external viewers. The existing connected browser displayed the owner's Moderation controls. Neither invited tester account was available as a separate authenticated connected-browser session. Live participant workflow testing is waiting for account-holder sign-in; no new pass result, code fix, deployment or test-account impersonation is claimed.
