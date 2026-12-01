# Generator — rsh-2-1: Build the shared `SEK\SectionDataSanitizer` helper + unit tests

You are a generator implementing a new server-side PHP utility class in the Section Editor Kit **free** plugin: a field-type-aware recursive sanitizer for section data. This is the load-bearing centrepiece of Phase 2 of the `rest-security-hardening` spec — the boundary that WordPress core's `wp_filter_post_kses` never applies to `_sek_data` because it is post **meta**, not `post_content`. This task builds the pure transform and its unit tests only; wiring it into the write callsites is the next task (rsh-2-2).

Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted here.

## What you deliver

Two new files:

- `site/web/app/plugins/section-editor-kit/includes/SectionDataSanitizer.php` — namespace `SEK`, a class with a pure static entry point.
- `site/web/app/plugins/section-editor-kit/tests/SectionDataSanitizerTest.php` — namespace `SEK\Tests`, extends `\WP_UnitTestCase`, comprehensive per-field-type + nested-depth coverage.

You do NOT wire the sanitizer into any callsite, add any `current_user_can` check, or touch `PostMeta.php`, `RestController.php`, or `GlobalSectionsRepository.php`. That is rsh-2-2's job. Your deliverable is a standalone, fully unit-testable pure function plus its tests.

## The single most important design constraint — a pure, gate-free transform

The recursion must be a **pure transform**: given a section-data array and its resolved field config, it returns the neutralized array. It takes **no user context** and calls **no** `current_user_can()`. The `unfiltered_html` gate (skip sanitizing for administrators, matching `the_content` semantics) is applied by the CALLER in rsh-2-2, not inside your recursion. Keeping the gate out means your transform is fully unit-testable without faking a user — the tests just call `SectionDataSanitizer::sanitize(...)` and assert the output. Do not add a `$hasUnfilteredHtml` branch inside the recursion.

## Step 1 — Read the field-type coverage context (static, attached)

`generator/field-type-coverage.md` is attached as static context. Read it first. It is the source of truth for:

- Which `type` strings your `match($type)` neutralizer must handle, and the transform each maps to (`wp_kses_post` for wysiwyg/textarea, `sanitize_text_field` for plain scalars, `esc_url_raw` for url/oembed, `sanitize_hex_color` for color, pass-through for numeric/boolean).
- The structural discriminators (`sections`/`children`/`tabs`/`repeater`) you recurse INTO rather than neutralize.
- The compound object types (`link`, `address`, `map`, `location`, …) whose string sub-fields you recurse by sub-field type.
- **A load-bearing correction**: the plan points at `ConfigTransformer.php` for "authoritative field-type values", but that file's case labels are an incomplete options/nesting registry that omits the simple text types (`text`/`url`/`email`/`password`). Source your type coverage from `sectionsDataLayer.ts`'s `COMPOUND_OBJECT_TYPES`/`COMPOUND_ARRAY_TYPES` + the scalar/structural union, as the context file details. Re-grep those TS constants live to catch drift.

## Step 2 — Read these files at runtime (relocate by structural marker, not line number)

The line numbers below are advisory (verified 2026-09-25) and may drift. Relocate every reference by its structural marker (function name, discriminator branch). See the line-number-drift discipline in `generator/general.md`.

