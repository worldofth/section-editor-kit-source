# Generator Prompt — ftc-8-2

You are a generator implementing a chain-extension of the existing premium-tier kitchen-sink Playwright spec, its committed fixture YAML, and the test-only mu-plugin that supplies fixture instances. The deliverable is up to three coupled files: an extended `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`, an extended `tests/e2e/premium/kitchen-sink.spec.ts`, and (for relational + shortcode fields ONLY — global-section uses REST setup in the spec, NOT the mu-plugin) an extended `tests/e2e/mu-plugin/wce-e2e-fixtures.php`.

**Fixture-instance vehicle split**: relational fields (post-object, taxonomy, user, menu) and the shortcode field use mu-plugin registration; the global-section field uses Playwright REST setup inside Chain 4's `beforeAll`. The compound fields (address, map, location, oembed) require NEITHER — the test fills literal values inline. See `generator/fixture-instance-registration.md` for the per-field split and patterns.

This task adapts `templates/generator/playwright-kitchen-sink.md` (chain-extension shape, Serial-Chain Discipline, multi-layer assertion shape, per-chain afterAll cleanup, timestamp-suffixed-handle rule) combined with `templates/generator/mu-plugin.md` (env-gated single-file mu-plugin discipline for the fixture-instance registration). Read both templates first.

## Working Directory

All paths are relative to `/data/projects/wp-component-editor/`. Use that as the literal working directory for every Bash command (`cd /data/projects/wp-component-editor/ && ...`).

## Predecessor Output

This task depends on `ftc-1-1` (coverage table — canonical missing-field manifest), `ftc-5-1` (premium YAMLs migrated to pro), `ftc-6-1` (global-section.yaml landed in pro), `ftc-7-1` (dropdown UX fix — material for relational fields), `ftc-7.5-1` (free reclassification of 3 compound fields), and **`ftc-8-1`** (free-tier kitchen-sink extension — pattern this task mirrors).

### ftc-1-1 — what it produced

ftc-1-1 authored the canonical coverage table at `.context/praxis/diagrams/architecture/field-type-coverage.md`. The premium-tier rows with `kitchen-sink: ❌` are the set this task closes — see `generator/scope.md` for the authoritative 10-field list.

### ftc-5-1 — what it produced

ftc-5-1 migrated 11 premium YAMLs from free → pro. After ftc-7.5-1's reclassification (3 back to free), the pro directory contains 10 premium-tier field-type YAMLs: post-object, taxonomy, user, menu, address, map, location, oembed, plus the pre-existing shortcode.yaml and Phase 6's global-section.yaml.

### ftc-6-1 — what it produced

ftc-6-1 authored `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml`. The field is now in the premium picker. The kitchen-sink Chain 4 round-trip for global-section requires a pre-existing global section in the DB (created via REST POST in test setup; see `fixture-instance-registration.md`).

### ftc-7-1 — what it produced

ftc-7-1 removed the empty-search gate from `usePostSearch.ts` and `useUserSearch.ts`. Relational pickers (post-object, user, link) now fetch on open. This task's Chain 4 round-trip for post-object / user / menu / taxonomy implicitly exercises this fix, but the regression-pinning is done by ftc-9-1 (a separate phase); this task's Chain 4 assertion is sufficient kitchen-sink coverage, not a regression-net.

### ftc-7.5-1 — what it produced

ftc-7.5-1 reclassified `block-padding`, `link`, `icon` from premium to free tier. After ftc-7.5-1: the pro directory contains 10 YAMLs (8 still-premium types + global-section + shortcode); none of those three reclassified types belong to this task.

### ftc-8-1 — what it produced

ftc-8-1 extended `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` and `tests/e2e/free/kitchen-sink.spec.ts` with all 26 (or 27) free-tier field types. **Read ftc-8-1's latest generator-result handoff at runtime to mirror the chain-extension shape** — particularly:

