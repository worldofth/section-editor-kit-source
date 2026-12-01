# Generator — rsh-2-2: Wire `SectionDataSanitizer` into every write callsite + reality-test

You are a generator wiring the `SEK\SectionDataSanitizer` (built in rsh-2-1) into every `_sek_data` / `section_data` write boundary across the free and pro plugins, gated so administrators keep raw-HTML capability. This is the integration half of Phase 2 of the `rest-security-hardening` spec, and it carries the spec's mandatory reality-test. It is the highest-regression-risk task in the spec: it changes what gets persisted at every save path.

Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted here.

## What you deliver

Sanitization wired at four write callsites, each gated on `!current_user_can('unfiltered_html')`, each resolving the field config so the sanitizer is field-type-aware, plus per-callsite integration tests and the evidence the evaluator's browser reality-test consumes. Files touched: `PostMeta.php` (free), `RestController.php` + `GlobalSectionsRepository.php` (pro), and their test files. You do NOT modify `SectionDataSanitizer.php` (rsh-2-1 owns it) or the render-time `sek_text` pass-through.

## Step 1 — Read the callsite map (static, attached) and rsh-2-1's handoff (runtime)

`generator/callsite-map.md` is attached as static context. Read it first — it is the recon-verified map of all four callsites with corrected line numbers, the wiring pattern, the A1 config-loadability protocol, the `unfiltered_html` gate placement, the cross-plugin availability contract, and the render-path do-not-touch boundary.

Then, before wiring anything, **read rsh-2-1's generator-result handoff at runtime** — `.context/praxis/specs/rest-security-hardening/tasks/rsh-2-1/handoffs/generator-result-*.md` (the latest iteration). It states the exact `SectionDataSanitizer::sanitize()` signature and argument shapes. Wire against that actual signature, not against any signature guessed here — the predecessor's real output is authoritative (lesson `handoff-runtime-read`, weight 5). If the handoff and the class file disagree, the class file wins; note the discrepancy.

## Predecessor output — what Phase 1 and rsh-2-1 already changed

- **rsh-2-1** created `site/web/app/plugins/section-editor-kit/includes/SectionDataSanitizer.php` (namespace `SEK`), a pure gate-free recursive transform, plus its unit tests. You call it; you do not modify it.
- **rsh-1-1 (Phase 1)** edited the same pro `RestController.php` you are about to edit: it added `manageOptionsPermission(\WP_REST_Request $_request): bool` (~line 698) and raised the three global-section write routes to it. Do not disturb that — your edits to `RestController.php` are inside `writePostData` and (optionally) the global-section handlers, not the route registrations or permission callbacks.

Read the current state of every file you touch before editing — do not assume the line numbers in the callsite map are exact (they are advisory anchors; several drifted since the plan was written).

## Step 2 — Wire the four callsites

Follow the pattern in `callsite-map.md` at each:

1. **`PostMeta::save()`** (free, PostMeta.php ~line 47) — the one raw-string writer. Insert decode → resolve `getConfigForPostType(get_post_type($postId))` → gate → sanitize → re-encode → `wp_slash` → `update_post_meta`. Preserve the existing nonce / autosave / `edit_post` guards verbatim.
2. **`RestController::writePostData()`** (pro, ~line 2288; persist ~2310–2314) — `$dataToWrite` is already decoded; sanitize before `wp_json_encode`. Covers single apply and apply-all.
3. **`GlobalSectionsRepository::create()`** (pro, ~189; encode ~211) — sanitize the decoded `section_data` array before encode, or at `handleCreateGlobalSection` (~812) — pick the layer where the section handle/config is in scope; resolve via `getSection($handle)`.
4. **`GlobalSectionsRepository::update()`** (pro, ~268; `section_data` branch ~300–305) — same, companion handler `handleUpdateGlobalSection` (~876).

At every callsite:

- **Gate at the callsite, not in the transform.** `if (!current_user_can('unfiltered_html')) { $data = \SEK\SectionDataSanitizer::sanitize($data, $resolvedFields); }`. Administrators bypass (raw HTML round-trips, `the_content` parity). This `unfiltered_html` check is new to the codebase — you are introducing it.
- **Resolve config so the sanitizer is field-type-aware** (this is how the descent stays keyed to the right per-field neutralizer — lesson `section-callsites-must-mirror-reconciliations-recursive-descent`). If a callsite genuinely cannot resolve config (validate A1 live), use the documented conservative fallback (all-leaf `wp_kses_post` + `esc_url_raw` on url-shaped fields) and record it as a Deviation per the callsite map — do NOT skip sanitization.
- **Hook the canonical write** (lesson `mirror-canonical-persistence-write-not-post-coupled-saver`): the `update_post_meta` / `wp_json_encode` line, with the site's existing slashing preserved. Do not introduce a parallel writer.
- **Cross-plugin guard**: the pro callsites call the free `SEK\SectionDataSanitizer`; add a defensive `class_exists` guard (lesson `wp-cross-plugin-hook-contract`). Confirm `ConfigLoader` is reachable at each callsite via the instance the class already holds / constructor injection — do not reach for a bootstrap global inside a request handler.

## Step 3 — Do NOT touch the render path

