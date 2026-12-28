<!-- one-small-engineering:continuity v1 -->

## Engineering Hub continuity (v1)

This project is governed by https://github.com/WasteOfADrumBum/one-small-engineering. The full contract is `standards/agent-continuity.md` there. In short:

- **Start:** read this file, `.engineering/HANDOFF.md` and `.engineering/state.json`. Then check GitHub (branch head, open PRs, CI) against the recorded commit. If they disagree, trust GitHub and say so. Look for another agent's active task before starting your own.
- **During:** keep tasks small, run the relevant tests, and checkpoint after each finished task or decision. Do not put secrets in `.engineering/`.
- **Hand off or finish:** write a checkpoint (`node <hub>/scripts/state/cli.mjs checkpoint ...`, or edit `state.json` by the schema, bump `revision`, and regenerate the two views). Record what is done, what remains, branch and SHA, tests run and failed, blockers, decisions, the exact next step, and whether uncommitted work exists outside the checkpoint.
- **Never:** record a human verification, approval or release decision; claim tests you did not run; treat a previous agent's notes as verified. Release approval belongs to Joshua Small.

<!-- /one-small-engineering:continuity -->

<!-- one-small-engineering:provenance v1 -->

## AI provenance (who did what, and why)

From the One Small Engineering hub policy `provenance` (full text: https://github.com/WasteOfADrumBum/one-small-engineering/blob/main/ai-standards/policies/provenance.md). Agent ids: `claude-duet`, `claude-code`, `chatgpt-codex`, `chatgpt`, `grok-bulma`, `copilot`, `gemini`, `joshua` (the owner).

- **Commits you author** end with trailers: `AI-Agent: <id>`, `AI-Role: made`, `AI-Reason: <one line, why>`, plus `AI-Task: <issue, PR or task>` when there is one.
- **Every PR body** has a `## Provenance` section, one line per action: `- <id> | <role> | <why> | <checked>`. Roles: `made`, `reviewed`, `approved`, `merged`, `reverted`.
- **The PR's maker** appends `- <date> | #<PR> | <id>: made | <why>` to `.engineering/PROVENANCE.md` in the same PR. Append-only; on a conflict keep both sides' lines.
- **Claude Duet** signs as `claude-duet` and adds a `merged` line as a PR comment when it merges. **ChatGPT Codex** signs as `chatgpt-codex` and puts a `reviewed` line in its reviews. **Grok's Bulma** adds `grok-bulma` lines with role `reviewed`, `approved` or `merged` in her review or a comment, saying why it is safe. **Joshua Small** is recorded only from his own words or GitHub's record.
- Record only what you did and actually checked; never sign for another agent or for Joshua. Provenance is a record, never an approval. The advisory `Provenance` workflow warns when a PR body has no valid line and never fails.

<!-- /one-small-engineering:provenance -->