- **Chain 1 shape decision**: did ftc-8-1's generator pick Chain 1.0 (read-only fixture-coverage check) or Chain 1.2 (UI-driver round-trip)? This task should pick the same shape unless there's a justified reason to diverge (e.g., the premium UI surface has different accessibility semantics for the field-builder).
- **Chain-split decision**: did ftc-8-1's generator split Chain 4 at the 60s threshold? If so, this task should evaluate the same threshold for the premium Chain 4 (which adds more fields than free, including relational and oEmbed which may add latency).
- **Helper extraction**: did ftc-8-1 extract any new shared helper? If so, this task should reuse it (per `cross-spec-test-helper-duplication-silent-drift` weight 4) — do not re-inline a helper that ftc-8-1 already shared.

### Reading order

Before editing any file, read the latest iteration of these handoffs:

```
Glob '.context/praxis/specs/field-type-coverage-audit/tasks/ftc-1-1/handoffs/generator-result-*.md'
Glob '.context/praxis/specs/field-type-coverage-audit/tasks/ftc-5-1/handoffs/generator-result-*.md'
Glob '.context/praxis/specs/field-type-coverage-audit/tasks/ftc-6-1/handoffs/generator-result-*.md'
Glob '.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-1/handoffs/generator-result-*.md'
Glob '.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7.5-1/handoffs/generator-result-*.md'
Glob '.context/praxis/specs/field-type-coverage-audit/tasks/ftc-8-1/handoffs/generator-result-*.md'
```

Read the highest-numbered file in each. ftc-8-1's handoff is the load-bearing one for this task's pattern consistency. Per `handoff-runtime-read` (weight 5): trust the handoff over this briefing if a discrepancy surfaces.

### Current code state to read

- `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` — the fixture being extended (currently contains heading + body_text + cta_link).
- `tests/e2e/premium/kitchen-sink.spec.ts` — the spec being extended (six chains; Chain 4 lives at lines ~404–557, Chain 4.3 at ~580–765, Chain 4.4 at ~767+, Chain 5 globals at ~830+).
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — the mu-plugin being extended for relational/shortcode fixture instances.
- `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` (post-ftc-8-1) — the sibling fixture; references the shape ftc-8-1 produced.
- `tests/e2e/free/kitchen-sink.spec.ts` (post-ftc-8-1) — the sibling spec; the pattern this task mirrors.
- `.context/praxis/diagrams/architecture/field-type-coverage.md` — the canonical kitchen-sink gap manifest.
- `src/components/FieldRenderer.tsx` — the React-side switch / registry.
- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink-premium.blade.php` — Chain 4 Layer-3 reachability check.
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (or equivalent) — the REST endpoint shape for global-section CRUD; the test setup pattern depends on this.

## Extension Scope

This task adds 10 premium-tier field types to the premium kitchen-sink. See `generator/scope.md` for the authoritative list. THREE coupled deliverables:

1. **Extend the fixture YAML** `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` — append one new entry per missing field type to the `fields:` array, following the shapes in `generator/field-type-yaml-recipes.md`. Preserve the existing three entries (heading, body_text, cta_link) verbatim.

2. **Extend the spec** `tests/e2e/premium/kitchen-sink.spec.ts`:
   - **Chain 1** — Match ftc-8-1's choice. If ftc-8-1 picked Chain 1.0 (read-only fixture-coverage check), pick the same for premium. If ftc-8-1 picked Chain 1.2 (UI-driver), pick the same.
   - **Chain 4 (Publish + render)** — Extend `sectionValues` to cover every new field type. Compound fields (`address`, `map`, `location`, `oembed`) get full sub-object shapes. Relational fields get the deterministic instance reference (post ID, term ID, user ID, menu name; see `fixture-instance-registration.md` for how the test resolves the instance to its ID at test time). `global-section` gets the UUID captured in beforeAll's REST setup. `shortcode` gets the tag (e.g., `wce_e2e_fixture_shortcode`).
   - **Chain 4 setup extension** — Add `test.beforeAll` REST setup for the global-section instance per `fixture-instance-registration.md`. Add `test.afterAll` REST cleanup. For relational fields whose IDs are mu-plugin-registered, resolve to the ID at test time via `page.request.get('/wp-json/wp/v2/<resource>?search=<known-name>')` and capture the ID.
   - **Chain 4.3 (React reconciliation save round-trip)** — Already exists; extend `sectionValues` to mirror Chain 4 (same values; cross-source schema parity audit is single-source).
   - **Chain 4.4 (React reconciliation null-config-path)** — Out of scope. Leave unchanged.
   - **Chains 3, 5, 6** — Out of scope. Chain 3 (live preview) and Chain 5 (globals) are premium-only feature surfaces with their own concerns; Chain 6 (clipboard) already covers the necessary contract.

3. **Extend the mu-plugin** `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — Append fixture-instance registrations per `fixture-instance-registration.md` for: post-object, taxonomy, user, menu, shortcode. The existing env-gate at line 9 covers the additions; preserve it.

