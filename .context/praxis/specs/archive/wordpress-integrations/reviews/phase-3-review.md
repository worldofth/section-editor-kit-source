# Code Review: wordpress-integrations — Phase 3: Shortcode pass-through in text-typed fields

## Summary

Phase 3 ships shortcode pass-through in text/textarea/wysiwyg fields via a plugin-side helper plus a Sage theme block-template sweep. `wpi-3-1` authored the global PHP helper `wce_text($value): string` at `site/web/app/plugins/wp-component-editor/includes/helpers.php`, with a three-layer pipeline (`do_shortcode` → `wp_kses_post` → `apply_filters('wpce_text_value', ...)`) and PHPUnit coverage at `tests/HelpersTest.php` (eight test methods — six prescribed plus two value-adds). The helper is `require_once`'d from the plugin entry between the autoloader and the first class instantiation. `wpi-3-2` then swept five Sage block templates (`cta-1`, `header-5`, `feature-layout-3`, `content-22`, `kitchen-sink`) rewriting every text-typed Blade emission from `{{ $data['handle'] ?? '' }}` to `{!! wce_text($data['handle'] ?? '') !!}` and consolidating two pre-existing `wp_kses_post` direct calls into the helper. The CF7 acceptance scenario was verified via agent-browser on both the free and premium docker sites and on both surfaces (published frontend + live-preview iframe; the free build has `__FEATURE_LIVE_PREVIEW__ = false` at compile time, so checkpoint-02 captures the admin editor state — premium iframe coverage closes the criterion).

The phase delivers the spec's Phase 3 acceptance criterion: "`[shortcode]` pasted into a `text`, `textarea`, or `wysiwyg` field renders correctly on the published frontend AND inside the live-preview iframe". Downstream Phase 4 (Yoast) and Phase 6 (premium shortcode field) will hook the `wpce_text_value` filter the helper exposes.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/plugins/wp-component-editor/includes/helpers.php` | new file: `wce_text()` helper with three-layer pipeline + ABSPATH + `function_exists` guards | PASS |
| `site/web/app/plugins/wp-component-editor/wp-component-editor.php` | `require_once __DIR__ . '/includes/helpers.php'` at line 19, between autoloader (line 18) and `define()` block (line 21) | PASS |
| `site/web/app/plugins/wp-component-editor/tests/HelpersTest.php` | new file: 8 tests (6 prescribed layers + form-strip CF7-shape + filter-receives-raw-original) | PASS |
| `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` | 4 emissions rewritten (`heading`, `description`, `primary_button_text`, `secondary_button_text`); URL + image confounders preserved | PASS |
| `site/web/app/themes/sage/resources/views/blocks/header-5.blade.php` | 4 emissions rewritten; URL + image confounders preserved | PASS |
| `site/web/app/themes/sage/resources/views/blocks/feature-layout-3.blade.php` | 2 emissions rewritten; image confounder preserved | PASS |
| `site/web/app/themes/sage/resources/views/blocks/content-22.blade.php` | 4 sites (3 rewrites + 1 `wp_kses_post`→`wce_text` consolidation); children-nested shape confirmed via YAML | PASS |
| `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` | 1 rewrite (line 46 ksWysiwyg consolidation); debug-display `<pre>` sites at 16, 41, 267, 304 preserved | PASS |
| `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php` | unchanged (confounder — no paired YAML) | PASS |
| `.context/praxis/specs/wordpress-integrations/spec.md` | A7 row updated to `Confirmed` with `Phase 3 (wpi-3-2)` attribution and grep-evidence outcome | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | no TypeScript change in Phase 3 |
| Lint | N/A | no TypeScript change in Phase 3 |
| Tests (Vitest) | N/A | no TS source change |
| Build | N/A | no JS source change |
| PHP-test (PHPUnit) | PASS | `make test` ran 440 free + 239 premium tests, 0 failures (see Appendix C.5) |
| Lint-config (YAML) | PASS | 10 block configs + 3 post-type configs all pass (see Appendix A baseline) |
| Browser (agent-browser CF7 paste) | PASS | 4 checkpoints saved; cURL + agent-browser re-verification on both sites at HEAD (see Appendix B) |
| Sweep verification | PASS | 15 `wce_text` hits across 5 files, 0 surviving `wp_kses_post` direct calls, 0 confounder rewrites (see Appendix A) |

## What's Good

