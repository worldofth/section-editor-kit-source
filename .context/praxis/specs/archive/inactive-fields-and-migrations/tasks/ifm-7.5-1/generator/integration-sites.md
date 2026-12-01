# Integration sites — ifm-7.5-1

Files your walker touches, the descent shape reference, the bundle-rebuild discipline, and the cross-bundle reach question.

## Files in scope

**Must read first (the canonical descent):**
- `src/lib/sectionsDataLayer.ts` — `reconcileFields` (lines ~245-389), `reconcileSections` (lines ~95-148), `reconcileSection` (find via grep — same file). These define the descent contract your walker mirrors.

**Must touch (one or both, depending on Option A vs B):**
- `src/main.tsx` (~200 lines) — the entry point. Top-level reconcile + migrate wired at lines ~157-195. Your walker is invoked here against the reconciled tree.
- `src/lib/sectionsDataLayer.ts` (~1230 lines) — if Option A (augment), `reconcileSection` / `reconcileFields` gain a migration call at the section-instance boundary. If Option B (sibling walker), this file is read-only.

**New file (only if Option B):**
- A new file under `src/lib/migrations/` — naming is up to you. Candidates: `descend.ts`, `walker.ts`, `migrateSections.ts`. Pick something that reads as a verb-phrase pair with `migrateAfterReconcile`.

**Touched if you extend the failure message format:**
- `src/hooks/useMigrationFailureDrain.ts` — the drain hook + `formatFailure` helper.
- `src/hooks/useMigrationFailureDrain.test.ts` — must stay green; update the StrictMode double-mount test message-content assertion to match any new format.

**Test corpus (must touch):**
- For Option A: extend `src/lib/sectionsDataLayer.test.ts` with the descent-shape cases.
- For Option B: create a co-located `.test.ts` next to your new walker file with the same cases.
- New Playwright spec at `tests/e2e/premium/migrations-recursive-descent.spec.ts` (or in `tests/e2e/free/` if you choose the free-site fixture path). One spec file is sufficient; multiple test cases inside it cover the descent shapes.

## Descent shape reference diagram

`.context/praxis/diagrams/architecture/reconciliation-flow.md` is the existing mermaid diagram for the reconciliation pipeline. It is listed in this task's `diagrams` array in the global tasks index. Review it before writing the walker; if your fix changes the depicted flow, propose an update to that diagram in your Deviations section (the documentation step will then evaluate whether to commit the update).

## Bundle-rebuild precondition (weight 5)

Lesson `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) is binding for this task. TypeScript source changes are SEMANTICALLY INERT in the browser until `npm run build:free && npm run build:premium` runs after the Edit and before any Playwright dispatch. The WordPress plugin's browser surface executes the compiled JS bundle in `dist/assets/`, not the TypeScript source.

The evaluator will pre-rebuild before dispatching Playwright. You should also rebuild locally before running your own browser smoke against the docker site.

## Which bundle ships this code?

`src/main.tsx`, `src/lib/sectionsDataLayer.ts`, and `src/lib/migrations/` all live in the FREE plugin's source tree but ship in BOTH the free and premium bundles (the premium plugin extends the free plugin; the editor surface is the same). Confirm via `vite.config.ts` and the build profile gates if unsure. Both `build:free` and `build:premium` must succeed.

This is why the evaluator's mechanical-checks phase keeps both `build:free` AND `build:premium` even though no premium-specific code changes — the changes must not regress either bundle.

## Cross-task hand-off — ifm-7.5-2 awaits

ifm-7.5-2 (PHP mass-migration recursive descent) is the symmetric server-side fix. It is authored as part of this same phase, listed as a dependent of ifm-7.5-1 in the tasks index. The two tasks share an architectural shape — both walkers mirror `reconcileFields`' descent contract — but operate in different languages against different data.

ifm-7.5-1 (this task) is purely client-side TS. You do NOT touch any PHP. If during your walk you discover something load-bearing for ifm-7.5-2 (e.g., the PHP `_wce_data` shape's deeper nesting characteristics, or the ConfigLoader's `assembleSection` migration propagation behaviour), record it in your generator-result handoff's Notes section so ifm-7.5-2's authoring step picks it up at creation time.

## Cleanup discipline if you go Option A

If you augment `reconcileFields` (Option A), the existing top-level migrate call at `src/main.tsx:172-182` may become partially redundant — top-level migrations would still run (PostTypeConfig.migrations applies at the page-type level, not on a specific section), so the call must remain. Do NOT delete it. The cleanup discipline here is small: just ensure no duplicate work happens, and document the choice clearly so future readers can tell which migration call handles which scope.

If you go Option B (sibling walker), no cleanup is needed — the top-level migrate call is untouched, and your new walker is additive against the reconciled tree.

Either way, the `refactors-replace` lesson (weight 3) applies only if you actually replace something. Don't fabricate a replacement just to invoke the lesson.

## Validations the index already declares

The task's index entry sets `validations: [type-check, lint, test, browser, build]`. The evaluator runs each. No `php-test` (no PHP changes); no `lint-config` (no YAML schema changes — the migrations key already exists in both JSON schemas from ifm-1-1).
