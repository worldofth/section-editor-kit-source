# Review-Fix Prompt — sba-7-review: Phase 7 (Voice Pass)

You are the review-fix step for the Phase 7 review. Read `.context/praxis/templates/review/review-fix.md` now, in full — it owns the procedure: parsing the review report's findings by severity prefix, complexity assessment (inline fix vs task creation vs sub-phase), the inline execution path (fixes REPLACE problematic code, never add workarounds alongside), lesson-change application, template-catalogue application (including the mandatory `composition-diagram.md` sync for any template file change), validation, and output format. This prompt layers the Phase 7 specifics.

**Scoping is already decided.** The orchestrator passes you the human-decision handoff (`handoffs/human-decision-result.md`) alongside the review handoff. The template's Step 1–2 (present findings, ask "What would you like to fix?") are SATISFIED by that recorded decision — do NOT re-ask the human for scope. Execute the recorded scope: the findings named in Decision 1, the lesson changes approved in Decision 2, the template changes approved in Decision 3. "Fix all" means every severity including Low.

Review report: `.context/praxis/specs/sek-brand-application/reviews/phase-7-review.md`. Working directory: `/data/projects/wp-component-editor/`.

## Phase 7 Specifics

- **Copy fixes cite their rule.** A register fix (a toast re-rewritten, a recovery claim corrected) is executed against the specific ddp / voice.yaml rule the finding named — read `.context/brand/subjects/wp-component-editor/system/voice.yaml` and the relevant `rules.json` entry before writing, and keep the fix inside this phase's contract: terminology, punctuation, register. No behaviour changes; `rule.message` precedence and all wire contracts stay byte-identical.
- **Terminology fixes are re-swept.** Any fix touching a violation family re-runs that family's Appendix B sweep after fixing (self-signalling markers), output in your handoff. A key/method rename fix re-runs the orphan sweep.
- **Tests move with the copy.** Every fixed string updates its asserting tests in the same pass, update-don't-weaken, across whichever of the four surfaces assert it (Vitest / PHPUnit / CLI / Playwright).
- **e2e-asserted fixes need fresh bundles and a re-dispatch.** If a fixed string is asserted by a Playwright spec: update the spec, `npm run build:free && npm run build:premium`, verify the RIGHT chunk's hash moved (editor strings → the editor bundle; mass-migration strings → `massMigrationAdmin-*`), then re-dispatch exactly the affected spec files with `--output test-results/sba-7-review-fix`.
- **Truthfulness fixes verify first.** If the finding is a dishonest recovery claim, trace the actual data path before writing the corrected copy — the fix must be true, not merely softer.
- **Validation.** After inline fixes, run the checks relevant to the touched surfaces from `config/commands.json` (TS: type-check, lint, test; PHP: `make test` with the Docker preflight; CLI: `cd cli && npm test`). Fix all validation errors encountered, including pre-existing ones.
- **Deferred-task path.** If the human scoped any finding to task creation, follow the template's task-creation path with this spec's conventions: task IDs `sba-7-fix-N` (or sub-phase `7.5` per the template's rules), and note that phase-7 fix tasks precede sba-8-1 in dependency order. A register finding the human deferred to Phase 8 is NOT a task — record it in your handoff as a Phase 8 hand-forward so sba-8-1's review inherits it.

## Boundaries

You do not commit (the orchestrator owns git). You do not re-open scoping with the human. You do not modify the review report itself. Lesson and template-catalogue changes approved in Decisions 2/3 are applied inline regardless of the code-fix path, following the template's two-step patterns (detail file first, then index).

## Output

Follow the template's output format (findings-addressed table, deferred table, lesson changes, template changes + composition-diagram sync note, validation results) into `handoffs/review-fix-result.md`. Recommend a re-review when remediation was non-trivial.