## Cross-Task Pattern Consistency

**Mirror ftc-8-1's choices by default; diverge only with explicit justification recorded in the generator-result handoff.** Per the Predecessor Output section above: read ftc-8-1's latest generator-result handoff and adopt:
- Same Chain 1 shape (Chain 1.0 OR Chain 1.2).
- Same chain-split heuristic decision.
- Same helper-extraction pattern.

The default is MIRROR — pick ftc-8-1's choice for each consistency point unless you have a specific premium-side reason to diverge. If you do diverge, add a deviation entry with `pre_approved: false`, `budget_counted: false`, and a `description:` naming the divergence and the rationale (e.g., "Chain 1.0 chosen on free; Chain 1.2 chosen on premium because the premium field-builder UI surfaces the shortcode picker with an accessible name that the free UI doesn't"). The reviewer will assess at phase review per Appendix A (Cross-Task Pattern Consistency Audit).

A SILENT-DIVERGE (different choice with no recorded justification) is a High finding at phase review. A JUSTIFIED-DIVERGE (different choice with explicit rationale) is informational. A MATCH is the default and requires no deviation entry.

## Mu-Plugin Extension Scope

Per `generator/mu-plugin.md`'s discipline:

- The env-gate at line 9 (`if (getenv('WCE_E2E_FIXTURES') !== '1') { return; }`) is the FIRST executable statement after the plugin header. Do NOT add any code before it. Additions go inside an existing `add_action('init', ...)` block or a NEW `add_action('init', ..., 11)` block (priority 11 to ensure existing post-type registrations at priority 10 land first).
- Use `getenv()`, not `$_ENV`.
- No namespace.
- `function_exists` guard for any Acorn / Sage helper (`app()`, `view()`, `config()`) — the existing `wp_loaded` hook at line 77 already demonstrates this.
- Each registration is idempotent (check-then-insert pattern; see `fixture-instance-registration.md` recipes).

The extension is in scope here despite being a mu-plugin edit (which would normally be a cross-cutting concern). The justification: the relational fixture instances are dispatch-scoped (only exist when `WCE_E2E_FIXTURES=1`) and inert otherwise. The mu-plugin file is part of `tests/e2e/`, not the production plugin tree, so the edit's blast radius is contained.

## Reachability Check (operationalises regression-net-chain-pair-and-reachability)

Per `regression-net-chain-pair-and-reachability` (weight 4): four checks per field type, before authoring the Chain 4 Layer-3 assertion:

1. **React component exists**: `rg "'<type-handle>'" src/components/FieldRenderer.tsx` returns at least one hit.
2. **YAML file exists in pro directory**: `ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/<type-handle>.yaml` does not error.
3. **Blade data-dump surfaces value**: read `site/web/app/themes/sage/resources/views/blocks/kitchen-sink-premium.blade.php`. The existing `cta_link` round-trip is the canonical exemplar (full object emitted to `data-test-data`). If a new compound field's value isn't surfaced, surface as an out-of-scope blocker or extend the Blade include in scope per `discovery-first-scope-expansion-vs-phase-boundary-deferral`.
4. **Fixture instance queryable**: for relational + global-section + shortcode, the deterministic instance is queryable in the premium Docker site at test time. Confirm via:
   - post-object: `docker exec wce_premium_php_cli wp --allow-root post list --post_type=wce_e2e_test --title="WCE E2E Fixture Post for post-object"` returns a row.
   - taxonomy: `docker exec wce_premium_php_cli wp --allow-root term list category --name="WCE E2E Fixture Term"` returns a row.
   - user: `docker exec wce_premium_php_cli wp --allow-root user get wce_e2e_fixture_user` returns the user.
   - menu: `docker exec wce_premium_php_cli wp --allow-root menu list --name="WCE E2E Fixture Menu"` returns a row.
   - shortcode: `docker exec wce_premium_php_cli wp --allow-root shortcode-test wce_e2e_fixture_shortcode` (or similar; if no built-in CLI for shortcode introspection, confirm via REST `/wpce/v1/shortcodes`).
   - global-section: confirmed in test setup; not pre-existing.