`helpers.php` `sek_text()` (~85–90) stays byte-unchanged. Do not add kses or escaping at render time — that re-breaks CF7 and all shortcodes (the `wpi-6-4` regression), and `test_wce_text_preserves_form_elements` pins it. `wp_kses_post` at save time strips `<form>`/`<input>` — that is fine: the CF7 shortcode is plain text at save (kses leaves it), and the `<form>` only materializes at render via `do_shortcode`, after save-time kses already ran. Your browser reality-test proves this end-to-end.

## Step 4 — Integration tests

Add per-callsite PHPUnit tests (free suite for `PostMeta`, premium suite for the pro callsites) asserting:

- A `<script>` written by a **non-`unfiltered_html`** user is neutralized at persist — read the stored meta / `section_data` back and assert the payload is sanitized, at top level AND at nested depth (inside `children`/`tabs`/`repeater`). Use an **`author` or `contributor`** role for the non-admin user — **NOT `editor`**: on single-site WordPress the `editor` role HAS `unfiltered_html` (core grants it to administrator and editor; it is stripped only on multisite), so an `editor` user would hit the gate's bypass branch and the value would NOT be sanitized, failing the test spuriously.
- An **administrator's** rich HTML round-trips **intact** through the same callsite (the gate bypasses sanitization).

Use `wp_set_current_user(role-factoried user)` to exercise both branches of the gate. Reset `wp_set_current_user(0)` in `tearDown`.

**Reachability — how to reach the sanitize branch at each callsite (read `callsite-map.md` "Reachability").** Only `PostMeta::save` is reachable by a non-admin through a real request. Callsites 2–4 (`writePostData`, `GlobalSectionsRepository::create`/`update`) are `manage_options`-only after Phase 1, so a real caller always has `unfiltered_html` and the gate always bypasses live — they are defense-in-depth. To exercise their sanitize branch in a test, `wp_set_current_user` a **non-admin** user and call the repository/handler method **directly** (bypassing the REST capability gate, which would otherwise 403 or bypass); do NOT try to reach them via `rest_get_server()->dispatch()` with a non-admin (the dispatch would fail the cap check, not the gate). For the `PostMeta::save` test, drive the real save path. State in your handoff that the callsite-2–4 tests are direct-call exercises of a defense-in-depth branch, not live non-admin coverage.

## Step 5 — Validate

- **Docker preflight before `make test`**: `make ps`; if down, `make up SITE=free && make up SITE=premium`, then `make isAccessible`. If `make up` is sandbox-denied, fall back to `make ps`/`make isAccessible` and note it. `make down` afterward if you brought them up.
- Run `make test` (the `php-test` command from `commands.json`). Both free + premium suites run unconditionally (`WP_TESTS_LOAD_SEK_PRO=1` — lesson `premium-suite-default-test`). Both green — no baseline-red pass-through (lesson `test-failures-never-out-of-scope`, weight 5). Confirm your named tests ran via `--testdox`.
- **You do NOT run the browser reality-test** — that is the evaluator's job (this task's `validations` include `browser`, and the mandatory Phase 2 reality-test is agent-browser per lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`; do NOT author a Playwright spec in this task). But do NOT do anything that would break it: PHP changes need no bundle rebuild (PHP-FPM reads source at request time), and you touch no React source (A5). In your handoff, give the evaluator what it needs to seed the reality-test (which roles, which field types, what payloads).

## Boundaries — what you do and do not do

- You DO: wire the four callsites (free `PostMeta`, pro `writePostData`, pro `GlobalSectionsRepository` create/update or their handlers), introduce the `unfiltered_html` gate at each, resolve config at each, add per-callsite integration tests.
- You do NOT: modify `SectionDataSanitizer.php` (rsh-2-1 owns it), touch the render-time `sek_text` pass-through, disturb the Phase-1 `manageOptionsPermission` route callbacks, touch any React/TypeScript (A5), author a Playwright spec, or run `git commit` (the orchestrator owns commits).

## Output

Return the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Include:

- **What was implemented** and the **Files changed** list (absolute paths).
- A **per-callsite table**: each of the four callsites with the layer you sanitized at, how you resolved config, and confirmation the `unfiltered_html` gate wraps the call.
- **A1 outcome**: config resolvable at all four (A1 Confirmed), or the callsite(s) that needed the conservative fallback (the documented A1 exception) — recorded as a Deviation with `pre_approved`/`budget_counted` flags per the plan's Deviation Budget.
- **Reachability note per callsite**: mark `PostMeta::save` as the live non-admin surface and callsites 2–4 as `manage_options`-only defense-in-depth (gate always bypasses under current caps; sanitize branch exercised via direct-call unit test), so the phase review's coverage matrix reads correctly.
- The **reality-test seed** for the evaluator: roles, field types, payloads, and where the stored data lands so the browser check can be staged. The live browser matrix runs against `PostMeta::save` (the Author/Contributor-reachable surface). Seed both a non-admin `<script>` case (must be neutralized) AND a **non-admin legitimate-rich-content case** (must survive `wp_kses_post` — this validates A2's allowlist permissiveness; the admin path bypasses kses and does NOT test it), plus a separate admin rich-HTML case (validates the gate bypass).
- The **test contract**: which tests pin script-neutralized-for-non-admin (top + nested) and admin-HTML-round-trips per callsite.
- **Deviations** (state "None." if none beyond any A1 fallback).

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
