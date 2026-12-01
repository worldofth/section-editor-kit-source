# Generator — ifm-7.5-e2e-1: Playwright regression spec for recursive section-migration descent

You are a generator authoring a Playwright spec that closes the regression net around two production fixes:

1. **ifm-7.5-1** — TypeScript edit-time recursive section-migration descent (`migrateFieldsLevel` in `src/lib/migrations/migrateSections.ts`).
2. **ifm-7.5-2** — PHP mass-migration recursive descent (`WCEPro\Migrations\SectionDescent` in `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php`).

Both fixes already landed. Their unit / PHPUnit tests are green. This task adds the browser-gate that asserts both surfaces end-to-end against a deeply-nested section instance — the exact regression class MT-4 in the Phase 7 review surfaced.

## Working directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ &&`.

## Read these files first (in this order)

1. `live-fixture.md` (this folder) — the DO-NOT-MUTATE contract for the live regression anchor (posts 222/224, `header-5.yaml`). Non-negotiable.
2. `predecessor-output.md` (this folder) — the iter-1→iter-3 failure history of ifm-7.5-1's deferred Playwright spec, the public surface ifm-7.5-1 and ifm-7.5-2 expose, and the fixture-isolation context.
3. `integration-sites.md` (this folder) — file paths, the post-type-fixture decision, selectors, env-var contracts, cross-source-schema-parity identifiers.
4. `tests/e2e/premium/mass-migration-admin.spec.ts` — the pattern this spec mirrors. Read end-to-end. The `selectSectionHandle`, `readNonce`, `readRestRoot` helpers and the Test-2 seeding shape are the substrate.
5. `tests/e2e/premium/kitchen-sink.spec.ts` — the fixture-isolation conventions (timestamp-suffixed handles, afterAll cleanup).
6. `src/main.tsx` lines ~27–230 — the pre-mount migration pipeline. Read so the spec's Layer 2 readback matches what HiddenInput serialises.
7. `src/components/HiddenInput.tsx` lines ~155–200 — the wrapper-shape predicate. The Layer 2 readback MUST copy this discriminator verbatim.
8. `src/lib/migrations/migrateSections.ts` — `migrateFieldsLevel` shape, so the test's seeded `_wce_data` payload exercises the recursion.
9. `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` and `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (the three migration handlers) — the PHP surface Test B exercises.
10. `site/web/app/mu-plugins/wce-e2e-fixtures.php` — the e2e-fixtures mu-plugin. Decide between Decision 3 options A and B based on what it currently registers.

## Hard-pinned decisions

Pin each decision below in the order presented. Each decision was thought through before this prompt was written. Departing from any of them requires recording a deviation in the generator-result handoff with explicit rationale.

### Decision 1 — Seeded fixtures, not live posts

**Pinned: SEEDED.**

The Playwright spec uses WP-CLI seeded throwaway posts and seeded usage-index rows. The spec MUST NOT navigate to, modify, or save through post 222 or post 224 (the live regression anchor). Mutating those posts invalidates the manual-test reproduction the user maintains. See `live-fixture.md` for the full DO-NOT-MUTATE contract.

Pattern to mirror: `tests/e2e/premium/mass-migration-admin.spec.ts` Test 2's seeding sequence (WP-CLI `wp post create --porcelain` captures the ID; `wp eval` inserts the usage-index row; `afterAll` deletes both).

### Decision 2 — Spec file location

**Pinned: `tests/e2e/premium/migrations-recursive-descent.spec.ts`.**

Premium because mass-migration is premium-only. The premium Playwright project (`playwright.config.ts`) maps `tests/e2e/premium/` to the premium docker site.

### Decision 3 — Post-type fixture topology

**Pinned: choose ONE of the two options below by inspecting `site/web/app/mu-plugins/wce-e2e-fixtures.php` at authoring time. Record the choice in the handoff.**

- **Option A (preferred if mu-plugin already registers a suitable post type)**: extend `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` with a sibling `tabs` field that contains a nested `sections` field whose `sections` array references `migrations-descent-section`. The existing top-level `sections: [kitchen-sink-free, kitchen-sink-premium]` branch stays untouched (kitchen-sink ignores fields it doesn't reference). The seeded post uses `post_type=wce_e2e_test` and writes `_wce_data` with both `sections` (empty, for the kitchen-sink branch) and `page_tabs.content_tab.content[]` (carrying the descent-test section instance with pre-migration `_wce_data`).

- **Option B (preferred if the mu-plugin is easy to extend)**: add a new `tests/e2e/fixtures/post-types/migrations-descent-test.yaml` with ONLY the `tabs → tab → sections` descent shape (no top-level `sections` field). Extend the mu-plugin's `register_post_type()` block to register `migrations-descent-test` alongside its existing registrations. The seeded post uses `post_type=migrations-descent-test`. This option keeps the descent fixture cleanly separated from the kitchen-sink anchor.

Inspect the e2e-fixtures mu-plugin first — its absolute path is `site/web/app/mu-plugins/wce-e2e-fixtures.php`. If it registers post types via a simple array literal, Option B is two-line plus the new fixture — preferred. If extending the registration is non-trivial, Option A is the smaller surface change.

The section fixture is a NEW file `tests/e2e/fixtures/sections/migrations-descent-section.yaml`:

```yaml
label: Migrations Descent Section
handle: migrations-descent-section
templatePath: blocks.migrations-descent-section   # optional; only matters if you render a fragment
category: content
fields:
  - label: Header
    handle: header
    type: text
    description: Destination of the rename migration
  - label: Body
    handle: body
    type: textarea
    description: Untouched by migrations (control field)
