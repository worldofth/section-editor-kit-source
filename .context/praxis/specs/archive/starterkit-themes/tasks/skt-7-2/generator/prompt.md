# Generator — skt-7-2: Importer admin button (capability + nonce) + idempotency markers + remove action

You are a generator wiring the demo importer to the admin UI. skt-7-1 built the `\SEK\DemoImporter`
service (the seed/remap/write logic); this task adds the **operator surface**: a one-click admin button
that runs the import (guarded by a capability + nonce), the idempotency markers that make a re-run safe,
and an opt-in "remove demo content" action. No render/idiom work — this is PHP admin wiring only.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Read first (runtime-read list — no static snapshots are staged)

Read these live files at the start of your session; locate sites by structural markers, not the line
numbers quoted here (advisory only):

- `site/web/app/plugins/section-editor-kit/includes/DemoImporter.php` **and**
  `.context/praxis/specs/starterkit-themes/tasks/skt-7-1/handoffs/generator-result-*.md` (latest
  iteration) — the service you wire onto. Read the handoff for the **authoritative** public method
  signatures (`import()` / `remove()` / `isImported()` or whatever skt-7-1 actually shipped) and the
  `_sek_demo_content` marker meta key. These are skt-7-1's contract — trust the live class + handoff
  over any name quoted in this prompt (`handoff-runtime-read`, weight 5). Enumerate the read in your
  process reflection's `predecessor_reads`.
- `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — the admin-surface precedent:
  `add_menu_page`/`add_submenu_page` (the pages the button can render on), `wp_nonce_field` +
  `current_user_can` usage, and the `handleCreateConfig` handler hooked to `admin_post_sek_create_config`
  with `renderFieldTypeLoadErrors` as its `admin_notices` companion. Mirror this shape.
- `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — the service-instantiation block
  (~lines 25–37) and the `admin_menu` / `admin_post_sek_*` / `admin_notices` hook registration block
  (~lines 65–82). Your new button surface and `admin_post_*` handlers register here alongside the
  existing ones.

## What to build

1. **The admin button surface.** Render an "Import demo content" button on an existing SEK admin page
   (choose the most natural home — the config/sections list or a settings surface; mirror how
   `AdminPages` renders its controls). The button posts to `admin-post.php` with a per-action nonce
   (`wp_nonce_field` + a distinct action name, e.g. `sek_import_demo` / `sek_remove_demo`). Reflect
   `isImported()` state in the surface: show **Import** when unseeded, and **Re-import + Remove** when
   already seeded, so the operator sees the current state.

2. **The handlers (capability + nonce).** Register `admin_post_sek_import_demo` and
   `admin_post_sek_remove_demo` handlers in `section-editor-kit.php` (mirroring the existing
   `admin_post_sek_create_config` wiring). Each handler MUST, in order: verify the nonce
   (`check_admin_referer` / `wp_verify_nonce`), enforce the capability (`current_user_can('manage_options')`
   — this is a site-wide seed/destroy operation, not a per-post edit; recommended over `edit_pages`),
   then call the service (`import()` / `remove()`), then redirect back with a status query arg. Do not
   run the seed/remove logic inline — delegate to skt-7-1's service.

3. **Idempotency markers.** Ensure a re-run is safe: a version option + the service's `_sek_demo_content`
   marker meta (skt-7-1 already sets the markers on created entities; skt-7-1's `import()` already looks
   up terms/menus by slug before creating). This task's contribution is that the **admin surface**
   respects `isImported()` and does not offer a naked "Import" that silently double-seeds — and that
   `remove()` is reachable only as an explicit, opt-in action.

4. **The remove action.** Wire the opt-in "remove demo content" button to `remove()`. It deletes only
   the `_sek_demo_content`-marked entities and clears the showcase page's seeded `_sek_data` (the
   logic is skt-7-1's; this task exposes it). It MUST NOT auto-run on theme switch or deactivation
   (research §4 pitfall) — it fires only from the explicit admin action.

5. **Admin notices.** After import/remove, surface a success/failure notice (mirror
   `ConfigFormHandler::renderAdminNotice` / `AdminPages::renderFieldTypeLoadErrors` hooked to
   `admin_notices`, keyed off the redirect status arg). Report what was seeded/removed (counts, the
   target page link) so the notice is screenshot-useful.

6. **"Wired for both themes."** The button + handlers are theme-agnostic — they operate whichever of the
   two starter-kit themes is active (the importer is plugin-side; skt-7-1 made the fixtures theme-neutral).
   Confirm the surface works with either theme active; do not gate it on a specific theme.

## Boundaries

- All wiring lands in the plugin: the admin-surface render + the handlers in
  `section-editor-kit.php` / `AdminPages.php` (or a small dedicated admin class following the
  `AdminPages` pattern), plus any PHPUnit coverage. Do **not** re-implement or duplicate the
  seed/remap/write logic — that is skt-7-1's service; call it.
- Do not edit the themes.
- Capability + nonce on **every** state-changing handler — a missing guard on either handler is a
  security defect, not a nicety (see `templates/generator/general.md` § "Cross-cutting capability, auth,
  and security-constant changes": grep for every use of the capability/nonce and apply consistently).
- Do not run git staging/commits — the orchestrator commits. You may drive the admin flow via
  agent-browser during development to verify; the evaluator re-runs the gate.
- `> grep is aliased to rp` — use the Grep tool or `rg` directly; never `grep`/`grep -E` from Bash.

## Output

Return a summary in the generator-result handoff format
(`.context/praxis/templates/handoff/generator-result.md`): what was implemented; files changed (the
admin surface, the handlers + hook registrations, notices, any PHPUnit coverage); **deviations** (the
admin-page home chosen for the button, the capability choice if not `manage_options`, the
idempotency-marker/UX scheme, any adaptation of skt-7-1's service surface you needed); and **lessons
applied** — the task's prescribed `lessons` array is **empty**, so state that explicitly; then note that
the `handoff-runtime-read` discipline was applied to read skt-7-1's actual service signatures + marker
key (name the predecessor handoff read).

After completing all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`, including the `predecessor_reads` list
(skt-7-1).
