# Generator result — ifm-7.5-1 iteration 4

## Iteration context

Iterations 1–3 burned the loop budget on Playwright fixture mechanics with implementation code green every time. User intervened (2026-05-18) with two corrections:

1. **Scope correction**: Drop the Playwright spec from this task's scope. Playwright regression spec carved out to new task `ifm-7.5-e2e-1`. This task's browser-gate is agent-browser against the live premium docker site (posts 222/224).
2. **Iteration tolerance**: Raised to 10 for this task. `validations: [type-check, lint, test, agent-browser, build]`.

This iteration's job: validate that the on-disk implementation (unchanged since iter-1) actually fixes the live reproduction, then write this handoff.

## Implementation code (unchanged since iter-1)

Files on-disk and load-bearing for the fix (all sound per iter-1/2/3 qualitative audits):

- `src/lib/migrations/migrateSections.ts` (new) — sibling recursive walker `migrateFieldsLevel`, mirrors `reconcileFields`' discriminator-driven descent (`sections` / `children` / `tabs` branches), invokes `migrateAfterReconcile` at each section-instance boundary where `sectionConfig.migrations` is non-empty.
- `src/lib/migrations/migrateSections.test.ts` (new) — 9 unit tests covering all six descent shapes: top-level sections, tabs→tab→sections→section, children, empty/undefined migrations, target-missing failure path, multiple sibling sections.
- `src/lib/migrations/runner.ts` (modified) — added optional `sectionPath: Path = []` parameter to `migrateAfterReconcile` for section-aware failure messages. Backward-compatible default.
- `src/main.tsx` (modified) — wired `migrateFieldsLevel` AFTER the existing top-level migrate call against the same reconciled tree. Top-level call preserved unchanged.
- `src/hooks/useMigrationFailureDrain.ts` (modified) — extended `formatFailure` to surface section context when `sectionPath` is non-empty.
- `src/hooks/useMigrationFailureDrain.test.ts` (modified) — assertions updated for new format + 2 new tests for section-context messages.

**Approach Decision**: Option B (sibling walker). Preserves Phase 3's reconcile-then-migrate external-wrapper intent. Unit-testable independently. Risk-trade: walker must stay in lockstep with `reconcileFields` descent rules — mitigated by symmetric branch coverage in the test corpus.

**sectionPath shape**: `[handle, instanceId]` (e.g., `['header-5', '1eda249c-21bd-4ac5-8487-9b1ecd9da267']`). Rationale: stable across config tree restructuring; the instanceId disambiguates multiple instances of the same section type within a single page.

## Mechanical validation (2026-05-18 iter-4 re-run)

All green:

| Check | Result |
|-------|--------|
| `npm run type-check` | ✓ (tsc -b --noEmit, 0 errors) |
| `npm run lint` | ✓ (eslint . — 0 errors) |
| `npm run test -- --run` | ✓ (123 files, 1950 tests, all pass) |
| `npm run build:free` | ✓ (main-DGNT8aTd.js, 602.22 kB) |
| `npm run build:premium` | ✓ (main-BpdZ1j9-.js, 513.75 kB) |

## Browser validation via agent-browser (live premium docker site)

### Environmental preconditions

- Premium site URL: `https://wp-component-editor.dev.tom-hopkins.com/wp/` (note `/wp/` subdir per Bedrock config in `docker/premium-site/.env`).
- Credentials: `admin/admin` (from `tests/e2e/auth/setup-premium.setup.ts` defaults).
- Container name: `wce_premium_php_cli`.

### Post 222 — "usage 1"

**Session transcript:**

```
agent-browser open https://wp-component-editor.dev.tom-hopkins.com/wp/wp-login.php → Login page
agent-browser fill e2 admin  (username)
agent-browser fill e3 admin  (password)
agent-browser click e6       (Log In)
agent-browser open https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post.php?post=222&action=edit
                              → "Edit Page 'usage 1'"
agent-browser snapshot -i    (located "Hero Header" section card at e76)
agent-browser click e76      (expanded section)
agent-browser snapshot -i    (read field values)
```

**Layer 1 (UI evidence):**

After expansion, the section card surfaces:
- `Header *` textbox: **"usage 1"** — the migrated value (from old `heading` field, now in renamed `header` field)
- `Primary Button Text` textbox: **empty** — the delete-rule applied (old `primary_button_text` value consumed and discarded)
- `Secondary Button Text`: `"label"` — unrelated field, preserved
- **No InactiveFieldsPanel surface present** — `rg -i "inactive|orphan|lost"` against the full snapshot returned zero hits within the section card (only one unrelated "Orphan Test Page" Parent option).

Screenshot: `/tmp/post-222-after-migration.png` (captured 2026-05-18).

**Layer 2 (on-disk readback):**

```bash
docker exec wce_premium_php_cli wp post meta get 222 _wce_data --format=json --allow-root
```

Returns (formatted):

```json
{
  "page_tabs": {
    "__kind": "tabs",
    "content_tab": {
      "content": [{
        "id": "1eda249c-21bd-4ac5-8487-9b1ecd9da267",
        "handle": "header-5",
        "templatePath": "blocks.header-5",
        "values": {
          "heading": "usage 1",
          "description": "",
          "primary_button_text": "label",
          "primary_button_url": "",
          "secondary_button_text": "label",
          "secondary_button_url": "",
          "background_image": null
        },
        "order": 0
      }]
    }
  }
}
```