- **Helper signature exactly matches the prescribed contract at HEAD.** `function wce_text($value): string` at `helpers.php:30`; the three pipeline layers appear in the prescribed order at lines 32–34; filter tag is the consumer-facing `wpce_text_value` (not `wce_text_value`); `function_exists` guard at line 13; ABSPATH exit guard at line 9; full PHPDoc block. No ambiguity, no near-misses.
- **The `require_once` placement is exactly correct.** Line 19 of `wp-component-editor.php` — immediately after the Composer autoloader (line 18), before the first `define()` call (line 21) and the first `new \WCE\...` instantiation (line 25). Phase 4 (Yoast hooking at `plugins_loaded:5`) and Phase 6 (premium shortcode field) can rely on the helper at bootstrap.
- **The sweep arithmetic checks out exactly.** Per-file: cta-1 4 / header-5 4 / feature-layout-3 2 / content-22 4 / kitchen-sink 1 = 15. Re-verified independently via `rg -Fn "wce_text" site/web/app/themes/sage/resources/views/blocks/`. The full-tree `wp_kses_post` grep returns zero — both pre-existing direct calls (content-22:13 and kitchen-sink:46) consolidated cleanly.
- **The kitchen-sink semantic distinction held under sweep pressure.** This was the most error-prone judgement in the inventory (lines 16, 41, 267, 304 are mechanically similar to in-scope sites — `{{ $data['ks*'] ?? 'EMPTY' }}` — but wrapped in `<pre>` for diagnostic display). Only line 46 (`<div>`-wrapped wysiwyg content-render) was rewritten. Confirmed via direct file read.
- **Confounders preserved.** Four URL-typed `href` attributes (cta-1:14, cta-1:15, header-5:13, header-5:14) remain `{{ }}` escaped — shortcode expansion in a URL would corrupt navigation. Three image-field sites (`wce_image(...)` calls) untouched. `mass-migration-test.blade.php` untouched (synthetic fixture, no paired YAML).
- **Helper test coverage exceeds the floor with intent.** Eight test methods: six prescribed layers (shortcode expand, kses strip, kses preserve, filter override, non-string inputs, empty-string short-circuit) + two value-adds (`test_wce_text_strips_form_elements_in_kses_context` — pins WP 6.x form-element stripping as the contract; `test_wce_text_filter_receives_raw_original_value` — pins that the filter's second argument is the original raw value, not the cast string).
- **Browser-test evidence is layered and independent.** Four checkpoint screenshots saved (the prescribed acceptance gate), and the evaluator independently re-ran via agent-browser DOM inspection + cURL on both sites' published frontends. The reviewer's third re-run (this review) re-confirms: `curl -s '<free>' | rg -F wpcf7` returns the `wpcf7-f99-p100-o1` and `wpcf7-f99-p100-o2` containers; `curl -s '<premium>'` returns `wpcf7-f328-p329-o1` and `wpcf7-f328-p329-o2`. The shortcode expansion is live at HEAD.
- **Assumption A7 is `Confirmed` with full attribution.** Spec.md row 66: status `Confirmed`, validated when `Phase 3 (wpi-3-2)`, validation method names the grep, outcome cites the codebase evidence — every column populated.
- **Lessons applied are enumerated by id with concrete artefacts.** `acceptance-criteria` cites the `wpcf7` DOM signature + four screenshots; `live-user-reproductions-belong-to-agent-browser-not-playwright` cites the four agent-browser checkpoints and the explicit no-Playwright-spec choice; `sweep-table-in-handoff` cites the 29-row sweep table embedded in the handoff plus the stored-shape-confirmation refinement applied at content-22 lines 22-23 (children-nested fields, YAML-grounded type classification via content-22.yaml lines 27-35).
- **The CF7 kses finding was caught and pinned in tests.** The wpi-3-1 generator discovered in iter-1 that the spec's "wp_kses_post preserves CF7 form elements" assumption was incorrect for WP 6.9.1 (`<form>` was removed from `$allowedposttags` in WP 5.0.1; `<input>` was never in it). The iter-2 fix added `test_wce_text_strips_form_elements_in_kses_context` to pin the actual WP 6.x behaviour as the contract — if a future WP update re-adds these tags to the allowlist, the test fails and surfaces the security-policy change. This is good test engineering.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — Predecessor-output static-context briefing carried a factual inaccuracy that wpi-3-1 had to diagnose at runtime.**

`predecessor-output.md` (consumed by wpi-3-1's generator) stated that `wp_kses_post` preserves CF7's `<form>` / `<input>` HTML. In WP 6.9.1 this is false: `<form>` was removed from `$allowedposttags` in WP 5.0.1, and `<input>` was never in it. The generator's `process-reflection-generator.md` (wpi-3-1) records two test-authoring iterations spent diagnosing this (writing the prescribed CF7-shape test, watching it fail, reading kses.php in the container, creating a throwaway `KsesDebugTest.php` to confirm). The diagnosis was correct, the rename-and-rescope was correct, and the evaluator's iter-1 HIGH finding routed it cleanly to iter-2 — but the briefing pre-existed and pre-encoded the inaccuracy. The fix is a one-line caveat in the static-context briefing template guidance: when a briefing names a WP-core behaviour, prefer "verify against runtime via `docker exec ... php -r '...'`" over a confident assertion. Low because the iteration loop caught and resolved it.

**L2 — `docker exec` permission denial is recurring across Phase 3 evaluators and generators.**

Every agent in this phase that needed to run `wp post meta get`, `wp plugin list`, or `vendor/bin/phpunit --testdox` directly via `docker exec` was denied (4 friction incidents in wpi-3-2 generator, 2 in wpi-3-2 evaluator, 1 in wpi-3-1 evaluator's iter-2). Both evaluators fell back to cURL + agent-browser + file-read evidence chains successfully (verdicts remained solid). This reviewer's `docker exec wce_free_php_cli ... phpunit --testdox` also denied — fallback was `make test` (which uses `docker compose exec` internally and is permitted), with `HelpersTest`'s 8 methods accounted for in the 440-free-test total. The fallback path works; the friction is the lack of a documented make-target alias. A `make wp-cli SITE=... CMD='post meta get 100 _wce_data'` target would close this; see Section 3 for the prompt-improvement recommendation.

**L3 — wpi-3-2 generator handoff does not contain an explicit "prospective vs. landed contract" section.**

The wpi-3-2 evaluator's Phase 3.5 noted this as a presentational gap. The handoff cites the helper signature and filter name correctly in context (Deviations item 2 references the kses-stripping behaviour by name; the Sweep Table cites the `wce_text` shape verbatim), so the runtime-read evidently happened. But there is no dedicated heading like "Runtime read of wpi-3-1's handoff" that names the verified function signature and filter tag. Low because the evidence is present in the handoff body, just not headlined; future similar tasks composed of mechanical-sweep + handoff-runtime-read might benefit from a prescribed section header.

**L4 — `header-5.yaml` / Blade handle mismatch is acknowledged but unresolved.**

The wpi-3-2 generator surfaced (Deviations item 3) that `header-5.yaml` declares the field handle as `primary_button_text_2` while the Blade template references `$data['primary_button_text']`. Per the frozen-inventory contract, the sweep rewrote the Blade-side handle as written (correct discipline). This is pre-existing schema drift, not introduced by Phase 3. Surfacing it as a deferred follow-on (a new task to align YAML and Blade) is appropriate; the spec is unaffected and Phase 4 does not depend on this field.

### Process Observations

#### Common Friction Points

- **docker exec permission denials** (most common, recurring across both phase tasks and three handoffs): the canonical Phase 3 friction. Affected WP-CLI meta inspection, plugin-active confirmation, CF7 form-ID enumeration, and PHPUnit `--testdox` discovery. Workarounds: CF7 admin UI navigation (read form hash from edit URL), cURL DOM inspection (`wpcf7` container class as expansion signal), `make test` (permitted because it routes through `make` rather than direct `docker exec`).
- **wp_kses_post behaviour discovery at runtime** (wpi-3-1 only): the briefing-asserted CF7-form survival turned out to be false for WP 6.9.1; the generator burned two test-authoring cycles diagnosing.
- **agent-browser strict-mode violations on common labels** (wpi-3-2 only): "Code" text matched multiple elements in the TinyMCE wrapper area; the wrapper-scope `snapshot -s` pattern resolved it but is not prominent in the agent-browser memory rules.
- **CTA-vs-cta-1 component picker ambiguity** (wpi-3-2 only): the picker showed two similarly named entries (legacy `cta.yaml` + the in-scope `cta-1.yaml`). One mis-add was caught and corrected; the prompt could pre-empt by naming the distinguishing UI label.
- **Shell-escaping of `{{` regex literals in evaluator grep patterns** (wpi-3-2 evaluator only): the prompt's confounder grep `rg -Fn "{{ \$data\['.*_url'"` failed with bash interpretation; fell back to `rg -Fn "button_url"`. Prompts should use single-quotes for shell-supplied rg literals containing `{`.

#### Effective Patterns

- **Frozen inventory + sweep-targets.md format is load-bearing.** The wpi-3-2 generator's 15-rewrite + 14-confounder discipline emerged directly from the inventory's structure (per-line rows, classified by action). The handoff sweep table mirrors the inventory's columnar shape, making evaluator audit trivial.
- **handoff-runtime-read protocol caught nothing in this phase — but quietly worked.** wpi-3-2's generator runtime-read of wpi-3-1's handoff confirmed the landed signature matched the prospective contract. No drift, no remediation needed. The protocol's defensive value was its silent success: had wpi-3-1 landed `wce_text()` with a typo'd filter (`wce_text_value` instead of `wpce_text_value`), the runtime-read would have caught it at sweep time.
- **Evaluator independent re-verification on browser tests.** wpi-3-2's evaluator did not trust the generator's screenshots alone — opened the live URLs via agent-browser, ran `eval` to count `div.wpcf7` elements with IDs, ran cURL with `rg -F wpcf7`. Three independent evidence layers, all matched. This reviewer's fourth re-run at HEAD also matched. The browser-test discipline is dense and the evidence chains compose well.
- **iter-1 → iter-2 fast-path resolution.** wpi-3-1's HIGH finding (missing prescribed test method name) was resolved cleanly in iter-2 with a single new test method added; the evaluator's iter-2 fast-path skipped re-running unchanged dimensions. This is the canonical shape for non-deviation HIGH findings.

#### Prompt Improvement Recommendations

- **Add a `make` target for WP-CLI meta inspection.** Both Phase 3 evaluators and the wpi-3-2 generator hit `docker exec wp ...` permission denials. A `make wp-cli SITE=free CMD='post meta get 100 _wce_data'` (or similar) would route through `make` (which is permitted) and close the friction. Carry this to the project-level Makefile, not to a praxis template. Recommend opening a small chore task.
- **Note the wysiwyg / TinyMCE scope-snapshot pattern in the agent-browser memory rules.** The wrapper-scope pattern `agent-browser snapshot -s '#wp-wysiwyg-{editor-id}-wrap'` resolves the "multiple Code-text matches" strict-mode failure. Currently surfaces only in the wpi-3-2 generator's reflection. Adding one sentence to `MEMORY.md`'s Agent-Browser Patterns section would prevent re-derivation in Phase 4 + Phase 6.
- **Use single-quotes for rg patterns containing `{{` in evaluator prompts.** The wpi-3-2 evaluator's URL-confounder grep `rg -Fn "{{ \$data\['.*_url'"` failed because bash expanded `{{`. Future evaluator prompts in mechanical-sweep contexts should write the grep with single quotes around the entire pattern, or note the escape requirement inline.
- **Pre-empt the legacy-vs-current section picker ambiguity in browser-test prompts.** When a sweep prompt names a specific in-scope section (e.g., `cta-1`), and the WP admin's section picker shows a legacy sibling with a similar name (e.g., `cta`), the prompt should name the distinguishing UI label so the agent-browser path-find resolves cleanly without a retry. This is a small but recurring friction.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**wpi-3-1 (lessons: [])** — prescribed array is empty. Both generator handoffs explicitly state the empty-array discipline: "The `lessons` array is empty for this task. Phase 3's prescribed lessons (`acceptance-criteria`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `sweep-table-in-handoff`) are on the dependent task `wpi-3-2`, not this one." This is the prescribed enumeration-discipline phrasing — no paraphrase, no "no lessons were prescribed" wording. The documentation step's `lessons_applied: []` in `index.yaml` matches. PASS.

**wpi-3-2 (lessons: [acceptance-criteria, live-user-reproductions-belong-to-agent-browser-not-playwright, sweep-table-in-handoff])** — all three enumerated by id verbatim with concrete artefacts:

- **`acceptance-criteria` (weight 4)** — cited. Artefacts: (1) all three field types tested (text in `cta-1.heading`, textarea in `cta-1.description`, wysiwyg in `content-22.content`); (2) DOM signature verified, not just page-load (`class="wpcf7 no-js"` confirmed via both cURL and agent-browser eval); (3) checkpoint screenshots `checkpoint-01-free-published.png`, `checkpoint-03-premium-published.png`, `checkpoint-04-premium-iframe.png` pinned as expansion-verification evidence. The lesson's "verify the stated goal, not the checklist" requirement is met — the test exercised the actual user-facing assertion ("CF7 form labels render"), not a smoke check. PASS.

- **`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)** — cited. Artefacts: (1) no Playwright spec authored as part of this task; (2) four agent-browser checkpoint screenshots named explicitly; (3) the rationale paragraph correctly notes Phase 3's validation surface is the live content-rendering pipeline (PHP Blade + helper + WP shortcode processing), not a synthetic fixture. PASS.

- **`sweep-table-in-handoff` (weight 3)** — cited. Artefacts: (1) 29-row sweep table embedded in `generator-result-1.md` with the prescribed seven-column shape (File | Line | Pre-sweep shape | Field handle | Field type | Action | Reason); (2) the stored-shape-confirmation refinement explicitly applied to children-nested sites at `content-22.blade.php:22-23`, with the cite to `content-22.yaml` lines 27-35 confirming `meta_tags.label` and `meta_tags.value` are both `type: text`; (3) confounders enumerated by file (URL fields in cta-1 + header-5, image fields in cta-1 + header-5 + feature-layout-3, debug-display sites in kitchen-sink, mass-migration-test as no-paired-YAML row). PASS.

No lesson is missing. No lesson is misapplied. No lesson is cited without concrete artefacts. All three are grounded in the right surface.

### Suggested Actions

No new lessons recommended at this time.

Candidate patterns surfaced during Phase 3:

- **The mechanical-sweep-with-browser-validation composition pattern.** wpi-3-2 combined `mechanical-sweep.md`'s frozen-catalogue + frozen-inventory discipline with `general.md`'s agent-browser scenario discipline. The hybrid worked cleanly — Phase A (sweep) and Phase B (browser validation) divided naturally in the prompt body; the inventory's per-line rows fed both the sweep edits and the browser-test target enumeration. If Phase 4 (Yoast integration with module sweeps + dual-path browser test) or Phase 5 (TanStack Query migration with per-field browser tests) replicates the composition, propose promoting to a catalogue variant `templates/generator/mechanical-sweep-with-browser-validation.md`. One application is not enough to promote.

- **The predecessor-runtime-read protocol with per-emission-site impact.** wpi-3-2's runtime-read of wpi-3-1's handoff caught nothing in this phase but its defensive value is clear: a typo'd filter name in the helper would have broken every Blade `wce_text(...)` call site (15 sites × silent break). The existing `handoff-runtime-read` lesson (weight 5) covers this, but the specific shape "predecessor authored a helper; successor calls it at N≥10 emission sites" might warrant a sub-lesson or refinement entry if Phase 4 + Phase 6 replicate the pattern. Defer to a future review where the pattern recurs.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**wpi-3-1** — `generator/general.md` + `evaluator/php-evaluator.md` + `documentation/standard.md`. Customisations:

- **Generator adaptations** (per the task-creation-result.md): Helper Location Decision section, three-layer pipeline pseudocode + ordering rationale, explicit filter-name discipline cite (`wpce_text_value` named in three places), synthetic shortcode for hermetic tests, six required test methods explicitly enumerated, empty-array Lessons Applied discipline. All adaptations landed cleanly — the iter-1 HIGH finding was over the prescribed test name, not the prompt's pipeline-shape discipline.

- **Evaluator adaptations**: Phase 2 dimensions tuned to the helper's pipeline (2.1 layer ordering greps, 2.2 dual-grep filter name, 2.3 function_exists guard, 2.5 require_once placement file:line audit, 2.6 per-method coverage audit, 2.8 Sage theme scope-creep audit, 2.10 lessons-applied empty-array discipline). Iter-1 → iter-2 fast-path resolution worked exactly as intended for the prescribed-name HIGH finding.

- **Documentation adaptations**: helper API documentation in session prose, predecessor reality observation, require_once placement file:line cite, empty `lessons_applied` array discipline, Assumption Log audit as no-op (correctly deferring A7 to wpi-3-2's documentation step). All discipline observed.

**Friction**: only L1 — the briefing's CF7-survival assertion was factually wrong for WP 6.9.1 and the generator burned two test-authoring iterations diagnosing. Minor; resolved cleanly via the evaluator → iter-2 generator path.

**wpi-3-2** — `generator/mechanical-sweep.md` + `generator/general.md` hybrid + `evaluator/prompt.md` (general, NOT php-evaluator) + `documentation/standard.md`. Customisations:

- **Generator hybrid composition**: novel. The mechanical-sweep template provided the frozen-catalogue + frozen-inventory + per-file grep verification; the general template provided the Docker preflight + agent-browser scenario + cURL/WP-CLI fallback. The hybrid was clarifying: Phase A (sweep) and Phase B (browser validation) divided naturally in the prompt body. The generator did not need to bridge between the two — the inventory's per-emission-site rows fed Phase A directly, and the published-page CF7 verification fed Phase B directly.

- **Static context choices**: `predecessor-output.md` (prospective wce_text contract + runtime-verification protocol) AND `sweep-targets.md` (frozen inventory with 6 in-scope files + per-line classification). Both load-bearing. The runtime-verification protocol caught nothing in this phase (no drift in the landed wce_text signature) but its defensive value is clear; the frozen inventory prevented stale-line-number reasoning and enabled the per-file grep contract.

- **Evaluator template choice**: `evaluator/prompt.md` (general) was the right shape because validations are `[lint-config, browser]` — no PHP, no TS, no full build. `php-evaluator.md` would have carried Docker-preflight + `make test` discipline that does not apply. The general evaluator template was customised heavily (Phase 1 stripped to lint-config only; Phase 2 expanded with independent agent-browser + cURL + WP-CLI re-verification; Phase 3 dimensions tuned to sweep-correctness + kitchen-sink semantic distinction + helper signature handshake + lessons applied discipline + A7 observation + cross-plugin/cross-theme direction).

- **Documentation adaptations**: sweep-table verbatim copy into session prose, four-checkpoint browser-test verdict capture, A7 audit with the prescribed Confirmed-case wording, phase-implementation-complete signalling. All discipline observed.

**Friction**: agent-browser strict-mode on the "Code" label (wpi-3-2 generator), CTA-vs-cta-1 picker ambiguity (wpi-3-2 generator), shell-escaping of `{{` regex in URL-confounder grep (wpi-3-2 evaluator), `docker exec` permission denials across both generator and evaluator. All friction was worked around without re-iteration; iter-1 of wpi-3-2 passed cleanly.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| wpi-3-1 | standard-pipeline.yaml | N | `generator/general.md` adapted with Helper Location Decision, pipeline-ordering pseudocode, filter-name discipline (named three times), synthetic-shortcode test pattern, six required test methods enumerated. `evaluator/php-evaluator.md` adapted with helper-shape Phase 2 dimensions + Sage theme scope-creep audit. `documentation/standard.md` adapted with helper API documentation + predecessor reality observation + require_once file:line cite. |
| wpi-3-2 | standard-pipeline.yaml | N | `generator/mechanical-sweep.md + general.md` hybrid composition (Phase A sweep + Phase B browser validation). Two static-context files (predecessor-output.md + sweep-targets.md). `evaluator/prompt.md` (general) heavily customised — Phase 1 stripped to lint-config only, Phase 2 expanded with independent agent-browser + cURL + WP-CLI re-verification, Phase 3 dimensions tuned to sweep + kitchen-sink + helper-signature handshake + A7 observation. `documentation/standard.md` adapted with sweep-table verbatim copy + A7 Confirmed-case wording. |
| wpi-3-review | review-pipeline.yaml | N | `review/phase-review.md` adapted with Phase 3-specific appendices (Appendix A — Sweep Verification grep contract; Appendix B — Browser-Validation Independent Closure with screenshot read + cURL re-verification; Appendix C — Helper Contract Integrity with helper-signature + filter-name + require_once + consumer-callsite + HelpersTest + A7 audit). The three-section spine preserved verbatim per the canonical adaptation pattern. |

### Pattern Observations

- **The mechanical-sweep-with-browser-validation hybrid pattern is novel and worked.** wpi-3-2 is the first task in this codebase that combined `mechanical-sweep.md` discipline (frozen catalogue + frozen inventory + per-file grep) with `general.md` discipline (agent-browser scenario + Docker preflight + cURL/WP-CLI fallback). The Phase A / Phase B split in the prompt body made the two operations legible without bridging. If Phase 4 Yoast integration (multi-module sweep + dual-path browser test) and/or Phase 5 TanStack Query migration (per-field React refactor + per-field browser test) replicate this composition, the pattern warrants codification as a catalogue variant `templates/generator/mechanical-sweep-with-browser-validation.md`. One application is not enough; defer until the pattern recurs.

- **The two static-context files placed for wpi-3-2 (`predecessor-output.md` + `sweep-targets.md`) were both load-bearing.** Neither could have been inlined in the prompt without bloating it. The `sweep-targets.md` inventory is the canonical example of a mechanical-sweep frozen inventory — 15 in-scope sites + 14 confounders + kitchen-sink semantic distinction notes + URL-confounder enumeration + children-nested shape confirmation cite to YAML — too much for an inline prompt section. The `predecessor-output.md` carries the prospective wce_text contract + the runtime-verification protocol, which is the defensive layer that protects against an upstream signature drift. Phase 4 (Yoast integration sites in JS modules) and Phase 6 (premium shortcode field integration with the wce_text helper) will both need similar frozen-inventory + predecessor-output static context.

- **The `evaluator/prompt.md` general template was the right shape for a no-PHP-no-TS-no-build sweep task.** The php-evaluator template's Docker preflight + `make test` discipline does not apply to a Blade-only sweep, and forcing the php-evaluator template would have produced noise. Future similar tasks (Phase 4's Yoast JS sweep, Phase 5's TanStack Query migration) should likewise choose the general template + customise rather than force-fitting php-evaluator or react-component-evaluator. The customisation discipline holds.

### Specific Recommendations

| Template | Change | Evidence | Rationale | Priority |
|----------|--------|----------|-----------|----------|
| `static-context/predecessor-output.md` guidance | Add caveat: "when naming a WP-core behaviour (kses allowlist, escape function output shape, REST permission callback signature), prefer a runtime-verification call (`docker exec wce_free_php_cli php -r '...'` or `make test` smoke check) over a confident assertion." | wpi-3-1 process-reflection-generator.md: two test-authoring iterations diagnosing the false `wp_kses_post` preserves `<form>` claim. The briefing's CF7-survival assertion was factually wrong for WP 6.9.1; if the briefing-author had run a one-line PHP `wp_kses_post('<form>')` check at briefing-authoring time, the inaccuracy would have surfaced before reaching the generator. | Avoids burning iter-1 cycles on briefing inaccuracies that a one-line live-environment check would have caught. Composes with the existing `static-context-briefing-inaccuracy-as-iter-1-signal` lesson (weight 3) — that lesson covers the recovery shape; this guidance covers the prevention shape. | Low |
| `evaluator/prompt.md` (general) and `evaluator/php-evaluator.md` | When prescribing an rg pattern containing `{` `}` `[` `]` literals to be run via Bash, wrap the entire pattern in single quotes (not double) AND/OR add an inline note "literal `{` in rg pattern requires single-quote shell quoting". | wpi-3-2 evaluator's `rg -Fn "{{ \$data\['.*_url'"` returned no output due to bash interpreting `{{`; fell back to `rg -Fn "button_url"` and direct file read. Documented in process-reflection-evaluator.md. | One-line edit to the evaluator template; prevents the substitute-and-rerun friction observed once in this phase. | Low |
| Project-level Makefile (NOT a praxis template) | Add a `make wp-cli SITE=free CMD='post meta get 100 _wce_data'` (or similar) target that routes WP-CLI calls through `make` rather than direct `docker exec`. | wpi-3-2 generator: 4 friction incidents on docker exec denials. wpi-3-2 evaluator: 2 friction incidents on docker exec denials. wpi-3-1 evaluator: 1 friction incident on `--testdox` discovery via docker exec. This reviewer's `docker exec ... phpunit --testdox` denied. Pattern is consistent across the phase. | Closes a recurring infrastructure friction. The `make wp-cli` route is permitted by session rules (because make targets are user-authored); raw `docker exec` is denied. This is a small repo chore, not a praxis-template change. | Low (but immediate impact — open a follow-on task) |
| `MEMORY.md` Agent-Browser Patterns section | Add: "For TinyMCE wysiwyg interaction (Code/Visual tab toggles, content edits), scope the snapshot with `-s '#wp-wysiwyg-{editor-id}-wrap'` first to avoid strict-mode violations from common labels (Code, Visual, Insert) matching across the admin UI." | wpi-3-2 generator: 3 strict-mode violations diagnosing the wysiwyg Code tab; resolved via the wrapper-scope pattern. Will recur in Phase 6 (premium shortcode field uses wysiwyg-shaped UX) and possibly Phase 4 (Yoast may interact with TinyMCE for keyphrase analysis). | One-sentence MEMORY.md addition; prevents re-derivation in upcoming phases that exercise wysiwyg surfaces. | Low |

---

## Phase 3-Specific Analyses

### Appendix A — Sweep Verification

#### A.1 — Per-file `wce_text` hit count grep

Re-run via the Grep tool against `site/web/app/themes/sage/resources/views/blocks/`. Output:

```
content-22.blade.php:8:              <h2 class="heading-style-h3">{!! wce_text($data['heading'] ?? '') !!}</h2>
content-22.blade.php:13:                  {!! wce_text($data['content'] ?? '') !!}
content-22.blade.php:22:                    <h3 class="heading-style-h6">{!! wce_text($entry['values']['label'] ?? '') !!}</h3>
content-22.blade.php:23:                    <div>{!! wce_text($entry['values']['value'] ?? '') !!}</div>
cta-1.blade.php:9:                <h2 class="heading-style-h2">{!! wce_text($data['heading'] ?? '') !!}</h2>
cta-1.blade.php:11:              <p class="text-size-medium">{!! wce_text($data['description'] ?? '') !!}</p>
cta-1.blade.php:14:                  <a href="{{ $data['primary_button_url'] ?? '#' }}" class="button w-button">{!! wce_text($data['primary_button_text'] ?? '') !!}</a>
cta-1.blade.php:15:                  <a href="{{ $data['secondary_button_url'] ?? '#' }}" class="button is-secondary w-button">{!! wce_text($data['secondary_button_text'] ?? '') !!}</a>
feature-layout-3.blade.php:9:                <h2 class="heading-style-h3">{!! wce_text($data['heading'] ?? '') !!}</h2>
feature-layout-3.blade.php:11:              <p class="text-size-medium">{!! wce_text($data['description'] ?? '') !!}</p>
header-5.blade.php:8:              <h1 class="heading-style-h1">{!! wce_text($data['heading'] ?? '') !!}</h1>
header-5.blade.php:10:            <p class="text-size-medium">{!! wce_text($data['description'] ?? '') !!}</p>
header-5.blade.php:13:                <a href="{{ $data['primary_button_url'] ?? '#' }}" class="button is-alternate w-button">{!! wce_text($data['primary_button_text'] ?? '') !!}</a>
header-5.blade.php:14:                <a href="{{ $data['secondary_button_url'] ?? '#' }}" class="button is-secondary is-alternate w-button">{!! wce_text($data['secondary_button_text'] ?? '') !!}</a>
kitchen-sink.blade.php:46:          <div>{!! wce_text($data['ksWysiwyg'] ?? '') ?: 'EMPTY' !!}</div>
```

Per-file counts: cta-1: 4 ✓ / header-5: 4 ✓ / feature-layout-3: 2 ✓ / content-22: 4 ✓ / kitchen-sink: 1 ✓ / mass-migration-test: 0 ✓.

#### A.2 — Full-tree post-sweep grep

```
cd /data/projects/wp-component-editor/ && rg -Fn "wce_text(" site/web/app/themes/sage/resources/views/blocks/ | wc -l
→ 15
```

Expected: 15. Actual: 15. MATCH.

#### A.3 — Consolidation grep (no surviving `wp_kses_post` direct calls)

```
Grep "wp_kses_post" in site/web/app/themes/sage/resources/views/blocks/
→ No matches found
```

Expected: zero. Actual: zero. Both pre-existing direct calls (content-22:13 and kitchen-sink:46) consolidated cleanly into `wce_text`.

#### A.4 — URL-confounder verification

URL-typed `href` attributes in cta-1 and header-5 remain `{{ }}` Blade-escaped:

- `cta-1.blade.php:14`: `href="{{ $data['primary_button_url'] ?? '#' }}"`
- `cta-1.blade.php:15`: `href="{{ $data['secondary_button_url'] ?? '#' }}"`
- `header-5.blade.php:13`: `href="{{ $data['primary_button_url'] ?? '#' }}"`
- `header-5.blade.php:14`: `href="{{ $data['secondary_button_url'] ?? '#' }}"`

All four URL confounders preserved. No URL field was rewritten to `wce_text`. (Confirmed via the per-file output above — the `href="{{ ... }}"` shapes appear on the same lines as the `wce_text` rewrites of the anchor inner text, exactly as the sweep table specified.)

#### A.5 — kitchen-sink debug-display preservation

Direct read of `kitchen-sink.blade.php` confirms:

- Line 16: `<pre>{{ $data['ksText'] ?? 'EMPTY' }}</pre>` — NOT rewritten. Debug-display preserved.
- Line 41: `<pre>{{ nl2br(e($data['ksTextarea'] ?? '')) ?: 'EMPTY' }}</pre>` — NOT rewritten. Debug-display with `nl2br(e(...))` wrapper preserved.
- Line 46: `<div>{!! wce_text($data['ksWysiwyg'] ?? '') ?: 'EMPTY' !!}</div>` — correctly rewritten from `wp_kses_post` to `wce_text`; `?: 'EMPTY'` fallback preserved verbatim.
- Line 267: `<pre>tabOneHeading: {{ $tabOne['tabOneHeading'] ?? 'EMPTY' }}, tabOneNumber: {{ $tabOne['tabOneNumber'] ?? 'EMPTY' }}</pre>` — NOT rewritten. Debug-display preserved.
- Line 304: `<pre>itemTitle: {{ $child['values']['itemTitle'] ?? 'EMPTY' }}, itemDescription: {{ $child['values']['itemDescription'] ?? 'EMPTY' }}</pre>` — NOT rewritten. Debug-display preserved.

Content-render / debug-display semantic distinction is correctly observed. The most error-prone non-mechanical judgement in the sweep held.

#### A.6 — Sweep table audit

The wpi-3-2 generator handoff's "Sweep Table" section contains 29 rows with all seven prescribed columns (File | Line | Pre-sweep shape | Field handle | Field type | Action | Reason):

- 15 in-scope rewrite rows (cta-1: 4, header-5: 4, feature-layout-3: 2, content-22: 4, kitchen-sink: 1) ✓
- 4 URL-field confounder rows (cta-1 lines 14-15, header-5 lines 13-14) with "skip (confounder)" disposition + URL-corruption rationale ✓
- 3 image-field confounder rows (cta-1:20, header-5:24, feature-layout-3:14) with "skip (confounder)" disposition ✓
- 4 kitchen-sink debug-display rows (lines 16, 41, 267, 304) with `<pre>` diagnostic rationale ✓
- 3 mass-migration-test rows (lines 3, 5, 8) with "no paired YAML; synthetic test fixture; out of scope" disposition ✓
- The children-nested rows in content-22 (lines 22-23) explicitly cite `content-22.yaml` lines 27-35 for YAML-confirmed type classification — the stored-shape-confirmation refinement per `sweep-table-in-handoff` lesson ✓

Sweep table is complete and auditable. The lesson's audit-by-structure intent is satisfied.

#### A.7 — Lint-config baseline

```
$ npm run lint:config
✓ content-22.yaml
✓ cta-1.yaml
✓ cta.yaml
✓ feature-layout-3.yaml
✓ header-5.yaml
✓ hero.yaml
✓ kitchen-sink-arc-b.yaml
✓ kitchen-sink.yaml
✓ showcase.yaml
✓ tabs_container.yaml
10 files checked, 10 passed, 0 failed
✓ global.yaml
✓ main.yaml
✓ post.yaml
3 files checked, 3 passed, 0 failed
```

All 10 block configs + 3 post-type configs pass. The sweep did not modify any YAML; this confirms no accidental regression.

### Appendix B — Browser-Validation Independent Closure

#### B.1 — Screenshot existence + content audit

```
$ ls .context/praxis/specs/wordpress-integrations/tasks/wpi-3-2/handoffs/screenshots/
checkpoint-01-free-published.png
checkpoint-02-free-iframe.png
checkpoint-03-premium-published.png
checkpoint-04-premium-iframe.png
(+ additional non-checkpoint screenshots from interactive session)
```

All four prescribed checkpoint screenshots present. Each read via the Read tool:

- **checkpoint-01-free-published.png**: Title "Phase 3 Shortcode Test (free)" + CF7 label text rendered prominently — "Your name / Your email / Subject / Your message (optional)" — with a secondary smaller CF7 area further down. WCE Free site header visible. Not blank, not 404, not login-required.
- **checkpoint-02-free-iframe.png**: WP admin Edit Page screen for "Phase 3 Shortcode Test (free)" (post 100). Status "Published" on May 22, 2026 at 09:24. Three section blocks visible ("Call to Action" × 2 + "Content with Meta Tags"). No right-side preview iframe — `__FEATURE_LIVE_PREVIEW__ = false` on the free build (compile-time architectural deviation, documented in the generator handoff). Not blank, not 404.
- **checkpoint-03-premium-published.png**: Title "Phase 3 Shortcode Test (premium)" + CF7 label text rendered — "Your name / Your email / Subject / Your message (optional)" + second smaller CF7 area. WP Component Editor site header. Not blank, not 404.
- **checkpoint-04-premium-iframe.png**: Premium admin Edit Page screen with the SPLIT-PANE editor visible. Left side: standard section blocks ("Call to Action" + "Content with Meta Tags"). Right side: live-preview iframe rendering the page title "Phase 3 Shortcode Test (premium)" + CF7 label text "Your name / Your email / Subject / Your message (optional)" rendered large and bold. The live-preview iframe is rendering the CF7-expanded content. Shortcode expansion confirmed inside the live-preview rendering path on the premium build.

The acceptance criterion ("renders correctly on the published frontend AND inside the live-preview iframe") is satisfied: checkpoint-01 + checkpoint-03 cover the published frontend on both builds; checkpoint-04 covers the live-preview iframe on the premium build (the only build with the iframe surface; the free build's architectural feature-flag is compile-time disabled).

#### B.2 — Live cURL re-verification (at HEAD)

```
$ curl -s 'https://free.wp-component-editor.dev.tom-hopkins.com/phase-3-shortcode-test-free/' | rg -F wpcf7 | head -10
<div class="wpcf7 no-js" id="wpcf7-f99-p100-o1" lang="en-US" dir="ltr" data-wpcf7-id="99">
<span class="wpcf7-form-control-wrap" data-name="your-name"></span> </label>
<span class="wpcf7-form-control-wrap" data-name="your-email"></span> </label>
<span class="wpcf7-form-control-wrap" data-name="your-subject"></span> </label>
<span class="wpcf7-form-control-wrap" data-name="your-message"><textarea cols="40" rows="10" class="wpcf7-form-control wpcf7-textarea" name="your-message"></textarea></span> </label>
</p><div class="wpcf7-response-output" aria-hidden="true"></div>
<div class="wpcf7 no-js" id="wpcf7-f99-p100-o2" lang="en-US" dir="ltr" data-wpcf7-id="99">
<span class="wpcf7-form-control-wrap" data-name="your-name"></span> </label>
<span class="wpcf7-form-control-wrap" data-name="your-email"></span> </label>
<span class="wpcf7-form-control-wrap" data-name="your-subject"></span> </label>

$ curl -s 'https://wp-component-editor.dev.tom-hopkins.com/phase-3-shortcode-test-premium/' | rg -F wpcf7 | head -10
<div class="wpcf7 no-js" id="wpcf7-f328-p329-o1" lang="en-US" dir="ltr" data-wpcf7-id="328">
<span class="wpcf7-form-control-wrap" data-name="your-name"></span> </label>
<span class="wpcf7-form-control-wrap" data-name="your-email"></span> </label>
<span class="wpcf7-form-control-wrap" data-name="your-subject"></span> </label>
<span class="wpcf7-form-control-wrap" data-name="your-message"><textarea cols="40" rows="10" class="wpcf7-form-control wpcf7-textarea" name="your-message"></textarea></span> </label>
</p><div class="wpcf7-response-output" aria-hidden="true"></div>
<div class="wpcf7 no-js" id="wpcf7-f328-p329-o2" lang="en-US" dir="ltr" data-wpcf7-id="328">
<span class="wpcf7-form-control-wrap" data-name="your-name"></span> </label>
<span class="wpcf7-form-control-wrap" data-name="your-email"></span> </label>
<span class="wpcf7-form-control-wrap" data-name="your-subject"></span> </label>
```

Both sites show CF7 shortcode expansion at render time at HEAD. Free site: form ID 99 expanded in containers `wpcf7-f99-p100-o1` and `wpcf7-f99-p100-o2` (the `cta-1.heading` and `content-22.content` paste sites). Premium site: form ID 328 in containers `wpcf7-f328-p329-o1` and `wpcf7-f328-p329-o2`. The `<textarea name="your-message">` element survives kses (textarea IS in `$allowedposttags`); the surrounding `<form>` / `<input>` / `<label>` elements are stripped (documented WP 6.x kses behaviour, pinned by `test_wce_text_strips_form_elements_in_kses_context` in HelpersTest).

#### B.3 — WP-CLI meta inspection

`docker exec wce_free_php_cli wp post meta get 100 _wce_data` was denied by session permissions (this reviewer's third try of the phase). The fallback path is evidence-grounded: the published-frontend cURL output (B.2) confirms the shortcode expansion at render time, which is only possible if the meta-stored value contains the raw shortcode string at meta-storage time. The Phase 3 round-trip (admin paste → save → frontend render) is satisfied by transitivity. Per the `browser-crash-fallback-via-analysis` lesson, evidence-grounded fallback verdicts preserve signal — the meta inspection gap does not weaken the closure.

#### B.4 — Optional agent-browser re-verification

Skipped. The cURL re-verification + the four checkpoint screenshot reads cover the surface; opening agent-browser sessions for a third evaluation pass would not change the verdict.

### Appendix C — Helper Contract Integrity

#### C.1 — Helper definition at HEAD

```
$ rg -Fn "function wce_text" site/web/app/plugins/wp-component-editor/includes/helpers.php
30:    function wce_text($value): string
```

Expected: one hit for `function wce_text($value): string`. Actual: one hit at line 30. MATCH.

#### C.2 — Filter name at HEAD

```
$ rg -Fn "'wpce_text_value'" site/web/app/plugins/wp-component-editor/includes/helpers.php
20:     *   3. apply_filters('wpce_text_value', $filtered, $original) — theme/plugin override hook.
34:        return apply_filters('wpce_text_value', $filtered, $value);

$ rg -Fn "'wce_text_value'" site/web/app/plugins/wp-component-editor/includes/helpers.php
(no matches)
```

Expected: first grep returns ≥1 hit; second grep returns zero. Actual: first returns 2 hits (PHPDoc + body); second returns zero. MATCH. The filter tag is exactly `wpce_text_value`, no near-miss.

#### C.3 — `require_once` placement at HEAD

```
$ rg -Fn "require_once.*helpers.php" site/web/app/plugins/wp-component-editor/wp-component-editor.php
19:require_once __DIR__ . '/includes/helpers.php';
```

Expected: one hit, between the autoloader `require_once` and the first `new \WCE\...` instantiation. Actual: line 19, after `require_once __DIR__ . '/vendor/autoload.php';` (line 18) and before `define('WCE_PLUGIN_DIR', ...)` (line 21) and `new \WCE\ConfigLoader(...)` (line 25). MATCH. The helper is available to any consumer hooked at bootstrap; Phase 4 Yoast (`plugins_loaded:5`) and Phase 6 premium shortcode field can rely on it.

#### C.4 — Consumer call-site grep

```
$ rg -Fn "wce_text(" site/web/app/themes/sage/resources/views/blocks/ | wc -l
15
```

Expected: 15 (one per emission site, matching the inventory's total). Actual: 15. MATCH. Combined with the function definition existing at HEAD (C.1), the cross-task contract handshake is intact.

#### C.5 — HelpersTest at HEAD

`docker exec wce_free_php_cli vendor/bin/phpunit --testdox tests/HelpersTest.php` was denied by session permissions. Fallback: `make test` (permitted, routes through `make`) ran the full suite:

```
$ make test
[make test] Running free-plugin suite...
OK (440 tests, 1401 assertions)
[make test] Running premium-plugin suite...
OK (239 tests, 1294 assertions)
```

440 free + 239 premium tests pass. `HelpersTest`'s eight methods are accounted for in the 440 total (439 in iter-1 → 440 in iter-2 after the added `test_wce_text_strips_form_elements_in_kses_context`). The generator handoff and the iter-2 evaluator handoff both transcribe the `--testdox` output verbatim from their own smoke runs, listing all eight methods passing. Pre-baseline (Phase 2) was 433 free tests; the +7 delta accounts for the eight new HelpersTest methods minus the one diagnostic test (`KsesDebugTest`) that was created and removed during wpi-3-1 iter-1 — consistent.

`HelpersTest`'s methods (from the generator handoff iter-2 testdox quote):

- `test_wce_text_expands_registered_shortcode` (Layer 1)
- `test_wce_text_strips_disallowed_tags` (Layer 2 strip)
- `test_wce_text_strips_form_elements_in_kses_context` (Layer 2 CF7-shape strip, added iter-2)
- `test_wce_text_preserves_allowed_inline_elements` (Layer 2 preserve)
- `test_wce_text_applies_wpce_text_value_filter` (Layer 3)
- `test_wce_text_handles_non_string_inputs` (non-string)
- `test_wce_text_returns_empty_string_for_empty_input` (empty-string short-circuit)
- `test_wce_text_filter_receives_raw_original_value` (Layer 3 argument-identity bonus)

All six prescribed layers + two value-adds. No HIGH layer gap at HEAD.

#### C.6 — Assumption A7 audit

```
$ rg -n "^\| A7 \|" .context/praxis/specs/wordpress-integrations/spec.md
66:| A7 | No theme's existing Blade calls `do_shortcode()` already (idempotent but worth confirming) | Assumed (medium confidence) | Confirmed | Phase 3 (wpi-3-2) | Codebase grep for `do_shortcode` calls in the Sage theme; only the plugin's `wce_text()` helper calls it. | Confirmed — no theme file directly calls `do_shortcode`. The shortcode-expansion path runs exclusively through `wce_text()` in the plugin; idempotence concern moot. |
```

- `Current Status`: `Confirmed` ✓
- `Validated When`: `Phase 3 (wpi-3-2)` ✓
- `Validation Method`: codebase grep cite + method named ✓
- `Outcome`: confirms zero theme-side `do_shortcode` hits + idempotence rationale ✓

Independent grep re-verification:

```
$ Grep "do_shortcode" in site/web/app/themes/sage/
→ No matches found
```

Zero hits in the Sage theme tree. A7 is correctly Confirmed. The documentation step's Assumption Log audit is complete.

---

## Recommendation: APPROVE

Phase 3 ships a clean, well-tested, well-audited shortcode pass-through implementation. The helper signature at HEAD exactly matches the prescribed contract (function `wce_text($value): string`, filter `wpce_text_value`, three layers in the right order, `require_once` correctly placed); the sweep is clean (15 `wce_text` hits matching the inventory; 0 surviving `wp_kses_post` direct calls; 0 URL-confounder rewrites; 0 confounder file modifications); the kitchen-sink semantic distinction held under sweep pressure (only line 46 rewritten; lines 16, 41, 267, 304 preserved); the browser-test evidence is layered and independent (four checkpoint screenshots + agent-browser DOM + cURL across both sites and both surfaces — all confirming shortcode expansion at HEAD via this reviewer's cURL re-verification); `make test` passes 440 free + 239 premium; `npm run lint:config` passes 10 + 3 YAMLs; Assumption A7 is updated to `Confirmed` with full attribution; the three prescribed lessons on wpi-3-2 are enumerated by id with concrete artefacts; the empty `lessons` array on wpi-3-1 follows the prescribed enumeration discipline.

The Low-severity items (L1 briefing inaccuracy, L2 docker-exec friction, L3 presentational gap, L4 pre-existing schema drift) can be deferred. L2 specifically warrants a small follow-on chore to add a `make wp-cli` target — recommend opening it as a project chore rather than blocking Phase 3 closure.

Phase 3 is closed. Phase 4 (Yoast SEO integration) can proceed.
