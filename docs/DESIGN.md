# Design principles: AI Hub

How AI Hub looks, reads and behaves. Agents read this before UI work.

## Principles

1. **Scan, don't read.** The most important thing (each tool's latest update and whether it is stale) sits at the top in cards. Rules out long prose and nested menus.
2. **Each tool has one color, always paired with its name.** Badges show the tool name as text. Rules out color-only meaning.
3. **Phone first.** It is an installable PWA used on a phone; one column by default, two columns from 900px, and the owners table turns into stacked rows below 600px. Rules out hover-only controls.
4. **No framework.** Plain HTML, CSS and JS in `public/`. Rules out adding a UI library or build step.

## Visual language

- Source of truth: the custom properties in `:root` at the top of `public/styles.css`.
- Light theme by default; a dark theme under `prefers-color-scheme: dark` (unless `data-theme="light"` is set on the root).
- Neutrals `--bg`, `--surface`, `--surface-2`, `--border`, `--text`, `--muted`; states `--warn`/`--warn-bg`, `--danger`/`--danger-bg`; accent `--accent` with `--on-accent`.
- Tool colors: `--grok`, `--chatgpt`, `--claude`, `--muse`, `--codex`, and `--other` for unknown tools.
- Shape: `--radius` 14px cards. System font stack. Icons are inline SVG with `aria-hidden="true"`.
- App icons and theme colors: `public/icons/`, `public/manifest.webmanifest`, `theme-color` meta tags in `public/index.html`.

## Components and patterns

| Need | Use |
| --- | --- |
| Latest update per tool | `.tool-card` (with `.is-stale` and `.empty` states) |
| Tool label | `badge(tool)` in `public/app.js` (`.badge[data-tool]`) |
| Filters | `.chip` buttons with `aria-pressed` in a `role="group"`; area `<select>` with `aria-label` |
| Section | `<section class="panel" aria-labelledby="h-...">` with an `h2` |
| Owners | a real `<table>` (`#owners`) |
| Errors | `#error` banner and `#signin-error` with `role="alert"` |
| Icon-only buttons | `.icon-btn` with `aria-label` and `title` |
| Escaping | `esc()` in `public/app.js` before any `innerHTML` |

- Times show as relative ("3h ago") in a `<time datetime>` element with the exact time in `title`.
- Re-rendered controls move focus back to the pressed chip or the first new item (`public/app.js`).
- Empty states say so in plain text; status other than `ok` shows as a flag with its text.

## Content voice

- Short labels, sentence case, plain words ("Open", "Link", "Needed by").
- Show the tool's and bot's own names as written in the Sheet.
- Errors say what to do ("Enter the hub passcode."), never internals.

## Accessibility bar

- WCAG 2.2 AA minimum, including screen reader support. No stricter (AAA) target is set in this repo.
- In place: `lang`, one `h1`, a `main` landmark, labelled sections, a labelled passcode field, `aria-pressed` filters, alerts with `role="alert"`, focus management after re-render, a real table for owners, text with every color.
- Gaps to check when touching UI (unverified, not yet fixed): no custom `:focus-visible` style (browser default outlines only), the refresh spinner animation is not turned off under `prefers-reduced-motion`, icon buttons are not confirmed at 44px, and below 600px the owners table hides its header and switches to `display: block`, which can drop table semantics for screen readers.
- How it is checked: no automated axe or Playwright suite exists. The advisory ModsPack check (`.github/workflows/modspack.yml`) includes an accessibility gate. Every UI change needs a manual keyboard-only pass, a screen reader pass (NVDA or VoiceOver), and checks at 320px width and 200% zoom, in light and dark themes.

## Non-goals

- A separate desktop design or dashboard charts.
- Editing data in the page.
- Third-party scripts, fonts or analytics.
