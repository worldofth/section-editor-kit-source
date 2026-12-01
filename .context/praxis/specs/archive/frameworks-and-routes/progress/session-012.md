# Progress Session 012 — Phase 5 Review-Fix

**Timestamp**: 2026-04-22T05:00:00Z
**Task**: far-5-review
**Type**: review-fix
**Status**: passed

## Summary

Phase 5 review closed APPROVE with one Medium finding (M1 — spec.md Assumption A5 not updated after clean Phase 5 pass) plus two lesson weight adjustments (L1, L2) and one low-priority template clarification (T1). The human-decision gate approved M1, L1, L2, and T1; T2 was explicitly deferred to Phase 8. The review-fix step applied all approved changes inline with all four validation gates (type-check, lint, test, build) passing cleanly.

No source code changed; all edits were markdown and YAML catalogue maintenance. Phase 5's scaffold output (`context/praxis/`) was not touched — the finding concerned the assumption log narration, not the scaffold itself.

## Changes Applied

### M1 — spec.md Assumption A5 row update
**File**: `.claude/specs/frameworks-and-routes/spec.md:71`
**Change**: `Current Status: Pending → Validated`. `Outcome` column populated with one-paragraph summary citing Phase 5 evidence — 11 directories + 13 files matching seed-set manifest byte-for-byte, YAML/JSON parse clean, Phase D idempotence `DIFF CLEAN` with quality-assessed refusal message, Phase E wipe-and-regenerate byte-identical per sha256sum, Phase F project-agnostic grep zero functional hits (two angle-bracket placeholder matches in commands.json, allowed by portability discipline), evaluator passed iteration 1 with generator skipped.

### L1 — `two-pass-acceptance-audit` weight increment
**File**: `.claude/lessons/index.yaml:187`
**Change**: `weight: 1 → 2`
**Rationale**: Three effective applications within the frameworks-and-routes spec (far-3-1 routes.md audit, far-4-1 init SKILL.md audit, far-5-1 init scaffold audit). Lesson is consistently effective when prescribed.

### L2 — `three-layered-portability-discipline` weight increment
**File**: `.claude/lessons/index.yaml:193`
**Change**: `weight: 1 → 2`
**Rationale**: Two-phase effective application — far-4-1 canonical placeholder content in SKILL.md inline blocks + far-5-1 evaluator confirmatory grep. All three layers (prompt directive, canonical placeholder content, evaluator grep) independently converged on zero project leaks.

### T1 — Bash path-convention guidance
**File**: `.claude/templates/evaluator/prompt.md` (new subsection after "Working Directory" block)
**Change**: Added "Path Conventions in Bash Commands" subsection. Recommends project-relative paths for in-tree file operations once `cd {working-directory}` has been prefixed; reserves absolute paths for out-of-tree locations (e.g., `/tmp/` scratch files) or cases where a command explicitly needs the absolute form. States that mixing conventions adds cognitive overhead without affecting correctness.
**Evidence**: Evaluator process reflection for far-5-1 reported three instances of absolute-vs-relative path switching during the six-phase execution. Low-priority, non-breaking clarification.

### T2 — DEFERRED (not applied)
**File**: would be `.claude/templates/evaluator/filesystem-scaffold-assessment.md`
**Decision**: Human-decision gate explicitly deferred to Phase 8. Phase 8's end-to-end validation may use the same six-phase shape (pristine-state guard → execute → structural audit → idempotence → wipe-and-regen → portability grep); if so, two-occurrence pattern will justify codification. One occurrence (far-5-1) is insufficient.

## Composition-Diagram Sync

No updates to `.claude/templates/composition-diagram.md` required:
- `evaluator/prompt.md` is already catalogued at line 216 (already listed, content-only change)
- No files added, renamed, removed, or materially repurposed
- L1/L2 are lesson-index entries, not template catalogue entries

## Scope-Containment Check

Edits were confined to the review-fix scope declared in the prompt:
- `.claude/specs/frameworks-and-routes/spec.md` (A5 row)
- `.claude/lessons/index.yaml` (L1, L2 weight adjustments)
- `.claude/templates/evaluator/prompt.md` (T1 subsection)
- `.claude/specs/frameworks-and-routes/tasks/far-5-review/handoffs/review-fix-result-1.md` (this step's handoff)
- `.claude/specs/frameworks-and-routes/progress/session-012.md` (this session)
- `.claude/specs/frameworks-and-routes/progress/index.yaml` (session registration)

No source code (`src/`, `site/`), no `frameworks/`, no `context/praxis/` (Phase 5 output remains untouched), no other specs.

## Validations

- Type-check: PASS (`npm run type-check` — `tsc -b --noEmit` exit 0)
- Lint: PASS (`npm run lint` — `eslint .` exit 0)
- Tests: PASS (95 test files, 1596 tests, all passing)
- Build: PASS (`npm run build` — built in 2.26s)

Markdown/YAML edits touch no runtime code; passes were expected. No pre-existing validation failures surfaced.

## Lessons Applied

- **`out-of-scope-validation`** — The review-fix step respected the human-decision gate's explicit skip on T2 rather than applying a review recommendation reflexively. T2 is deferred, not silently dropped.
- **`acceptance-criteria`** — Spec A5 Outcome paragraph was populated with concrete phase-by-phase evidence citations (Phase B/C, Phase D, Phase E, Phase F) rather than vague "Phase 5 passed" prose, matching the review recommendation's substantive structure.

## Next Action

- Documentation step writes the `review-fix` documentation session and updates `tasks/index.yaml` status for far-5-review.
- Orchestrator commits the combined changeset (spec.md + lessons + template + handoffs + session files + progress index) after the documentation step returns.
- Proceed to Phase 6 (`far-6-1`): populate `context/praxis/` with CONTEXT-classified content.
