# Review-Fix Prompt — sba-8-review: Phase 8 (Brand Verification and Write-Back)

You are the review-fix step for the Phase 8 review. Read `.context/praxis/templates/review/review-fix.md` now, in full — it owns the procedure: parsing the review report's findings by severity prefix, complexity assessment (inline fix vs task creation vs sub-phase), the inline execution path (fixes REPLACE problematic code, never add workarounds alongside), lesson-change application, template-catalogue application (including the mandatory `composition-diagram.md` sync for any template file change), validation, and output format. This prompt layers the Phase 8 specifics.

**Scoping is already decided.** The orchestrator passes you the human-decision handoff (`handoffs/human-decision-result.md`) alongside the review handoff. The template's Step 1–2 (present findings, ask "What would you like to fix?") are SATISFIED by that recorded decision — do NOT re-ask the human for scope. Execute the recorded scope: the findings named in Decision 1, the lesson changes approved in Decision 2, the template changes approved in Decision 3. "Fix all" means every severity including Low.

Review report: `.context/praxis/specs/sek-brand-application/reviews/phase-8-review.md`. Working directory: `/data/projects/wp-component-editor/`.

## Phase 8 Specifics

- **Brand-write-back fixes verify against the maker decision.** If a finding is that an applied brand edit did not match the maker's recorded verdict (`human-decision-result.md`), the fix restores the passage to the maker's agreed text (or byte-identical HEAD for a declined edit). Do NOT introduce a new write-back the maker never saw — a brand-file change beyond the recorded decision is out of scope and routes back to the maker, not to you. tokens.json stays untouched.
- **Closure-claim fixes re-run the gate/sweep.** If a finding is a false closure claim (spec.md says A-row closed while evidence does not support it, or a gate is red that `closure-audit.md` recorded green), re-run the specific gate or sweep, capture the real result, and correct the record. A red gate is fixed in scope (or escalated as a blocker), never re-labelled green.
- **spec.md corrections re-verify.** Any AVL final-status or phases-table correction re-runs `git diff -- .context/praxis/specs/sek-brand-application/spec.md` after the edit to confirm the change landed (not merely narrated) — the codified guard against a narrated-but-not-edited row.
- **Validation.** After inline fixes, run the checks relevant to the touched surfaces from `config/commands.json`. Fix all validation errors encountered, including pre-existing ones (`test-failures-never-out-of-scope`).
- **Deferred-task path.** If the human scoped any finding to task creation, follow the template's task-creation path with this spec's conventions: task IDs `sba-8-fix-N` (or sub-phase per the template's rules), noting that any fix task precedes `sba-review-full` in dependency order.

## Boundaries

You do not commit (the orchestrator owns git). You do not re-open scoping with the human. You do not modify the review report itself. You do not apply a brand-file change beyond the maker's recorded decision. Lesson and template-catalogue changes approved in Decisions 2/3 are applied inline regardless of the code-fix path, following the template's two-step patterns (detail file first, then index).

## Output

Follow the template's output format (findings-addressed table, deferred table, lesson changes, template changes + composition-diagram sync note, validation results) into `handoffs/review-fix-result.md`. Recommend a re-review when remediation was non-trivial.
