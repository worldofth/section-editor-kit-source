# Session 6 - 2026-08-07T00:00:00Z

## Task: qfb-2-review - Phase 2 review

**Status**: passed  
**Complexity**: 1hr

---

## Summary

Phase 2 review passed with REQUEST_CHANGES scope applied and successful remediation. The review found the borrow-and-flatten detector mechanism working end-to-end across qfb-2-1 and qfb-2-2, with one Low finding (briefing-accuracy issue) and two AVL disposition options. The human approved all four remediation items: fixing L1 in detector-api.md, advancing AVL A4 to Confirmed, and applying both Section-3 template-catalogue recommendations. All changes applied successfully with validation gates re-run green (133 files / 2083 tests). Phase 2 is now complete and Phase 3 begins.

---

## Review Findings

The review ran independently across all Phase 2 deliverables and recorded the following findings:

**Critical (C)**: None.

**High (H)**: None. The four load-bearing High-risk failure modes (deps-less degrade, resolver reliance, unflattened DOM, auto-gate) were all checked and all clear.

**Medium (M)**: None. The AVL rows touched (A1, A4) were correctly updated with grounded partial-evidence dispositions per contemplative-pause design.

**Low (L)**: 
- **L1** — `generator/detector-api.md` documents an import subpath that throws against the pinned `impeccable@3.5.0` package. The briefing instructed deep subpath import `from '<detector>/cli/engine/design-system.mjs'`, but the exports map restricts to `"."` and `"./browser"` only, throwing `ERR_PACKAGE_PATH_NOT_EXPORTED`. The generator discovered this, worked around it, and documented the drift — so there is no live defect. This is a briefing-accuracy Low for the benefit of the next detector-wrapper task (qfb-4-1). Disposition: approved for review-fix.

**Process Observations**: The review identified four prompt-improvement candidates (L1 briefing fix, optional-dependency download caution, jsdom environment flag, design:nav regeneration note).

---

## Appendix A: Reality-Test Verdict

The spec's contemplative pause reality-test of the borrow-and-flatten assumption (A1, A4) was performed independently by the reviewer. All four key checks passed:

- **A.1** — The detector is the full engine (not regex degrade). Deps present and pinned exact; full-engine `low-contrast` finding fires on bad fixture with real WCAG maths.
- **A.2** — The flatten step feeds real resolved DOM. Unit fixtures pre-flattened; live flatten evidenced by evaluator smoke and qfb-2-2 road-test.
- **A.3** — The design system is injected explicitly from the live contract. Independent `loadDesignSystem()` run confirmed on-token/off-token discrimination.
- **A.4** — Clean variant returns empty. Independent run confirmed `[]` result.

**Sharpens-never-gates** (qfb-2-2): The Phase-3 diff surfaces findings before judgment and states findings "never gates" and "do not block, auto-reject, or auto-advance"; all four gate sentences intact and byte-identical; determinism placement correct.

---

## Human Decisions

The human approved the reviewer's Section 2 and Section-3 recommendations with a REQUEST_CHANGES scope:

**Decision 1: Code Findings**
- Fix L1 by annotating `tasks/qfb-2-1/generator/detector-api.md` to correct the import subpath so it matches the pinned exports map (root-level imports with `parseDesignFrontmatter` alias; deep subpath throws `ERR_PACKAGE_PATH_NOT_EXPORTED`).
- A1: Leave **Pending** (two single-variant exercises are genuinely partial evidence; full cross-variant certification awaits Phase 3+ fan-out).
- A4: **Advance to Confirmed** on the dual-audience contract / detector-parser coexistence claim (well-evidenced across Phase 1 and Phase 2).

**Decision 2: Lessons**
- Approved "no new lessons, no weight adjustments, no deprecations, no merges." Nothing to apply to `lessons/index.yaml`.

**Decision 3: Template Catalogue**
- Recommendation 1 (medium): Add first-class "markdown deliverable + behavioural-browser road-test" evaluator template variant (`prompt-markdown-with-browser-roadtest.md`). Apply inline.
- Recommendation 2 (low): Add optional-dependency caution to `node-subprocess-wrapper.md` pinning guidance. Apply inline.

---

## Remediation Applied

The review-fix step applied all four approved changes (inline execution; no source touched):

**1. L1 — Briefing-accuracy fix (detector-api.md)**
- Rewrote "The design system is passed EXPLICITLY" section's step 2 to import from package root.
- Added callout: against `impeccable@3.5.0` the exports map exposes only `"."` and `"./browser"`, so deep subpath throws `ERR_PACKAGE_PATH_NOT_EXPORTED`; parser reachable at root only under alias `parseDesignFrontmatter`; `normalizeDesignSystem` is root export.
- Updated downstream references to the alias name for consistency.
- Verified against live wrapper: `scripts/design-floor.mjs` line 89 imports matching the corrected briefing exactly.

