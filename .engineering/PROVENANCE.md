# Provenance ledger: ai-hub

Who made each merged change, and why. Append-only: the agent that makes a pull request adds one line in the same PR, and nobody edits or removes earlier lines. On a merge conflict, keep every line from both sides, in date order. Reviews, approvals and merges are recorded in each PR's Provenance section.

Rules: the "AI provenance" section of `AGENTS.md` and `CLAUDE.md` (One Small Engineering hub policy `provenance`). Agent ids: `claude-duet`, `claude-code`, `chatgpt-codex`, `chatgpt`, `grok-bulma`, `copilot`, `gemini`, `joshua`.

One line per pull request, oldest first: `- <date, UTC> | <#PR or branch> | <agent>: <role> | <why>`.

- 2026-12-28 | #8 | claude-duet: made | adopt AI provenance: agent instructions, PR template, this ledger and an advisory check
- 2026-12-30 | #9 | claude-duet: made | prevention: CodeQL scanning (JavaScript/TypeScript and workflows)
