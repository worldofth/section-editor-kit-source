# Review Result — far-8-review: Phase 8 End-to-End Validation

## Recommendation

**APPROVE**

## Summary

Phase 8 validated the frameworks-and-routes migration cleanly. All four mechanical sub-phases (bootstrap cycle, grep sweep, routing exercise, slash-command decay audit) passed on iteration 1 with verbatim evidence captured in `tasks/far-8-1/handoffs/evaluator-result-1.md`. One Medium finding (Q1 — three stale `.claude/` path pointers in user-scoped MEMORY.md) was identified by the evaluator, confirmed to be out of spec scope, and remediated out-of-band with user approval — recorded honestly in `progress/session-018.md`. Validation commands (type-check, lint, tests, build) all pass. The working tree is clean; bootstrap wipe-and-restore left zero drift in `frameworks/` and `context/praxis/`.

## Report Location

Full review report: `.claude/specs/frameworks-and-routes/reviews/phase-8-review.md`

Process reflection: `.claude/specs/frameworks-and-routes/tasks/far-8-review/handoffs/process-reflection-review.md`

## Spec Edits Applied During Review

The Assumption Validation Log row A1 in `.claude/specs/frameworks-and-routes/spec.md` was updated per the review prompt's mandate. The row advanced from `Current Status: Pending` to `Current Status: Partially validated (Phase 8)` with a full Outcome column describing the evidence-based traversal, the five-step verification chain, and the simulation-lossiness caveat (evidence-based trace, not live fresh-session test; final proof belongs to post-spec use).

No other repository files were modified by this review.

## Findings Summary

| ID | Severity | Description | Resolution Path |
|----|----------|-------------|-----------------|
| M1 | Medium | Pipeline-order inversion: far-8-1/index.yaml places generator before evaluator, but prompts use evaluator-first semantics. Generator discovered at runtime and pivoted. No correctness impact. | Catalogue fix — not a Phase 8 remediation commit. Belongs to Template Catalogue Recommendation R1 (formalise evaluator-first framing inside standard pipeline). Action in Phase 9 or post-spec. |
| L1 | Low | `out-of-scope-validation` lesson was applied as a "don't remediate documented preserves" boundary enforcer; this is slightly broader than the lesson's core "don't pass a blocked test as PASS" framing. Not a misapplication; suggests lesson-library evolution. | Deferred to post-spec `compact-lessons`. Options recorded: summary rewrite or split into a secondary `documented-preserves-are-not-findings` lesson. |
| L2 | Low | `progress/session-018.md` does not explicitly note that the four sub-phases were executed twice (once generator-side due to the pipeline inversion, once evaluator-side) — a minor narrative-completeness gap. | Optional polish; not blocking. Full-spec review will aggregate process observations anyway. |

No Critical or High findings.

## Validation Results

| Check | Status | Evidence |
|-------|--------|----------|
| Type-check | PASS | `npm run type-check` (`tsc -b --noEmit`) — clean |
| Lint | PASS | `npm run lint` (`eslint .`) — clean |
| Tests | PASS | 95 test files, 1596/1596 tests passing |
| Build | PASS | `npm run build` — built in 2.67s |
| Scope containment | PASS | `git status` clean at review time; `git diff 16831078..HEAD` shows only spec-internal bookkeeping changes |

## Lesson Alignment Verification

Prescribed lessons for far-8-1: `out-of-scope-validation`, `handoff-runtime-read`.

Both prescribed lessons were genuinely applied:

- **`out-of-scope-validation`**: Applied by the generator to the `skill-implementation.md:33` sweep hit (classified as a documented intentional preserve per Phase 1's handoffs, not as a leak to fix). Also applied structurally by treating the MEMORY.md finding as out-of-scope from the spec's remit.
- **`handoff-runtime-read`**: Applied by the generator re-reading `tasks/far-1-1/handoffs/generator-result-1.md` before classifying the sweep hit. The process reflection confirms this Read call occurred and supplied the classification evidence.

No contradictions between prescription, self-report (generator-result-1.md, session-018.md), and code evidence (no false remediation commits).

No new lessons are prescribed by Phase 8's experience. See review report Section 2 for a low-priority summary-rewrite suggestion for `out-of-scope-validation`.

## Template Catalogue Recommendations

Four recommendations, each with template path, proposed change, evidence, and rationale — detail in the full review report Section 3:

- **R1 (medium)**: Formalise "evaluator-first framing inside standard pipeline" in the catalogue (used twice in this spec: Phase 5 and Phase 8).
- **R2 (medium)**: Add a section to `evaluator/prompt.md` on Phase 1 replacement with task-specific sub-phases for migration/validation tasks (used twice).
- **R3 (medium)**: Codify static-context-file guidance for copy-paste-critical patterns (grep sweeps, seed-set manifests) — used three times in this spec.
- **R4 (low)**: Add iteration-1 fallback guidance to `generator/general.md` (redundant if R1 is adopted).

These are candidates for Phase 9's backport scope or for post-spec template authoring — not Phase 8 remediation.

## Decision

**APPROVE**. Phase 8 closes cleanly. No blocking findings. A1 row has been updated during this review. No remediation commit required beyond the `spec.md` row edit applied in this review. Phase 9 (backport spec-authored lessons and templates) can proceed.