**2. AVL A4 → Confirmed**
- File: `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md`
- A4 row Current Status **Pending → Confirmed**.
- Updated Outcome to cite well-evidenced coexistence claim (Phase 1 parse + inertness; Phase 2 live `normalizeDesignSystem` discrimination; reviewer's independent `loadDesignSystem()` re-run).
- Added parenthetical noting A1 remains Pending pending Phase 3+ cross-variant fan-out.
- A1 row: **untouched**, left Pending per human decision.

**3. Template Catalogue Recommendation 1 — New evaluator variant**
- New file: `.context/praxis/templates/evaluator/prompt-markdown-with-browser-roadtest.md`
- Composes Phases S / P / Q + Phase Behavioural-S with Phase Br (fr-6-1 shape).
- Legitimises `[browser]` validations entry on markdown deliverable.
- Folds in narrower infra-driving-route Phase Po token set for SKILL edits.
- Updated `composition-diagram.md` to register the new variant with H3 subsection, Template Reference entry, and cross-reference exception clause in `prompt-markdown-only.md`.

**4. Template Catalogue Recommendation 2 — Node-subprocess-wrapper caution**
- File: `.context/praxis/templates/generator/node-subprocess-wrapper.md`
- Added "Optional browser-automation dependency caution" to § Version-pin / pinning guidance.
- Notes that pinning `puppeteer`/`playwright` dependencies may trigger large postinstall browser downloads.
- Recommends scoped config (`"puppeteer": { "skipDownload": true }`), not project-wide `--omit=optional`.
- Cites qfb-2-1's ~2.5 GB Chromium discovery.

---

## Not Applied

- **No lesson-index edits.** Decision 2 approved "no new lessons."
- **A1 unchanged.** Explicitly left Pending per human decision.
- No live source defect existed for L1 (the wrapper already imports correctly); this was a task-input briefing-accuracy fix only.

---

## Validation Gates (re-run; all green)

Changes 1/3/4 are metadata/template/briefing files; change 2 is spec.md — none touch runtime source. Gates re-run per `test-failures-never-out-of-scope`:

| Gate | Command | Exit | Result |
|------|---------|------|--------|
| Type-check | `npm run type-check` | 0 | PASS |
| Lint | `npm run lint` | 0 | PASS |
| Test | `npm run test --` | 0 | PASS — 133 files / 2083 tests passed |

Build: N/A (markdown/spec deliverables; no bundle impact).

`git status` confirmed exactly five expected files changed (4 modified + 1 new): `spec.md`, `qfb-2-1/generator/detector-api.md`, `templates/composition-diagram.md`, `templates/generator/node-subprocess-wrapper.md`, and `templates/evaluator/prompt-markdown-with-browser-roadtest.md` (new).

---

## Lessons Applied

The review-fix step applied the following lesson patterns:

- **`subprocess-injection-via-args-array` (weight 3)** — Applied and code-confirmed. Independent sweep found zero executable-code matches (comment lines only). Every call site passes array literals through single `runAgentBrowser` funnel. Effective, uniform.
- **`inline-embedded-infra-copy-drifts-without-a-seed-directory` (weight 2)** — Correctly did NOT fire. The generator pinned npm package rather than vendoring `cli/`, so no inline infra copy to drift.
- **`test-failures-never-out-of-scope` (weight 5)** — Applied three times over Phase 2. In-scope fixes for pre-existing `@types/node` ERESOLVE and `Element is not defined` crash, plus full-suite re-run after iter-2. Green independently reproduced.
- **`conversational-skill-validation-discipline` (weight 4)** — Applied in qfb-2-2 across all three bound disciplines. Main-thread execution; verbatim-recording with `rg -F` confirmatory greps; sharpens-not-gates realised structurally.
- **`handoff-runtime-read` (weight 5)** — Applied in qfb-2-2. Generator read qfb-2-1's iter-2 passing handoff and cross-checked live `design-floor.mjs` before authoring, matching wired invocation to wrapper's real dual contract.

---

## Phase Completion

With qfb-2-review passing, Phase 2 is complete. The phase spanned three tasks:
- qfb-2-1: Pin Impeccable detector + build flatten-and-invoke wrapper (passed, iter-2)
- qfb-2-2: Wire detector floor into design-route Phase 3 gate (passed)
- qfb-2-review: Phase 2 review (passed, remediation applied)

Next phase advances to Phase 3 (Expressive-budget layer). The first pending task with satisfied dependencies is qfb-3-1 (Add the five-axis budget vocabulary to the design-contract generator), whose dependency `qfb-2-review` is now passed.

---

## Follow-on Observations

- **Re-review recommended**: No. The remediation is contained metadata/template/briefing edits with no live-code surface. The reviewer already recommended APPROVE with these as the only follow-ups, and the human-decision scope was applied exactly. A full re-review is not warranted.
- **Deferred items**: None. All approved findings applied.
- **Open coordination notes**: None (swept in review-fix).

---
