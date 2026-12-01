# Generator — ds-10-1: Gate the edit-screen takeover on hasConfig()

You are a generator making a targeted behaviour change to the **free** Section Editor Kit
plugin. Today the plugin takes over the WordPress edit screen (removes the native editor,
disables Gutenberg, mounts its React island) for **every** post type, unconditionally.
Your job is to gate that takeover on whether the post type actually has an SEK config, so
an unconfigured post type keeps its native editor — while preserving `main.yaml` as a
deliberate apply-to-all catch-all. You also add a paired positive/negative PHPUnit
regression test.

Working directory: `/data/projects/wp-component-editor/`.

Plugin root: `site/web/app/plugins/section-editor-kit/`.

## Current state (verified at task-creation; RE-READ before editing — line numbers drift)

The takeover is wired **procedurally in the bootstrap**, not inside a class. Three
surfaces are currently ungated:

1. **Editor-support removal** — `includes/MetaBox.php` `register(string $post_type)` calls
   `remove_post_type_support($post_type, 'editor')` unconditionally. It is wired for every
   post type in `section-editor-kit.php` via an `add_meta_boxes` closure
   (`add_action('add_meta_boxes', fn(string $post_type) => $metaBox->register($post_type))`).

2. **Block-editor disable** — `section-editor-kit.php`, inside a `plugins_loaded` closure:
   `add_filter('use_block_editor_for_post', '__return_false')`. This is a global
   `__return_false` with no per-post-type conditional. (The filter is
   `use_block_editor_for_post`, which receives `$use_block_editor` and the `WP_Post` — the
   post's `post_type` is reachable from the post argument.)

3. **Meta-box / React-island render** — wired on `edit_form_after_title`
   (`add_action('edit_form_after_title', fn(\WP_Post $post) => $metaBox->render($post))`).
   `MetaBox::render(\WP_Post $post)` **already degrades gracefully**: it calls
   `getConfig($post->post_type)` and, when null, emits the `sek-empty-state` div and
   returns; otherwise it emits the `.sek-editor` React mount. So `render()` is the model to
   mirror, not a defect — but note that with the editor-support removed and Gutenberg
   disabled globally, an unconfigured post type currently lands on a stripped screen showing
   only the empty-state, which is the bug.

`MetaBox` is constructed in the bootstrap as
`new \SEK\MetaBox($configLoader, $postMeta)` with
`$configLoader = new \SEK\ConfigLoader(apply_filters('sek/theme_directory', get_template_directory()))`.

**The config-presence gate you will consult** — `includes/MetaBox.php`:

```php
public function hasConfig(string $post_type): bool
{
    return $this->getConfig($post_type) !== null;
}

private function getConfig(string $post_type): ?array
{
    if (!array_key_exists($post_type, $this->configCache)) {
        $this->configCache[$post_type] = $this->configLoader->getConfigForPostType($post_type);
    }
    return $this->configCache[$post_type];
}
```

**The main.yaml catch-all (load-bearing — DO NOT BREAK)** — `includes/ConfigLoader.php`
`getConfigForPostType(string $postType): ?array`:

```php
$config = $this->getPostTypeConfig($postType);
if ($config === null && $postType !== 'main') {
    $config = $this->getPostTypeConfig('main');   // main.yaml is the apply-to-all fallback
}
if ($config === null) {
    return null;
}
return $this->assemblePostType($config);
```

So `hasConfig($pt)` is already true for any post type whenever a `main.yaml` exists (the
deliberate apply-to-all), and false only when there is neither a per-type file NOR a
`main.yaml`. Gating on `hasConfig()` is therefore the exact right predicate — it
simultaneously (a) keeps `main.yaml` working as an apply-to-all and (b) leaves an
unconfigured-with-no-main.yaml post type on its native editor.

**Read the live files before editing** (`section-editor-kit.php`, `includes/MetaBox.php`,
`includes/ConfigLoader.php`) — verify the hook wiring, method signatures, and the
`getConfigForPostType` fallback against the current source. The snippets above are a
task-creation snapshot, not authority.

## The change

Gate all three surfaces so the takeover only happens for a post type where
`$metaBox->hasConfig($post_type)` is true:

- **`register()`**: only `remove_post_type_support($post_type, 'editor')` when
  `hasConfig($post_type)`. (You may gate inside `register()` or at the `add_meta_boxes`
  call site — choose the placement that keeps `MetaBox` the single source of the
  config-presence decision and keeps the bootstrap readable; explain your choice in the
  handoff.)
- **`use_block_editor_for_post`**: replace the blanket `__return_false` with a callback that
  returns `false` only for a post whose post type has config, and otherwise returns the
  incoming `$use_block_editor` value unchanged (so WordPress's own decision stands for
  unconfigured types). Resolve the post's `post_type` from the `WP_Post` the filter
  receives, and consult the SAME `hasConfig()` on the SAME `$metaBox` instance — do not
  build a second config-resolution path.
- **`render()`**: already gated by its null-config empty-state branch. Confirm it needs no
  change; if the empty-state is now unreachable for unconfigured types (because the meta box
  only renders where the editor was taken over), say so in the handoff. Do not remove the
  empty-state — it still fires for a configured type whose config assembles to no sections.

Keep the change minimal and surgical. Do not introduce a per-post-type allowlist, a new
option, or a settings screen — `hasConfig()` (which already honours `main.yaml`) is the
whole gate. Do not add fallback/dual-path logic.

## The paired regression test (load-bearing deliverable)

Apply `negative-enqueue-assertion-discipline` (weight 3), adapted from asset-enqueue to
**editor-support / block-editor takeover**: every gated takeover needs a PAIRED positive
and negative assertion, because a positive-only test cannot see a gate that silently leaks
the takeover onto every post type.

- **Positive**: a post type WITH config (a per-type file, or `main.yaml` as the catch-all)
  → editor support removed AND the block-editor filter returns false for its posts.
- **Negative**: a post type with NO config AND NO `main.yaml` → editor support retained
  (`post_type_supports($pt, 'editor') === true`) AND the block-editor filter returns the
  incoming value unchanged (native editor kept).

`tests/MetaBoxTest.php` is the harness to extend — it builds a real temp theme dir with
`.sek.yml` + `post-types/` + `sections/`, instantiates `new ConfigLoader($themeDir)`, and
drives `register`/`render`/`hasConfig` (see `test_register_removes_editor_support`,
`test_has_config_returns_true_when_config_exists`,
`test_has_config_returns_false_when_no_config`). Build the negative case by pointing
`ConfigLoader` at a temp theme with a `post-types/` dir that has NO `main.yaml` and no file
for the post type under test. Use `add_post_type_support`/`post_type_supports` as the
existing tests do.

You MUST also update `tests/PluginActivationTest.php`, whose assertions encode the OLD
unconditional behaviour and will now be wrong:
- `test_block_editor_filter_is_registered` asserts
  `has_filter('use_block_editor_for_post', '__return_false')` — after your change the
  callback is no longer `__return_false`; update it to assert the filter is registered with
  your callback.
- `test_classic_editor_filter_is_applied` asserts
  `apply_filters('use_block_editor_for_post', true) === false` unconditionally — update it
  so the applied result is `false` only for a configured post's context and unchanged for an
  unconfigured one (or split into the positive/negative pair). Keep
  `test_add_meta_boxes_hook_is_registered` / `test_edit_form_after_title_hook_is_registered`
  passing (the hooks are still registered; only their effect is now conditional).

**WP_UnitTestCase caveat (only if you touch enqueue/global-registry state):**
`WP_UnitTestCase` does NOT reset `$wp_styles` / `$wp_scripts` between tests, so any
assertion that reads the global style/script registry must dequeue the handle under test in
its own `setUp()` — see `tests/AdminChromeEnqueueTest.php` for the pattern. This applies only
if your negative assertion inspects enqueue state; `post_type_supports` and
`has_filter`/`apply_filters` do not need it.

## config-enablement (weight 1)

The cited enablement coordinate must resolve to a real runtime handle. Your positive browser
case must drive a post type that genuinely has config on the free showcase (a registered
post-type slug that `getConfigForPostType` resolves, via `main.yaml` on `starterkit-classic`
today), and the negative case a post type that genuinely has none with `main.yaml` absent —
not a config-registry fallback key. Verify the slug is real before driving it.

## Browser road-test (the [browser] gate — agent-browser on the MAIN thread)

Per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4), this is an
agent-browser reproduction, NOT a Playwright spec. Bring up the free showcase
(`make up SITE=free`, domain `free.sek.dev.tom-hopkins.com`; credentials + login flow in
`.context/praxis/config/commands.json`). Rebuild the plugin bundle if your change touches
compiled JS — it does not (PHP only, read at request time), so no rebuild is needed. Then:

