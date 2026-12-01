# Code Review: rest-security-hardening - Phase 5: CSRF audit, DoS-responsibility docs & starter-kit escaping hygiene

## Summary

Phase 5 has two implementation tasks plus this review. It closes the spec's remaining non-REST hardening surface with three deliverables and zero new attack-surface code:

- **rsh-5-1** (commit `b157e265`) — a CSRF/nonce *confirmation* deliverable (not a fix): every non-REST nonce-gated handler in the free plugin was independently enumerated and reconciled to a `covered` disposition in a durable evidence table, and `readme.txt` gained an `== Availability & DoS Scope ==` section stating that network/volumetric DoS is a host/edge (WAF/CDN) responsibility, that the plugin's contribution is bounding per-request work, and naming the `sek_migrations_sweep_chunk_size` filter with its `[1, 200]` clamp and default 100 (closing the rsh-3-review L3 coordination note). Three direct `$_POST` nonce reads were optionally hygiene-normalized to `sanitize_text_field(wp_unslash(...))`.
- **rsh-5-2** (commit `debf098e`) — an inventory-independent output-escaping sweep across all three shippable starter-kit themes and both dialects (sage Blade, starterkit Blade, starterkit-classic classic-PHP). `esc_url()` was applied to every url-typed `href`/`src`, the classic-PHP `esc_html($url)`-in-href anti-pattern was corrected to `esc_url()`, `sanitize_hex_color()` was applied to color-in-`style`, and every intentional raw `sek_text()` sink was left byte-identical (only backstop comments added) to preserve the wpi-6-4 guard.

I independently re-ran both tasks' enumerations, verified the readme filter facts against pro-plugin source, cross-checked every `fix` in the diff, and confirmed the scope discipline (zero `.ts`/`.tsx`, zero plugin PHP beyond the three nonce-read normalizations, `helpers.php` byte-unchanged). Both PHPUnit suites are green per both tasks' evaluators (662+1 skip free / 313 premium), and rsh-5-2's evaluator ran a true `agent-browser` session on both sites confirming the neutralizations. The work is sound. One Medium finding (a CSS-rule-injection surface that both tasks correctly identified as *outside* rsh-5-2's attribute-only contract) is routed forward to Phase 6, and three Lows are documentation/bookkeeping only.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `section-editor-kit/readme.txt` | +8 | PASS — DoS section accurate; filter name/clamp/default verified |
| `section-editor-kit/includes/ConfigFormHandler.php` | +5/-2 | PASS — `$_POST` nonce read normalized, action string unchanged |
| `section-editor-kit/includes/AdminPages.php` | +5/-2 | PASS — `handleCreateConfig` nonce read normalized; GET-nonce read left as-is (reasoned skip) |
| `section-editor-kit/includes/PostMeta.php` | +5/-2 | PASS — `save()` nonce read normalized |
| `themes/sage/.../blocks/*.blade.php` (5 files) | +~14 | PASS — esc_url on hrefs, sanitize_hex_color on ksColor, backstop comments |
| `themes/starterkit/.../blocks/*.blade.php` (13 files) | +~50 | PASS — esc_url on hrefs/src, sanitize_hex_color on pricing, backstop comments |
| `themes/starterkit-classic/blocks/*.php` (13 files) | +~50 | PASS — esc_html→esc_url anti-pattern corrected, esc_html→sanitize_hex_color, backstop comments |
| spec bookkeeping (indexes, sessions, handoffs, screenshots) | +~1000 | PASS — non-code |