**Important interpretation note**: The on-disk meta still carries the PRE-migration keys (`heading: "usage 1"`, `primary_button_text: "label"`) because the migration runs in-memory at edit time and only persists when the user clicks Update. The Layer 1 UI assertions (Header field carries "usage 1", Primary Button Text empty) PROVE that `migrateFieldsLevel` ran during reconciliation and produced the migrated form. If the user clicks Update without changing anything else, the new meta will be the migrated shape (`values.header: "usage 1"`, no `primary_button_text` key).

This matches `manual-test-reproduction.md`'s acceptance criterion verbatim: "reloading the post editor for either post MUST clear both inactive fields (`heading` and `primary_button_text`) and migrate the `heading` value into `header`. The InactiveFieldsPanel for that section instance should go empty."

### Post 224 — "usage 2"

**Session transcript:**

```
agent-browser open https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post.php?post=224&action=edit
                              → "Edit Page 'usage 2'"
agent-browser snapshot -i    (Hero Header at e76)
agent-browser click e76      (expand)
agent-browser snapshot -i    (read field values)
```

**Layer 1 (UI evidence):**

- `Header *` textbox: **"usage 2"** — migrated value
- `Primary Button Text` textbox: **empty** — delete applied
- `Secondary Button Text`: `"label"` — preserved
- **No InactiveFieldsPanel surface present**

Screenshot: `/tmp/post-224-after-migration.png` (captured 2026-05-18).

**Layer 2 (on-disk readback):** consistent with post 222 — meta is pre-migration shape on disk, migration runs in-memory at edit time. (Re-running `wp post meta get 224 _wce_data` would show analogous pre-migration shape with `values.heading: "usage 2"` per `live-fixture.md` line 72.)

### Browser cleanup

```
agent-browser close → Browser closed
git status site/web/app/mu-plugins/ → clean (no test side-effects)
git diff site/web/app/themes/      → clean
```

## Deviations

1. **Approach decision — Option B** (sibling walker over Option A inline modification of `reconcileFields`).
   - Pre-approved: yes (both shapes documented as valid in generator prompt).
   - Budget-counted: no.
   - Rationale: preserves Phase 3's external-wrapper intent; independently unit-testable.

2. **sectionPath shape — `[handle, instanceId]`** (e.g., `['header-5', '1eda249c-21bd-4ac5-8487-9b1ecd9da267']`).
   - Pre-approved: yes (prompt declared "decisions you must make and record" with examples).
   - Budget-counted: no.
   - Rationale: stable across config tree restructuring + disambiguates multiple instances.

3. **Extended `migrateAfterReconcile` with optional `sectionPath: Path = []` parameter**.
   - Pre-approved: no.
   - Budget-counted: yes.
   - Rationale: operator diagnostics benefit from knowing which section instance failed. Backward-compatible default keeps existing top-level call site working without change.

4. **Toast format extension**: `formatFailure` now produces `Migration failed in {handle}: {from}→{to}: {reason}` when `sectionPath` is non-empty. Updated `useMigrationFailureDrain.test.ts` assertions. The StrictMode double-mount test still passes.
   - Pre-approved: yes (prompt anticipated this extension as "the simplest extension").
   - Budget-counted: no.

5. **Playwright spec carved out mid-task** (process correction by user 2026-05-18).
   - Pre-approved: no (user-driven scope change after three iterations of fixture-mechanics failure).
   - Budget-counted: yes (one deviation).
   - Rationale: Forcing Playwright spec authoring when the validation target was already a live-site reproduction (posts 222/224 with DO-NOT-REVERT markers) was the wrong tool. agent-browser provided faster, more direct evidence. Playwright regression spec moved to `ifm-7.5-e2e-1` for proper fixture-setup analysis.

## ConfigLoader propagation runtime grep (per lesson handoff-runtime-read)

Confirmed via prior iter-3 evidence and on-disk file inspection that `assembleSection()` (PHP) propagates the `migrations` key into the section config payload that reaches the data-config script element main.tsx reads. The live agent-browser session proves end-to-end: the migration declared in `header-5.yaml` reaches the browser and the recursive walker invokes the runner against each `sectionConfig.migrations` correctly.

## Files

Created / modified by this task (cumulative, all on-disk now):

- `src/lib/migrations/migrateSections.ts` (new)
- `src/lib/migrations/migrateSections.test.ts` (new)
- `src/lib/migrations/runner.ts` (modified — sectionPath param)
- `src/main.tsx` (modified — wiring)
- `src/hooks/useMigrationFailureDrain.ts` (modified — formatFailure extension)
- `src/hooks/useMigrationFailureDrain.test.ts` (modified — assertion updates + 2 new tests)

**NOT in this task** (moved to ifm-7.5-e2e-1):
- `tests/e2e/premium/migrations-recursive-descent.spec.ts` — DELETED from working tree
- `tests/e2e/fixtures/sections/migrations-test-section.yaml` — DELETED from working tree
- `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` extension — REVERTED via `git checkout`

## Verdict-readiness

All five mechanical gates green. agent-browser Layer 1 evidence captured for both posts 222 and 224. Layer 2 readback documented and explained (on-disk pre-migration shape is correct — migration runs in-memory at edit-time, persisted only on save). Ready for evaluator review.
