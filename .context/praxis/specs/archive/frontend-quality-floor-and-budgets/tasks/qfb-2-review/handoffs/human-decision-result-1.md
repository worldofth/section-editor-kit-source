# Human Decision Result — Phase 2 Review (qfb-2-review)

Recorded from the main-conversation transcript by the orchestrator (type: human step, no subagent dispatched).

## Decision 1: Code Findings → REQUEST_CHANGES

The human chose **REQUEST_CHANGES** with scope "fix L1 and agree for A1 and A4".

- **Fix scope:** L1 — the only finding. Annotate `tasks/qfb-2-1/generator/detector-api.md` (the stale task-input briefing) to correct the import subpath so it matches the pinned `impeccable@3.5.0` exports map (root-level `parseFrontmatter` reachable only via the `parseDesignFrontmatter` alias; the deep `.../cli/engine/design-system.mjs` subpath throws `ERR_PACKAGE_PATH_NOT_EXPORTED`). No live source defect — this is a briefing-accuracy fix so the next detector-wrapper task (qfb-4-1) does not re-derive it.
- **AVL dispositions (human agreed with reviewer's Appendix A recommendation):**
  - **A1** — leave **Pending** (two single-variant exercises are genuinely partial evidence for "arbitrary variants"; full cross-variant certification awaits a Phase 3+ fan-out).
  - **A4** — **advance to Confirmed** on the dual-audience-contract / detector-parser coexistence claim (well-evidenced across Phase 1 parse+inertness and Phase 2 live `normalizeDesignSystem` discrimination). Update `spec.md`'s AVL A4 row Current Status Pending → Confirmed.

## Decision 2: Lessons → Approve

Approved the reviewer's Section 2 outcome: **no new lessons, no weight adjustments, no deprecations, no merges.** Nothing to apply to `lessons/index.yaml`.

## Decision 3: Template Catalogue → Approve (both recommendations)

- **Recommendation 1 (medium):** Add a first-class "markdown deliverable + behavioural-browser road-test" evaluator template variant (or an explicitly documented sub-mode of `prompt-markdown-only.md`) composing Phases S/P/Q + Phase Behavioural-S with the fr-6-1 Phase Br road-test-verification shape, legitimising a `[browser]` validations entry for a markdown deliverable, with the narrower Phase-Po token set for SKILL-edit tasks. Apply inline.
- **Recommendation 2 (low):** Add a one-line caution to `.context/praxis/templates/generator/node-subprocess-wrapper.md` pinning/external-dependency guidance about optional browser-automation dependencies (`puppeteer`/`playwright`) triggering large postinstall downloads, pointing at the package's own `skipDownload`-style scoped suppression (not project-wide `omit=optional`). Apply inline.

## Routing

REQUEST_CHANGES → dispatch the **review-fix** step. It applies: (a) the L1 code/briefing fix, (b) the A4 AVL advance to Confirmed in spec.md (A1 unchanged), (c) both approved Section-3 template-catalogue edits. No lesson-index edits. After a successful fix the documentation step records `task_status_intent: passed`.