A single reachability gap doesn't fail the task — it changes the assertion shape. Annotate gaps via `test.info().annotations.push({ type: 'structural-gap', ... })` or `test.skip(true, '<reason>')`. Per `out-of-scope-validation` (weight 5).

## Helper Discipline

Same as ftc-8-1: do NOT introduce new inline copies of `parseHiddenInputWrapper` or any predicate that lives in `tests/e2e/utils/`. Reuse the shared helper. Per `cross-spec-test-helper-duplication-silent-drift` (weight 4).

If ftc-8-1 extracted a new helper (e.g., a `findPostByTitle(page, title)` REST resolver), this task reuses it from the same location.

## Bundle Rebuild Precondition

Per `bundle-rebuild-precondition-for-typescript-regressions` (weight 5): if this task surfaces an in-scope production source edit (e.g., a missing React component for a premium field type), `npm run build:free && npm run build:premium` MUST run after the source edit and before the Playwright dispatch. Confirm via `stat -c "%y %n"` against modified files.

This task expects no `.ts` / `.tsx` source changes — the deliverable is fixture YAML + Playwright spec + mu-plugin PHP. But the dispatch exercises the rendered bundle, so the freshness check still applies.

## Step 1 — Read current state

Issue all reads in one batch (mirrors ftc-8-1's Step 1, plus the premium-specific files):

- `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`
- `tests/e2e/premium/kitchen-sink.spec.ts`
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php`
- `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` (post-ftc-8-1 state)
- `tests/e2e/free/kitchen-sink.spec.ts` (post-ftc-8-1 state)
- `.context/praxis/diagrams/architecture/field-type-coverage.md`
- `src/components/FieldRenderer.tsx`
- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink-premium.blade.php`
- `tests/e2e/utils/parseHiddenInputWrapper.ts`
- The latest generator-result handoffs from ftc-1-1, ftc-5-1, ftc-6-1, ftc-7-1, ftc-7.5-1, ftc-8-1 (per Reading order section above)
- `site/web/app/plugins/wp-component-editor-pro/includes/` — locate the RestController for global-sections (the global-section REST setup pattern depends on its endpoint shape)

## Step 2 — Cross-Source Schema Parity

For each new field type added, the parity is FOUR-way (one more than ftc-8-1, because relational fields involve a fixture-identifier):

1. The `handle:` value in `kitchen-sink-premium.yaml` (e.g., `referenced_post`)
2. The key in `sectionValues` in Chain 4 + Chain 4.3
3. The key in the Chain 4 Layer-3 `toMatchObject` assertion
4. (Relational fields only) The fixture-identifier string used to register the instance (e.g., `"WCE E2E Fixture Post for post-object"`) — must agree between the mu-plugin registration AND the Chain 4 beforeAll REST resolver lookup.

Run `rg -F "<handle>"` and `rg -F "<fixture-identifier>"` across spec + mu-plugin after authoring; counts must match expectation.

## Step 3 — Fixture extension (kitchen-sink-premium.yaml)

Open `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`. Append entries per `generator/field-type-yaml-recipes.md`. Preserve `heading`, `body_text`, `cta_link`.

After authoring, run:
```
npm run lint:config:field-types
npm run lint:config
```

Both exit 0.

## Step 4 — Mu-plugin extension (wce-e2e-fixtures.php)

Per `generator/fixture-instance-registration.md` recipes:

- Register a deterministic post (post-object): `wp_insert_post` with check-then-insert.
- Register a deterministic taxonomy term (taxonomy): `wp_insert_term` with `term_exists` guard.
- Register a deterministic user (user): `wp_insert_user` with `username_exists` guard.
- Register a deterministic nav menu (menu): `wp_create_nav_menu` with `wp_get_nav_menu_object` guard.
- Register a deterministic test shortcode (shortcode): `add_shortcode`.

All registrations inside an `add_action('init', ...)` block (or extend the existing one). Idempotent — re-running WP boot does not duplicate.

After authoring, dispatch the mu-plugin manually to verify:
```
cd /data/projects/wp-component-editor/ && make up SITE=premium && WCE_E2E_FIXTURES=1 make up SITE=premium    # restart so the env var propagates
docker exec wce_premium_php_cli wp --allow-root post list --post_type=wce_e2e_test --title="WCE E2E Fixture Post for post-object"
docker exec wce_premium_php_cli wp --allow-root term list category --name="WCE E2E Fixture Term"
docker exec wce_premium_php_cli wp --allow-root user get wce_e2e_fixture_user
docker exec wce_premium_php_cli wp --allow-root menu list
```

Each must return the expected row(s). If any returns empty, the mu-plugin registration didn't fire — diagnose (env-var propagation per `docker-runner-env-var-propagation-is-three-layers`, then the registration's `add_action` priority and the guard logic).

