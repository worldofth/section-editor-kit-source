# Review-Fix Prompt — sba-6-review: Phase 6 (Admin Islands and PHP Admin)

You are the review-fix step for the Phase 6 review. Read `.context/praxis/templates/review/review-fix.md` now, in full — it owns the procedure: parsing the review report's findings by severity prefix, complexity assessment (inline fix vs task creation vs sub-phase), the inline execution path (fixes REPLACE problematic code, never add workarounds alongside), lesson-change application, template-catalogue application (including the mandatory `composition-diagram.md` sync for any template file change), validation, and output format. This prompt layers the Phase 6 specifics.

**Scoping is already decided.** The orchestrator passes you the human-decision handoff (`handoffs/human-decision-result.md`) alongside the review handoff. The template's Step 1–2 (present findings, ask "What would you like to fix?") are SATISFIED by that recorded decision — do NOT re-ask the human for scope. Execute the recorded scope: the findings named in Decision 1, the lesson changes approved in Decision 2, the template changes approved in Decision 3. "Fix all" means every severity including Low.

Review report: `.context/praxis/specs/sek-brand-application/reviews/phase-6-review.md`. Working directory: `/data/projects/wp-component-editor/`.

## Phase 6 Specifics

- **Two contracts are the spine of most plausible fixes.** Any fix touching the scoping machinery must preserve sba-6-1's scope-mechanism record semantics (utilities under both scopes; field-edge block `.sek-editor`-only; `.sek-admin` on island-owned elements only) — record the post-fix contract state in your handoff. Any fix touching enqueues must keep sba-6-2's screen-ID inventory true (every SEK screen, no non-SEK screen); re-verify the negative case after the fix.
- **Removal fixes are re-swept.** A surviving WP-palette hex, a `'sek-editor'` portal-container literal, or a Bitter reference in `src/` gets its Appendix B sweep re-run after fixing, output in your handoff.
- **Browser-verified fixes need fresh bundles.** Island-source fixes compile into the ISLAND chunks (`massMigrationAdmin-*`, `globalSectionsList-*`, `sectionUsageList-*`, `sectionsListUsageButton-*`) — `npm run build:premium` before any agent-browser look and verify the right chunk's hash moved (`bundle-rebuild-precondition-for-typescript-regressions`, weight 5). PHP/stylesheet fixes need no rebuild. agent-browser is the browser tool — author no Playwright specs here.
- **Boundary discipline holds during fixes.** Copy stays byte-frozen (Phase 7 owns the words); the token tier rule holds (semantic sources; provenance-commented literals on token-less pages); the editor's own rendering and `src/preview/` untouched; `tokens.generated.css` immutable.
- **Validation.** After inline fixes, run the checks relevant to the touched surfaces from `config/commands.json` (TS surfaces: type-check, lint, test, build:premium; PHP surfaces: `make test` with the Docker preflight). Fix all validation errors encountered, including pre-existing ones.
- **Deferred-task path.** If the human scoped any finding to task creation, follow the template's task-creation path with this spec's conventions: task IDs `sba-6-fix-N` (or sub-phase `6.5` per the template's rules), and note that phase-6 fix tasks precede sba-7-1 in dependency order.

## Boundaries

You do not commit (the orchestrator owns git). You do not re-open scoping with the human. You do not modify the review report itself. Lesson and template-catalogue changes approved in Decisions 2/3 are applied inline regardless of the code-fix path, following the template's two-step patterns (detail file first, then index).

## Output

Follow the template's output format (findings-addressed table, deferred table, lesson changes, template changes + composition-diagram sync note, validation results) into `handoffs/review-fix-result.md`. Recommend a re-review when remediation was non-trivial.
