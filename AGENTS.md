# MuslimMate working instructions

## Records and GitHub synchronization

The user requires a Record Register and STATUS.md to be maintained after every build and every plan, code, configuration, test, access, or deployment update. Push all project source and records to https://github.com/rankint360/MuslimMate after each completed build/update. This is standing authorization to synchronize this repository; do not ask again for routine pushes.

- Read STATUS.md and RECORD_REGISTER.md before starting work.
- Append a dated entry to RECORD_REGISTER.md for each update. Preserve historical entries; add corrections as new entries. Record scope, reason, validation, deployment outcome, limitations, and source revision when available.
- Refresh STATUS.md so it describes the current implementation and next work. The latest-update section is maintained by the record helper; update other sections whenever scope changes.
- `npm run build` automatically records its success/failure. It does not silently commit, push, or deploy. The agent completing the build must commit and synchronize its record and all related changes before reporting completion.
- For other updates use `npm run record -- --type plan --title "..." --summary "..." --validation "..." --deployment "..."`. Valid types include plan, code, config, test, access, deployment, documentation, build, and sync. Record only observed outcomes; mark pending, failed, and unverified work explicitly.
- Use the America/Los_Angeles date/time for records. Build provenance is the source base revision plus working-tree state, not a claim that the base revision includes uncommitted changes.
- Run checks appropriate to the change. Do not claim browser or multi-user QA from unit tests. Add a follow-up record if validation or deployment fails after a successful build.
- Keep credentials, runtime environment secrets, local databases, uploaded member photos, private member data, and hosting authentication out of GitHub. Commit all source, configuration, migrations, tests, and documentation. Generated dist output and local archives are reproducible and ignored.
- Preserve the Sites project ID, hosting workflow, and invitation-only audience. GitHub synchronization is separate from hosting publication. Documentation-only updates do not require redeployment.
- Prefer the connected GitHub tools for repository operations. Inspect the destination branch before writing and preserve unrelated remote changes. Use compare-and-swap/expected-head checks for updates; do not force-push or rewrite history.
- After synchronization, verify the remote head and expected files. If synchronization fails, leave a pending/failed record and report the exact blocker; do not claim a successful push.
- Avoid self-referential commit hashes: a record can identify the previously verified source commit, and the GitHub commit containing that record is its final provenance. Do not create endless commits merely to record the previous record's push.

## Application

Node.js with node:sqlite is required for local tests/preview. No runtime package install is needed. Build with `npm run build`, test with `npm test`, preview with `npm run dev`. Preview identities and files remain local. Hosted authentication comes from Sites dispatch; never accept a browser-submitted admin role. Admin authorization uses the secret ADMIN_EMAILS runtime setting.