No TypeScript/JSX touched. No `permission_callback` change (Phase 1). No sanitizer-wiring edit (rsh-2-2). No pagination change (rsh-3-2). `helpers.php` `sek_text()` byte-unchanged (empty phase diff).

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | A5 — no TypeScript/JSX in either diff (independently confirmed: `git diff --name-only 3e526a41..HEAD` yields zero `.ts`/`.tsx`) |
| Lint | N/A | A5 — no TypeScript touched |
| Tests | PASS | Both suites green at the phase boundary per both evaluators: free 662 tests / 3288 assertions / 1 pre-existing skip; premium 313 tests / 1647 assertions. `premium-suite-default-test` honored (`make test` runs both unconditionally). |
| Build | N/A | A5 — no bundle rebuild (PHP-FPM reads source at request time; readme/templates not compiled) |
| Browser | PASS | rsh-5-2 evaluator ran a real `agent-browser` session on both sites: `javascript:` URL → `href=""`, malicious color → `background-color: ;`, shortcode/wysiwyg sinks still render full markup. Screenshots archived. |

Review tasks run no mechanical validation of their own (`validations: []`); the above records the two implementation tasks' already-verified gates, which I confirmed against the handoffs and re-derived where cheap.

## What's Good

- **The CSRF confirmation is genuinely inventory-independent.** rsh-5-1 ran `rg 'admin_post_|admin_action_|wp_verify_nonce|check_admin_referer'` plus an AJAX sweep and surfaced **seven** nonce sites, not the plan's four — including the un-planned GET-nonce `AdminPages::handleAction` (`sek_config_action`), `PreviewController::handleTemplateRedirect`, and `PostMeta::save`. I re-ran the identical sweep and reproduced the same seven exactly, plus five `wp_nonce_field` render sites and zero `wp_ajax_*`. This is the `enumerate-then-reconcile` bar met in practice, and the plan-omitted handler is reconciled rather than silently dropped.
- **Every handler verifies nonce-then-capability.** I inspected all seven live sites: the ordering (nonce → capability) is intact everywhere, and `handleAction` is belt-and-suspenders (page-entry `manage_options` gate ahead of the call). No `GAP`.
- **The readme filter facts are exact.** Verified against `section-editor-kit-pro/includes/RestController.php`: `MIGRATIONS_SWEEP_CHUNK_SIZE = 100`, `MIGRATIONS_SWEEP_MAX_BATCH = 200`, filter `sek_migrations_sweep_chunk_size` clamped `[1, 200]` in `migrationsSweepChunkSize()`. The readme's "clamped to 1–200 (default 100)" matches byte-for-byte in substance.
- **The escaping sweep reconciled a whole tree the plan never enumerated.** The starterkit-classic classic-PHP block tree (13 files) and the `esc_html($url)`-in-href anti-pattern were surfaced by the inventory-independent grep and fixed, not skipped. My re-run reproduced the per-theme counts (22 / 97 / 97).
- **The wpi-6-4 guard held.** Every `sek_text()` sink is byte-identical to pre-sweep; the only additions around them are the save-sanitizer backstop comments. `helpers.php` is untouched. The live browser check proves shortcode/wysiwyg markup still renders — no re-introduction of the CF7/shortcode-breaking regression.
- **@foreach shapes were confirmed against source-of-truth React components**, not Blade static analysis — `LinkField.tsx`, `RepeaterField.tsx`, `ChildrenField.tsx`, plus `SectionDataSanitizer::URL_SUBFIELD_KEYS` for compound `url`/`thumbnail` sub-keys (cef-7-4 precedent honored).
- **Both tasks surfaced the same out-of-scope surface honestly** (the hero `<style>` block-padding interpolation) rather than silently expanding scope or ignoring it — exactly the disposition discipline the phase wants.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. Specifically: no `sek_text` sink was kses'd (wpi-6-4 guard intact — verified), no state-changing handler is missing a nonce or capability (all seven `covered` — verified), and no silent React/TS edit exists (A5 intact — verified).

### Medium (M)

