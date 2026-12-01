# Generator Result — ds-10-1: Gate the edit-screen takeover on hasConfig()

## What was implemented

The free Section Editor Kit plugin took over the WordPress edit screen (removed native
editor support, force-disabled the block editor, mounted its React island) for **every**
post type, unconditionally. This change gates all takeover surfaces on
`MetaBox::hasConfig($post_type)`, so a post type with no SEK config keeps its native editor,
while `main.yaml` continues to work as the deliberate apply-to-all catch-all.

Three surfaces were involved; two needed a code change, one was already gated:

1. **Editor-support removal (`MetaBox::register`)** — now returns early unless
   `hasConfig($post_type)` is true. Gated **inside `register()`** (not at the
   `add_meta_boxes` call site) so `MetaBox` remains the single source of the
   config-presence decision and the bootstrap `add_meta_boxes` closure stays a one-liner.
   This mirrors the pattern the bootstrap already uses for the enqueue gate
   (`section-editor-kit.php` `admin_enqueue_scripts` closure already calls
   `$metaBox->hasConfig($postType)`).

2. **Block-editor disable (`use_block_editor_for_post`)** — the blanket
   `add_filter('use_block_editor_for_post', '__return_false')` is replaced with a config-gated
   callback. I added a new method `MetaBox::shouldUseBlockEditor($useBlockEditor, $post = null)`
   that returns `false` only for a post whose post type has config, and otherwise returns the
   incoming `$useBlockEditor` value unchanged. The bootstrap wires it as
   `add_filter('use_block_editor_for_post', [$metaBox, 'shouldUseBlockEditor'], 10, 2)`.
   Placing the decision on `MetaBox` (rather than an inline closure) keeps a single
   config-presence source shared with `register()`/`render()`/the enqueue gate, resolves the
   post type from the `WP_Post` the filter passes, consults the **same** `hasConfig()` on the
   **same** `$metaBox` instance, and makes the filter decision unit-testable (no second
   config-resolution path was built).

3. **React-island render (`MetaBox::render`)** — **unchanged**. It already degrades gracefully
   via its `getConfig()===null` empty-state branch. See the Deviations section for the
   empty-state reachability analysis the prompt requested.

`main.yaml` catch-all is preserved: the gate consults `hasConfig()` →
`getConfig()` → `ConfigLoader::getConfigForPostType($postType)`, which (verified against live
source, `includes/ConfigLoader.php` lines 80-93) falls back to the `main` post-type config
whenever the per-type file is absent and `$postType !== 'main'`. So with a `main.yaml`
present, `hasConfig()` is true for every post type and the takeover applies everywhere; it is
false only when there is neither a per-type file nor a `main.yaml`. A dedicated test locks
this in (see below).

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/MetaBox.php`
  — `register()` now returns early unless `hasConfig($post_type)`; added public method
  `shouldUseBlockEditor($useBlockEditor, $post = null)` (the `use_block_editor_for_post` filter
  callback) consulting the same `hasConfig()`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/section-editor-kit.php`
  — the `plugins_loaded` closure now `use ($metaBox)` and registers
  `[$metaBox, 'shouldUseBlockEditor']` at priority 10 with 2 accepted args, replacing
  `add_filter('use_block_editor_for_post', '__return_false')`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/MetaBoxTest.php`
  — paired positive/negative regression tests (see next section).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/PluginActivationTest.php`
  — updated the two assertions that encoded the old unconditional behaviour.

## Paired regression tests (MetaBoxTest.php)

Editor-support pair:
- `test_register_removes_editor_support` (positive, adapted from the existing test) — writes a
  `post-types/post.yaml`, asserts `post_type_supports('post','editor')` flips from true to
  **false** after `register('post')`.
- `test_register_retains_editor_support_when_no_config` (new negative) — no per-type file, no
  `main.yaml`; asserts `post_type_supports('post','editor')` **stays true** after `register('post')`.

Block-editor-filter pair:
- `test_should_use_block_editor_returns_false_for_configured_post` (positive) — writes
  `post-types/page.yaml`; asserts `shouldUseBlockEditor(true, $pagePost) === false`.
- `test_should_use_block_editor_returns_incoming_value_for_unconfigured_post` (negative) — no
  config; asserts `shouldUseBlockEditor(true, $post) === true` **and**
  `shouldUseBlockEditor(false, $post) === false` (incoming value returned unchanged either way).

Catch-all guard:
- `test_main_yaml_makes_takeover_apply_to_all_post_types` — writes only `post-types/main.yaml`;
  asserts `hasConfig('some_custom_type')` is true, `register('some_custom_type')` removes editor
  support, and `shouldUseBlockEditor(true, $post)` is false — locking in that the gate does not
  break the apply-to-all fallback.

