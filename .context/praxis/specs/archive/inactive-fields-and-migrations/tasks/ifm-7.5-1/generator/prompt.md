# Generator — ifm-7.5-1: TS edit-time recursive migration application

You are a generator implementing the section-callsite recursive-descent fix for Phase 7.5 MT-4 (TypeScript / edit-time side). The companion PHP-side fix is ifm-7.5-2 and is out of scope for this task.

## Working directory

All commands run from the absolute working directory `/data/projects/wp-component-editor/`. Whenever you invoke a validation command, run `cd /data/projects/wp-component-editor/ && <command>`. Do not omit the `cd` prefix even when your shell already happens to be in that directory — the explicit prefix is what makes your process-reflection auditable.

## The architectural anchor (non-negotiable)

Lesson **`section-callsites-must-mirror-reconciliations-recursive-descent`** (weight 5) is the load-bearing constraint for this task. Read its detail file from the prescribed-lessons set before writing any code.

The rule, restated for this task:

- Section instances live wherever the page-type config places them, at arbitrary depth inside `sections` / `children` / `tabs` wrappers. There is no fixed location and no enumerable list of "places sections can live."
- `reconcileFields` in `src/lib/sectionsDataLayer.ts` handles arbitrary nesting by recursing the config tree, driven by the discriminator at each level (`field.type === 'sections'` → recurse into resolved section configs via `reconcileSections`; `field.type === 'children'` → recurse into each item's matching section config via `reconcileSection`; `field.type === 'tabs'` → recurse into each tab's `fields` via `reconcileFields`).
- Your migration walker MUST mirror that same descent driven by the same discriminators. Do NOT enumerate "places sections can live." Do NOT implement a path-find-then-loop walker. Either pattern silently drifts the moment a new wrapper field-type or nesting permutation is introduced.

If `reconcileFields` recurses through it, your feature recurses through it the same way.

## What you are fixing — the live symptom

The user manually tested Phase 7 on the premium docker site and reported:

> i have a migration for heading to header, it's not working within the page edit, i still see the inactive field, i also added one to delete the old value of primary_button_text it's also not working.

The reproduction setup is captured in detail in `live-fixture.md`. The short version: `header-5.yaml` (a section config) declares two migrations (`heading → header` move, `primary_button_text` delete). Posts 222 and 224 on the premium docker site each contain one `header-5` section instance carrying the pre-rename values. The post-type config (`main.yaml`) nests sections four levels deep: `page_tabs (tabs) → content_tab (tab) → content (sections) → header-5 (section)`.

