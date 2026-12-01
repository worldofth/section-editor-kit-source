# Human Decision — cef-7-review (Phase 7)

This step pauses the pipeline for the human. The orchestrator runs in the main conversation thread, presents the review report's findings inline, and walks through three sequential decision points. The human's responses are captured into the human-decision handoff.

Read the review report at `.claude/specs/config-editor-fixes/reviews/phase-7-review.md` (or `phase-7-re-review.md` on re-review) before presenting. The report follows the structure in `.claude/templates/review/phase-review.md`.

For the canonical 3-gate decision structure (Decision 1: Code Findings; Decision 2: Lessons; Decision 3: Template Catalogue), follow `.claude/templates/review/human-decision.md`. Below are Phase 7-specific notes to surface during each decision.

---

## Phase 7-specific notes for Decision 1 (Code Findings)

**Severity calibration**:
- **Critical** — Hidden-field round-trip broken at the kitchen-sink (cef-4-3 implementation does not work end-to-end). Catalogue housekeeping (cef-7-0) introduced a regression to other lessons or templates. Browser validation (cef-7-3) was fabricated rather than executed.
- **High** — A field type with verified `fail-render` / `fail-save` from cef-7-3 that has NOT been addressed by a cef-7-fix-N task. Audit (cef-7-1) materially under-counted field types or missed a category. Kitchen-sink missing a field type the audit recommended (without documented exclusion). main.yaml registration missing or wrong shape.
- **Medium** — Catalogue edits with shape drift (e.g., new lesson missing a frontmatter field; template insertion in wrong section). Compound-field sub-keys mismatched in Blade (e.g., `$data['address']['street']` but actual storage uses `formatted`). Test page left published instead of trashed.
- **Low** — Coverage table formatting issues; screenshot naming inconsistencies; minor wording in deliverables; Phase 7 deviation count vs spec baseline observation.

**Likely findings to anticipate**:
- cef-7-3 may have surfaced one or more `fail-*` / `partial` verdicts. If cef-7-fix-N tasks have already addressed them, the review may verify those fixes landed cleanly. If the human deferred them post-cef-7-3, this review is the gate where they get classified (REQUEST_CHANGES means "create cef-7-fix-N tasks now"; APPROVE means "defer to a future spec").
- The schema regeneration deviation in cef-7-2 (`src/types/index.ts` extension) may surface as a "scope expansion" finding — was it the right call?
- If the kitchen-sink should be retained as a long-term canary, that's a "Spec Closure Readiness" note rather than a code finding.

---

## Phase 7-specific notes for Decision 2 (Lessons)

cef-7-0 added two new lessons (`fixture-isolation-for-round-trip-tests`, `spec-assumed-URL-verification`) and promoted two (`handoff-runtime-read`, `sweep-table-in-handoff`). Phase 7 itself was the first full-cycle test of the new lessons — `fixture-isolation` was prescribed on cef-7-3, and `spec-assumed-URL-verification` was applied in cef-7-3's URL preflight step.

The review may recommend:
- Promoting `spec-assumed-URL-verification` from weight 1 → 2 if cef-7-3's verification step caught a URL issue (validating the lesson)
- Adjusting `fixture-isolation-for-round-trip-tests` weight or wording if its application in cef-7-3 surfaced edge cases the lesson didn't anticipate
- Adding a new lesson if Phase 7 surfaced a pattern not yet in the catalogue (e.g., "compound-field sub-keys are stored shapes from React components, not editor-control declarations from field-type YAMLs" — discovered during cef-7-2)
- Deprecating no-op lessons (none anticipated)

---

## Phase 7-specific notes for Decision 3 (Template Catalogue)

cef-7-0 already applied four template additions in this phase. The review may surface follow-on candidates:
- `generator/audit.md` was used twice in this phase (cef-7-1 read-only, cef-7-3 browser-driven). If their procedure files diverged in shape, formalising the read-only vs mutation-driven variants is a candidate.
- `generator/general.md` was used for cef-7-2 (kitchen-sink authoring). If a "fixture authoring" pattern recurs (kitchen-sink fixtures in future specs), formalising `generator/fixture-authoring.md` may be a candidate.
- The browser-procedure shape from cef-7-3 (snapshot → populate → save → render → verify → cleanup) may deserve a template if browser-driven validation tasks recur.

Decision options for each: APPROVE TEMPLATE CHANGES (include in review-fix), APPROVE SOME, REJECT, SPAWN STANDALONE TASK.

---

## Routing (after Gate 3)

- **APPROVE** (Decision 1) → skip review-fix; documentation step closes cef-7-review with status passed
- **REQUEST_CHANGES** → review-fix executes against the scoped findings; documentation step closes
- **BLOCK** → cef-7-review marked failed; cef-final stays blocked; human decides next action (re-open cef-7-3? new fix tasks?)

After cef-7-review passes (whichever path), cef-final's dependencies are satisfied (`cef-review-full` already passed; `cef-7-review` newly passed). Spec closure becomes ready.

For the canonical 3-gate decision structure, response formats, and emit-handoff instructions, follow `.claude/templates/review/human-decision.md`.
