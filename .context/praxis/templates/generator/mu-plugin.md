# Mu-Plugin Generator Template

You are a generator authoring an env-gated single-file WordPress mu-plugin (typically test-only — placed under `tests/e2e/mu-plugin/`, `tests/<scope>/mu-plugin/`, or copy-mounted into `site/web/app/mu-plugins/` at suite-start time; or a dev-only file in its own `site/web/app/mu-plugins/<dir>/`, loaded by the Bedrock autoloader, see point 9). This template inherits the discipline from `generator/general.md` and adds mu-plugin-shape-specific patterns proven costly to violate.

Use this template for tasks whose deliverable is a single PHP file in mu-plugin shape: no namespace, single file, header docblock, env-gated entry guard, hooks registered for state-changing or filter-overriding behaviour.

## What This Template Adds Beyond `generator/general.md`

### 1. Env-gate-first ordering

The env-gate check MUST be the FIRST executable statement after the plugin header docblock. No `define()`, `add_action()`, `add_filter()`, `register_post_type()`, `require`, `use`, or any other side-effecting statement may precede it. The gate's purpose is to make the file inert in any environment where the gating env var is not explicitly set; the inertness is structurally enforced by ordering, not by runtime checks downstream.

Canonical shape (from `tests/e2e/mu-plugin/wce-e2e-fixtures.php`):

```php
<?php
/*
Plugin Name:  WCE E2E Fixtures
Description:  Test-only mu-plugin that wires fixture isolation for the automated E2E suite. Inert in any environment where WCE_E2E_FIXTURES is not set to "1".
Version:      1.0.0
Author:       <author>
*/

if (getenv('WCE_E2E_FIXTURES') !== '1') {
    return;
}

// Everything below is conditional on the gate.
```

The `return;` short-circuits the entire file. WordPress's mu-plugin loader does not require any `add_action`/`add_filter` to fire for the file to be considered "loaded"; an early-return file is silently inert.

### 2. `getenv()` not `$_ENV`

Docker's PHP-FPM does not always populate `$_ENV` reliably — even when the var is in the container's process env and the FPM pool conf forwards it. `getenv()` reads directly from the FPM SAPI's environment array and is the only reliable shape for a Docker-PHP-FPM-served mu-plugin.

Always:

```php
if (getenv('WCE_E2E_FIXTURES') !== '1') {
    return;
}
```

Never:

```php
if (($_ENV['WCE_E2E_FIXTURES'] ?? '') !== '1') {  // unreliable under FPM
    return;
}
```

### 3. No namespace

Mu-plugins are loaded by WordPress before its plugin loader runs and before Composer autoloaders resolve. Adding a `namespace WCE\E2E;` declaration breaks the file's semantics for the use-cases mu-plugins exist to serve (early-bootstrap hooks, filter overrides, test-only side effects). The `bedrock-disallow-indexing.php` model in this codebase uses no namespace; mirror that shape.

### 4. Hook timing reference

Different mu-plugin hooks fire at different points in the WP bootstrap. Choose the right hook for the right side effect:

| Hook | Fires when | Use for |
|---|---|---|
| `init` | After all plugins/theme loaded; before request dispatch | `register_post_type`, `register_taxonomy`, `register_block_type` |
| `wp_loaded` | After `init` completes; before request dispatch | Acorn/Sage helpers (`app()`, `view.finder`); anything that needs the theme's service container |
| `plugins_loaded` | Before `init`; theme has not yet loaded | Cross-plugin hook contracts; do NOT call theme helpers here |

Do not register a `wp_loaded` callback that depends on `app()` or any other theme-supplied helper without first guarding for its existence (see point 5).

### 5. `function_exists` guard for theme-dependent helpers

When the mu-plugin's hook callback uses a helper registered by the theme (e.g., Sage's `app()` from Acorn's `ThemeServiceProvider`), guard the call with `function_exists` so the file does not fatal in environments where the theme has not booted (e.g., WP-CLI invocations with `--skip-themes`, plugin-only test runs).

```php
add_action('wp_loaded', function () {
    if (!function_exists('app')) {
        return;
    }
    app('view.finder')->addLocation(WCE_E2E_FIXTURES_DIR . '/views');
});
```

The guard is cheap (one function call) and structurally robust — it does not assume any specific bootstrap order beyond the gate's already-confirmed env-var presence.

### 6. `dirname(__FILE__)` path discipline + env-var fallback for mounted-path scenarios

Mu-plugins copy-mounted into `site/web/app/mu-plugins/` execute from a different absolute path than their source location. Path expressions like `dirname(__FILE__) . '/../fixtures'` resolve relative to the MOUNTED path, not the source path — and the relative resolution may not point at a real directory.

When the mu-plugin needs to reference a directory in the source tree, prefer a runner-supplied env var with a source-relative `dirname()` fallback for local debugging:

```php
$wce_env_path = getenv('WCE_E2E_FIXTURES_PATH');
define(
    'WCE_E2E_FIXTURES_DIR',
    $wce_env_path !== false && $wce_env_path !== ''
        ? $wce_env_path
        : dirname(__FILE__) . '/../fixtures'
);
```