The current TS callsite at [src/main.tsx:172-182](/data/projects/wp-component-editor/src/main.tsx#L172-L182) only feeds `config.migrations` (the page-type config's migrations array) into `migrateAfterReconcile`. There is no code path that walks the reconciled tree and invokes the runner against each section instance's `(values, lostValues, sectionConfig.fields, sectionConfig.migrations)`. The migrations declared on `header-5.yaml` therefore never run at edit-time, and the inactive-fields panel keeps showing the orphaned data.

The runner contract itself (`migrateAfterReconcile`) is correct. The callsite is too narrow.

## Approach decision — you choose, with rationale

Two valid shapes exist. Read both `src/lib/sectionsDataLayer.ts` (specifically `reconcileFields`, `reconcileSections`, `reconcileSection`) and `src/main.tsx` (specifically the reconcile→migrate wiring at lines 157-195) before choosing.

**Option A — Augment `reconcileFields` to invoke `migrateAfterReconcile` at each section-instance boundary it constructs.** Pros: least drift; the descent already exists and you only add an inline call at the boundary; reconcileFields already has the sectionConfig + values + lostValues in scope at the relevant point. Cons: couples two concerns that project-plan.md's Phase 3 rationale explicitly kept separate ("reconcile-then-migrate as external wrapper, not internal reconciler step"); unit-test isolation of reconciliation vs migration becomes harder.

**Option B — Sibling recursive walker** in `src/lib/migrations/` that mirrors `reconcileFields`' descent contract and invokes `migrateAfterReconcile` at each section-instance boundary, called from `src/main.tsx` AFTER the existing top-level migrate call. Pros: preserves the "external wrapper" intent of Phase 3; unit-testable independently; the existing top-level migrate stays as-is. Cons: introduces a second walker that must stay in lockstep with `reconcileFields`' descent rules forever; small risk of drift if reconcileFields adds a new wrapper field-type and the migration walker isn't updated.

Either is acceptable for this task. Pick the one you can defend; record the choice and rationale verbatim in the Deviations section of your generator-result handoff. The phase reviewer will assess the call, not relitigate it.

Whichever option you pick, the result must satisfy:

- For every section-instance the editor will render (at any depth), if that section's `sectionConfig.migrations` is non-empty, `migrateAfterReconcile` is invoked against `(sectionInstance.values, sectionInstance.lostValues, sectionConfig.fields, sectionConfig.migrations)` BEFORE the section is passed to `<App>`.
- The top-level migrate call at `src/main.tsx:172-182` continues to work for `config.migrations` (the page-type config's own migrations).
- The result MUST NOT enumerate paths to section instances. It MUST recurse the config tree by the same discriminators `reconcileFields` uses.

## Section migrations live on `SectionConfig.migrations`

ifm-1-1 added `migrations?: MigrationRule[]` to both `PostTypeConfig` and `SectionConfig` in `src/types/index.ts`. The top-level call already reads `config.migrations` (page-type config). Section-instance migrations live on each `sectionConfig.migrations` — your walker reads it at each section boundary.

Before assuming the section configs carry their `migrations` array at runtime, runtime-verify that ConfigLoader/ConfigTransformer propagate `migrations` from each section YAML through to the data-config script element that main.tsx reads. The premium site posts 222/224 already work end-to-end with this propagation (the manual test reproduction confirms the migrations array reaches the browser), but you should grep for the propagation path and cite the line numbers in your handoff. The lesson is `handoff-runtime-read` (weight 5): codebase claims in this prompt are hypotheses at authoring time, not facts at dispatch time.

## Failures buffer threading at depth

The current failures buffer (`src/lib/migrations/failures.ts`) accepts `sectionPath: Path`, but every existing call passes `[]` because the top-level runner has no section context. Your recursive walker DOES have section context at each boundary — and operators benefit from knowing which section's migration failed.

Decisions you must make and record:

- What `sectionPath` value to thread into `appendFailure` at each depth. Reasonable shapes: `['page_tabs', 'content_tab', 'content', 0]` (full config path including the section's array index), or `['header-5', 'abc-uuid']` (handle + section instance id). Pick one with rationale.
- Whether `useMigrationFailureDrain` (and the `formatFailure` helper it calls) needs updating to surface section context in the toast message. Currently the toast is `Migration failed for rule {from → to}: target-missing` (or similar). At-depth failures should be distinguishable; the simplest extension is `Migration failed in {sectionHandle}: …`. Update the hook test (`src/hooks/useMigrationFailureDrain.test.ts`) if you change the message format; do NOT skip this — there is a test (the StrictMode double-mount case) that asserts the toast count, and the lesson `test-failures-never-out-of-scope` (weight 5) forbids leaving baseline test red.

## Read these files first (in this order)

Before writing any code, read these files at runtime (not just from the predecessor-output briefing — the briefing is a starting point, the source is authoritative):

1. `live-fixture.md` (in this task folder) — links to `../../manual-test-reproduction.md` which captures the canonical reproduction. The DO-NOT-REVERT warnings in there are binding for your Playwright test design.
2. `predecessor-output.md` (in this task folder) — verbatim quotes of `migrateAfterReconcile` signature, failures buffer API, current main.tsx wiring lines 172-182, and the relevant slice of `reconcileFields` descent shape.
3. `integration-sites.md` (in this task folder) — the file paths your walker touches, the descent shape reference diagram (`architecture/reconciliation-flow.md`), and the bundle-rebuild precondition.
4. `src/lib/sectionsDataLayer.ts` — read the full body of `reconcileFields` (lines 245-389), `reconcileSections` (lines 95-148), and `reconcileSection` (find via grep). These are the canonical descent shapes your walker must mirror.
5. `src/main.tsx` — read the full file (200 lines). The reconcile→migrate wiring at lines 157-195 is where your top-level entry sits.
6. `src/lib/migrations/runner.ts` — the runner contract you're invoking at each section boundary. Read it in full so you don't reinvent any helper.
7. `src/lib/migrations/failures.ts` — the buffer API. Read it in full.
8. `src/hooks/useMigrationFailureDrain.ts` and `src/hooks/useMigrationFailureDrain.test.ts` — to understand the toast contract before deciding whether to extend the failure message.
9. `src/types/index.ts` — confirm `SectionConfig.migrations` exists; verify `MigrationRule` shape.

## Predecessor Output — current state you build on

Phase 3 (ifm-3-1, ifm-3-2) and Phase 4 (ifm-4-1, ifm-4-2) shipped the migration data model and the top-level edit-time runner. The relevant API surface today:

- `migrateAfterReconcile(values, lostValues, fieldConfigs, migrations)` is exported from `src/lib/migrations/runner.ts`, returns `{values, lostValues}`, populates the module-level failures buffer on failure. Signature has been stable since ifm-3-1.
- `appendFailure({sectionPath, rule, reason})` / `drainFailures()` / `peekFailures()` exported from `src/lib/migrations/failures.ts`. `sectionPath: Path`. `reason: 'target-missing' | 'target-is-array' | 'source-missing'`.
- `useMigrationFailureDrain()` hook in `src/hooks/useMigrationFailureDrain.ts` drains buffer once at post-mount via plain-object mountedRef. Currently called from `AppContent` in `src/App.tsx`. The `<Toaster>` ordering — first child of `PortalContainerProvider` so its subscribe effect fires before AppContent's drain effect — is load-bearing per ifm-3-2's deviation (lesson `module-store-subscribe-before-publish-effect-ordering`); do not disturb it.
- ConfigLoader (PHP) explicitly copies the `migrations` key in `assemblePostType()` per ifm-3-2's deviation. Confirm via grep before assuming sections' migration arrays survive PHP assembly.

Read the current state of every file you touch before making changes — do not assume original contents.

## What you must deliver

1. **The recursive descent walker** (Option A: inline in reconcileFields; or Option B: new file under `src/lib/migrations/` — pick one). Mirrors `reconcileFields` discriminator-driven descent. Calls `migrateAfterReconcile` at each section-instance boundary where the section config has a non-empty `migrations` array. Threads a meaningful `sectionPath` into the failures buffer.

2. **Wiring at `src/main.tsx`**. If Option A: the existing top-level migrate call may need restructuring; if Option B: the new walker is invoked AFTER the existing top-level migrate, against the same reconciled tree. Either way, the call must happen BEFORE `createRoot(...).render(<App>)` so the initial state passed to the editor is already post-migration.

3. **Failure message extension if needed**. If you changed the toast message format, update `useMigrationFailureDrain.test.ts` to match. The StrictMode double-mount test must still pass.

4. **Unit test corpus**. New tests covering recursive descent. Aim the corpus at descent shapes, not at single hardcoded paths:
   - Section instance directly under top-level `sections` field (the existing simplest shape; should keep working).
   - Section instance nested inside `tabs → tab → sections → section` (the live reproduction shape from `main.yaml`).
   - Section instance nested inside `children` (per the data layer's `field.type === 'children'` branch).
   - Section instance whose `sectionConfig.migrations` is empty/undefined (no-op; runner is not invoked).
   - Section instance whose migration fails (target-missing) — verify a failure is buffered with the section-aware `sectionPath`.
   - Multiple section instances at the same depth, each with their own migrations — verify each runs independently and one's failure does not block another.
   - Place these tests in the file that best fits the chosen option. For Option A, extend `src/lib/sectionsDataLayer.test.ts`. For Option B, create a co-located `.test.ts` next to the new walker file.

5. **Browser validation via agent-browser (NOT Playwright)**. The Playwright regression spec has been carved out to a separate downstream task (`ifm-7.5-e2e-1`) per a 2026-05-18 process correction: forcing a Playwright spec to author here when the user's live reproduction (posts 222/224 with DO-NOT-REVERT markers) is the canonical validation target was the wrong tool. Three prior iterations of this task burned the iteration budget on Playwright fixture mechanics with zero implementation issues found.

   Validate the fix directly against the live premium docker site using `agent-browser`:
   - Read `docker/.env` (or `site/.env`) to determine the premium site URL and admin credentials.
   - `agent-browser open <premium-url>/wp-login.php`, log in, navigate to `wp-admin/post.php?post=222&action=edit`.
   - **Layer 1 (UI)**: expand the section card that uses `header-5`. Assert the InactiveFieldsPanel for that section does NOT show `heading` or `primary_button_text` (the pre-migration source keys). Snapshot a screenshot to `/run/user/1000/agent-browser/tmp/screenshots/` and view it via Read tool.
   - **Layer 2 (on-disk readback)**: run `wp post meta get 222 _wce_data --format=json --path=/var/www/html` via `docker exec` (read container name from `docker/.env`). Assert `values.header` is set to the migrated value and `lostValues` is absent / empty for that section.
   - Repeat for post 224.
   - Document the agent-browser session in the generator-result handoff (commands invoked + assertion outcomes).

   Do NOT author a Playwright spec. The carved-out task `ifm-7.5-e2e-1` will handle that with proper fixture-setup analysis.

6. **Generator-result handoff** at `handoffs/generator-result.md` (or `generator-result-{N}.md` on retry) per `.context/praxis/templates/handoff/generator-result.md`. Include:
   - The Approach Decision (A vs B) with rationale.
   - The sectionPath shape you chose with rationale.
   - Whether you extended the toast message format and which tests changed.
   - Deviations section with verbatim quotes of any deviation from the approaches sketched here.
   - File list (created / modified) with one-line purposes.

7. **Process reflection** at `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md` format. Brief and honest.

## What you do NOT do

- Do NOT revert the user's manual edits in `site/web/app/themes/sage/resources/views/blocks/header-5.yaml`. Do NOT delete or re-edit posts 222 / 224 on the premium docker site. They are the live regression fixture per `live-fixture.md`.
- Do NOT implement a path-enumeration walker that hardcodes `page_tabs.content_tab.content[]` or any other specific nesting shape.
- Do NOT touch the PHP side. RestController.php and the PHP Runner are out of scope; the companion fix lives in ifm-7.5-2.
- Do NOT run `git commit`. The orchestrator owns all git operations per lesson `agent-git-discipline` (weight 3).
- Do NOT mark any baseline test failure as out-of-scope. If `type-check`, `lint`, `test`, or `build` fails, fix it inside this task (lesson `test-failures-never-out-of-scope`, weight 5).

## Validation gates this task must clear

The evaluator will run these in order. Pre-rebuild before any browser dispatch (lesson `bundle-rebuild-precondition-for-typescript-regressions`, weight 5):

```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build:free
cd /data/projects/wp-component-editor/ && npm run build:premium
# agent-browser validation follows against live premium docker site (posts 222/224).
# Do NOT run Playwright — that work moved to ifm-7.5-e2e-1.
```

Run them yourself before declaring the task done. If any fails, iterate; do not hand off red.

## Output format

After completing all implementation work, write the generator-result handoff per the schema referenced above, then the process reflection. Both files go under `handoffs/`. The iteration number is appended by the orchestrator at write time.