- `site/web/app/plugins/section-editor-kit/includes/DemoImporter.php` — **the descent model to mirror**. Locate `remapFields(array $fields, array &$data, array $tokenIndex): void` (~line 599). Study its branch shape: `sections`/`children` (~617; instance loop ~624; orphan-skip ~641–643 — a handle with no matching config is left untouched; recurse `values` ~648; write-back ~649), `tabs` (~652; per-tab-handle loop ~659; `type === 'tab'` guard ~665; recurse ~675; write-back ~676), `repeater` (~678; row loop ~688; per-row-field dispatch by `$rowField['type']` ~698; leaf transform ~709), default leaf (~716–718 via `expandLeafValue`). Your per-type neutralizer replaces `expandLeafValue`; your descent mirrors this shape.
- `site/web/app/plugins/section-editor-kit-pro/includes/Migrations/SectionDescent.php` — a second PHP descent reference. Read its class-level parity docblock (~lines 45–61, "Depth-guard discipline") for the depth-guard/parity rationale and the `collectSectionInstances`/`writeSectionInstanceAtPath` API shape.
- `src/lib/sectionsDataLayer.ts` — the **canonical** descent whose discriminator order you mirror. Locate `reconcileFields` (~line 227) and its branch order: `sections` (~246) → `children` (~261) → `tabs` (~287) → `COMPOUND_OBJECT_TYPES` (~344) → `COMPOUND_ARRAY_TYPES` (~346) → `hidden` (~359) → scalar leaf. Also read the `COMPOUND_OBJECT_TYPES` (~16–19) and `COMPOUND_ARRAY_TYPES` (~25–27) constant definitions — the authoritative compound-type sets.
- `site/web/app/plugins/section-editor-kit/includes/ConfigLoader.php` — the config shape your `$resolvedFields` argument carries. Locate `getConfigForPostType(string $postType): ?array` (~line 80) and `getSection(string $handle): ?array` (~line 49). The returned tree is an array of field-config nodes, each an assoc array keyed by `'type'` and `'handle'`, with nested children under `'fields'` (for tabs/tab/repeater) and `'sections'` (for sections/children) — the same tree `remapFields` and `reconcileFields` walk. rsh-2-2 resolves this config and passes it to you; your entry point consumes it, it does not load config itself.
- `site/web/app/plugins/section-editor-kit/tests/PostMetaTest.php` (and any sibling like `DemoImporterTest.php`) — the existing test idiom: namespace `SEK\Tests`, `use SEK\<Class>;`, `extends \WP_UnitTestCase`, `setUp()`/`tearDown()` calling `parent::`, `self::factory()` for fixtures. Match this shape.

Treat the live files as authoritative over anything quoted here. Begin implementation after reading them.

## Step 3 — Build the sanitizer

Shape the entry point as a pure static method, e.g.:

```php
public static function sanitize(array $sectionData, array $resolvedFields): array
```

`$sectionData` is the decoded section-instance structure (an array of `{ handle, values, ... }` envelopes, or the values-map at a nested level — mirror how `remapFields` receives `&$data`). `$resolvedFields` is the field-config tree for that level (from `getConfigForPostType` / `getSection`). Recurse the two together, driven by the field `type` discriminator at each level, exactly as `reconcileFields` does:

- **Recurse the config tree by discriminator — never enumerate "places a section can live".** Section instances live wherever the page-type config places them, at arbitrary depth inside `sections`/`children`/`tabs`/`repeater` wrappers. This is the `section-callsites-must-mirror-reconciliations-recursive-descent` contract (weight 5, category architecture): if `reconcileFields` recurses through it, you recurse through it the same way. A path-find-then-loop walker or a fixed list of nesting locations silently drifts the moment a new wrapper permutation is introduced — do not write one.
- **Orphan-skip parity.** When a stored handle has no matching config entry (config was removed, or the data is stale), leave that subtree untouched — mirror `remapFields`' skip semantics (~641–643). Do not drop it, do not error.
- **Leaf neutralization** per the mapping in `field-type-coverage.md`. Use `match($type)` (PHP 8.2 is the floor — both `composer.json` require `>=8.2`, so `match` and enums are available). Default arm: conservative `sanitize_text_field` for an unrecognised scalar string; record any unrecognised type in your handoff.

**Shared-helper rationale (lesson `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents`, weight 3).** This lives as one shared helper because it runs at N≥3 PHP write callsites (`PostMeta::save`, `writePostData` for apply/apply-all, `GlobalSectionsRepository::create`/`update`). Add a class-level docblock that names those callsites (rsh-2-2 wires them) so the next maintainer sees why it was factored once rather than inlined. Place the class in the **free** plugin (`section-editor-kit/includes/`, namespace `SEK`) so both the free `PostMeta` and the pro callsites can reach it across the `plugins_loaded` cross-plugin contract.

## Step 4 — Unit tests (this is where the task earns its keep)

The tests are the deliverable's proof. `make test` must show them discovered and green. Cover:

- **Each leaf field type** behaves per the mapping: `wysiwyg`/`textarea` preserves rich HTML but strips `<script>` (and `<form>`/`<input>` — expected); `text`/`email`/`password` reduced to plain text (tags stripped); `url`/`oembed` strips a `javascript:` scheme; `color` returns empty (or the valid hex) for a non-hex input; `number`/`switch`/`range` pass through untouched.
- **Nested-depth recursion parity** — the load-bearing case. A `<script>` in a field at depth ≥1 inside `children`, inside `tabs`, and inside `repeater` is neutralized **identically** to the same field at top level. Write at least one test per wrapper type (children/tabs/repeater) that plants a malicious value at depth and asserts it is neutralized the same as the top-level case.
- **Compound sub-field descent** — a `link` whose `url` sub-field carries `javascript:` has that sub-field neutralized while the `title` sub-field is `sanitize_text_field`-ed.
- **Orphan-section case** — a stored handle with no matching config is left untouched (data preserved verbatim, mirroring the importer's skip).
- **Non-string / multi-value leaves** — a multi-`select` or multi-`checkbox` (or `gallery`) that stores an ARRAY, not a string: confirm the neutralizer maps over string elements (or passes through IDs/enums) rather than passing an array to `sanitize_text_field`/`wp_kses_post` (which would fatal). See the non-string-leaf guard in `field-type-coverage.md`.
- **Empty / malformed input** — empty array, missing `values`, a leaf where a nested structure was expected: the transform returns safely without fatal.

Match the existing test idiom (namespace `SEK\Tests`, `extends \WP_UnitTestCase`). Because the transform is pure and gate-free, no user factory or request context is needed — construct the input array literally and assert the output array.

## Step 5 — Validate

- **Docker preflight before `make test`** (`php-test` gate): confirm the stacks are up with `make ps`; if down, `make up SITE=free && make up SITE=premium` (both — the premium suite runs via the free bootstrap), then `make isAccessible`. If `make up` is denied by the sandbox, fall back to `make ps` / `make isAccessible` as a liveness signal and note it. If you brought the stacks up, `make down` afterward.
- Run `make test` (the `php-test` command from `.context/praxis/config/commands.json` — do not hardcode). This runs **both** free and premium PHPUnit suites unconditionally (the Makefile sets `WP_TESTS_LOAD_SEK_PRO=1` — lesson `premium-suite-default-test`; your new tests are free-side but never gate the premium suite off). Both suites must be green — no baseline-red pass-through (lesson `test-failures-never-out-of-scope`, weight 5): if any test fails, even one classified as pre-existing, fix it in scope or escalate as a blocker; do not roll forward with red.
- Confirm your named tests actually ran (the dot-progress stream hides names). Use `--testdox` against the new test file to prove discovery, not just an aggregate `OK`.
- PHP changes need **no bundle rebuild** — PHP-FPM reads source at request time. Do not touch any React/TypeScript source (A5 — the hardening is server-only).

## Boundaries — what you do and do not do

- You DO: create `SectionDataSanitizer.php` (pure recursive transform + per-type neutralizer) and `SectionDataSanitizerTest.php` (comprehensive unit tests).
- You do NOT: wire the sanitizer into any callsite, add any `current_user_can('unfiltered_html')` check, touch `PostMeta.php`/`RestController.php`/`GlobalSectionsRepository.php`/`helpers.php`, modify the render-time `sek_text` pass-through, touch any React/TypeScript, or run `git commit` (the orchestrator owns commits).

## Output

Return the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Include:

- **What was implemented** and the **Files changed** list (absolute paths).
- The **entry-point signature** you settled on (rsh-2-2 will read this handoff to wire the callsites — state the exact signature and argument shapes precisely; lesson `handoff-runtime-read`).
- The **field-type → neutralizer mapping** as built, and any `type` you encountered that was not in `field-type-coverage.md` (with the disposition you chose).
- The **descent shape**: which discriminators you recurse and confirmation you mirror `reconcileFields`' branch order rather than enumerating paths.
- The **test contract**: which tests pin each field type, the nested-depth parity cases (per wrapper), compound sub-field descent, orphan-skip, and malformed input.
- **Deviations** (state "None." if you followed the task exactly).

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