The existing empty-state tests (`test_render_outputs_empty_state_when_no_config`) and all other
`render()` tests are unchanged.

## PluginActivationTest.php assertion updates

- `test_block_editor_filter_is_registered` — was
  `assertNotFalse(has_filter('use_block_editor_for_post', '__return_false'))`. Now asserts the
  blanket callback is **gone** (`assertFalse(has_filter(..., '__return_false'))`) and that
  **some** callback is still registered (`assertNotFalse(has_filter('use_block_editor_for_post'))`).
  (The registered callback is `[$metaBox, 'shouldUseBlockEditor']`, but the bootstrap `$metaBox`
  is a plugin-file local — not reachable from the test — so identity is asserted by the
  `__return_false`-removed + callback-present pair rather than the exact instance.)
- `test_classic_editor_filter_is_applied` → renamed
  `test_classic_editor_filter_retains_native_editor_for_unconfigured_post`. Was
  `assertFalse(apply_filters('use_block_editor_for_post', true))`. Now asserts the applied result
  is the incoming value **unchanged** for an unconfigured post
  (`apply_filters('use_block_editor_for_post', true, $post) === true` and `false → false`). This
  is the negative half exercised through the **real** bootstrap-registered filter; the positive
  half (takeover applies for a configured type) lives in MetaBoxTest against a config-bearing
  MetaBox, because the bootstrap's real MetaBox points at the WP test theme, which has no
  `.sek.yml`, so every post type is unconfigured in that suite.
- `test_add_meta_boxes_hook_is_registered` and `test_edit_form_after_title_hook_is_registered` —
  left passing and unchanged (the hooks are still registered; only their effect is now conditional).

## make test result

`cd /data/projects/wp-component-editor && make test` — **GREEN**, both suites:
- Free suite: 550 tests, 1786 assertions, 1 skipped (pre-existing skip, unrelated).
- Premium suite: 257 tests, 1342 assertions, OK.

(The `Deprecated: strpos/str_replace null` and `wp_is_block_theme called incorrectly` notices are
pre-existing WP-core/PHP-8 harness noise present before this change; no test failures.)

## agent-browser reproduction evidence (free showcase, starterkit-classic active)

Domain `free.sek.dev.tom-hopkins.com`, logged in as admin. No bundle rebuild (PHP-only change,
read at request time). Editor state probed via `agent-browser eval` DOM queries.

**Positive — Page (config via `config/post-types/main.yaml`)**
URL `.../wp-admin/post-new.php?post_type=page`. Probe:
`{ sekEditor: true, sekRoot: true, emptyState: false, gutenberg: false, classicMce: false }`.
The SEK React editor takes over; no native/Gutenberg editor. Screenshot:
`/tmp/claude-1000/-data-projects-wp-component-editor/f5d66297-3fd1-43d0-9728-7f7e8983fb4c/scratchpad/positive-page-sek-takeover.png`.

**Negative — Page with `main.yaml` absent**
Manufactured by renaming `site/web/app/themes/starterkit-classic/config/post-types/main.yaml`
→ `main.yaml.disabled` (the only config file; `.sek.yml` `postTypes: config/post-types`), so no
post-type config resolves. Reloaded the same URL. Probe:
`{ sekEditor: false, sekRoot: false, emptyState: false, gutenberg: true }`, and a follow-up probe
confirmed Gutenberg genuinely initialised: `{ blockToolbar: true, hasWpBlocks: true,
editorDivHasChildren: 1 }` (the block list/title render inside the editor canvas iframe, so they
read false at top-level document scope — expected). The native block editor is retained; crucially
there is **no `sek-empty-state`-only stripped screen** (which is the bug this change fixes).
Screenshot:
`/tmp/claude-1000/-data-projects-wp-component-editor/f5d66297-3fd1-43d0-9728-7f7e8983fb4c/scratchpad/negative-page-gutenberg-retained.png`.

**Fixture revert** — renamed `main.yaml.disabled` back to `main.yaml` (byte-exact restore; the
original content was captured via Read before the rename). Post-revert re-probe of the Page:
`{ sekEditor: true, gutenberg: false }` — takeover restored.
`git status --porcelain -- site/` shows only the four intended deliverable files:
```
 M site/web/app/plugins/section-editor-kit/includes/MetaBox.php
 M site/web/app/plugins/section-editor-kit/section-editor-kit.php
 M site/web/app/plugins/section-editor-kit/tests/MetaBoxTest.php
 M site/web/app/plugins/section-editor-kit/tests/PluginActivationTest.php
```
No `main.yaml`/`main.yaml.disabled` residue — the fixture is fully reverted.

## Sweep Table

Not applicable — `fix-all-errors` was not a prescribed lesson and no multi-finding coordinated
fix was bundled. The three-surface enumeration is covered in "What was implemented".