**M1 — `hero.blade.php` / `hero.php` interpolate the unsanitized `block-padding` field into a `<style>` element (CSS-rule injection; outside rsh-5-2's scope, route to Phase 6).**
`site/web/app/themes/starterkit/resources/views/blocks/hero.blade.php:32,34` and `site/web/app/themes/starterkit-classic/blocks/hero.php:37,39` render `padding-block: {{ $mobilePad['start'] }} {{ $mobilePad['end'] }};` (and the desktop `@media` equivalent) inside a `<style>` element. The `sectionPadding` field is type `block-padding`, which `SectionDataSanitizer::PASS_THROUGH_TYPES` (line 76) passes through **unsanitized at save**, and `BlockPaddingField.tsx` stores `start`/`end` as free-text strings. A caller writing `_sek_data` directly (bypassing the UI) can set `start` to e.g. `48px; } body { display:none } .x {` and inject arbitrary CSS rules.

Severity is Medium, not High/Critical, because both dialects wrap the value in htmlspecialchars (Blade `{{ }}`; classic `esc_html()`), so `<` becomes `&lt;` — inside an HTML raw-text `<style>` element there is no literal `</style>` to match, so **there is no tag-breakout and no script execution**. What remains is CSS-rule injection (defacement / UI-redress / limited attribute-selector exfiltration) by an authenticated writer. This is genuinely **outside rsh-5-2's contract** — the task's grep surface was the `style=` *attribute* and its two named fix patterns (`esc_url`/`sanitize_hex_color`) don't fit a padding dimension — and both the generator and the evaluator correctly flagged it for phase-review awareness rather than expanding scope. It is therefore **not a defect in the shipped Phase 5 work**; it is a pre-existing hardening gap that this security-hardening spec should close. Disposition: **route to Phase 6 (`rsh-6-1`, the full-surface hardening review, which already depends on rsh-5-2)** rather than blocking Phase 5. The natural fix is a server-side CSS-dimension validator for `block-padding` (whitelist `^[0-9.]+(px|rem|em|%|vh|vw)$` per entry, or graduate `block-padding` out of `PASS_THROUGH_TYPES` into a validated type). If the human prefers, a review-fix on the two hero templates could interim-guard by validating the dimension inline, but the durable fix belongs at the save/sanitizer layer.

### Low (L)

**L1 — Stale line-number citations in rsh-5-1's evidence table (documentation-only; already noted by the evaluator).**
In the three files touched by the Step-4 normalization, the table's *capability-check* / *autosave-gate* line citations were not re-numbered after the 3-line insertions shifted them: `ConfigFormHandler.php` cap check cited 31 (actual 34); `AdminPages::handleCreateConfig` cited 918 (actual 921); `AdminPages::handleAction` cited nonce 1094 / cap 1098 (actual 1097 / 1101 — I confirmed `wp_verify_nonce(... 'sek_config_action')` at 1097 and `current_user_can('manage_options')` at 1101); `PostMeta.php` cited autosave 41 / cap 45 (actual 44 / 48). Every asserted check genuinely exists, is correctly ordered, and is correctly disposed `covered` — this is purely a handoff-artifact precision gap, not a code defect. No action required; recorded so a future reader expects a ~3-line offset. (The `## Phase 5-Specific Analyses` CSRF table below uses corrected line numbers.)

**L2 — rsh-5-1 recorded the L3 coordination-note closure in its session but did not flip the source token (resolved in this review).**
rsh-5-1's session-012 correctly emitted `COORDINATION-NOTE (closed: rsh-5-1)`, but the *source* token at `project-plan.md:195` still read `COORDINATION-NOTE (open, from rsh-3-review L3)`. Per the phase-review template's mandatory flip-the-token checklist (and the docs-site phase-10→11 precedent where an unflipped resolved note re-surfaced as a spurious L1), a note documented as resolved must not ship carrying an `(open)` token. The substance is genuinely closed (readme accuracy verified above), so this is disposition **(a) resolved-in-phase**: I flipped `project-plan.md:195` to `(closed: phase-5-review, from rsh-3-review L3)` with the origin tag and body preserved verbatim and a trailing closure clause added. Process note for the documentation template: the closure token should be flipped in the *source* location (here `project-plan.md`), not only recorded in the session file — see Section 3 Recommendation 1.

**L3 — Pre-existing double-encoding in classic `showreel.php` `esc_html(esc_url(...))` hrefs (out of scope, optional cleanup).**
`starterkit-classic/blocks/showreel.php:32,50` wrap already-`esc_url()`'d URLs in an outer `esc_html()`. This is safe (the inner `esc_url` strips `javascript:`), so the generator correctly classified it `exempt` and left it unchanged. But `esc_url()` already emits `&#038;` for `&`, and the outer `esc_html()` re-encodes the `&` to `&amp;#038;`, which visually breaks any oembed/file URL carrying a query string. It predates this sweep and is not the CVE class rsh-5-2 targets, so leaving it is defensible; noting it as an optional future cleanup (drop the redundant outer `esc_html`). Not routed to review-fix.

### Process Observations

#### Common Friction Points

- **`wp eval-file` does not forward positional args as `$argv`** (rsh-5-2 evaluator, count 2 + a recovery). A restore-mode script keyed on `$argv[1]` silently fell through to seed mode and overwrote the backup on both sites; recovery required reconstructing the two mutated leaf values from the canonical fixture (`demo-content/fixtures/starterkit-showcase.json`). This is the same class as the existing `wp-eval-bootstrap-globals` gotcha and is worth codifying (Section 3 Recommendation 2).
- **Conditionally-rendered fields produce silent browser false-negatives** (rsh-5-2 evaluator). The first color seed targeted a non-popular pricing plan whose `accentColor` never renders (`isPopular`-gated), looking like a false negative until the flag was inspected.
- **IDE-diagnostics noise on theme-template edits** (rsh-5-2 generator, count 25). Every `.blade.php`/`.php` edit dumped pre-existing Tailwind arbitrary-value warnings and Intelephense `$data`/`$sekAttr` false positives unrelated to the edit — did not block, but consumed a tool-result message each.

#### Effective Patterns

- **Independent enumeration reproduced by the evaluator on the first pass** in both tasks (nonce sweep for rsh-5-1; per-theme escaping counts for rsh-5-2) — the `enumerate-then-reconcile` + `sweep-table-in-handoff` combination made the evaluator's job mechanical.
- **Runtime source-of-truth reads over handoff transcription**: rsh-5-1 re-read `RestController.php` for the exact filter facts; rsh-5-2 read `SectionDataSanitizer.php` and the React field components directly rather than trusting predecessor handoffs (`handoff-runtime-read`).
- **Evaluator ran the prescribed tool even when the generator substituted.** rsh-5-2's generator used `wp eval-file` + `curl`; the evaluator independently ran a true `agent-browser` session and reproduced identical results, so the browser gate is satisfied through the correct channel (see Section 3 for the prompt-tightening recommendation).

#### Prompt Improvement Recommendations

- Codify the `wp eval-file` no-`$argv` gotcha in `config/commands.json` (Recommendation 2). Supported by the rsh-5-2 evaluator reflection, which explicitly requested it.
- The rsh-5-2 generator prompt's browser validation should name `agent-browser` as the required tool for the reality-test channel, not leave a `wp eval-file`+curl substitute as an acceptable internal path (Recommendation 3). Supported by evaluator advisory note 1.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**rsh-5-1** — prescribed `lessons: [sweep-table-in-handoff]` (weight 3).
- *Reported*: session-012 `lessons_applied: [sweep-table-in-handoff]`, with `enumerate-then-reconcile-for-completeness-contracts` also applied as an unprescribed but load-bearing discipline.
- *Code evidence*: **Confirmed.** The per-handler nonce/capability evidence table is present in the generator handoff with all seven handlers reconciled; the table includes the three plan-omitted handlers, which is exactly what an inventory-independent sweep (not table transcription) produces. I reproduced the seven-site enumeration independently. `sweep-table-in-handoff` was effective and correctly applied; `enumerate-then-reconcile` was applied in substance even though unprescribed.

**rsh-5-2** — prescribed `lessons: [enumerate-then-reconcile-for-completeness-contracts, sweep-table-in-handoff, live-user-reproductions-belong-to-agent-browser-not-playwright, test-failures-never-out-of-scope]`.
- *Reported*: session-013 `lessons_applied` lists all four plus `premium-suite-default-test` and `agent-git-discipline`.
- *Code evidence*: **Confirmed with one nuance.** `enumerate-then-reconcile` genuinely surfaced the starterkit-classic tree and the `esc_html`-in-href anti-pattern (reproduced). `sweep-table-in-handoff` is present with the pinned header verbatim and foreach loop-vars traced to named React components. `test-failures-never-out-of-scope` / `premium-suite-default-test` — both suites green, both run. `live-user-reproductions-belong-to-agent-browser-not-playwright` — no Playwright spec authored (confirmed); the browser gate was satisfied by agent-browser, though the *generator's own* internal check used a `wp eval-file`+curl substitute and only the *evaluator* ran true agent-browser. The lesson's letter (no Playwright) held; its spirit (agent-browser is the browser-gate) was satisfied at the evaluator layer, not the generator layer — the basis for Recommendation 3.

No lesson was claimed-but-contradicted, and no prescribed lesson went unmentioned.

### Suggested Actions

- **New lessons**: none. The two phase-specific disciplines (CSS-context escaping is a distinct surface from attribute-context escaping; pass-through field types are unsanitized-by-design and need a validator when interpolated into CSS) are real but are better captured as the M1 Phase-6 finding than as a generalized lesson — they are narrowly WP-template-shaped and the existing `enumerate-then-reconcile` already covers the completeness half.
- **Weight adjustments**: none. `sweep-table-in-handoff` (3) and `enumerate-then-reconcile-for-completeness-contracts` (3) both paid off again this phase; they are already weighted appropriately and neither regressed. No single-phase evidence to move them.
- **Summary rewrites**: none needed — all six referenced lesson summaries are clear and matched the observed application.
- **Deprecations / merges**: none. `sweep-table-in-handoff` and `enumerate-then-reconcile-for-completeness-contracts` overlap conceptually but remain distinct (the former is the durable-artefact shape; the latter is the inventory-independence discipline) and both were independently load-bearing here — do not merge.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**rsh-5-1** (`task-creation-result.md` + `manifest.yaml` present).
- *Prompt effectiveness*: High. The task-creation reasoning framed this as a confirmation-plus-docs task (not a fix), pre-named the fifth GET-nonce handler as a completeness test, and specified the exact readme filter-doc closure. The generator produced exactly that. The Mode-B adaptation (empty `context[]` + annotated runtime-read list, files cited by structural marker with advisory line numbers) worked cleanly — the generator relocated by marker with no friction.
- *Prompt issues*: none material. The single self-inflicted tool-input slip (malformed Read offset) was not prompt-traceable.
- *Template usage*: `generator/general.md` (Mode-B), `evaluator/prompt.md` (stripped type-check/lint/build/browser, retained php-test), `documentation/standard.md` — all fit the confirmation shape.
- *Validations accuracy*: `[php-test]` was correct — the optional `$_POST` normalization touches production PHP and must not regress; browser was correctly omitted (no user-facing flow). The evaluator caught the stale line-number nuance (L1) that a purely mechanical pass would miss.

**rsh-5-2** (`task-creation-result.md` + `manifest.yaml` present).
- *Prompt effectiveness*: High. The brief explicitly predicted the two completeness findings (un-enumerated classic tree; `esc_html`-in-href anti-pattern) and both surfaced exactly as anticipated — the deviations were correctly pre-approved rather than treated as scope creep. The correctness-first wpi-6-4 guard was pre-named and honored.
- *Prompt issues*: the browser-validation channel allowed a `wp eval-file`+curl substitute to pass as the generator's internal check (Recommendation 3). Minor.
- *Template usage*: `generator/general.md`, `evaluator/prompt.md`, `documentation/standard.md` — fit.
- *Validations accuracy*: `[php-test, browser]` correct; the evaluator ran the prescribed agent-browser session even though the generator substituted, which is the safety net working as intended.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| rsh-5-1 | `templates/base/standard-pipeline.yaml` | 6 (Mode-B general.md; confirmation-not-fix framing; enumerate-then-reconcile discipline; readme filter-doc closure; evaluator stripped to php-test; documentation standard.md) | None structural — handoffs matched expected shape; evidence table present |
| rsh-5-2 | `templates/base/standard-pipeline.yaml` | (see task manifest) | None structural — sweep table uses pinned header verbatim; two pre-approved completeness deviations recorded |

### Pattern Observations

- **Customisation candidates**: none reaching the 2+-task bar for a template change. Both tasks used `generator/general.md` in adapted forms, but the adaptations were task-specific (Mode-B runtime-read for rsh-5-1; sweep-table framing for rsh-5-2), not a recurring gap in the base template.
- **Context removal candidates**: none — rsh-5-1 ran with empty `context[]` by design (Mode-B) and rsh-5-2 read source-of-truth files directly; no unused prescribed context files across 2+ tasks.
- **Optional step candidates**: none — every pipeline step ran and produced load-bearing output in both tasks.
- **Handoff format candidates**: the coordination-note closure format is the one recurring gap (L2) — see Recommendation 1.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/documentation/standard.md` § the coordination-note / carry-forward-register step (the step that instructs emitting `COORDINATION-NOTE (closed: <task>)` tokens).
- **Change**: When a task *closes* a coordination note that a *prior* task opened, the documentation step must flip the `(open)` token in its **source location** (the file where the note was originally emitted — here `project-plan.md`), not only emit a fresh `(closed: ...)` line in the current session file. Add an explicit checklist item: "grep the whole spec dir for the origin token, flip it in place, preserve origin tag + body verbatim, change only the state token + trailing clause."
- **Evidence**: rsh-5-1 recorded `COORDINATION-NOTE (closed: rsh-5-1)` in session-012 but left `project-plan.md:195` reading `(open)`; this review had to perform the flip (L2). The phase-review template already carries the docs-site phase-10→11 precedent where this exact miss re-surfaced a resolved note as a spurious finding.
- **Rationale**: prevents an already-resolved note from re-surfacing in the next phase's open-note sweep.

**Recommendation 2** (priority: low)
- **Template**: `config/commands.json` § the `wp-eval-bootstrap-globals` / docker-db-query notes block.
- **Change**: add a `wp-eval-file-no-argv` note: `wp eval-file` does not forward extra CLI positional args as `$argv` inside the evaluated script; a mode switch needs a separate file, an environment variable, or a sentinel side-channel file — never `$argv[N]`.
- **Evidence**: rsh-5-2 evaluator burned two restore invocations + a fixture-reconstruction recovery on exactly this (its reflection explicitly requested the entry).
- **Rationale**: same gotcha shape as the existing bootstrap-globals entry; a one-line note would have prevented the backup-overwrite detour.

**Recommendation 3** (priority: low)
- **Template**: `templates/generator/general.md` § browser-validation guidance (and/or the per-task generator prompt when `validations` includes `browser`).
- **Change**: when a task's `validations` includes `browser` and the applicable lesson is `live-user-reproductions-belong-to-agent-browser-not-playwright`, state that the reality-test must run through `agent-browser` (a `wp eval-file`+curl render check is acceptable *supplementary* evidence but does not by itself satisfy the browser gate).
- **Evidence**: rsh-5-2's generator satisfied the render check via `wp eval-file`+curl; only the evaluator ran true agent-browser (evaluator advisory note 1). The gate was met, but by the safety net rather than by design.
- **Rationale**: keeps the browser gate satisfied at the generator layer rather than relying on the evaluator to re-do it through the correct channel.

---

## Phase 5-Specific Analyses

### CSRF/Nonce Coverage Table (rsh-5-1)

Independently enumerated via `rg -n 'admin_post_|admin_action_|wp_verify_nonce|check_admin_referer' site/web/app/plugins/section-editor-kit --type php` + a second `wp_nonce_field|check_ajax_referer|wp_ajax_` sweep. Result: seven `wp_verify_nonce` sites, five `wp_nonce_field` render sites, zero `wp_ajax_*`. Line numbers below are the corrected post-diff values (see L1).

| Handler (class::method) | Hook / trigger | Nonce action + verify | Capability | Disposition |
|---|---|---|---|---|
| `ConfigFormHandler::handleSubmission` | `admin_post_sek_save_config` | `sek_config_nonce` via `wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['sek_config_nonce_field'])), ...)` — `ConfigFormHandler.php:25` | `manage_options` — `:34` | covered |
| `AdminPages::handleCreateConfig` | `admin_post_sek_create_config` | `sek_create_config_nonce` — `AdminPages.php:912` (normalized) | `manage_options` — `:921` | covered |
| `AdminPages::handleAction` (GET-nonce delete/duplicate) — *plan-omitted, surfaced by sweep* | `?page=sek-config[-content-types]&action=delete\|duplicate&_wpnonce=…` via `admin_menu` page callbacks | `sek_config_action` via `wp_verify_nonce($_GET['_wpnonce'], ...)` — `AdminPages.php:1097` | `manage_options` — `:1101` (plus belt-and-suspenders page-entry gate) | covered |
| `DemoContentHandler::handleImport` | `admin_post_sek_import_demo` | `sek_import_demo` — `DemoContentHandler.php:38` | `manage_options` — `:46` | covered |
| `DemoContentHandler::handleRemove` | `admin_post_sek_remove_demo` | `sek_remove_demo` — `DemoContentHandler.php:74` | `manage_options` — `:82` | covered |
| `PreviewController::handleTemplateRedirect` — *non-admin_post nonce-gated rewrite* | `template_redirect` via `sek-preview/{id}/{mode}` rewrite | `wp_rest` via `wp_verify_nonce($nonce, ...)` — `PreviewController.php:61` (plus `is_user_logged_in()` at :53) | `edit_post($postId)` — `:68` | covered |
| `PostMeta::save` | `save_post` | `sek_save_data` — `PostMeta.php:36` (normalized) | `edit_post($postId)` — `:48` (plus autosave/revision short-circuit at :44) | covered |

All seven verify nonce-then-capability before state-changing work; no `GAP`. Read-only `$_GET['notice']` admin-notice renderers mutate nothing (n/a). **Readme filter-doc confirmed**: `readme.txt` `== Availability & DoS Scope ==` names `sek_migrations_sweep_chunk_size` with clamp `1–200` and default `100`, matching `RestController::migrationsSweepChunkSize()` (const `MIGRATIONS_SWEEP_CHUNK_SIZE=100`, `MIGRATIONS_SWEEP_MAX_BATCH=200`) — rsh-3-review L3 closed (source token flipped by this review, L2).

### Escaping-Sweep Reconciliation Audit (rsh-5-2)

Re-ran `rg -n 'sek_text|href=|src=|style='` per theme root (22 sage / 97 starterkit / 97 starterkit-classic — matches). Confirmed no block-scoped `href`/`src` `{{ }}` remains un-`esc_url`'d (the only bare `{{ }}` hrefs left are theme chrome in `partials/`/`sections/` using `home_url()`/`get_permalink()` — WP-core-safe, outside the field-render sweep). Confirmed no `esc_html($url)` remains in a classic href/src (the two `showreel.php` hits are `esc_html(esc_url(...))` — inner esc_url is safe; see L3). Confirmed every diffed `sek_text` sink is byte-identical (comments only) and `helpers.php` unchanged.

| Theme (dialect) | href/src → esc_url | color-in-style → sanitize_hex_color | raw sek_text sinks intact + annotated | Verdict |
|---|---|---|---|---|
| sage (Blade) | YES — cta-1, header-5, kitchen-sink (ksLink) all `esc_url()` | YES — kitchen-sink `ksColor` `sanitize_hex_color()` | YES — all `{!! sek_text !!}` byte-unchanged; per-file/inline backstop comments | PASS |
| starterkit (Blade) | YES — hero, team, pricing, related-articles, callout, job-listing, showreel `<img src>` all `esc_url()`; mailto n/a (literal scheme) | YES — pricing `accentColor` `sanitize_hex_color()` | YES — all byte-unchanged; backstop comments | PASS |
| starterkit-classic (classic PHP) | YES — `esc_html($url)`-in-href anti-pattern corrected to `esc_url()` in hero, team, pricing, related-articles, callout, job-listing, showreel `<img src>`; mailto n/a | YES — pricing `accentColor` `esc_html`→`sanitize_hex_color()` | YES — all `<?= sek_text ?>` byte-unchanged; backstop comments | PASS |

Classic-PHP tree fully reconciled (not dropped for the plan's Blade-only list); `esc_html`-in-href anti-pattern corrected in both dialects; zero `sek_text` sinks kses'd (wpi-6-4 guard intact). One un-swept surface — the hero `<style>` block-padding interpolation — is **M1** above, correctly outside this task's attribute-only contract and routed to Phase 6.

### Assumption Validation Log (A3)

A3 ("Save-time-only sanitization acceptable for v1, mirroring `the_content`") remains `Pending`. rsh-5-2's documentation left it Pending with a recorded rationale: the template escaping is render-time *pedagogy* backstopped by the Phase-2 save sanitizer, and the browser spot-check demonstrates the save-time neutralization end-to-end while render stays pass-through — but this is indirect support, not a direct test of the save-vs-migrate architecture decision, which Phase 6's full-spec review is the natural place to synthesize. This is the correct disposition (neither a stale row nor a premature flip); no finding. Phase 5 does not own A1/A2/A4/A5/A6 — no changes expected or found.

---

## Recommendation: APPROVE

Both implementation tasks met their contracts with independently reproduced evidence: the CSRF confirmation is genuinely inventory-independent and every one of the seven handlers is nonce-and-capability gated; the readme documents the DoS stance and the `sek_migrations_sweep_chunk_size` filter accurately (rsh-3-review L3 closed); the escaping sweep reconciled all three themes and both dialects, corrected the classic `esc_html`-in-href anti-pattern, and preserved every raw `sek_text` sink (wpi-6-4 guard intact, confirmed live). Scope discipline is clean — zero `.ts`/`.tsx`, no Phase-1/2/3 regressions, `helpers.php` byte-unchanged.

There are no Critical or High findings. The single Medium (M1 — CSS-rule injection via the unsanitized `block-padding` field interpolated into the hero `<style>` element) is a pre-existing hardening gap that both tasks correctly identified as *outside* rsh-5-2's attribute-only contract; it is routed forward to Phase 6 (`rsh-6-1`, the full-surface hardening review that already depends on rsh-5-2), not treated as a Phase-5 blocker. The three Lows are documentation/bookkeeping: L1 (stale line numbers, already caught by the evaluator), L2 (coordination-note source token — **resolved in this review** by flipping `project-plan.md:195`), and L3 (pre-existing benign double-encoding in classic showreel, optional).

On approval, advance `current_phase` to 5 and set `next_task` to `rsh-6-1` (all five of its dependencies — rsh-1-1, rsh-2-2, rsh-3-2, rsh-4-1, rsh-5-2 — are now passed). Carry M1 into Phase 6's scope. No review-fix wave is required to pass Phase 5; a review-fix is only warranted if the human wants an interim inline guard on the two hero templates rather than deferring the durable `block-padding` validator to Phase 6.