The `!== ''` guard correctly defends against `getenv()` returning an empty string when the var is set but empty (the docker-compose `${VAR:-}` empty-default form produces this shape — see `docker-runner-env-var-propagation-is-three-layers`).

### 7. No premature side effects

Beyond the env-gate's `return;`, nothing in the file may emit output, register a hook, or define a constant before the gate. The file should be parseable and loadable in any WP environment without changing any state when the gate is closed. This is the "inertness" invariant that makes the file safe to mount in production-shaped environments without consequence.

### 8. Header docblock format

The header docblock is read by WordPress's mu-plugin loader for the admin UI listing. Use the canonical shape (Plugin Name, Description, Version, Author) from `bedrock-disallow-indexing.php`:

```php
/*
Plugin Name:  <name>
Description:  <one-line description; mention the env-gate explicitly so admins reading the listing understand why the file is inert>
Version:      <semver>
Author:       <author>
*/
```

Mention the env-gate condition explicitly in the Description — admins reading the WP admin's mu-plugins listing should understand why the file is inert. "Inert in any environment where <ENV_VAR> is not set to <value>" is the canonical shape.

### 9. Bedrock subdirectory mu-plugins: load proof

A mu-plugin placed in its own directory, `site/web/app/mu-plugins/<dir>/<dir>.php` (the shape of `bedrock-disallow-indexing/` and of any dev-only, gitignored mu-plugin under `site/.gitignore`'s `web/app/mu-plugins/*/`), is loaded by the Bedrock autoloader (`site/vendor/roots/bedrock-autoloader/src/Autoloader.php`), not by WordPress's own mu-plugin scan. Three points follow.

- **Discovery.** `wp plugin list --status=must-use` never lists it: WP-CLI reads `get_mu_plugins()`, which scans top-level files only. Do not prescribe or accept that command as load proof for a subdirectory mu-plugin.
- **Load proof.** Use any of: `get_site_option('bedrock_autoloader')` (its `plugins` keys list the file), the Must-Use tab of `plugins.php` (the autoloaded name is suffixed ` *`), or a move-aside toggle (move the directory out, see the behaviour return on the next request, move it back, see it go, and `cmp` the restored file against a pre-move copy). No special request is needed: `loadPlugins()` runs `checkCache()`, `validatePlugins()` and `countPlugins()` on every request (admin, front end or WP-CLI), and they rebuild the cache whenever the number of `mu-plugins/*/` directories changes or a cached file is missing, so the next ordinary request loads a new file and drops a removed one. Do not record "visit `plugins.php` first" as a procedure; `showInAdmin()` is only one more rebuild trigger.
- **Measurement hygiene.** Keep any phrase the task counts (a notice text, a selector, a marker string) out of the plugin header, because the Must-Use tab renders the Description and a counted phrase there gives a false positive on `plugins.php`.

For a dev-only file gated on `wp_get_environment_type()` rather than `getenv()`, the env-gate-first rule (point 1) and the inertness rule (point 7) apply unchanged; name the gate in the Description (point 8). Origin: go-live gl-2.5-1 (generator deviation on the step-4 `--status=must-use` premise, the Description false positive) and phase-2.5-review L1, whose move-aside runs disproved the "needs a `plugins.php` request" belief (phase-2.5-review Section 3 Rec 2).

## Pre-Authoring Checklist

Before writing the mu-plugin:

1. Read `site/web/app/mu-plugins/bedrock-disallow-indexing/bedrock-disallow-indexing.php` — the canonical mu-plugin shape in this codebase. Mirror its single-file, no-namespace, env-gated structure.
2. Confirm the gating env var's three-layer propagation chain (runner env → docker-compose `environment:` → PHP-FPM pool conf `env[]`) is in place if the var must reach FPM-served PHP. See `docker-runner-env-var-propagation-is-three-layers`.
3. If the mu-plugin will be copy-mounted (rather than authored directly under `site/web/app/mu-plugins/`), confirm the mounting strategy is wired in a sibling task's `globalSetup`/`globalTeardown` — and that the env-var fallback in point 6 above accounts for the mount path mismatch.
4. If the file uses any theme-supplied helper (`app()`, `\Roots\app()`, `view()`, `config()`, etc.), confirm the `function_exists` guard is in place per point 5.

## Lessons Prescribed

- `cross-source-schema-parity` — env-var names, post-type slugs, filter names, filenames must agree byte-for-byte across the mu-plugin, the calling code, the spec, and any sibling fixtures.
- `fixture-isolation-for-round-trip-tests` — when the mu-plugin redirects a save-path filter (e.g., `wpce/theme_directory`), confirm the redirect points at a test-only directory, not a shipped fixture.
- `docker-runner-env-var-propagation-is-three-layers` — document the propagation chain inline if the mu-plugin's gate consumes a Docker-runner-supplied env var.

## Inherited from `generator/general.md`

All discipline from `generator/general.md` applies: minimal edits, search-tool discipline (`rg` not `grep`), the standard handoff format. This template adds mu-plugin-shape-specific guardrails on top; it does not replace any of it.
