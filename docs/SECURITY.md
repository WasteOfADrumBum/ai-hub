# Threat model: AI Hub

What AI Hub protects, from whom, and how. Agents use it to calibrate security work: keep every control listed here, and do not add friction for threats marked accepted or out of scope. This repository is public, so this file holds no secrets, values or details of unfixed weaknesses.

## Reporting

There is no root `SECURITY.md` yet. Report a vulnerability privately through GitHub private vulnerability reporting on this repository (Security tab, "Report a vulnerability"), or contact the owner, Joshua Small, through his GitHub profile. Do not open a public issue or pull request for a security problem.

## System summary

- Static PWA in `public/` plus two Vercel functions (`api/hub.js`, `api/login.js`) and shared code in `lib/`. Hosted on Vercel at https://ai-hub-sage-nine.vercel.app. No database, no npm dependencies.
- `api/hub.js` reads the Feed, Handoffs and Owners tabs of the "AI Hub" Google Sheet with a Google service account (`spreadsheets.readonly`), using a JWT signed with `node:crypto` (`lib/sheets.js`).
- Access is a single passcode (`HUB_PASSCODE`) that sets a signed, HttpOnly session cookie (`lib/auth.js`).
- The Sheet is written by the owner's AI tools (Grok, ChatGPT, Claude, Muse, Codex), so its text is AI-generated and untrusted.

## Assets

| Asset | Why it matters |
| --- | --- |
| Sheet contents (feed summaries, handoff notes, owners) | Describe the owner's projects, plans and personal work across tools |
| Service account key (`GOOGLE_SERVICE_ACCOUNT_JSON`) | Reads the Sheet, and anything else shared with that account |
| `HUB_PASSCODE` and session cookies | The only gate in front of live data |

## Actors

- Anonymous visitor: can load the static shell, `POST /api/login`, and `GET /api/hub` (401 without a session when a passcode is set).
- The owner, signed in with the passcode.
- Someone who learns the passcode or gets a session cookie from a device.
- Malicious content: Sheet text written by a tool that was itself steered by a prompt injection.
- Compromised GitHub Action or the ModsPack package run in CI.

## Entry points and trust boundaries

- `POST /api/login` (JSON body with `passcode`) and `DELETE /api/login`.
- `GET /api/hub` with the `hub_session` cookie.
- Sheet cell values coming back from the Sheets API (untrusted, rendered in the page).
- Google OAuth token endpoint and Sheets API responses.
- GitHub Actions runs on pull requests.

## Threats and controls

| Threat | Control | Enforced in | Status |
| --- | --- | --- | --- |
| Real data served without auth | No passcode set means sample data only; live data only with a valid session | `api/hub.js`, `lib/auth.js` | in place |
| Passcode or session brute force | Constant-time passcode compare, delay on a wrong passcode, HMAC-signed cookie with expiry | `lib/auth.js`, `api/login.js` | partial (hardening tracked) |
| Session cookie theft | HttpOnly, Secure (except localhost), SameSite=Lax, 30-day expiry; rotating the passcode signs everyone out | `lib/auth.js` | partial (no per-session revoke) |
| XSS from Sheet text (including AI-written, injected content) | `esc()` on every value before `innerHTML`; only `http(s)` links, opened with `rel="noopener noreferrer"` | `public/app.js`, `lib/hub.js` | in place |
| Script injection if escaping is missed | Content-Security-Policy header | `vercel.json` | planned (no CSP today) |
| Account or card numbers pasted into the Sheet | Runs of 8+ digits masked to the last 4 before they leave the server | `lib/hub.js` | partial (pattern-based) |
| Hub data left on a device | Service worker caches the app shell only and skips `/api/*`; API answers `Cache-Control: private, no-store` | `public/sw.js`, `lib/http.js` | in place |
| Search engines indexing the page | `X-Robots-Tag: noindex, nofollow` and robots meta | `vercel.json`, `public/index.html` | in place |
| Clickjacking | `X-Frame-Options: DENY`; also `nosniff` and `Referrer-Policy: no-referrer` | `vercel.json` | in place |
| Writes to the Sheet | Read-only OAuth scope; no write code path | `lib/sheets.js` | in place |
| Internal details in error answers | Short error codes to the page; details in function logs | `api/hub.js`, `api/login.js` | partial |
| Service account key committed | Key only in Vercel; `.gitignore` covers `.env*`, `*.json.key`, `service-account*.json` | `.gitignore` | in place |
| Secret scan in CI | ModsPack security gate (advisory, does not block merges) | `.github/workflows/modspack.yml` | partial |
| Compromised action or package | Actions pinned to commit SHAs, `permissions: {}` then `contents: read`, `persist-credentials: false`; ModsPack pinned to 2.0.0; no runtime npm dependencies | `.github/workflows/modspack.yml`, `package.json` | partial (no Dependabot) |

## Secrets and configuration

- Vercel environment variables: `HUB_PASSCODE`, `GOOGLE_SERVICE_ACCOUNT_JSON`, `SHEET_ID`. Never in the repo.
- Local preview reads the same names from the shell (`npm run dev`); `.env` files are git-ignored.
- No GitHub Actions secrets are used.

## Accepted risks

- One shared passcode instead of accounts. Reason: single-owner tool; changing `HUB_PASSCODE` revokes every session. Review 2027-06.
- 30-day sessions. Reason: phone PWA convenience. Review 2027-06.
- The Sheet id is not treated as secret (the README names it). Reason: access depends on Google sharing (Viewer for the service account); confirm the Sheet is not shared publicly. Review 2027-06.

## Out of scope

- Compromise of the owner's Google account, the AI tools that write the Sheet, or Vercel.
- Denial of service (personal tool, no SLA).
- What the AI tools do with their own access to the Sheet.

## Guidance for agents

- Free to change without extra review: layout, copy, sample data in `lib/mock.js`, cadence parsing, tests, README.
- Never weaken: the "no passcode, no real data" rule, read-only scope, cookie flags and signature checks, constant-time compare, escaping and the `http(s)`-only link filter, digit masking, the service worker's `/api/*` skip, `no-store`, `noindex`, pinned actions and minimal workflow permissions.
- Never commit the passcode, service account JSON, Sheet contents or screenshots of live data.

## Review log

- 2026-12-26: first version, written from the code at 3bfdd61.