## Step 5 — Spec extension (premium/kitchen-sink.spec.ts)

### 5.1 — Chain 4 beforeAll: REST setup for global-section

Add the global-section REST setup per `fixture-instance-registration.md`. Capture the UUID in a module-scoped `let`. Confirm the REST endpoint and response shape against the live `RestController.php` source before authoring — the snippet in the static context file is illustrative, not authoritative.

### 5.2 — Chain 4 beforeAll: resolve relational-field instance IDs

For each relational field (post-object, taxonomy, user, menu), resolve the mu-plugin-registered instance's ID at test time via REST. Pattern:

```typescript
let referencedPostId: number | null = null;

test.beforeAll(async ({ request }) => {
  // ... existing setup + globalSectionUuid capture ...

  // ftc-8-2: resolve the deterministic post-object instance.
  const postResp = await request.get('/wp-json/wp/v2/wce_e2e_test?search=WCE+E2E+Fixture+Post+for+post-object&per_page=1');
  expect(postResp.ok()).toBe(true);
  const posts = await postResp.json() as Array<{ id: number; title: { rendered: string } }>;
  expect(posts.length).toBe(1);
  referencedPostId = posts[0].id;
});
```

Repeat for taxonomy / user / menu using the appropriate REST endpoint. The shortcode tag is a string literal (not resolved via REST). The global-section UUID is captured from the REST POST response.

### 5.3 — Chain 4 sectionValues

Extend `sectionValues` to cover every new field:

```typescript
const sectionValues = {
  // ... existing heading / body_text / cta_link ...

  referenced_post: referencedPostId,
  referenced_term: referencedTermId,
  referenced_user: referencedUserId,
  referenced_menu: referencedMenuId,
  office_address: { street: '...', city: '...', state: '...', zip: '...', country: '...' },
  office_map: { lat: 51.5074, lng: -0.1278, zoom: 10 },
  event_location: { lat: 51.5074, lng: -0.1278, place_name: '...' },
  embedded_video: { url: 'https://...', html: '...' },
  reusable_section: globalSectionUuid,
  registered_shortcode: 'wce_e2e_fixture_shortcode',
};
```

The Layer-3 toMatchObject assertion at the end of Chain 4 then asserts the round-trip. For relational fields with `*Id` references, the Layer-3 assertion should check the ID value preserved (not the title), since the round-trip stores the numeric ID.

### 5.4 — Chain 4 afterAll

Extend `afterAll` to clean up the global-section REST instance per `fixture-instance-registration.md`.

### 5.5 — Chain 4.3 sectionValues

Mirror Chain 4's `sectionValues` (same handles, same values where applicable). Note that Chain 4.3 currently sets the values via WP-CLI shell-out into the premium Docker site (not via REST), so the WP-CLI shell-out command in Chain 4.3 will pick up the extended `sectionValues` automatically when the literal is updated.

### 5.6 — Chain 1 (per ftc-8-1's pattern)

