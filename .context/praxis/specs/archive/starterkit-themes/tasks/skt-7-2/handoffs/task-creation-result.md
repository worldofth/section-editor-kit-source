# Task Creation Result — skt-7-2

## Task overview

skt-7-2 — "Importer admin button (capability + nonce), idempotency markers, and remove action", phase 7.
It completes the optional demo-content importer by giving skt-7-1's `\SEK\DemoImporter` service an
operator surface: a one-click "Import demo content" admin button guarded by a capability + nonce, the
idempotency markers/state that make a re-run safe, and an opt-in "remove demo content" action. skt-7-1
owns the seed/remap/write logic; skt-7-2 owns the trigger, the guards, and the UX — it delegates to the
service rather than re-implementing it. After this task the importer is fully operable and the showcase
page can be seeded/removed from the admin for screenshots.

## Template catalogue patterns referenced

Base `templates/base/standard-pipeline.yaml`. The generator adapts `templates/generator/general.md` for
a PHP admin surface, using its self-contained-prompt shape (empty `context` array + a runtime-read list)
because the relevant surfaces — `AdminPages.php`, `section-editor-kit.php`, and skt-7-1's service — are
canonical project code and a predecessor handoff, better read live than frozen. The evaluator adapts
`templates/evaluator/prompt.md`, stripping TypeScript checks (PHP-only) and keeping php-test (both
suites, with emphasis on the security-critical rejection paths) + an agent-browser admin round-trip.
Documentation uses `templates/documentation/deviation.md`.

## Validations rationale

`[php-test, browser]` (unchanged from the tasks index). `php-test` — new PHP admin handlers with PHPUnit
coverage for the nonce/capability rejection paths and the marker-scoped removal; both suites run
unconditionally (`premium-suite-default-test`). `browser` — the button + nonce + capability path is
exactly what this task adds, so it must be exercised through the real admin UI end to end (import →
idempotent re-import → remove). `type-check`/`lint`/`test`/`build`/`lint-config` omitted — no `.ts`/`.tsx`
and no theme YAML surface. All commands confirmed present in `.context/praxis/config/commands.json`.

## Prompt design choices

The prompt is optimised for two things. First, **security correctness**: every state-changing handler
(`sek_import_demo`, `sek_remove_demo`) must verify a nonce AND enforce a capability before acting — the
prompt pins `manage_options` (a site-wide seed/destroy operation, not a per-post edit) and invokes the
cross-cutting-auth discipline so the guard is applied consistently; the evaluator makes the rejection
paths a first-class PHPUnit + browser check. Second, **delegation, not duplication**: skt-7-1's service
carries all seed/remap/write/marker logic, so the prompt is explicit that this task calls
`import()`/`remove()`/`isImported()` and adds only the surface. Because the exact signatures and the
`_sek_demo_content` marker key are skt-7-1's contract, the prompt embeds the `handoff-runtime-read`
discipline (read skt-7-1's live class + generator-result handoff for the authoritative names) even
though the task's prescribed `lessons` array is empty. The `AdminPages.php` precedent
(`admin_post_sek_create_config` + `wp_nonce_field` + `renderFieldTypeLoadErrors`) is the mirror for the
whole button/handler/notice shape, so the surface matches existing plugin idiom.

The remove action is framed as opt-in and marker-scoped (research §4 pitfall): it fires only from the
explicit admin action, never on theme switch/deactivation, and deletes only marked entities — the
evaluator confirms a pre-existing unmarked page survives.

## Concerns and risks

- **Security is the sharp risk.** A handler missing a nonce or capability check is a real vulnerability,
  not a style nit; the prompt and evaluator both make the rejection paths load-bearing (PHPUnit +
  a browser spot-check of a nonce-less request).
- **Predecessor-signature coupling.** skt-7-2's correctness depends on skt-7-1's actual public surface.
  The prompt names the expected `import()`/`remove()`/`isImported()` shape but instructs the generator to
  trust skt-7-1's live class + handoff over any name quoted here. If skt-7-1 shipped a different surface,
  the runtime-read discipline is what keeps skt-7-2 aligned.
- **Destructive action UX.** The remove action deletes seeded content; the prompt scopes it to marked
  entities and makes it explicit/opt-in, and the evaluator verifies unmarked content is untouched — but
  a reviewer should still confirm the remove is not reachable except via the guarded admin action.
- **Both-themes wiring.** "Wired for both themes" is satisfied by the plugin-side, theme-agnostic
  placement skt-7-1 chose; skt-7-2 just must not gate the surface on a specific active theme. Flagged.