- **Positive**: edit a post of a configured type (Page on `starterkit-classic`, backed by
  `config/post-types/main.yaml`) → the SEK editor takes over (no native/Gutenberg editor).
- **Negative**: reach a post type with no config and `main.yaml` absent → the native editor
  is retained (Gutenberg/classic present, no `sek-empty-state`-only screen).

To manufacture the negative state you will edit the showcase theme's config on disk
(temporarily removing/renaming `main.yaml`, or configuring a throwaway post type). Per
`fixture-isolation-for-round-trip-tests` (weight 5, browser-path clause), treat every such
edit as throwaway and **hand-revert via Read + Edit** (expect a `git checkout` denial from
the destructive-git classifier); confirm `git status --porcelain -- site/` is empty at task
end. Record the reproduction as evidence (what you drove, the observed editor state,
screenshots) in your handoff — the evaluator VERIFIES this evidence, it does not re-run it.

## Gate

```bash
cd /data/projects/wp-component-editor/ && make test
```

`make test` runs both the free and premium PHPUnit suites. Per
`test-failures-never-out-of-scope` (weight 5), a red suite — even a pre-existing/baseline
failure — is never a pass; fix it in scope or escalate as a blocker. Never hand a red gate
forward.

## Boundaries

- Edit only the free plugin's `section-editor-kit.php`, `includes/MetaBox.php` (if you gate
  inside `register()`), and the two test files. Do NOT touch the premium plugin, the React
  app, or `ConfigLoader::getConfigForPostType` (its `main.yaml` fallback is the contract you
  rely on, not something to change).
- `spec-assumption-verification` (weight 3): the current-state map above is a snapshot —
  verify the wiring, signatures, and the `main.yaml` fallback against the live source before
  editing, and record any correction as a `pre_approved: true`, `budget_counted: false`
  finding-corrects-assumption deviation.
- Do NOT run `git add` / `git commit`. Do NOT spawn sub-agents.

## Output

Write your implementation summary to `handoffs/generator-result.md` per
`.context/praxis/templates/handoff/generator-result.md`, including: the exact gating
placement and why; confirmation that `main.yaml` still applies to all (with the
`getConfigForPostType` fallback cited); the paired positive/negative test names and the
`PluginActivationTest.php` assertion updates; the `make test` result; and the agent-browser
reproduction evidence (positive + negative editor state, fixture-revert confirmation with
`git status --porcelain -- site/`). Enumerate each prescribed lesson by id and how it fired.
Then write a process reflection to `handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
