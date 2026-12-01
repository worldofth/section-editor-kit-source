# Review Result — wpi-3-review (Phase 3 review)

## Verdict

```yaml
verdict: APPROVE
iteration: 1
review_target: phase-3 (wordpress-integrations)
phase_implementation_tasks: [wpi-3-1, wpi-3-2]
report_file: .context/praxis/specs/wordpress-integrations/reviews/phase-3-review.md
```

## Summary

Phase 3 of `wordpress-integrations` (Shortcode pass-through in text-typed fields) is APPROVED. Both implementation tasks (`wpi-3-1`, `wpi-3-2`) passed; both deliverables are at HEAD; the spec's Phase 3 acceptance criterion is satisfied with independent re-verification.

The formal three-section report (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) plus three Phase 3-specific appendices (A — Sweep Verification / B — Browser-Validation Independent Closure / C — Helper Contract Integrity) is saved at `.context/praxis/specs/wordpress-integrations/reviews/phase-3-review.md`.

This handoff carries the executive summary, verdict, and findings list. The formal report is the audit-grade artefact.

## Findings (no Critical / High / Medium)

### Critical

None.

### High

None.

### Medium

None.

### Low

- **L1 — `predecessor-output.md` briefing inaccuracy** (wpi-3-1): the briefing asserted that `wp_kses_post` preserves CF7's `<form>` / `<input>` HTML; WP 6.9.1 strips both. Caught and resolved via the evaluator → iter-2 generator path (added `test_wce_text_strips_form_elements_in_kses_context` pinning the actual WP 6.x kses behaviour as the contract). Briefing template-level: prefer runtime-verification over confident WP-core behaviour assertions.
- **L2 — `docker exec` permission denials recurring across Phase 3** (wpi-3-1 evaluator, wpi-3-2 generator + evaluator, this review): every agent that needed direct `docker exec ... wp post meta get` / `wp plugin list` / `vendor/bin/phpunit --testdox` was denied. Fallback chains (cURL DOM inspection, agent-browser snapshot, `make test`) preserved signal but added friction. Recommend a project-level `make wp-cli SITE=... CMD='...'` target.
- **L3 — wpi-3-2 generator handoff lacks an explicit "runtime read" section header** (evaluator's Phase 3.5 note): runtime-read evidence is present in the handoff body (Deviations item 2, Sweep Table verbatim `wce_text` shape), but no dedicated heading names the verified function signature + filter tag. Presentational gap, not substantive.
- **L4 — `header-5.yaml` / Blade handle mismatch** (pre-existing, wpi-3-2 Deviations item 3): YAML declares `primary_button_text_2`; Blade references `primary_button_text`. Pre-existing schema drift, not introduced by Phase 3. Sweep correctly rewrote the Blade-side handle as written per the frozen-inventory contract. Deferrable follow-on.

## Validation Results (independent re-runs at HEAD)

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | no TypeScript change in Phase 3 |
| Lint | N/A | no TypeScript change in Phase 3 |
| Tests (Vitest) | N/A | no TS source change |
| Build | N/A | no JS source change |
| PHP-test (`make test`) | PASS | 440 free + 239 premium tests, 0 failures |
| Lint-config (`npm run lint:config`) | PASS | 10 block configs + 3 post-type configs all pass |
| Sweep verification (`rg -Fn "wce_text"`) | PASS | 15 hits across 5 files (4/4/2/4/1), 0 confounder rewrites, 0 surviving `wp_kses_post` direct calls |
| Browser (cURL re-verification at HEAD) | PASS | `wpcf7-f99-p100-o1/o2` containers on free site; `wpcf7-f328-p329-o1/o2` containers on premium site; CF7 expansion live |
| Browser (4 screenshot existence + content audit) | PASS | All four checkpoint PNGs present, none blank/404/login |
| Helper signature integrity | PASS | `wce_text($value): string` at HEAD; filter `wpce_text_value` exact; `require_once` between autoloader and class instantiation |
| Assumption A7 audit | PASS | Confirmed in spec.md row 66 with `Phase 3 (wpi-3-2)` attribution + grep-evidence outcome |
| Lessons applied discipline | PASS | All three lessons on wpi-3-2 enumerated by id with concrete artefacts; empty array on wpi-3-1 stated explicitly |

## Sweep Inventory Reconciliation

| File | Expected `wce_text` hits | Actual at HEAD | Verdict |
|------|--------------------------|----------------|---------|
| `cta-1.blade.php` | 4 | 4 | MATCH |
| `header-5.blade.php` | 4 | 4 | MATCH |
| `feature-layout-3.blade.php` | 2 | 2 | MATCH |
| `content-22.blade.php` | 4 | 4 | MATCH |
| `kitchen-sink.blade.php` | 1 | 1 | MATCH |
| `mass-migration-test.blade.php` | 0 | 0 | MATCH (confounder preserved) |
| **Full-tree total** | **15** | **15** | **MATCH** |
| `wp_kses_post` direct calls | 0 | 0 | MATCH (both pre-existing calls consolidated) |
| `do_shortcode` calls in `site/web/app/themes/sage/` | 0 | 0 | A7 Confirmed |
| `WCEPro` imports in Sage blocks | 0 | 0 | Cross-plugin direction clean |

## kitchen-sink Semantic Distinction (re-verified)

| Line | Pre-state | Post-state | Verdict |
|------|-----------|------------|---------|
| 16 | `<pre>{{ $data['ksText'] ?? 'EMPTY' }}</pre>` | unchanged | PRESERVED (debug-display) |
| 41 | `<pre>{{ nl2br(e($data['ksTextarea'] ?? '')) ?: 'EMPTY' }}</pre>` | unchanged | PRESERVED (debug-display) |
| 46 | `<div>{!! wp_kses_post($data['ksWysiwyg'] ?? '') ?: 'EMPTY' !!}</div>` | `<div>{!! wce_text($data['ksWysiwyg'] ?? '') ?: 'EMPTY' !!}</div>` | REWRITTEN (content-render consolidation) |
| 267 | `<pre>tabOneHeading: {{ ... }}, ...</pre>` | unchanged | PRESERVED (debug-display) |
| 304 | `<pre>itemTitle: {{ ... }}, itemDescription: {{ ... }}</pre>` | unchanged | PRESERVED (debug-display) |

The content-render vs debug-display distinction (the most error-prone non-mechanical judgement in the sweep) held cleanly.

## Lessons Verification (wpi-3-2)

| Lesson | Cited verbatim by id | Concrete artefacts | Status |
|--------|----------------------|---------------------|--------|
| `acceptance-criteria` (weight 4) | yes | All 3 field types tested; `wpcf7` DOM signature verified (cURL + agent-browser eval); 4 checkpoint screenshots pinned | APPLIED |
| `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) | yes | No Playwright spec authored; 4 agent-browser checkpoints against live docker sites | APPLIED |
| `sweep-table-in-handoff` (weight 3) | yes | 29-row sweep table with 7 prescribed columns; stored-shape-confirmation refinement applied at `content-22.blade.php:22-23` citing `content-22.yaml:27-35` | APPLIED |

wpi-3-1's `lessons: []` is explicitly stated in both iter-1 and iter-2 generator handoffs per the empty-array enumeration discipline. PASS.

## Browser Closure Evidence (this review's independent re-runs at HEAD)

```
$ curl -s 'https://free.wp-component-editor.dev.tom-hopkins.com/phase-3-shortcode-test-free/' | rg -F wpcf7 | head -5
<div class="wpcf7 no-js" id="wpcf7-f99-p100-o1" lang="en-US" dir="ltr" data-wpcf7-id="99">
<span class="wpcf7-form-control-wrap" data-name="your-name"></span> </label>
<span class="wpcf7-form-control-wrap" data-name="your-email"></span> </label>
<span class="wpcf7-form-control-wrap" data-name="your-subject"></span> </label>
<span class="wpcf7-form-control-wrap" data-name="your-message"><textarea cols="40" rows="10" class="wpcf7-form-control wpcf7-textarea" name="your-message"></textarea></span> </label>

$ curl -s 'https://wp-component-editor.dev.tom-hopkins.com/phase-3-shortcode-test-premium/' | rg -F wpcf7 | head -5
<div class="wpcf7 no-js" id="wpcf7-f328-p329-o1" lang="en-US" dir="ltr" data-wpcf7-id="328">
<span class="wpcf7-form-control-wrap" data-name="your-name"></span> </label>
<span class="wpcf7-form-control-wrap" data-name="your-email"></span> </label>
<span class="wpcf7-form-control-wrap" data-name="your-subject"></span> </label>
<span class="wpcf7-form-control-wrap" data-name="your-message"><textarea cols="40" rows="10" class="wpcf7-form-control wpcf7-textarea" name="your-message"></textarea></span> </label>
```

CF7 expansion live on both sites at HEAD. Forms ID 99 (free, post 100) and 328 (premium, post 329) both expand correctly via the `wce_text()` → `do_shortcode()` pipeline. The `<textarea name="your-message">` element survives kses (textarea IS in `$allowedposttags`); the surrounding `<form>` / `<input>` / `<label>` elements are stripped (documented WP 6.x kses behaviour, pinned by `test_wce_text_strips_form_elements_in_kses_context`).

Screenshots existence + content audit:

- `checkpoint-01-free-published.png`: CF7 label text rendered on free published frontend
- `checkpoint-02-free-iframe.png`: admin editor state (no live-preview iframe on free build per compile-time feature flag — documented deviation)
- `checkpoint-03-premium-published.png`: CF7 label text rendered on premium published frontend
- `checkpoint-04-premium-iframe.png`: CF7 label text rendered inside premium split-pane live-preview iframe

All four present, none blank, none 404, all show CF7 form labels (the expected shortcode-expansion signal under WP 6.x kses).

## Helper Contract Integrity (re-verified at HEAD)

```
$ rg -Fn "function wce_text" site/web/app/plugins/wp-component-editor/includes/helpers.php
30:    function wce_text($value): string

$ rg -Fn "'wpce_text_value'" site/web/app/plugins/wp-component-editor/includes/helpers.php
20:     *   3. apply_filters('wpce_text_value', $filtered, $original) — theme/plugin override hook.
34:        return apply_filters('wpce_text_value', $filtered, $value);

$ rg -Fn "'wce_text_value'" site/web/app/plugins/wp-component-editor/includes/helpers.php
(no matches)

$ rg -Fn "require_once.*helpers.php" site/web/app/plugins/wp-component-editor/wp-component-editor.php
19:require_once __DIR__ . '/includes/helpers.php';

$ rg -Fn "wce_text(" site/web/app/themes/sage/resources/views/blocks/ | wc -l
15
```

- Helper function defined: ✓ at line 30 with prescribed signature
- Filter tag exact (`wpce_text_value`, not `wce_text_value`): ✓ (2 hits + 0 hits)
- `require_once` between autoloader (line 18) and `define()` (line 21) / class instantiation (line 25): ✓ at line 19
- Consumer call-sites match inventory total: ✓ 15

The cross-task contract handshake is intact. Helper definition and consumer call sites align byte-identically at HEAD.

## Assumption Log Audit

A7 row updated correctly:

```
| A7 | No theme's existing Blade calls `do_shortcode()` already (idempotent but worth confirming) | Assumed (medium confidence) | Confirmed | Phase 3 (wpi-3-2) | Codebase grep for `do_shortcode` calls in the Sage theme; only the plugin's `wce_text()` helper calls it. | Confirmed — no theme file directly calls `do_shortcode`. The shortcode-expansion path runs exclusively through `wce_text()` in the plugin; idempotence concern moot. |
```

All seven columns populated; status `Confirmed`; validation method + outcome cite codebase evidence. Phase reviewer-independent grep re-verifies zero `do_shortcode` hits in `site/web/app/themes/sage/`.

## Prompt-Improvement Recommendations (Section 3 of formal report — summary)

| Template / file | Change | Priority |
|-----------------|--------|----------|
| `static-context/predecessor-output.md` guidance | When asserting WP-core behaviour (kses allowlist, escape output shape), prefer runtime-verification (`docker exec wce_free_php_cli php -r '...'` or smoke test) over confident assertion | Low |
| `evaluator/prompt.md` + `evaluator/php-evaluator.md` | Wrap rg patterns containing `{` `}` `[` `]` in single quotes for Bash; add inline note when prescribed via prompt body | Low |
| Project Makefile (NOT praxis template) | Add `make wp-cli SITE=... CMD='...'` target routing through `make` to close `docker exec` permission-denial friction | Low (immediate-value — open follow-on task) |
| `MEMORY.md` Agent-Browser Patterns section | Note the wysiwyg / TinyMCE wrapper-scope `snapshot -s '#wp-wysiwyg-{editor-id}-wrap'` pattern | Low |

No new lessons recommended at this time. The mechanical-sweep-with-browser-validation hybrid composition is a candidate for catalogue codification if Phase 4 (Yoast) or Phase 5 (TanStack Query) replicates the pattern; defer until the pattern recurs.

## Tasks Index Status Direction

- `wpi-3-1`: status `passed` (no change)
- `wpi-3-2`: status `passed` (no change)
- `wpi-3-review`: should be flipped to `status: passed` by the documentation step following this review

Phase 3 implementation closure: complete. Phase 4 (Yoast SEO integration) can proceed; both `wpi-4-1` and `wpi-4-2` depend on `wpi-3-1` (helper) but neither requires this review's pass before dispatch — the review-pass is a phase-completion gate, not a task-blocker.

## Recommendation

**APPROVE** — Phase 3 is closed. No remediation required. Low-severity findings (L1–L4) are deferrable; L2 (docker-exec friction) warrants a small project-level Makefile chore but does not block phase closure.

The phase ships a clean helper + clean sweep + clean browser-test evidence + clean assumption-log audit + clean lessons-applied discipline. The cross-task contract handshake between wpi-3-1's helper and wpi-3-2's 15 emission sites is intact; the kitchen-sink semantic distinction held under sweep pressure; the browser-test evidence is layered (generator screenshots + evaluator independent agent-browser + this reviewer's independent cURL re-verification at HEAD).
