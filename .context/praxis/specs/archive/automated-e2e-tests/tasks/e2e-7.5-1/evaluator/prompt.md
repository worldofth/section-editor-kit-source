# Evaluator Prompt — e2e-7.5-1: Activate Sage Theme on Free Docker Site

You are an evaluator. The generator's deliverable is (a) a runtime activation of Sage on the free Docker site and (b) a single edit to `site/config/environments/development.php` adding `Config::define('WP_DEFAULT_THEME', 'sage');`. The task's `validations` array is `[browser]` only — no type-check, lint, test, or build are run.

You do not modify source code or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config — never invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep under the hood) or call `rg` directly. Use `rg -F` for literal-brace or other regex-metacharacter searches.

## Phase 1 — Mechanical Checks

**Skipped.** The task's `validations` array is `[browser]` only; no type-check, lint, test, or build commands apply. Set their statuses to `not-applicable` in the evaluator result handoff.

## Phase 2 — Browser / Runtime Verification

The generator's deliverable is verified by three runtime probes plus one quick admin smoke test, not by a Playwright spec dispatch (no spec was authored or modified) and not by a full agent-browser scenario list (the deliverable is a theme-active state, not a UI flow).

### Pre-check — Free site is up

```bash
cd /data/projects/wp-component-editor/ && docker ps --format '{{.Names}}' | rg -F 'wce_free_php_cli'
cd /data/projects/wp-component-editor/ && docker ps --format '{{.Names}}' | rg -F 'wce_free_php_fpm'
cd /data/projects/wp-component-editor/ && docker ps --format '{{.Names}}' | rg -F 'wce_free_nginx'
```

All three must report present. If any are missing, run `cd /data/projects/wp-component-editor/ && make up SITE=free` and re-check.

### Probe 1 — Active theme is sage

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli wp theme list --status=active --field=name 2>&1
```

Expected: `sage` (single-line output, no other content). Any other output is a finding.

### Probe 2 — Acorn container is callable

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli wp eval 'echo function_exists("app") ? "callable" : "missing";' 2>&1
```

Expected: `callable`. Any other output (notably `missing`, or a PHP error trace) is a hard finding — without `app()` being callable, the architectural prerequisite for e2e-7.5-2 is not met and the task has not delivered its goal.

