## Session 9 - 2026-05-22T10:15:00Z

### Task: wpi-3-review - Phase 3 review — Shortcode pass-through in text-typed fields
**Status**: passed
**Review Type**: Phase review (APPROVE)

### Summary

Phase 3 of `wordpress-integrations` (Shortcode pass-through in text-typed fields) completed review with a verdict of **APPROVE**. Both implementation tasks (`wpi-3-1`, `wpi-3-2`) passed; all deliverables are at HEAD. The review included independent re-verification via three Phase 3-specific appendices: Sweep Verification (15 `wce_text()` call sites confirmed across 5 Blade templates), Browser-Validation Independent Closure (CF7 form expansion re-verified on both Docker sites via cURL + agent-browser screenshots), and Helper Contract Integrity (function signature, filter tag, and require_once placement confirmed at HEAD). Phase 3 implementation closure is complete.

### Review Findings

No Critical, High, or Medium findings. Four Low findings identified:

- **L1 — `predecessor-output.md` briefing inaccuracy** (wpi-3-1): The briefing asserted that `wp_kses_post` preserves CF7's `<form>` and `<input>` elements. In WP 6.9.1, both are stripped. Caught and resolved by the wpi-3-1 evaluator → iter-2 generator path (added `test_wce_text_strips_form_elements_in_kses_context` pinning the actual WP 6.x kses behaviour). Template-level recommendation: prefer runtime-verification over confident WP-core behaviour assertions when authoring briefings.

- **L2 — `docker exec` permission denials recurring across Phase 3** (spanning wpi-3-1 evaluator, wpi-3-2 generator/evaluator, and this review): Every agent that needed direct `docker exec ... wp post meta get` / `wp plugin list` / `vendor/bin/phpunit` faced denials. Fallback chains (cURL DOM inspection, agent-browser snapshot, `make test`) preserved signal but added friction. Recommendation: add a project-level `make wp-cli SITE=... CMD='...'` target to close this friction.