migrations:
  - from: old_heading
    to: header
  - from: deprecated_field
    delete: true
```

Note the two rule shapes: one rename, one delete. The test asserts both fire and the post-migration shape is correct for each.

### Decision 4 — beforeAll fixture-scope discipline

**Pinned: NO per-test Playwright fixtures inside `beforeAll`/`afterAll`.**

The iter-3 failure of ifm-7.5-1's Playwright attempt was caused by injecting `@wordpress/e2e-test-utils-playwright` per-test fixtures (`page`, `admin`, `request`) into a `beforeAll` hook. Playwright rejected with `"context" and "page" fixtures are not supported in "beforeAll" since they are created on a per-test basis.`

Discipline for this spec:

- Suite-level setup that runs once (post-create, usage-index insert): use `import { execSync } from 'node:child_process'` against `docker exec wce_premium_php_cli wp ...`. **No Playwright fixtures in beforeAll/afterAll.**
- Per-test setup that needs `page` / `admin` / `request`: place inside the test body, not in `beforeAll`. If two tests in this spec need identical setup, run it inside each test's body — the spec's two tests are independent (each does its own seed + assert + cleanup), so duplication is acceptable.
- Cleanup that runs once (post-delete, usage-index row delete): use `afterAll` with `execSync` against `docker exec wce_premium_php_cli wp ...`. **No Playwright fixtures in afterAll.**

The spec MUST verify after authoring:

```bash
rg -F "beforeAll" tests/e2e/premium/migrations-recursive-descent.spec.ts
```

…and every hit MUST be a `beforeAll(() => { ... })` body that uses only Node primitives (`execSync`, `fs`, `path`), NOT Playwright fixtures. Same for `afterAll`.

### Decision 5 — Two-test contract surface

**Pinned: two tests, each independent, each carrying Layer 1 + Layer 2.**

#### Test A — Edit-time TS descent (asserts ifm-7.5-1)

Setup (suite-level, in `beforeAll` via `execSync`):
1. `wp post create --post_type=<seeded-post-type> --post_status=publish --post_title="WCE Descent Test A" --porcelain` → capture post ID.
2. `wp post meta update <id> _wce_data '<json>'` — the JSON carries the tabs-nested section instance with pre-migration field keys (`old_heading: "test value A"`, `deprecated_field: "delete me"`).

The `_wce_data` payload shape depends on Decision 3:

- **If Decision 3 Option A** (extended `wce_e2e_test.yaml` with a sibling `tabs → tab → sections` branch): the descent section instance lives at `page_tabs.<your-tab-handle>.<your-sections-field-handle>[0]`. The shape below is the canonical example assuming you name the tab handle `content_tab` and the sections-field handle `content`. Adjust verbatim to whatever handles you pick in `wce_e2e_test.yaml`.
- **If Decision 3 Option B** (new `migrations-descent-test.yaml` post type): the path depends on the field structure you defined in that fixture. The discriminator-driven descent only fires if the section lives under at least one `tabs` wrapper or one `children` wrapper. A bare top-level `sections` field exercises the original (pre-ifm-7.5-1) code path and DOES NOT exercise the descent — at minimum, wrap the section under a `tabs` field in your Option B fixture so the test surface is actually MT-4-class.

Canonical example (Option A topology with tab handle `content_tab` + sections-field handle `content`):

```json
{
  "sections": [],
  "page_tabs": {
    "content_tab": {
      "content": [
        {
          "id": "<uuid>",
          "handle": "migrations-descent-section",
          "templatePath": "blocks.migrations-descent-section",
          "values": {
            "old_heading": "test value A",
            "deprecated_field": "delete me",
            "body": "control value"
          }
        }
      ]
    }
  }
}
```

The JSON paths in Test A's Layer 2 readback (`parsedValues.page_tabs.content_tab.content[0]`) must match Decision 3's chosen topology byte-for-byte — if you renamed the tab handle to `main_tab` in your fixture, the readback drills into `parsedValues.page_tabs.main_tab.content[0]`. Same for Test B's REST `path` assertion against the PendingChange shape — the `path` field reflects the descent location and must agree with the seeded `_wce_data`.

(Generate the `<uuid>` once with `crypto.randomUUID()` in the spec body and reuse for both setup + assertion.)

Per-test (inside the test body):
3. Navigate: `admin.visitAdminPage('post.php', \`post=\${postId}&action=edit\`)`.
4. Wait for the section editor to mount: `await page.locator('.cf-section-editor').waitFor({ state: 'attached', timeout: 30_000 })`.
5. Expand the section card so the section's fields render. The card locator strategy: prefer `getByRole('button', { name: /migrations-descent-section/ })` or `data-slot` if the section card emits one — inspect the live DOM at authoring time. If the section card auto-expands on mount, skip the click.
6. **Layer 1 (UI)**:
   - Assert the `Header` field renders with value `"test value A"` (the migrated value — `old_heading` was renamed to `header`).
   - Assert the `Body` field renders with value `"control value"` (untouched).
   - Assert the `InactiveFieldsPanel` is absent or empty for the section. Selector strategy — try in this order, falling back if the first does not exist in the rendered DOM:
     1. **Preferred**: `page.locator('[data-slot="inactive-fields-panel"]')` per ifm-2-1's `data-slot` convention. Assert `.count() === 0` (panel not rendered when there are no inactive fields).
     2. **Fallback**: `page.locator('.cf-inactive-fields-panel, [class*="inactive-fields"]')` — absence-of-locator check if the production code emits a class-based selector rather than `data-slot`.
     Inspect `src/components/InactiveFieldsPanel.tsx` at authoring time to confirm which attribute the component emits, then commit to one selector and remove the fallback note from the spec body (don't ship both — pick the one that matches the production code).
7. **Layer 2 (hidden-input readback)**: `const raw = await page.locator('.cf-section-editor input[type="hidden"]').inputValue();`. Parse with the wrapper-shape discriminator (copy verbatim from `src/components/HiddenInput.tsx:162–198`). Drill into the descent path matching Decision 3's topology (e.g., `parsedValues.page_tabs.content_tab.content[0]` for the canonical Option A handles) and assert:
   - `sectionInstance.values.header === "test value A"` (rename applied — the destination field carries the migrated value).
   - `sectionInstance.values.body === "control value"` (control preserved — untouched by migrations).
   - `'old_heading' not in sectionInstance.values` (source key removed by rename).
   - `'deprecated_field' not in sectionInstance.values` (delete applied).
   - `sectionInstance.lostValues` does NOT contain `old_heading` or `deprecated_field`. The per-section `lostValues` object is serialised by `HiddenInput.tsx` (read lines 100–135 at authoring time — Section serialisation handles its own lostValues bucket separately from the top-level lostValues that the wrapper-shape discriminator above checks). The runner's contract is that successful migrations REMOVE the migrated keys from `lostValues`; their lingering presence after migration would indicate the runner saw a no-op (e.g., wrong section path, missing migrations array). Assert their absence explicitly — this is the load-bearing post-migration invariant.
   - **Top-level absence**: `parsedTopLevelLostValues` (if the wrapper shape was detected) does NOT contain any dotted-path key referencing the descent location (e.g., `page_tabs.content_tab.content.0.old_heading`). The top-level lostValues channel surfaces orphans from the top-level reconcile pass; for nested section instances, the section-level `lostValues` above is the relevant bucket. Asserting both channels keeps the test honest if the production serialisation shape shifts.

Cleanup (in `afterAll`): `wp post delete <id> --force`.

#### Test B — Mass-migration PHP descent (asserts ifm-7.5-2)

Setup (suite-level, in `beforeAll` via `execSync`):
1. `wp post create --post_type=<seeded-post-type> --post_status=publish --post_title="WCE Descent Test B" --porcelain` → capture post ID.
2. `wp post meta update <id> _wce_data '<json>'` — same shape as Test A, different content (e.g., `"test value B"`).
3. Insert usage-index row: `wp eval "global \\$wpdb; \\$wpdb->insert(\\$wpdb->prefix . 'wce_section_usage', ['post_id' => <id>, 'section_identifier' => 'migrations-descent-section', 'is_global' => 0, 'path' => '<dotted-path-for-Option-A-or-B>', 'updated_at' => gmdate('Y-m-d H:i:s')], ['%d', '%s', '%d', '%s', '%s']);"`.

Per-test (inside the test body):
4. `await admin.visitAdminPage('admin.php', 'page=wce-mass-migration')`.
5. Use the `selectSectionHandle(page, 'migrations-descent-section')` helper (inline-copy from `mass-migration-admin.spec.ts` with a crosslink comment).
6. Click the **Preview Migrations** button.
7. **Layer 1 (UI)**:
   - Assert the pending changes table renders with at least one row for the seeded post (use `page.getByRole('cell', { name: /WCE Descent Test B/ })` or `page.locator('.wce-mass-migration table tr')`).
   - Assert the row's `oldValue` cell displays the pre-migration value (`"test value B"`).
8. **Layer 2 (REST readback)**: `const nonce = await readNonce(page); const restRoot = await readRestRoot(page); const resp = await page.request.get(\`\${restRoot}migrations/preview?section=migrations-descent-section\`, { headers: { 'X-WP-Nonce': nonce } });`. `expect(resp.ok()).toBe(true);` then parse the body and assert:
   - At least one `pending_changes` entry has `postId === <seededPostId>`.
   - The entry's `handle === "migrations-descent-section"`.
   - The entry's `path` matches the descent path (e.g., for Option A: contains `page_tabs.content_tab.content[0]` or the production path-serialisation shape). Inspect `SectionDescent::collectSectionInstances` at authoring time to see what shape the `path` field actually takes — the assertion must match that shape.
   - The entry's `pathFrom === "old_heading"` and `pathTo === "header"` (rename rule).
   - A second entry (or sibling pending change) for the delete rule has `pathFrom === "deprecated_field"` and `pathTo` absent (delete rule omits pathTo per FR-11).
   - `failures: []`.

Cleanup (in `afterAll`): `wp post delete <id> --force` AND `wp eval "global \\$wpdb; \\$wpdb->delete(\\$wpdb->prefix . 'wce_section_usage', ['post_id' => <id>]);"`.

#### Independent-spec discipline

The two tests are independent — each seeds its own post and usage-index row, asserts, and cleans up. NO `test.describe.configure({ mode: 'serial' })` on this spec. NO shared mutable state between tests. The `beforeAll` ONLY captures the env-var/baseURL configuration if needed — all per-post setup runs inside each test's body OR is parallelised via separate post IDs captured in the suite-level setup. **Prefer the latter**: seed both posts in `beforeAll` (one `execSync` block creating both, capturing both IDs into local variables), each test reads its own ID. This keeps setup deterministic and avoids per-test seeding latency.

### Decision 6 — Cleanup invariant

After the spec passes:

```bash
git status site/web/app/                          # → clean
git diff site/web/app/                            # → empty
git status tests/e2e/fixtures/post-types/         # → only the new/extended fixture, no other diffs
ls tests/e2e/fixtures/post-types/ tests/e2e/fixtures/sections/  # → no orphan files
```

The seeded posts and usage-index rows MUST be deleted in `afterAll`. The fixture YAML files committed by this task are the only persistent surface added.

## Bundle rebuild precondition

Lesson `bundle-rebuild-precondition-for-typescript-regressions` (weight 5). The Playwright dispatch reads the built bundle from disk. If you modify any `.tsx` / `.ts` in `src/admin/mass-migration/` or `src/components/` during authoring (you should NOT — this spec adds tests, not production code; if you find yourself touching production code, that is a deviation), you MUST run `npm run build:premium` before the Playwright dispatch. Run `npm run build:premium` once before the first dispatch in any case so the spec is asserting against the current bundle.

## Layer 2 wrapper-shape discriminator (copy verbatim)

Apply the discriminator from `src/components/HiddenInput.tsx`. Adapted for the spec's Layer 2 readback against the JSON the hidden input carries:

```ts
function parseHiddenInputWrapper(raw: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(raw || '{}')
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {}
  }
  const parsedObj = parsed as Record<string, unknown>
  const topLevelKeys = Object.keys(parsedObj)
  const isWrapperShape =
    topLevelKeys.length === 2 &&
    topLevelKeys.includes('values') &&
    topLevelKeys.includes('lostValues') &&
    parsedObj.values !== null &&
    typeof parsedObj.values === 'object' &&
    !Array.isArray(parsedObj.values) &&
    parsedObj.lostValues !== null &&
    typeof parsedObj.lostValues === 'object' &&
    !Array.isArray(parsedObj.lostValues)
  return (isWrapperShape ? parsedObj.values : parsedObj) as Record<string, unknown>
}
```

Place this helper inline at the top of the spec file with a crosslink comment pointing at `HiddenInput.tsx:162–198`. The byte-identical predicate is non-negotiable per the `playwright-spec-multi-layer-assertion-shape` lesson.

## What you must deliver

1. **The spec file** at `tests/e2e/premium/migrations-recursive-descent.spec.ts` with Test A and Test B as described.
2. **The section fixture** at `tests/e2e/fixtures/sections/migrations-descent-section.yaml` with the rename + delete migration rules.
3. **The post-type fixture surface** per Decision 3 — either an extended `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` (Option A) or a new `tests/e2e/fixtures/post-types/migrations-descent-test.yaml` plus mu-plugin extension (Option B).
4. **The inline wrapper-shape helper** copied verbatim from `HiddenInput.tsx`.
5. **The inline `selectSectionHandle` helper** copied from `mass-migration-admin.spec.ts` with a crosslink comment.
6. **All four mechanical validation gates pass green** (type-check, lint, test, build:premium) AND the Playwright dispatch against the spec passes (`npx playwright test --project=premium tests/e2e/premium/migrations-recursive-descent.spec.ts`).
7. **Generator-result handoff** at `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`. Include:
   - Decision 3 choice (A vs B) with rationale.
   - File list (created / modified) with one-line purposes.
   - Per-test Layer 1 + Layer 2 evidence with file:line references.
   - Mechanical verification output for all gates.
   - `rg -F` counts for the spelling-sensitive identifiers (post type name, section handle, migration source/dest keys) across spec + fixtures + mu-plugin.
   - Cleanup invariant confirmation (post-run `git status` snapshots).
   - Deviations section.
8. **Process reflection** at `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## What you do NOT do

- Do NOT navigate to or modify posts 222, 224, or any post under ID 1000 (defensive guard for production-IDs).
- Do NOT modify `site/web/app/themes/sage/resources/views/blocks/header-5.yaml` or `site/web/app/themes/sage/config/post-types/main.yaml`.
- Do NOT modify `WCEPro\Migrations\Runner`, `WCEPro\Migrations\SectionDescent`, `RestController.php`, `src/main.tsx`, `src/lib/migrations/migrateSections.ts`, or `src/components/HiddenInput.tsx`. This task adds tests, not production code. If you discover a production bug while authoring the spec, surface it as out-of-scope in the handoff (per `out-of-scope-validation` lesson) and STOP — do not silently fix it.
- Do NOT inject `page`, `admin`, `request`, or any other `@wordpress/e2e-test-utils-playwright` per-test fixture into `beforeAll` or `afterAll`. This is the iter-3 failure mode — non-recurrence is the principal acceptance criterion.
- Do NOT use `test.describe.configure({ mode: 'serial' })` for this spec. Tests are independent.
- Do NOT mutate any committed shipped fixture as a round-trip target. The fixtures added by this task are new files (or sibling-additive edits to `wce_e2e_test.yaml`) — the spec does NOT save through them.
- Do NOT use `waitForTimeout` to compensate for race conditions. The pre-mount migration pipeline is synchronous; the first observable frame already carries post-migration state. If your assertion requires a `waitForTimeout`, the test shape is wrong — re-check the assertion target.
- Do NOT run `git commit`. The orchestrator owns commits (lesson `agent-git-discipline` weight 3).
- Do NOT pass a baseline mechanical failure as `pass`. Lesson `test-failures-never-out-of-scope` (weight 5).

## Validation gates this task must clear

Run yourself, in this order, before declaring done:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build:premium
cd /data/projects/wp-component-editor/ && make up
cd /data/projects/wp-component-editor/ && make isAccessible
cd /data/projects/wp-component-editor/ && npx playwright test --project=premium tests/e2e/premium/migrations-recursive-descent.spec.ts --output test-results/ifm-7.5-e2e-1
```

(Note: the Playwright `--output` path nests under `test-results/`, NOT a root-level `test-results-*` dir, per project convention.)

If any gate fails, iterate. Do not hand off red. If the iter-3 fixture-scope error reappears in your dispatch trace, you have violated Decision 4 — re-read it and fix.

## Output format

Write the generator-result handoff per the schema, then the process reflection. Iteration number is appended by the orchestrator.
