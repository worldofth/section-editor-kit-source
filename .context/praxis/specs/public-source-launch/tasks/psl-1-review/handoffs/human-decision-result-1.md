---
task_id: psl-1-review
step: human-decision
iteration: 1
timestamp: 2026-11-24T19:54:55Z
---

# Human Decision — Phase 1 Review (Source split)

Maker's reply, verbatim: "code fix all / lessons and templates approve".

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES** (fix all; no opt-outs)

| Finding | Action |
|---------|--------|
| M1 | Fix — the reviewer's recommended default: (a) accept the free-schema loss, no Pro-side schema extension; (b) add the docs-site schema-copy refresh bullet to `project-plan.md` psl-5-1; (c) flip `session-006.md:114` and `session-005.md:126` to closed; the documentation step emits `[psl-1-review → psl-5-1]` |
| M2 | Fix — the guard script `scripts/if-pro.mjs` (skip line; exit 0 for test:pro / type-check:pro, exit 2 for build:premium / package:pro / check:package-pro / release:pro), a Vitest case per branch, six package.json scripts wired through it, and `notes.free-only-checkout` corrected |
| M3 | Fix — the A1 Outcome cell names psl-1-5 D1 (Pro's schema surface caught by free's schema-freshness test, not a Pro suite) |
| L1 | Fix — the main thread (orchestrator) runs the Mermaid render for the four fenced diagrams after L2 lands; the notes `session-006.md:112`, `:113` and older copies `session-004.md:146`, `session-005.md:123`, `:124` close after the renders |
| L2 | Fix |
| L3 | Fix |
| L4 | Fix |

### Phase 1 sign-off points

The maker answered "fix all" without separate sign-off answers. The orchestrator records the reviewer's recommended answers, which the maker accepted in the same reply:

- **A1 status: Refined** (review-fix item, the `spec.md` A1 row only, done with M3). Wording: "Refined: Option A keeps one React/context/sonner instance (confirmed); Pro's suites catch editor and runtime split regressions but not Pro's schema surface, which only free's schema-freshness gate covers."
- **Free-only-stack e2e run: psl-4-2 confirmed as owner** (record-only). The note `[psl-1-6 → psl-4-2]` at `session-006.md:111` stays as emitted. psl-4-2's task creation must add the run (`SITE=free`, `--project=spot-check-free`, premium stack absent).
- **Phase 2 readiness: confirmed** (no Phase 1.5). psl-2-1 may start once this review-fix lands.

## Decision 2: Lessons

**Approve all** lesson recommendations in Section 2, as written:

1. Amend `wp-cross-plugin-hook-contract` (index summary + detail file, the 4/5/10/20 hierarchy, production-order test, editor-data filter facet; weight stays 3) — Approve
2. Sharpen `spec-assumption-verification` with the behaviour-premise sub-pattern — Approve
3. Add the token-list-reuse facet to `detector-must-not-contain-its-own-token` — Approve
4. Add the type-move facet to `schema-generation-invariant` — Approve
5. `one-mutant-per-asserted-attribute` weight 4 → 5 — Approve
6. No new lesson for module-load registration — Approve (no change)

## Decision 3: Template Catalogue

**Approve all** template recommendations in Section 3, as written: Rec 1 (evaluator/prompt.md build note, paths, rg, leak-check line; then flip `session-006.md:115` / `session-005.md:127`), Rec 2 (create-next-tasks Step R1 behaviour-premise fact class), Rec 3 (deviation.md ranged-read hint), Rec 4 (refactor.md generated-artefact consumers), Rec 5 (documentation/standard.md diagram identifier sweep), Rec 6 (commands.json `browser-testing.click-hang`), Rec 7 (commands.json `classic-theme-testing.global-section-seed`), Rec 8 (composition-diagram.md example).

## Routing

- Decision 1 → review-fix (M1, M2, M3, L2, L3, L4, and the L1 note flips after the main-thread render; A1 → Refined)
- Decision 2 → review-fix (lesson edits as written)
- Decision 3 → review-fix (template edits as written)
- Sign-offs → recorded for the documentation step
- The documentation step runs afterwards