## Deviations

**Deviation 1 (finding-corrects-assumption; pre_approved: true, budget_counted: false) —
empty-state cannot fire for "a configured type whose config assembles to no sections".**
The prompt's render() note says the empty-state "still fires for a configured type whose config
assembles to no sections." Verified against live source: `ConfigLoader::getConfigForPostType`
returns a **non-null** array (`['fields' => [...]]`, possibly empty `fields`) whenever any
per-type file OR `main.yaml` exists; `assemblePostType()` never returns null. `render()` emits the
empty-state only when `getConfig()` returns `null`, which happens **only** for a truly
unconfigured type (no per-type file AND no `main.yaml`). So a configured type whose config
assembles to zero sections still gets the `.sek-editor` mount, not the empty-state. The empty-state
is the truly-unconfigured branch. I kept the empty-state and its existing tests unchanged
regardless — see the reachability note below.

**Empty-state reachability answer (prompt asked to confirm/note).** With the gate, an unconfigured
post type now retains the block editor, so the classic-editor-only hook `edit_form_after_title`
(where `render()` runs) generally does **not** fire for it — the empty-state is therefore no longer
reachable via the SEK-takeover path. It remains reachable only for a post type whose block editor
is disabled by **non-SEK** means (e.g. a CPT registered with `show_in_rest => false`, or another
plugin forcing classic) while having no SEK config: that lands on the classic screen, `render()`
runs, `getConfig()` is null, and the empty-state shows. The empty-state and its two tests are
retained for that residual path.

**Deviation 2 (minor, structural) — block-editor decision extracted to a method.** The prompt
allowed the filter callback to be a closure; I implemented it as `MetaBox::shouldUseBlockEditor`
so the takeover decision has a single config-presence home on `MetaBox` (alongside `register` and
`render`) and is directly unit-testable with a config-bearing instance. No second config path was
introduced — it calls the same `hasConfig()`.

## Coordination notes

None. This task touches only the free plugin's own bootstrap, `MetaBox`, and its two test files;
no sibling-task deliverables and no cross-task prerequisites are involved. Per boundaries, the
premium plugin, the React app, and `ConfigLoader::getConfigForPostType` were not modified.

## Lessons applied

- **negative-enqueue-assertion-discipline (weight 3, prescribed, adapted)** — applied by pairing
  every gated takeover assertion with its opposite: positive (config → editor support removed /
  block editor false) AND negative (no config → editor support retained / incoming value
  returned unchanged), for both the editor-support and block-editor surfaces. A positive-only
  test could not catch a gate that silently leaks the takeover onto every post type; the negatives
  are the ones that fail if `register()`/`shouldUseBlockEditor()` ever revert to unconditional.

- **spec-assumption-verification (weight 3, prescribed)** — re-read the three live source files
  before editing and verified the hook wiring, the `hasConfig`/`getConfig` signatures, and the
  `getConfigForPostType` `main` fallback against current source (the snapshot matched, except the
  empty-state characterisation corrected in Deviation 1). Recorded the correction as a
  finding-corrects-assumption deviation rather than silently coding past it.

- **config-enablement (weight 1, prescribed)** — the cited enablement coordinate resolves to a
  real runtime handle: the positive browser case drives the `page` post type on
  `starterkit-classic`, which genuinely resolves config via the on-disk
  `config/post-types/main.yaml` (verified the file exists and `.sek.yml` points at
  `config/post-types`); the negative drives the same real post type with `main.yaml` genuinely
  removed — not a config-registry fallback key. Confirmed the slug and file before driving.

- **live-user-reproductions-belong-to-agent-browser-not-playwright (weight 4, prescribed)** — the
  `[browser]` gate was executed as an agent-browser reproduction on the main thread (positive +
  negative editor state), not a Playwright spec. No Playwright spec was authored.

- **fixture-isolation-for-round-trip-tests (weight 5, prescribed, browser-path clause)** — the
  `main.yaml` edit made purely to reach the negative render target was treated as throwaway and
  hand-reverted (rename back to a byte-exact restore; original content captured via Read first),
  not via `git checkout`. Confirmed `git status --porcelain -- site/` is clean of the fixture at
  task end.

- **test-failures-never-out-of-scope (weight 5, prescribed)** — ran the full `make test` (both
  free and premium suites) and confirmed green before handing forward; the pre-existing single
  skip and the WP-core deprecation notices were verified as non-failures, not passed through as
  "baseline red".

- **handoff-runtime-read (weight — not prescribed here, noted)** — no predecessor task modified
  these files in this phase; ds-10 is post-review remediation and this is the first ds-10-1
  generator iteration, so there was no prior generator-result to re-read. Line numbers in the
  prompt were re-verified against live source directly.