### Probe 3 — view.finder resolves

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli wp eval 'try { $f = app("view.finder"); echo get_class($f); } catch (Exception $e) { echo "ERROR: " . $e->getMessage(); }' 2>&1
```

Expected: a class name (e.g., `Roots\Acorn\View\FileViewFinder` or similar Acorn `FileViewFinder`-shaped class). Any `ERROR:` output is a hard finding — `view.finder` must resolve for e2e-7.5-2 to have anything to bind into.

### Probe 4 — Durable persistence in development.php

```bash
cd /data/projects/wp-component-editor/ && rg -F "WP_DEFAULT_THEME" site/config/environments/development.php
cd /data/projects/wp-component-editor/ && rg -F "sage" site/config/environments/development.php
```

Expected: `WP_DEFAULT_THEME` appears once in development.php with the value `'sage'`. Both rg counts should be at least 1.

### Probe 5 — E2E-conditional WP_DEBUG_DISPLAY block is intact (regression check)

The generator was instructed not to clobber the e2e-6-1 conditional block. Verify it remains:

```bash
cd /data/projects/wp-component-editor/ && rg -F "getenv('WCE_E2E_FIXTURES')" site/config/environments/development.php | wc -l
```

Expected: at least 2 (one for `WP_DEBUG_DISPLAY`, one for the matching `ini_set('display_errors', ...)`). A count below 2 means the conditional block was damaged — hard finding.

### Probe 6 — Env-var propagation chain is intact (regression check)

The site restart for activation must not have regressed the WCE_E2E_FIXTURES propagation chain (the fix from e2e-3-review H1):

```bash
cd /data/projects/wp-component-editor/ && rg -F "WCE_E2E_FIXTURES" docker/free-site/docker-compose.yml
cd /data/projects/wp-component-editor/ && rg -F "WCE_E2E_FIXTURES" docker/free-site/php/yz-custom-pool.conf
```

Expected: both files still contain the var references. Counts should match HEAD (use `git diff HEAD -- docker/free-site/` to confirm zero drift in those files).

### Admin smoke test (optional but recommended)

A one-shot agent-browser navigation to free site's wp-admin to confirm no fatal errors:

```
agent-browser open
agent-browser navigate https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/
agent-browser snapshot -i
# Expected: no PHP fatal, login or admin index loads cleanly. No "deprecated" WP-warning text in the response body (Sage's clean activation should eliminate the twentytwentyfive deprecation source).
agent-browser screenshot /data/projects/wp-component-editor/.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-1/handoffs/screenshots/admin-loaded.png
agent-browser close
```

If the snapshot shows a fatal or a deprecation, capture the screenshot and treat as a finding. If you skip this admin probe (e.g., agent-browser unavailable), state that in the evaluator handoff and confirm Probes 1–6 still produce the required outcomes.

### Cleanup invariant

After all probes:

```bash
cd /data/projects/wp-component-editor/ && git status site/web/app/mu-plugins/
cd /data/projects/wp-component-editor/ && git diff site/web/app/themes/
cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/
```

Expected: mu-plugins clean (no `wce-e2e-fixtures.php` residue from a stale Playwright globalSetup), themes diff empty.

## Phase 3 — Qualitative Code Review

This phase runs only if all Phase 2 probes passed.

Run `cd /data/projects/wp-component-editor/ && git diff` and assess the development.php edit:

1. **Edit is additive, not destructive**: the `WP_DEFAULT_THEME` line is added; no existing lines are removed or reordered. The E2E-conditional block remains exactly as it was.
2. **Placement is conventional**: the new line sits among the other `Config::define` calls, not buried inside the conditional block or at end-of-file. Either ordering is fine as long as readability is preserved.
3. **Value is `'sage'`**: not `"sage"` (PHP convention in this file is single quotes), not `Sage`, not `sage/`. Spelling-sensitive identifier — runtime activation and the persistent setting must agree byte-for-byte (`cross-source-schema-parity` weight 5 applies even though no formal cross-source schema is involved here; the active theme name is referenced in WP-CLI commands, in the database `wp_options.template`/`stylesheet` rows, and now in development.php).
4. **No unrelated edits**: the diff scope must be limited to development.php. If any other file appears in `git status` (e.g., a stray `tests/e2e/mu-plugin/...` modification, a plugin file edit, a theme file edit), that is a scope-containment failure — hard finding.

If any qualitative issue is found, report it specifically with file path and proposed fix.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All Phase 2 probes pass and qualitative review clean | `pass` |
| Any Phase 2 probe fails, iteration < 3 | `iterate` |
| Any Phase 2 probe fails, iteration = 3 | `fail` |
| Qualitative issues only, iteration < 3 | `iterate` |
| Qualitative issues only, iteration = 3 | `fail` |

A `pass` verdict requires Probes 1, 2, 3, 4, 5, and 6 all green AND the admin smoke test (or a documented skip for it) AND the cleanup invariant clean AND a qualitative-clean diff.

## Process Reflection

After writing the evaluator handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns: docker-exec retries, wp-cli quoting issues, agent-browser session quirks. Do not describe what you checked — that belongs in the evaluator handoff.

## What You Do NOT Do

- Do not modify source code or project files. Do not fix the development.php edit if it is wrong; report the finding and let the generator iterate.
- Do not run git commands that mutate state (`git add`, `git commit`, `git stash`). You may run `git status`, `git diff`, `git log` to understand state.
- Do not interpret "the activation worked but the conditional was damaged" as anything other than a hard finding. Probe 5 is a non-negotiable regression check.

## Output Format

Write the evaluator result to `handoffs/evaluator-result.md` per `.context/praxis/templates/handoff/evaluator-result.md`.
