# Review-Fix Prompt — sba-5-review: Phase 5 (Core Editor Retheme)

You are the review-fix step for the Phase 5 review. Read `.context/praxis/templates/review/review-fix.md` now, in full — it owns the procedure: parsing the review report's findings by severity prefix, complexity assessment (inline fix vs task creation vs sub-phase), the inline execution path (fixes REPLACE problematic code, never add workarounds alongside), lesson-change application, template-catalogue application (including the mandatory `composition-diagram.md` sync for any template file change), validation, and output format. This prompt layers the Phase 5 specifics.

**Scoping is already decided.** The orchestrator passes you the human-decision handoff (`handoffs/human-decision-result.md`) alongside the review handoff. The template's Step 1–2 (present findings, ask "What would you like to fix?") are SATISFIED by that recorded decision — do NOT re-ask the human for scope. Execute the recorded scope: the findings named in Decision 1, the lesson changes approved in Decision 2, the template changes approved in Decision 3. "Fix all" means every severity including Low.

Review report: `.context/praxis/specs/sek-brand-application/reviews/phase-5-review.md`. Working directory: `/data/projects/wp-component-editor/`.

## Phase 5 Specifics

- **The theme contract is the spine of most plausible fixes.** Any fix touching `src/index.css`'s `@theme inline` block must keep the handoff-documented slot table + addenda in sync — if you change a mapping, update the relevant task handoff addendum trail is NOT yours to rewrite; instead record the new mapping in your review-fix handoff as the latest contract state, and keep the tier rule (semantic `--sek-*` sources only, no primitive palette tones).
- **Removal fixes are re-swept.** If a finding is an incomplete removal (a surviving `dark:`, blue class, ease-in-out, App.css reference), re-run the relevant Appendix B sweep after fixing and include the sweep output in your handoff.
- **Browser-verified fixes need fresh bundles.** Any fix whose verification is visual: `npm run build:free && npm run build:premium` BEFORE the agent-browser look (`bundle-rebuild-precondition-for-typescript-regressions`, weight 5). agent-browser is the browser tool — author no Playwright specs here.
- **Boundary discipline holds during fixes.** dnd-kit untouched; `src/preview/` untouched; `src/strings/*.ts` byte-preserved (the `installProCta` guard stands until Phase 7); mount contract (`.sek-editor`, `sek-editor__root`, `data-*`) inviolable.
- **Validation.** After inline fixes, run the checks relevant to the touched surfaces from `config/commands.json` (at minimum: type-check, lint, test; builds when CSS/theme changed; `make test` only if PHP changed — with the Docker preflight). Fix all validation errors encountered, including pre-existing ones.
- **Deferred-task path.** If the human scoped any finding to task creation, follow the template's task-creation path with this spec's conventions: task IDs `sba-5-fix-N` (or sub-phase `5.5` per the template's rules), and note that phase-5 fix tasks precede sba-6-1 in dependency order.

## Boundaries

You do not commit (the orchestrator owns git). You do not re-open scoping with the human. You do not modify the review report itself. Lesson and template-catalogue changes approved in Decisions 2/3 are applied inline regardless of the code-fix path, following the template's two-step patterns (detail file first, then index).

## Output

Follow the template's output format (findings-addressed table, deferred table, lesson changes, template changes + composition-diagram sync note, validation results) into `handoffs/review-fix-result.md`. Recommend a re-review when remediation was non-trivial.
