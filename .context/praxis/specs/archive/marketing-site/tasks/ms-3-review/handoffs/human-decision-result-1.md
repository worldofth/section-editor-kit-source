# Human Decision — ms-3-review (Phase 3: Page assembly + routing)

Recorded by the orchestrator from the main-conversation transcript (type: human gate).

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES — fix all**

The human directed "code fix all": fix every code finding, all severities. The review surfaced no Critical/High/Medium and two Lows:

- **L1** — `SHOW_ARTICLES` typed as literal `false` rather than `: boolean` (`marketing-site/src/config/features.ts:16`). Annotate `export const SHOW_ARTICLES: boolean = false;` for forward-robustness against stricter tooling.
- **L2** — `siteUrl` export in `marketing-site/src/config/urls.ts:22` is currently unconsumed. Pre-existing Phase-1 forward-API surface, no drift. "Fix all" disposition: document it as a deliberately forward-facing export (expected Phase-7 sitemap/OG consumer) with an inline comment so it does not read as dead code; do not remove it (it is a sanctioned forward surface).

Appendix A verdict: MET. Appendix B verdict: MET.

→ Routes to the **review-fix** step.

## Decision 2: Lessons

**Verdict: Approve.**

Approve the optional low-priority lesson: *server-process discovery is port-keyed, not name-keyed* (weight 2) — generalise the existing pgrep-false-positive memory to also cover the false-negative direction (real argv lacks the script-name token). Locate a backgrounded dev/preview server by the port it holds (`lsof -i :PORT` / `ss`) and confirm teardown by port-probe, never by grepping its command-line string. review-fix applies the lesson-index edit.

## Decision 3: Template Catalogue

**Verdict: Approve all three.**

- **Rec 1 (medium)** — `BANNED_TERM_ALLOWLIST` line-key brittleness: re-key allowlist entries by a stable content anchor rather than a line ordinal; if a test-file refactor is out of scope, apply the stop-gap generator instruction (author/adjust allowlist entries LAST, after all comment prose and imports are finalised).
- **Rec 2 (low)** — Codify correct agent-browser command shapes (`screenshot <path> [--full]`, `set viewport <w> <h>`) and generalise the preview-server-teardown note to be port-keyed in both directions.
- **Rec 3 (low)** — Promote the "Mode-B self-contained-astro" generator shape to a named sub-profile in `templates/generator/general.md`.

review-fix applies the template-catalogue edits.

## Routing

- Decision 1 REQUEST_CHANGES (fix all) → run review-fix for code findings L1 + L2.
- Decision 2/3 Approve entries → review-fix applies lesson-index and template-catalogue edits regardless of the code-fix decision.
- documentation step runs afterward to record the outcome and close the review task.

Decided: 2026-10-01T08:29:08Z