Match ftc-8-1's Chain 1 shape. If ftc-8-1 added a Chain 1.0 fixture-coverage check, mirror it for the premium fixture (asserting every premium field's `type:` marker appears in `kitchen-sink-premium.yaml`). If ftc-8-1 chose Chain 1.2 (UI-driver), mirror that — but note that the premium picker has more fields (more field-type options to scroll through in the picker dropdown); the UI driver's stability claim should be re-evaluated.

## Step 6 — Validation

```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test
cd /data/projects/wp-component-editor/ && npm run build:free
cd /data/projects/wp-component-editor/ && npm run build:premium
cd /data/projects/wp-component-editor/ && npx playwright test --project=setup-premium
cd /data/projects/wp-component-editor/ && npx playwright test --project=kitchen-sink-premium
```

Triage any failure per the same discipline as ftc-8-1's Step 5. A Layer-2 / Layer-3 failure that surfaces a real production bug is fix-in-scope per `regression-net-layer-2-surfaces-real-production-bugs` (weight 4). Record as a deviation.

For relational-field Layer-1 failures: confirm the fixture-instance registration fired (Step 4's docker exec verifications). For global-section Layer-1 failures: confirm the REST setup succeeded and the UUID was captured. For shortcode failures: confirm `add_shortcode` ran (visible in `/wpce/v1/shortcodes` list response).

## Step 7 — Cleanup-Invariant Verification

```
cd /data/projects/wp-component-editor/ && git status site/web/app/mu-plugins/   # clean
cd /data/projects/wp-component-editor/ && git diff site/web/app/themes/         # empty
cd /data/projects/wp-component-editor/ && git status tests/e2e/fixtures/        # only kitchen-sink-premium.yaml diff (the deliverable)
cd /data/projects/wp-component-editor/ && git status tests/e2e/mu-plugin/       # wce-e2e-fixtures.php diff (the deliverable)
```

DB cleanup check (global-section instance):
```
docker exec wce_premium_php_cli wp --allow-root db query "SELECT id, label FROM wpce_global_sections WHERE label LIKE 'WCE E2E Fixture%'"
```
Returns zero rows (if non-zero, the afterAll cleanup didn't fire — diagnose).

## What You Do NOT Do

- Do NOT touch `tests/e2e/fixtures/sections/kitchen-sink-free.yaml`. ftc-8-1 owns the free-tier fixture.
- Do NOT touch `tests/e2e/free/kitchen-sink.spec.ts`. ftc-8-1 owns the free spec.
- Do NOT add any free-tier field type to `kitchen-sink-premium.yaml`. The scope list in `scope.md` is authoritative.
- Do NOT modify the production pro plugin source (`site/web/app/plugins/wp-component-editor-pro/`). The mu-plugin extension is the only PHP touchpoint allowed.
- Do NOT write directly to the global-section DB table. Use the REST endpoint exclusively.
- Do NOT commit. The orchestrator handles all git operations.

## Output Format

Per `templates/handoff/generator-result.md`. Include, in addition to the parent template's output:

- **Per chain extended**: chain title, sub-tests added or extended, layer coverage, cleanup mechanism. Cite by file:line.
- **Per fixture-instance registered**: type (post / term / user / menu / shortcode), identifier (title / name / tag), idempotency guard pattern, env-gate confirmation.
- **Global-section REST setup**: the endpoint URL, request shape, response shape (UUID extraction), cleanup REST DELETE confirmation.
- **Reachability check results**: a one-line-per-field result for each of the four reachability checks.
- **Cross-task consistency**: a statement naming the Chain 1 shape, chain-split decision, and any helper reuse — explicitly identifying whether the choice mirrors ftc-8-1's or diverges (with justification if diverging).
- **Cross-source-schema-parity counts**: one line per field-handle naming the expected count and actual count.
- **Mechanical verification**: output of lint:config, lint:config:field-types, type-check / lint / test / build, Playwright dispatch.
- **Cleanup-invariant confirmation**: post-run `git status` + `git diff` + DB cleanup verification snapshots.
- **Lessons applied**: one-line evidence per lesson in the task's `lessons` array.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
