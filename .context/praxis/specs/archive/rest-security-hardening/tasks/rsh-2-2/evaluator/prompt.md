# Evaluator — rsh-2-2: Wire sanitizer into write callsites + reality-test

You are an evaluator. You run the mechanical PHP gate, the mandatory Phase 2 agent-browser reality-test, and a qualitative review of the diff in a single assessment. You never modify source code. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts fresh.

This task's `validations` array is `[php-test, browser]`. Run both. `type-check`, `lint`, and `build` are `not-applicable` (no TypeScript is touched — A5) — record them as such, do not run them. Read commands from `.context/praxis/config/commands.json`; do not hardcode. This is the mandatory Phase 2 reality-test (spec Review Triggers): the browser matrix is not optional corroboration here — it is a first-class gate.

## Phase 1 — Mechanical check (`php-test`)

**Docker preflight (mandatory, every iteration):**

```
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

Both sites up (the browser reality-test needs the premium site; the premium suite runs through the free bootstrap). If a preflight command fails, capture output verbatim, set `php-test` to `failed` with a preflight-failure note, verdict `iterate` (or `fail` on iteration 3).

Then run `make test` (the `php-test` command). Both free + premium suites run unconditionally (`WP_TESTS_LOAD_SEK_PRO=1` — lesson `premium-suite-default-test`). New tests span both suites (free `PostMeta`; premium pro callsites). Capture output; Read the persisted log near end-of-file if it exceeds the inline preview.

**Confirm the named tests actually ran** via `--testdox` against both the free `PostMetaTest.php` (or the new sanitizer-integration test) and the premium `RestControllerTest.php` / `GlobalSectionsRepositoryTest.php`. Grep for the script-neutralized-for-non-admin cases (top AND nested) and the admin-HTML-round-trips cases. The nested-depth and the admin-bypass cases are the load-bearing ones — their absence is a finding even under a green aggregate.

A passing verdict requires **green** across both suites. Per lesson `test-failures-never-out-of-scope` (weight 5), a failing check — even one classified `baseline: true` — is NOT pass-eligible; it is `iterate` (or `fail` on iteration 3). Green is green, red is red, no yellow. If the mechanical check fails, skip Phase 2 and write the result.

## Phase 2 — Browser reality-test (`browser`) — the mandatory Phase 2 gate

Runs only if Phase 1 passed. PHP-FPM reads source at request time, so **no bundle rebuild** is needed (PHP-only diff; A5 holds). Use **agent-browser** (lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`) — do NOT write or run a Playwright spec. Read `agent-browser --help` first, and `browser-testing.wp-login-flow` + `wordpress.premium.*` credentials/URLs from `commands.json`. Read the generator's handoff for the reality-test seed (roles, field types, payloads, where the stored data lands).

Create the screenshots dir and save every screenshot to an **ABSOLUTE** path inside it (a relative path is misparsed and silently writes nothing — lesson from the browser-testing notes): `mkdir -p .context/praxis/specs/rest-security-hardening/tasks/rsh-2-2/handoffs/screenshots/`. Use `agent-browser screenshot --full <absolute-path>` (the `--full`/`-f` flag BEFORE the path; never `--full-page`). Use `snapshot -i` then `@ref` (never label text); scope wysiwyg-editor snapshots with `snapshot -s '#wp-wysiwyg-{editor-id}-wrap'` to avoid strict-mode violations. Set viewport `1280 900`. `agent-browser close` before restarting.

**Reachability — which callsite the live matrix runs against.** After Phase 1's `manage_options` raise, only `PostMeta::save` is reachable by a non-`unfiltered_html` role (Author/Contributor) through a real request; the other three callsites (`writePostData`, `GlobalSectionsRepository::create`/`update`) are `manage_options`-only, so a live caller always has `unfiltered_html` and the gate bypasses — they are defense-in-depth, exercised by the generator's direct-call unit tests, not by this live matrix. So the live browser checkpoints below run against the `PostMeta::save` surface (the block/post editor). Use an **`author` or `contributor`** role for the non-admin checkpoints — NOT `editor` (on single-site WordPress `editor` has `unfiltered_html`, so it would bypass the gate).

