# Evaluator Result — ifm-7.5-1: TS edit-time recursive migration application

## Iteration

iteration: 1

---

## Mechanical Results

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: failed
  overall: failed
```

---

## Per-Check Detail

### type-check

Command: `npm run type-check`
Exit code: 0
Output: clean (no errors)

### lint

Command: `npm run lint`
Exit code: 0
Output: clean (no errors)

### test

Command: `npm run test --`
Exit code: 0
Output: 123 test files, 1950 tests, all passed (including the 9 new tests in
`src/lib/migrations/migrateSections.test.ts` and 2 new tests in
`src/hooks/useMigrationFailureDrain.test.ts`).

### build:free

Command: `npm run build:free`
Exit code: 0
Output: clean. `site/web/app/plugins/wp-component-editor/dist/assets/main-DGNT8aTd.js` produced.

### build:premium

Command: `npm run build:premium`
Exit code: 0
Output: clean. `site/web/app/plugins/wp-component-editor-pro/dist/assets/main-BpdZ1j9-.js` produced.

### Bundle freshness check

Bundle mtime: `2026-05-18 17:25:22` (post-build, after all source edits).
Source file mtimes:
- `src/lib/migrations/migrateSections.ts`: 2026-05-18 17:14:52
- `src/lib/migrations/runner.ts`: 2026-05-18 17:10:38
- `src/main.tsx`: 2026-05-18 17:11:32
- `src/hooks/useMigrationFailureDrain.ts`: 2026-05-18 17:11:43

Bundle newer than all modified sources. Precondition satisfied.

---

## Errors

```yaml
errors:
  - check: browser
    command: "npx playwright test --project=kitchen-sink-premium tests/e2e/premium/migrations-recursive-descent.spec.ts --output=test-results/kitchen-sink-premium"
    exit_code: 1
    baseline: false
    output: |
      Running 2 tests using 1 worker

        ✓  1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:12:1 › authenticate against premium site (264ms)
        ✘  2 [kitchen-sink-premium] › tests/e2e/premium/migrations-recursive-descent.spec.ts:324:3 › migrations-recursive-descent (premium) › IFM-RD-1 applies section migrations through tabs nesting; inactive-fields panel absent (30.1s)

        1) [kitchen-sink-premium] › tests/e2e/premium/migrations-recursive-descent.spec.ts:324:3 › migrations-recursive-descent (premium) › IFM-RD-1 applies section migrations through tabs nesting; inactive-fields panel absent

          Test timeout of 30000ms exceeded.

          Error: page.waitForSelector: Target page, context or browser has been closed
          Call log:
            - waiting for locator('.cf-section-editor__root > *') to be visible


            200 | ): Promise<void> {
            201 |   await admin.visitAdminPage('post.php', `post=${postId}&action=edit`);
          > 202 |   await page.waitForSelector('.cf-section-editor__root > *', {
                |              ^
            203 |     state: 'visible',
            204 |     timeout: 30_000,
            205 |   });

          1 failed
            [kitchen-sink-premium] › tests/e2e/premium/migrations-recursive-descent.spec.ts:324:3 › migrations-recursive-descent (premium) › IFM-RD-1 applies section migrations through tabs nesting; inactive-fields panel absent
          1 passed (37.0s)

      kitchen-sink-premium wall-clock: 37635 ms
```

---

## Browser Checkpoints

**Wall-clock**: 37 635 ms
**Budget**: 300 000 ms (kitchen-sink flavour, `serial` mode)
**Headroom**: N/A (test failed before reaching assertions)

No Playwright checkpoints reached. The single test timed out at 30 s inside
`openEditorAndWaitForMount` while waiting for `.cf-section-editor__root > *` to
become visible. The `Target page, context or browser has been closed` error is
the Playwright lifecycle signal that the 30 s test timeout expired and the
browser context was force-closed.

### Trace analysis — root cause

Reading the Playwright trace (`0-trace.trace`): the fixture-creation steps
completed successfully (REST POST to `/wp-json/wp/v2/pages` returned 201
Created; WP-CLI meta-update via `execFileSync` ran without surfacing a
throw). Navigation to `post.php?post=226&action=edit` also succeeded (the
`goto` call completed). The WCE scripts were enqueued and the React bundle
loaded (React DevTools banner visible in the console log). The browser then
emitted:

```
[SectionEditor] No .cf-section-editor containers found
```

This is the `initSectionEditors()` warning from `src/main.tsx` when
`document.querySelectorAll('.cf-section-editor')` returns an empty NodeList.
The `.cf-section-editor` DIV is only rendered by `MetaBox::render()` when
`getConfig($post->post_type)` returns a non-null config. For the newly-created
`page` post, `getConfig('page')` falls back to `main.yaml` on the premium
docker site (the `getConfigForPostType` fallback path in `ConfigLoader.php`).
`main.yaml` is present. However, the `cf-section-editor` container was not
in the DOM on the edit page for the newly-created post.

### Taxonomy classification: Entry 5 — `Target page closed` / test timeout

Root-cause sub-class: test simply timed out — the WCE editor did not mount.
The `.cf-section-editor` div was absent from the DOM of the freshly-created
post edit page. This is a **fixture strategy failure in the generator's
Playwright spec** — not an environmental network blip.

The live posts 222/224 (created before this phase, with a valid post status
and content) serve as working fixtures: the live-fixture.md confirms the WCE
editor opens correctly for those posts. A REST-created draft `page` post
(status: `draft`, no content) apparently does not render the WCE meta box via
`edit_form_after_title`, either because:

1. The `use_block_editor_for_post → __return_false` filter registered at
   `plugins_loaded` fires too late relative to the block editor boot sequence
   for a freshly-created draft post in the currently installed environment, OR
2. The `admin_enqueue_scripts` check (`hasConfig($postType)`) passes and loads
   scripts, but the `MetaBox::render()` call via `edit_form_after_title` either
   does not fire or fires after the React bundle has already run its
   `initSectionEditors()` check.

The live posts 222/224 work because they were created interactively and their
edit pages reliably serve the classic post editor with `edit_form_after_title`
firing. A programmatically-created draft does not reproduce the same rendering
path reliably.

### Post-dispatch cleanup

```
git status site/web/app/mu-plugins/  → nothing to commit (clean)
git diff site/web/app/themes/        → no diff output
ls site/web/app/mu-plugins/          → bedrock-autoloader.php only
```

Clean. No stale mu-plugin artefacts from the Playwright run.

---

## Live fixture preservation check

`rg -F "primary_button_text_2" site/web/app/themes/sage/resources/views/blocks/header-5.yaml`
→ match found (`handle: primary_button_text_2`). The rename fixture is in place.

Post 222 meta check via `docker exec` was blocked by sandbox permission denial.
The header-5.yaml rename being intact is consistent with the fixture being
preserved; the post-meta readback was not possible in this evaluation session.

---

## Phase 3 — Qualitative Code Review

Phase 3 was run because a qualitative review of the implementation is still
warranted to provide actionable iterate guidance. All audits below reflect the
source code as written.

### 1 — Discriminator-driven descent audit: PASS

`migrateFieldsLevel` (`src/lib/migrations/migrateSections.ts`) inspects
`field.type` at each level:

- `field.type === 'sections' || field.type === 'children'` → resolves section
  configs, maps over the stored `Section[]`, dispatches to
  `migrateSectionInstance`.
- `field.type === 'tabs'` → iterates `field.fields` (tab configs), extracts
  dotted-prefix lost values, recurses via `migrateFieldsLevel`.
- all other types → fall-through, leaf, no recursion.

The descent is driven solely by the discriminator — no pre-computed path list,
no hardcoded nesting shape. The `__kind: 'tabs'` marker in the stored tabs
value is not treated as a tab config handle because `field.fields` comes from
the config, not from stored data.

### 2 — Path-enumeration grep: PASS

```
rg -F "page_tabs" src/lib/migrations/migrateSections.ts  → 0 hits
rg -F "content_tab" src/lib/migrations/migrateSections.ts → 0 hits
```

No hardcoded `main.yaml` path segments present in the walker.

### 3 — Reconcile-parity audit: PASS

Side-by-side comparison against `reconcileFields`
(`src/lib/sectionsDataLayer.ts:245-389`):

| reconcileFields branch | migrateFieldsLevel branch |
|---|---|
| `field.type === 'sections'` → `resolveSections` + `reconcileSections` | `field.type === 'sections'` → `resolveSections` + `migrateSectionInstance` per item |
| `field.type === 'children'` → `resolveSections` + per-item `reconcileSection` | `field.type === 'children'` (same branch via `\|\|`) → same dispatch |
| `field.type === 'tabs'` → iterate `field.fields`, dotted-prefix lost-value threading, recurse into `reconcileFields` | `field.type === 'tabs'` → iterate `field.fields`, dotted-prefix lost-value threading, recurse into `migrateFieldsLevel` |
| leaf types → defaults/coerce | leaf types → fall-through (no-op, correct) |

All three recursive cases are present. The leaf fall-through is intentional —
the walker only acts at section-instance boundaries, not on individual field
values. No missing branch.

Note: `reconcileFields` handles "lost tab handles" (tabs in stored data but not
in config) after the tabs loop. `migrateFieldsLevel` does not replicate this
because migration rules address field-level keys within sections, not entire
tab subtrees. This is not a parity gap for the migration concern.

### 4 — Failures-buffer threading audit: PASS

In `migrateSectionInstance` (line 159):
```typescript
const sectionPath: Path = [sectionInstance.handle, sectionInstance.id]
```

This `sectionPath` is passed to `migrateAfterReconcile`, which threads it into
every `appendFailure` call. No `appendFailure` call within the walker passes
`[]` as `sectionPath` — the literal `[]` default only applies to the top-level
`migrateAfterReconcile` call at `src/main.tsx:178`, which has no section
context (correct per the prompt's stated exception).

### 5 — Toast-message extension consistency: PASS

`useMigrationFailureDrain.ts` `formatFailure` was updated:
- Empty `sectionPath` → `"Migration failed: ..."` (unchanged from prior format)
- Non-empty `sectionPath` → `"Migration failed in section \`{handle}\`: ..."`

`useMigrationFailureDrain.test.ts` was updated to match:
- Existing two failure-message tests preserved with `sectionPath: []` (top-level format)
- Two new tests added with `sectionPath: ['header-5', 'abc-uuid']` and
  `sectionPath: ['my-section', 'def-uuid']` verifying section-context format

No `test-failures-never-out-of-scope` violation.

### Approach decision consistency: PASS

Option B declared and implemented consistently:
- New file `src/lib/migrations/migrateSections.ts` (Option B requires a new
  walker under `src/lib/migrations/`). ✓
- `src/main.tsx` top-level `migrateAfterReconcile` call (lines 178–183) is
  unchanged in contract (same 4-argument form, `sectionPath` defaults to `[]`).
  The `migrateFieldsLevel` call is added AFTER it (lines 191–196). ✓
- `sectionsDataLayer.ts` is not modified. ✓
- Rationale in handoff is substantive (references predecessor-output.md's
  "reconcile-then-migrate as external wrapper" principle, explains drift risk).

### Test corpus coverage: PASS

All six descent shapes required by the evaluator prompt are present in
`src/lib/migrations/migrateSections.test.ts`:

1. Section directly under top-level `sections` field → Case 1 (two tests). ✓
2. `tabs → tab → sections → section` (live reproduction shape) → Case 2 (one
   test). ✓
3. Section under `children` field → Case 3 (one test). ✓
4. Empty/undefined migrations — no-op; runner not invoked → Case 4 (two
   tests: undefined migrations and empty array). ✓
5. Migration failure buffered with section-aware `sectionPath` → Case 5 (one
   test). ✓
6. Multiple instances at same depth — each migrates independently → Case 6
   (one test covering three instances including one with a broken migration).
   ✓

Plus one extra case for unmatched section handles. Total: 9 unit tests.

### Playwright multi-layer assertion audit: CONDITIONAL PASS (design) / FAIL (runtime)

The spec design is correct:
- **Layer 1 (UI)**: asserts `button[data-slot="accordion-trigger"]` with text
  matching `/inactive fields/i` is NOT visible after opening the section card.
- **Layer 2 (data)**: reads the hidden input JSON, drills into
  `page_tabs.content_tab.content[0]`, and asserts `values.header ===
  HEADING_VALUE`, `lostValues` does not have `heading`, `lostValues` does not
  have `primary_button_text`.

Both layers are present. Lesson `playwright-spec-multi-layer-assertion-shape`
(weight 4) is honoured in the spec design. The failure is at the fixture-setup
stage before any layer assertion executes.

The fixture strategy issue: the spec seeds a throwaway `page` post via the
WordPress REST API and WP-CLI meta-update, then navigates to `post.php?post=
{id}&action=edit`. On the premium docker site, this navigation does not render
the WCE `.cf-section-editor` container. The browser console logs
`[SectionEditor] No .cf-section-editor containers found`, confirming the
`edit_form_after_title` hook did not produce the WCE meta box for the
REST-created draft. The live posts 222/224 work for the live fixture
(interactive creation, non-draft status); the generator's fixture strategy of
seeding via REST produces a state that doesn't reproduce the same rendering
path.

### General code-review dimensions

**Immutability**: the walker constructs new objects at each changed level via
`{ ...currentValues, [field.handle]: ... }` spreads and returns original
references when nothing changed. The change-detection logic (`if (anyChanged)`,
`if (tabsChanged)`, `if (!valuesChanged && !lostValuesChanged)`) is correct and
avoids unnecessary allocation. ✓

**Section migrations source**: `sectionConfig.migrations ?? []` is read per
section config from `matchingConfig.migrations`. Not sourced from anywhere else.
✓

**ConfigLoader propagation**: verified by generator (handoff cites
`ConfigLoader.php` lines 141-143 for page-type configs and lines 204-221 for
`resolveSectionFields`). The evaluator confirms `migrateSections.ts` depends
on `sectionConfig.migrations` being present in the resolved section config —
the PHP-side verification is cited as pre-existing evidence in the handoff. ✓

**Toaster ordering**: `<Toaster />` (imported as `{ n }` then re-exported as
`Toaster` from `src/components/ui/sonner.tsx`) is the first child of
`<PortalContainerProvider>` in `src/App.tsx:178`. No reordering. ✓

---

## Verdict

```yaml
verdict: iterate
iteration: 1
```

**Reason**: The browser check fails. The Playwright spec (`tests/e2e/premium/
migrations-recursive-descent.spec.ts`) times out because the WCE editor does
not render on the freshly-REST-created `page` post. The `.cf-section-editor`
container is absent from the DOM. The unit tests and builds are all green; the
architectural implementation is sound. The iterate issue is isolated to the
Playwright fixture strategy.

**Required fix for iteration 2**:

The generator must either:

A. **Target the live posts directly** (the approach the live-fixture.md was
   designed for). Navigate to `post.php?post=222&action=edit` (or 224) and
   assert the expected post-migration state. The DO-NOT-REVERT note forbids
   editing the post meta; the spec is a read-only assertion against the
   already-seeded state. The `afterAll` cleanup block should be removed (no
   post was seeded). The nonce for Layer-2 REST calls (if needed) can be read
   from `wpApiSettings` after navigating to the post edit page.

B. **Seed the fixture and confirm it loads with the WCE editor** before
   asserting. The REST-created draft does not reliably show the classic editor
   on this install. If the generator prefers a seeded post, the post must be
   created with `status: 'publish'` or the spec must wait for, and verify, the
   `.cf-section-editor` container to be present in the DOM after page load
   (with a diagnostic assertion before the layer checks so the failure message
   is actionable). Alternatively, seed via the `/wp/wp-admin/post-new.php`
   admin page workflow rather than the REST API if that reliably triggers
   `edit_form_after_title`.

Option A is simpler and directly targets the regression fixture that exists for
this purpose. Option B requires investigation into why a REST-created draft
does not render the WCE container on this install.

The implementation code (walker, runner, drain hook, unit tests) does not
require any changes — all qualitative audits passed.
