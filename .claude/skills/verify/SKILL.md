---
name: verify
description: Verifies a change to AI Hub (node tests, both local preview modes, manual keyboard and screen reader pass, Vercel preview and production) and should be used after any code, content or config change and before opening or merging a pull request.
---

# Verify a change to AI Hub

Run the steps that apply to the change. Report each as passed, failed or not run (with the reason), quoting the command and its summary line. Never skip or weaken a check to get green.

1. **Install:** nothing to install. The app has no npm dependencies and no `package-lock.json`, so `npm ci` does not apply; use Node 20 or newer (`engines` in `package.json`; CI uses 22).
2. **Static checks:** no lint, format or type check script exists. Check `node --check` on any changed `.js` file (for example `node --check lib/hub.js`) and match the surrounding style.
3. **Tests:** `npm test` (`node --test`, runs `test/auth.test.js` and `test/hub.test.js`). Add or update a test for changed behavior, especially auth, masking, link filtering and cadence parsing.
4. **UI and accessibility:**
   - `npm run dev` and open http://localhost:3000 (sample data, no sign-in). Then `HUB_PASSCODE=test npm run dev` and check the sign-in screen, a wrong passcode, sign-in and sign-out.
   - There is no automated axe or Playwright suite. Do a keyboard-only pass of the changed flow (Tab order, visible focus, chips, area filter, "show more"), a screen reader pass (NVDA or VoiceOver), and checks at 320px width, 200% zoom, light and dark themes. List each as not run if you could not do it.
   - Confirm `/api/*` answers are not stored by the service worker (DevTools > Application > Cache Storage shows only the shell).
5. **Build:** none. Vercel serves `public/` as is (`outputDirectory` in `vercel.json`) and runs `api/` as functions.
6. **Live deployment:**
   - Deploys to Vercel from `main` through the Vercel Git integration; each PR should get a Vercel preview deployment linked from the PR checks (confirm on the PR; report if none appears).
   - On the preview, check the sign-in screen appears and no live data shows before sign-in.
   - After merge, open https://ai-hub-sage-nine.vercel.app, sign in, and check the Live pill, the latest cards, feed, handoffs and owners load without an error banner.
   - Watch "ModsPack release check" (`.github/workflows/modspack.yml`). It is advisory: read its job summary for findings even when it passes. There is no other CI workflow.

## Report format

```
1. Install: not applicable (no dependencies)
2. Static checks: passed. `node --check lib/hub.js`: no output
3. Tests: passed. `npm test`: "# pass 6", "# fail 0"
4. UI and accessibility: sample and passcode modes checked; keyboard pass not run (no browser); screen reader pass not run (no screen reader)
5. Build: not applicable (static files)
6. Live deployment: preview checked; production not run (not merged yet)
```