- **L3 — wpi-3-2 generator handoff lacks explicit "runtime read" section header** (evaluator's Phase 3.5 note): Runtime-read evidence is present in the handoff body (Deviations item 2, Sweep Table verbatim `wce_text` shape), but no dedicated heading names the verified function signature and filter tag. Presentational gap, not substantive.

- **L4 — `header-5.yaml` / Blade handle mismatch** (pre-existing): YAML declares `primary_button_text_2`; Blade references `primary_button_text`. Pre-existing schema drift, not introduced by Phase 3. Sweep correctly rewrote the Blade-side handle per the frozen-inventory contract. Deferrable follow-on.

### Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| PHP-test (`make test`) | PASS | 440 free + 239 premium tests, 0 failures |
| Lint-config (`npm run lint:config`) | PASS | 10 block configs + 3 post-type configs all pass |
| Sweep verification (`rg -Fn "wce_text"`) | PASS | 15 hits across 5 files (4/4/2/4/1), 0 confounder rewrites, 0 surviving `wp_kses_post` direct calls |
| Browser (cURL re-verification at HEAD) | PASS | `wpcf7-f99-p100-o1/o2` containers on free site; `wpcf7-f328-p329-o1/o2` containers on premium site; CF7 expansion live |
| Browser (4 screenshot audit) | PASS | All four checkpoint PNGs present, none blank/404/login; CF7 labels visible |
| Helper signature integrity | PASS | `wce_text($value): string` at HEAD; filter `wpce_text_value` exact; `require_once` between autoloader and class instantiation |
| Assumption A7 audit | PASS | Confirmed in spec.md row 66 with `Phase 3 (wpi-3-2)` attribution + grep-evidence outcome |

### Sweep Inventory Reconciliation

| File | Expected `wce_text` hits | Actual at HEAD | Verdict |
|------|--------------------------|----------------|---------|
| `cta-1.blade.php` | 4 | 4 | MATCH |
| `header-5.blade.php` | 4 | 4 | MATCH |
| `feature-layout-3.blade.php` | 2 | 2 | MATCH |
| `content-22.blade.php` | 4 | 4 | MATCH |
| `kitchen-sink.blade.php` | 1 | 1 | MATCH |
| `mass-migration-test.blade.php` | 0 | 0 | MATCH (confounder preserved) |
| **Full-tree total** | **15** | **15** | **MATCH** |

The kitchen-sink semantic distinction (content-render vs debug-display) held cleanly under sweep pressure: debug-display lines (plain `<pre>` wraps) remained escaped; the single content-render line (`ksWysiwyg`) was rewritten from `wp_kses_post()` to `wce_text()`.

### Human Decisions

The human approved all review recommendations:

**Decision 1: Code Findings** — APPROVE. No Critical/High/Medium findings. All four Low findings (L1–L4) are deferrable to spec closure (`wpi-review-full`) or are pre-existing inventory items handled correctly by the frozen-inventory contract.

**Decision 2: Lessons** — No lesson recommendations proceeding. The reviewer did not recommend new lessons; the existing `handoff-runtime-read` (weight 5) already covers the cross-task contract handshake pattern.

**Decision 3: Template Catalogue** — Four template/file recommendations approved:
- T1: Approve `static-context/predecessor-output.md` guidance to prefer runtime-verification over confident assertion when claiming WP-core behaviour.
- T2: Approve `evaluator/prompt.md` + `evaluator/php-evaluator.md` wrap rg patterns containing `{}[]` in single quotes for Bash safety.
- T3: Approve Project Makefile (not a praxis template) add `make wp-cli SITE=... CMD='...'` target to close docker exec permission-denial friction.
- T4: Approve `MEMORY.md` Agent-Browser Patterns section note wysiwyg / TinyMCE wrapper-scope `snapshot -s '#wp-wysiwyg-{editor-id}-wrap'` pattern.

The mechanical-sweep + browser-validation hybrid composition is deferred for catalogue codification; codify only if Phase 4 (Yoast) or Phase 5 (TanStack Query) replicates the pattern.

### Remediation Applied

The review-fix step applied all four template/file recommendations (no code changes, Decision 1 = APPROVE):

- **T1** (predecessor-output.md guidance): Appended new subsection "WP-core behaviour assertions: prefer runtime-verification over confident claim" immediately after the VERIFY-AT-RUNTIME counter-example paragraph in `.context/praxis/templates/generator/predecessor-output.md`. Names failure mode (WP-core behaviour drifts across major versions; `<form>` / `<input>` stripping in WP 5.0.1+), prescribes one-line `docker exec` runtime-verification call at briefing-authoring time, notes composition with existing lesson. Cites wpi-3-1 L1 as originating finding.

- **T2** (evaluator rg single-quote guidance): Inserted new blockquote "> **Shell quoting for `{` `}` `[` `]` in rg patterns**:" in both canonical evaluator prompt files:
  - `.context/praxis/templates/evaluator/prompt.md` — inserted in Search-Tool Discipline section between Literal-brace search note and PCRE look-ahead note.
  - `.context/praxis/templates/evaluator/php-evaluator.md` — same blockquote inserted in parallel location.
  
  Each blockquote states the single-quote requirement (Bash brace-expansion interprets `{{` and `${...}` inside double quotes), gives correct (`'{{ $data['`) and wrong (`"{{ \$data\["`) examples, instructs prompt-authors to name the requirement inline when prescribing patterns.

- **T3** (Project Makefile `wp-cli` target): Added new `wp-cli` target immediately after the existing `wp` target in `Makefile` (repo root). Requires `CMD='...'` variable (errors with usage hint if missing), routes through `cd $(COMPOSE_DIR) && docker compose exec -T -w /var/www/html php-cli wp $(CMD) --allow-root`, honours `SITE` variable through existing `$(COMPOSE_DIR)` parameterisation. Uses `CMD` variable instead of `MAKECMDGOALS` so multi-word commands with quoted args survive intact. Usage example: `make wp-cli SITE=free CMD='post meta get 100 _wce_data'`.

- **T4** (MEMORY.md Agent-Browser Patterns): Appended new bullet to the existing `## Agent-Browser Patterns` section (inline in MEMORY.md, lines 18–22 pre-edit, now expanded). New bullet prescribes `snapshot -s '#wp-wysiwyg-{editor-id}-wrap'` for TinyMCE / wysiwyg editor interaction, names failure mode (common labels Code/Visual/Insert matching multiple elements), notes when required (Code/Visual tab toggles and content edits inside wysiwyg fields).

No new lessons or template-catalogue entries created (Decision 2 = none; Decision 3 focused on existing-file improvements). No code changes. Composition diagram reviewed and confirmed unaffected (T1 / T2 / T3 / T4 modify metadata/templates/Makefile, not praxis template file structure or names).

### Browser-Validation Independent Closure

The review independently re-ran browser validation at HEAD via cURL and agent-browser screenshots:

```
$ curl -s 'https://free.wp-component-editor.dev.tom-hopkins.com/phase-3-shortcode-test-free/' | rg -F wpcf7 | head -5
<div class="wpcf7 no-js" id="wpcf7-f99-p100-o1" lang="en-US" dir="ltr" data-wpcf7-id="99">

$ curl -s 'https://wp-component-editor.dev.tom-hopkins.com/phase-3-shortcode-test-premium/' | rg -F wpcf7 | head -5
<div class="wpcf7 no-js" id="wpcf7-f328-p329-o1" lang="en-US" dir="ltr" data-wpcf7-id="328">
```

CF7 expansion live on both sites at HEAD. Forms ID 99 (free, post 100) and 328 (premium, post 329) both expand correctly via the `wce_text()` → `do_shortcode()` pipeline. The `<textarea name="your-message">` element survives kses (textarea is in `$allowedposttags`); `<form>` / `<input>` / `<label>` elements are stripped (documented WP 6.x behaviour, pinned by `test_wce_text_strips_form_elements_in_kses_context`).

Four checkpoint screenshots present, none blank/404/login, all show CF7 form labels (the expected shortcode-expansion signal under WP 6.x kses):
- `checkpoint-01-free-published.png`: CF7 label text rendered on free published frontend
- `checkpoint-02-free-iframe.png`: admin editor state (no live-preview iframe on free build per feature flag)
- `checkpoint-03-premium-published.png`: CF7 label text rendered on premium published frontend
- `checkpoint-04-premium-iframe.png`: CF7 label text rendered inside premium split-pane live-preview iframe

### Helper Contract Integrity

Re-verified at HEAD:

```
$ rg -Fn "function wce_text" site/web/app/plugins/wp-component-editor/includes/helpers.php
30:    function wce_text($value): string

$ rg -Fn "'wpce_text_value'" site/web/app/plugins/wp-component-editor/includes/helpers.php
20:     *   3. apply_filters('wpce_text_value', $filtered, $original) — theme/plugin override hook.
34:        return apply_filters('wpce_text_value', $filtered, $value);

$ rg -Fn "require_once.*helpers.php" site/web/app/plugins/wp-component-editor/wp-component-editor.php
19:require_once __DIR__ . '/includes/helpers.php';

$ rg -Fn "wce_text(" site/web/app/themes/sage/resources/views/blocks/ | wc -l
15
```

- Helper function defined: ✓ at line 30 with prescribed signature `wce_text($value): string`
- Filter tag exact (`wpce_text_value`, not `wce_text_value`): ✓ (2 hits + 0 hits)
- `require_once` between autoloader (line 18) and `define()` (line 21) / class instantiation (line 25): ✓ at line 19
- Consumer call-sites match inventory total: ✓ 15

The cross-task contract handshake (wpi-3-1 helper definition ↔ wpi-3-2 consumption) is intact at HEAD.

### Assumption Log Audit

A7 row in spec.md is correctly updated:

```
| A7 | No theme's existing Blade calls `do_shortcode()` already (idempotent but worth confirming) | Assumed (medium confidence) | Confirmed | Phase 3 (wpi-3-2) | Codebase grep for `do_shortcode` calls in the Sage theme; only the plugin's `wce_text()` helper calls it. | Confirmed — no theme file directly calls `do_shortcode`. The shortcode-expansion path runs exclusively through `wce_text()` in the plugin; idempotence concern moot. |
```

All seven columns populated; status `Confirmed`; validation method + outcome cite codebase evidence. Phase reviewer independently verified zero `do_shortcode` hits in `site/web/app/themes/sage/`.

No other assumption rows are in scope for this review task. A1 (confirmed by wpi-2-1), A2 (invalidated at plan time), A3–A6 (downstream-phase concerns) — none require updating from the Phase 3 review step.

### Lessons Applied

No new lessons applied in this review. wpi-3-2's prescribed lessons (`acceptance-criteria`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `sweep-table-in-handoff`) remain on that task's entry in the progress index. The review-fix step did not cite any lessons as influencing template/Makefile edits — those were mechanical applications of the human's four approvals.

### Deferrals

All four Low findings are deferred:
- L1: Briefing-template guidance improvement addressed at T1 level; no code change required.
- L2: Docker exec friction addressed at T3 level (Makefile target); no code change required.
- L3: Presentational gap in wpi-3-2 handoff; deferred to spec closure.
- L4: Pre-existing schema drift (header-5.yaml / Blade mismatch); deferred to spec closure or future block refactor.

No new follow-on tasks created. All deferred work is tracked for `wpi-review-full` (Phase 999).

### Validation

No code was changed; all validation results carry forward from the Phase 3 review report:
- PHP tests: 440 free + 239 premium, 0 failures (make test)
- Lint-config: 10 block + 3 post-type configs, all pass (npm run lint:config)
- Browser: CF7 renders on both sites; four checkpoint screenshots present and verified

Template, Makefile, and MEMORY.md edits are inert with respect to runtime gates. T1 / T2 edits are guidance-only inside markdown templates; they surface in future tasks (Phase 4 onwards) if generators/evaluators reference or heed them. T3 adds a new Make target; existing targets unchanged. T4 is a MEMORY.md note; no runtime gate consumes it.

### Phase Completion Status

Phase 3 implementation closure: **complete**. All three Phase 3 tasks (`wpi-3-1`, `wpi-3-2`, `wpi-3-review`) are now `passed`. Phase 3 is closed; Phase 4 (Yoast SEO integration) can proceed. Next task: `wpi-4-1` (Scaffold Yoast integration).

### Next Action

Phase 3 complete. Await Phase 4 task dispatch (`wpi-4-1`).