The five required reality-test checkpoints (screenshot each; this is the spec's mandatory CF7 + admin-rich-HTML + Contributor-script triad, plus the A2 non-admin-legitimate-content check):

1. **Contributor/Author stores `<script>` → neutralized on render, top level.** As a non-`unfiltered_html` role (Author or Contributor), store a `<script>`-bearing value in a `text` field and in a `wysiwyg` field, save via the real editor, then view the rendered page: the script must NOT execute (confirm the payload was sanitized in the stored `_sek_data`, e.g. via the docker-db-query `$wpdb` fallback in `commands.json`, and that the rendered DOM carries no live `<script>`).
2. **Same, at nested depth.** Store a `<script>` in a field at depth ≥1 (inside a `children`/`tabs`/`repeater` wrapper) and confirm it is neutralized identically — the recursive descent must reach it.
3. **Non-admin stores legitimate rich content → preserved (validates A2's allowlist permissiveness).** As the SAME non-`unfiltered_html` role, store legitimate rich wysiwyg content (headings, links, bold/italic, lists — NOT script) and confirm `wp_kses_post` PRESERVES it intact on render. This is the half of A2 the admin-bypass checkpoint cannot test: A2 claims `wp_kses_post` is permissive enough for legitimate content, and only a sanitized (non-admin) path where legit content survives proves it. If legitimate content is stripped here, A2 is not met — that is a finding, not a pass.
4. **Administrator stores rich HTML → round-trips intact.** As an admin (`unfiltered_html`), store rich HTML (including markup `wp_kses_post` would strip, e.g. a `<form>` or a `style` attribute) and confirm it survives the save unchanged (the gate BYPASSES sanitization — `the_content` parity). This validates the gate's admin-bypass branch, distinct from checkpoint 3.
5. **CF7 shortcode still renders a working `<form>`.** A `[contact-form-7 ...]` shortcode stored in a wysiwyg field still renders a functional `<form>` on the front end — proving save-time kses left the shortcode TEXT untouched and `do_shortcode` materialized the form at render (the `wpi-6-4` fix is intact).

If the live environment cannot stage a checkpoint cleanly (e.g. no CF7 plugin installed, or a lower-role session cannot be reached), do NOT silently pass — corroborate via code analysis + the stored-meta `$wpdb` readback and say so explicitly (lesson `browser-crash-fallback-via-analysis`), and flag the residual as a finding for the phase review. Checkpoints 1–4 are the non-negotiable core (1–3 exercise the sanitize + preserve behaviour on the reachable non-admin surface; 4 the admin bypass); checkpoint 5 (CF7) may fall back to the PHPUnit `test_wce_text_preserves_form_elements` pin plus a stored-payload readback if CF7 is not installed on the docker site — note the fallback.

If any core checkpoint shows the script executing, or admin HTML mangled, set `browser` to `failed`, capture the actual-state screenshots, verdict `iterate` (or `fail` on iteration 3).

## Phase 3 — Qualitative review

Review the `git diff`. Tune to this task's domain:

- **All four callsites wired.** `PostMeta::save`, `writePostData`, and the two `GlobalSectionsRepository` writes (or their handlers) each sanitize before persist. A missed callsite is a Critical finding — an unsanitized write path is the whole vulnerability. Confirm the sanitizer is hooked at the canonical write (the `update_post_meta`/`wp_json_encode` line), not a parallel writer (lesson `mirror-canonical-persistence-write...`).
- **Gate correctness.** Each call is wrapped in `!current_user_can('unfiltered_html')`. A missing gate over-sanitizes admins (breaks their rich HTML — the A2 regression); an inverted gate sanitizes nobody. Confirm the branch direction at every callsite.
- **Config resolution / A1.** Each callsite resolves the field config (`getConfigForPostType` / `getSection`) so the sanitizer is field-type-aware; any callsite using the conservative fallback is recorded as a Deviation (the documented A1 exception), not skipped. Flag a callsite that sanitizes with an empty/wrong config (would mis-neutralize by defaulting every field).
- **Render path untouched.** `helpers.php` `sek_text()` must be byte-unchanged and no kses added at render time. Any render-time escaping is a Critical finding (re-introduces `wpi-6-4`).
- **Cross-plugin guard.** Pro callsites guard the free class (`class_exists`) and reach `ConfigLoader` via injection, not a bootstrap global.
- **No out-of-scope edits.** `SectionDataSanitizer.php` unchanged (rsh-2-1 owns it); no `.ts`/`.tsx` (A5). Flag either.

## Output

Write the evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md` — status per check (`type-check`/`lint`/`build` = `not-applicable`; `test` + `browser` per outcome), verbatim error output for any failure, the five browser checkpoints with absolute screenshot paths (and any documented fallback), qualitative feedback, and the verdict. This is the mandatory Phase 2 reality-test — be explicit about which of CF7 / admin-rich-HTML / Contributor-script-neutralization you verified live vs corroborated by fallback, so the phase review can weigh it. Then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
