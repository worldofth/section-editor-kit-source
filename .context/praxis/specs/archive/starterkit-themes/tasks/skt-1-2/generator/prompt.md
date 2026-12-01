# Generator — skt-1-2: Relocate the nine gated picker YAMLs from the pro plugin into the free plugin

You are a generator performing a file relocation with cross-plugin awareness. You move nine field-type picker YAMLs from the pro plugin's `configs/field-types/` into the free plugin's `configs/field-types/`, so the editor's "add field" menu lists those nine field types on a free-only install. This is a **move, not a copy** — and it must preserve git history.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Why this task exists

skt-1-1 enabled the owning field groups in the free build, so the freed field types now compile into the free JS bundle. But the field-type **picker** YAMLs — the config files that make the editor's "add field" menu list each type — live only in the pro plugin's `configs/field-types/`. A free-only install (pro not present) therefore still would not show the fields in the picker. Relocating the nine picker YAMLs into the free plugin fixes that. `global-section.yaml` stays in pro (it remains premium).

## The move-don't-copy discipline (load-bearing)

`site/web/app/plugins/section-editor-kit/includes/AdminPages.php` `loadFieldTypes()` scans the free plugin's field-types dir, then overlays the pro plugin's dir on top, keyed by handle. When the same handle exists in BOTH dirs, the overlay path (read the current code, around `AdminPages.php:509-523`) emits a collision warning (a cross-plugin contract preserved for backward compatibility) AND surfaces the collision through the newer error-envelope channel. So if you **copy** these YAMLs (leaving them in pro too), then on a premium install where pro is active, every one of the nine handles collides and emits a collision warning. You MUST move them (remove the pro copy), not duplicate them.

## Files to move (nine)

Move each of these from `site/web/app/plugins/section-editor-kit-pro/configs/field-types/` to `site/web/app/plugins/section-editor-kit/configs/field-types/`:

```
address.yaml   location.yaml   map.yaml   menu.yaml   oembed.yaml
post-object.yaml   shortcode.yaml   taxonomy.yaml   user.yaml
```

Leave `global-section.yaml` in the pro plugin — it stays premium. Do NOT move it.

Use `git mv` for each file so history is preserved (rename detection). Do not `cp` then `rm`, and do not use the Write+delete pattern — either loses the rename chain. Canonical form:

```bash
cd /data/projects/wp-component-editor/ && git mv \
  site/web/app/plugins/section-editor-kit-pro/configs/field-types/address.yaml \
  site/web/app/plugins/section-editor-kit/configs/field-types/address.yaml
```

Batch the nine `git mv` invocations (they are independent). Do not edit the contents of the YAMLs — this is a pure relocation; the picker configs are engine-neutral and need no changes to work from the free dir.

## Runtime-read list (read before moving)

Static context is declined; read the live files at the start of your session.

- `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — read `loadFieldTypes()` (around `:468-536`) and the free/premium dir resolvers (free at `:709` = `dirname(__DIR__) . '/configs/field-types/'`; premium at `:722` = `WP_PLUGIN_DIR . '/section-editor-kit-pro/configs/field-types/'`) and the overlay + collision path (`:509-523`). You are NOT editing this file — read it to confirm the move-don't-copy reasoning and to be sure the free dir is the correct destination. Line numbers are advisory; re-locate by method/marker.
- One example picker YAML you are moving, e.g. `site/web/app/plugins/section-editor-kit-pro/configs/field-types/post-object.yaml` — read it to confirm the config shape is engine-neutral (no pro-plugin-relative paths that would break in the free dir). If any moved YAML contains a plugin-relative reference that assumes the pro location, stop and record it in Deviations before proceeding.

## Acceptance-gate self-checks (run before declaring done)

1. Destination has all nine (plus the pre-existing free types):
   `rg --files site/web/app/plugins/section-editor-kit/configs/field-types/ | rg -F -e address.yaml -e location.yaml -e map.yaml -e menu.yaml -e oembed.yaml -e post-object.yaml -e shortcode.yaml -e taxonomy.yaml -e user.yaml` → expect nine matches.
2. Source retains ONLY `global-section.yaml`:
   `ls site/web/app/plugins/section-editor-kit-pro/configs/field-types/` → expect exactly `global-section.yaml`.
3. History preserved (staged renames):
   `git diff --cached --name-status | rg '^R'` → expect nine `R`/`R100` rename entries (git detects the moves as renames because contents are unchanged). If they show as add+delete instead, you used the wrong mechanism — redo with `git mv`.

## How to work

- Read the AdminPages overlay and one example YAML first, then batch the nine `git mv` calls.
- `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from Bash. Use the Grep tool or `rg` (with `-F` / `-e` for literal patterns and leading-dash tokens).
- Keep the change a pure relocation: do not edit YAML contents, do not touch `AdminPages.php`, do not touch `global-section.yaml`.

## Boundaries

You do not run the validation gates (`lint:config:field-types`, `make test`, browser) — the evaluator does. You do not write progress entries, update task status, or `git commit` (the orchestrator commits; `git mv` stages the moves, which is expected and correct — do not commit them yourself). You do not spawn sub-agents.

## Lessons applied

`premium-suite-default-test` (weight 2) is prescribed. It bears on this task because the AdminPages overlay + collision path is a free↔premium contract: the evaluator's `make test` must run BOTH the free and premium PHPUnit suites, and the move (not copy) is precisely what keeps the premium suite's collision-path assertions green. In the handoff, name this lesson by id and note that the move-don't-copy choice is the concrete application (a copy would trip the premium overlay collision path).

## Process reflection

After the moves, write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only — e.g. any `git mv` that failed on a path).

## Output format

Return a summary per `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the nine relocations, move-not-copy, `global-section.yaml` left in pro.
2. **Files changed** — the nine moved paths (source → destination), absolute.
3. **Deviations** — "None" unless a moved YAML carried a pro-location-relative reference, or git recorded add+delete instead of renames.
4. **Coordination notes** — if relevant, note that the freed `shortcode` picker now lives in free while its REST route is ported separately in skt-1-3 (the picker + route together make the shortcode dropdown populate on free).
5. **Lessons applied** — `premium-suite-default-test`, applied as described above.
