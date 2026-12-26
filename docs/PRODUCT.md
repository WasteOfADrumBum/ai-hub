# Product principles: AI Hub

What AI Hub is for and how to decide when goals compete. Agents read this before changing behavior, scope or copy. Owner: Joshua Small.

## Purpose

- One passcode-protected page where Joshua sees what each of his AI tools (Grok, ChatGPT, Claude, Muse, Codex) did: the latest update per tool, the feed, open handoffs between tools, and who owns which area.
- Data comes from the "AI Hub" Google Sheet (tabs Feed, Handoffs, Owners), which the tools write to. The hub only reads it.
- Hosted on Vercel at https://ai-hub-sage-nine.vercel.app (the repository's homepage link). Installable as a PWA on his phone.

## Principles

Ranked: when two conflict, the higher one wins.

1. **No real data without the passcode.** With no `HUB_PASSCODE` set, the page serves sample data only (`api/hub.js`). Wins over ease of setup.
2. **Read-only.** The service account has the `spreadsheets.readonly` scope and the app has no write path. Any feature that would write to the Sheet is out of scope.
3. **Nothing private lingers on the device.** The service worker caches the app shell only; `/api/*` is never cached (`public/sw.js`), and API answers send `Cache-Control: private, no-store`.
4. **Freshness at a glance.** Stale warnings come from each area's "Expected cadence" text, so a tool that went quiet is obvious without reading the feed.
5. **Survive Sheet edits.** Columns are matched by header name (`lib/hub.js`), so reordering or adding columns does not break the page.
6. **No dependencies.** Plain HTML, CSS and JS plus Vercel functions; no npm packages, no SDKs (the Google JWT is signed with `node:crypto` in `lib/sheets.js`).

## Scope

- In scope: reading the three tabs, the latest card per tool, feed filters by tool and area, open handoffs with due dates, the owners table with last-seen times, stale and status flags, passcode sign-in and sign-out, auto-refresh every 5 minutes.
- Out of scope:
  - Writing to the Sheet, posting updates or closing handoffs (tools do that in the Sheet).
  - Per-person accounts or roles (one owner, one passcode).
  - Storing history beyond what the Sheet holds.
  - Calling any AI model.

## Quality bar

- `npm test` passes and the change works in both modes `npm run dev` offers (sample data, and `HUB_PASSCODE=test` with the sign-in screen).
- Hub data never appears in the service worker cache, logs or the repo.
- Sheet text is escaped before it is rendered; only `http(s)` links are shown; runs of 8 or more digits are masked to the last 4.
- WCAG 2.2 AA, including keyboard and screen reader use (see `docs/DESIGN.md`).
- README updated in the same change as behavior or Sheet format.

## Decisions already made

- A single shared passcode with a signed, HttpOnly 30-day cookie instead of user accounts; changing `HUB_PASSCODE` signs everyone out (`lib/auth.js`).
- A Google service account with read-only scope, shared on the Sheet as Viewer.
- Three modes by environment (sample without passcode, sample with passcode, live) as in the README table.
- Eastern time (`America/New_York`) for Sheet timestamps.
- The five tool names are fixed in `lib/hub.js` (`TOOLS`).

## Open questions

- Should the repository stay public? It is public today while the page itself is meant to be private.
- Should AI Hub get a CI workflow that runs `npm test` on every PR (today only the advisory ModsPack check runs)?
- Is https://ai-hub-sage-nine.vercel.app the production URL to keep, or is a custom domain planned?
- How often should the passcode be rotated?
