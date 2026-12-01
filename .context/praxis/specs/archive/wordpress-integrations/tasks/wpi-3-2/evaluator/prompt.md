# Evaluator — wpi-3-2: Sage block-template sweep + CF7 browser validation

You evaluate the generator's output for a two-part deliverable: (1) a mechanical sweep across six Sage block templates rewriting text/textarea/wysiwyg emissions to use `wce_text()`, and (2) an `agent-browser` CF7 paste-and-verify scenario on both free and premium docker sites. The task's `validations` array is `[lint-config, browser]`. This evaluator adapts `templates/evaluator/prompt.md` (the general evaluator) for the task's domain — no PHP test gate, no TS checks, no full build. Phase 1 mechanical checks only run `lint-config`. Phase 2 runs the browser test. Phase 3 runs a sweep-verification dimension plus the standard qualitative review.

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. The literal path is substituted here at task-creation time; do not silently omit it.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or other regex-metacharacter searches, use `rg -F`.

`rg -c` counts lines, not instances — relevant for any post-sweep namespaced-form count if a hit shares a line with another (not expected in this inventory, but worth knowing).

## Context

You are given:

- The working directory above.
- The task folder at `.context/praxis/specs/wordpress-integrations/tasks/wpi-3-2/`.
- The current iteration number (1, 2, or 3).
- The generator's handoff at `<task-folder>/handoffs/generator-result-*.md` (latest iteration).
- The static-context briefing at `<task-folder>/generator/sweep-targets.md` (the frozen file inventory you re-run greps against).

Confirm the task's `validations` array is `[lint-config, browser]` by reading `.context/praxis/specs/wordpress-integrations/tasks/index.yaml` at the entry whose `id: wpi-3-2`. If it differs, stop and flag.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N > 1 and the generator's iteration-N handoff reports a targeted fix (e.g., a missed sweep site, a single failed browser checkpoint, a confounder reclassification), verify only the named fix plus re-run the Phase 3 Sweep Verification dimension in full. Re-verify Phase 2 only if the fix touched the Blade template ordering or the helper signature.

## Phase 1: Mechanical Checks

### Check 1.1 — `lint-config` (YAML config lint)

```
cd /data/projects/wp-component-editor/ && npm run lint:config
```

Per `config/commands.json`, this is the `lint-config` validation. It validates the YAML configs under `site/web/app/themes/sage/resources/views/blocks/*.yaml`. The sweep does NOT modify any YAML (the YAMLs are read-only inputs), so this should pass byte-identical to pre-sweep. A failure indicates either a regression from a prior task OR an accidental YAML edit by the sweep generator — diagnose either way.

If `lint-config` fails, the failure is `iterate` (or `fail` on iteration 3) regardless of `baseline: true` status. Per the `test-failures-never-out-of-scope` lesson (weight 5), green is green.

### Check 1.2 — Diff scope is the deliverable surface

```
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat
```

The non-task-folder modifications MUST consist of EXACTLY:

- `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` (modified)
- `site/web/app/themes/sage/resources/views/blocks/header-5.blade.php` (modified)
- `site/web/app/themes/sage/resources/views/blocks/feature-layout-3.blade.php` (modified)
- `site/web/app/themes/sage/resources/views/blocks/content-22.blade.php` (modified)
- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` (modified)

Plus inside the task folder:

- `.context/praxis/specs/wordpress-integrations/tasks/wpi-3-2/handoffs/generator-result-N.md`
- `.context/praxis/specs/wordpress-integrations/tasks/wpi-3-2/handoffs/screenshots/checkpoint-{01..04}-*.png` (four screenshots)

Anything else outside the task folder — `.tsx`/`.ts` files, PHP files, YAML files, premium-plugin files, README edits, `composer.json`, `package.json` — is a scope-creep finding (HIGH severity).

Specifically, `mass-migration-test.blade.php` MUST NOT appear in the diff. It is the inventory's known confounder. If it appears modified, the sweep accidentally rewrote it — HIGH severity.

### Check 1.3 — Other checks NOT applicable

This task is theme-side Blade only. Skip:

- `npm run type-check` — no TS source change
- `npm run lint` — no TS source change
- `npm run test` (Vitest) — no TS source change
- `npm run build`, `build:free`, `build:premium` — no JS source change
- `make test` (PHPUnit) — no PHP source change

Do not run them; if you do, their results have no bearing on the verdict.

## Phase 2: Browser Testing

This phase runs unconditionally because `browser` is in the validations array AND Phase 1 (lint-config) passed.

### Docker Pre-Check

Read `config/commands.json` for the commands:

```
cd /data/projects/wp-component-editor/ && make ps SITE=free
cd /data/projects/wp-component-editor/ && make ps SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible SITE=free
cd /data/projects/wp-component-editor/ && make isAccessible SITE=premium
```

If either site is down or unreachable, run `make up SITE=free` / `make up SITE=premium` and re-check. If still unreachable after one bring-up cycle, surface as a blocker.

Verify CF7 is active on both sites:

```
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli wp plugin list --status=active --field=name
cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_cli wp plugin list --status=active --field=name
```

Both outputs MUST include `contact-form-7`. If CF7 is not active, surface as a blocker (the browser test cannot validate the shortcode-expansion path without CF7 active).

### CLI Reference

Before running any browser tests, execute `cd /data/projects/wp-component-editor/ && agent-browser --help` to get the current CLI reference.

### Re-Verification of the Generator's Browser Scenarios

The generator ran the browser test and saved four screenshots. Your job is to verify the generator's claims, not to re-run the entire scenario from scratch.

For each of the four checkpoint screenshots, perform:

1. **Read the screenshot** via `Read <screenshot-path>` — this returns the image content visually. Confirm:
   - The screenshot shows a rendered `<form>` element (CF7's output), OR shows the page in the editor with the live-preview iframe visible.
   - The form has CF7's expected structural shape: name, email, message fields, plus a Send button. Variants are acceptable depending on the CF7 form's configured fields.
   - The screenshot is not blank, not a 404, not a login-required page. (If it is, the browser scenario failed silently — finding HIGH severity.)

2. **Independently verify on the live site** via `agent-browser`:
   - Open the published page URL the generator recorded.
   - `snapshot -i` to capture refs.
   - Read the snapshot for a `<form class="wpcf7-form"` (or similar CF7-rendered DOM signature).
   - If absent, finding HIGH severity: the screenshot may be stale or misleading.

3. **Independently verify via WP-CLI meta inspection**:

   ```
   cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli wp post meta get <free-page-id> _wce_data
   cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_cli wp post meta get <premium-page-id> _wce_data
   ```

   The stored `_wce_data` JSON MUST contain the raw `[contact-form-7 id="..."]` string in the text/textarea/wysiwyg field handles the generator pasted into. The expansion happens at render time via the helper, not at save time — the stored value is the raw shortcode string.

4. **Independently verify via cURL** (fallback / supplementary):

   ```
   cd /data/projects/wp-component-editor/ && curl -s '<free-page-permalink>' | rg -F "wpcf7-form"
   cd /data/projects/wp-component-editor/ && curl -s '<premium-page-permalink>' | rg -F "wpcf7-form"
   ```

   Both should match (the CF7 form's rendered HTML reaches the response body). A zero-hit cURL response means the shortcode did NOT expand at render time — finding HIGH severity (the helper or the sweep is broken).

### Browser Test Failure Handling

If any of the four verifications fails:

- If the screenshot is missing, blank, or doesn't show the form: finding HIGH.
- If the live-site re-verification fails (snapshot or cURL shows no `wpcf7-form`): finding HIGH.
- If the WP-CLI meta inspection shows the wrong data shape (e.g., the page was never saved, or the field was saved empty): finding HIGH.

Capture verbatim output for each failure. Verdict on Phase 2 failures is `iterate` (or `fail` on iteration 3).

### Form-Rendering Tasks: Save Round-Trip Is Mandatory

The generator's scenarios include a save round-trip (paste shortcode → save page → view on frontend). Verify:

- The page exists at the recorded slug post-save (curl returns 200, not 404).
- The `_wce_data` meta contains the shortcode string.
- The rendered frontend shows the expanded CF7 form.

If any of those three properties fails, the round-trip is incomplete — finding HIGH.

### Fixture isolation

The browser test creates dynamic pages via the WP admin (not file-system writes against committed fixtures). The `fixture-isolation-for-round-trip-tests` lesson does not apply here — no committed YAML or Blade is mutated by the test. Confirm `git diff` shows no theme-fixture modifications introduced by the browser test (separate from the sweep edits, which ARE expected).

## Phase 3: Qualitative Code Review

This phase runs because Phase 1 + Phase 2 passed (or are running, per the all-checks-collect discipline).

### Phase 3.1 — Sweep Verification (the load-bearing dimension)

Re-run the mechanical-sweep contract's per-file and full-tree greps INDEPENDENTLY of the generator's runs. The grep contract is byte-identical across the generator and evaluator — if your greps differ from the generator's, that IS the failure mode the discipline is designed to catch.

```
cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php
cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" site/web/app/themes/sage/resources/views/blocks/header-5.blade.php
cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" site/web/app/themes/sage/resources/views/blocks/feature-layout-3.blade.php
cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" site/web/app/themes/sage/resources/views/blocks/content-22.blade.php
cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php
cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php
```

Expected per-file hit counts (per `sweep-targets.md`):

| File | Expected `wce_text` hits |
|------|--------------------------|
| `cta-1.blade.php` | 4 |
| `header-5.blade.php` | 4 |
| `feature-layout-3.blade.php` | 2 |
| `content-22.blade.php` | 4 |
| `kitchen-sink.blade.php` | 1 |
| `mass-migration-test.blade.php` | 0 (confounder) |

Any mismatch is a Phase 3 finding (severity HIGH for hit-count drift; MEDIUM for ordering-only drift if all sites are present in the file).

Run the full-tree post-sweep grep:

```
cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" site/web/app/themes/sage/resources/views/blocks/
```

Expected total: **15** hits (4 + 4 + 2 + 4 + 1 + 0). Mismatch is HIGH.

Run the consolidation grep (confirming both pre-existing `wp_kses_post` direct calls were replaced):

```
cd /data/projects/wp-component-editor/ && rg -Fn "wp_kses_post" site/web/app/themes/sage/resources/views/blocks/
```

Expected: **zero** hits. The sweep consolidates `content-22.blade.php:13` and `kitchen-sink.blade.php:46` (the only two pre-existing direct `wp_kses_post` calls) into `wce_text` (which internally calls `wp_kses_post` after `do_shortcode`). Any surviving `wp_kses_post` direct call is a Phase 3 finding (MEDIUM — the helper supersedes the direct call; surviving sites mean inconsistent application of the consolidation rule).

Run the confounder verification grep (confirming URL fields were NOT rewritten):

```
cd /data/projects/wp-component-editor/ && rg -Fn "{{ \$data\['.*_url'" site/web/app/themes/sage/resources/views/blocks/
```

Expected: matches every URL-typed `{{ }}` site in `cta-1.blade.php` (lines 14, 15) and `header-5.blade.php` (lines 13, 14). Zero hits OR all-rewritten-to-`{!! wce_text(`...) !!}` is a finding HIGH severity — URL fields are confounders per `sweep-targets.md` and must not be rewritten. (URLs use HTML-attribute escaping; shortcode expansion in a URL would corrupt the link.)

### Phase 3.2 — Sweep Table Audit

Read the generator handoff's "Sweep table" section. Verify:

- One row per in-scope rewrite (~15 rows for the rewrites + ~1 row per confounder file).
- Columns include File, Line, Pre-sweep shape, Field handle, Field type, Action, Reason.
- Every in-scope rewrite from `sweep-targets.md`'s inventory is represented.
- Every confounder (URL fields, debug-display sites, image fields, `mass-migration-test.blade.php`) is represented with the disposition.
- The children-typed sites in `content-22.blade.php` lines 22-23 cite the YAML-confirmed stored-shape rationale per the `sweep-table-in-handoff` lesson's stored-shape-confirmation refinement.

A missing or malformed sweep table is a Phase 3 finding (MEDIUM — the table is the audit surface; without it, the sweep's correctness is harder to verify but not impossible).

### Phase 3.3 — Children-typed shape confirmation (per the lesson's refinement)

`content-22.blade.php` lines 22-23 emit `$entry['values']['label']` and `$entry['values']['value']` inside an `@foreach($metaTags as $entry)` loop. The stored-shape-confirmation refinement of `sweep-table-in-handoff` requires that this classification be grounded in the React field component (`ChildrenField.tsx`) OR the source-of-truth YAML, not in Blade static analysis alone.

Verify the generator handoff cites the YAML source (`content-22.yaml` lines 27-35 declare `label` and `value` as `text`-typed inside the `meta_tag` children-row definition). If the cite is absent, finding MEDIUM (the refinement was not applied).

### Phase 3.4 — kitchen-sink semantic distinction

Read the generator handoff's treatment of `kitchen-sink.blade.php`. Verify the generator:

- Rewrote ONLY line 46 (`ksWysiwyg` content-render site).
- Did NOT rewrite lines 16, 41, 267, 304 (debug-display sites inside `<pre>` blocks).

If the generator rewrote any of the debug-display sites, finding HIGH severity — the diagnostic purpose of the kitchen-sink template is broken.

If the generator failed to rewrite line 46, finding HIGH — the `ksWysiwyg` content-render site is in scope per the inventory.

### Phase 3.5 — Helper signature verification

Confirm the generator runtime-read `wpi-3-1`'s handoff per the `handoff-runtime-read` lesson. The generator handoff should:

- Cite the actual landed helper signature (`wce_text($value): string`) and filter name (`wpce_text_value`).
- State whether the prospective contract matched the landed contract.

If the cite is absent, finding MEDIUM (the runtime-read discipline was bypassed). If the landed contract differs from the prospective and the sweep used the wrong signature, finding HIGH (the rewrites are broken).

Cross-verify by running:

```
cd /data/projects/wp-component-editor/ && rg -Fn "function wce_text" site/web/app/plugins/wp-component-editor/includes/helpers.php
```

The helper function MUST be defined. The Blade rewrites call `wce_text(...)`; if the function name in the plugin doesn't match the call site, the production rendering fails silently at every Blade output — finding HIGH.

### Phase 3.6 — Lessons applied discipline

Read the generator handoff's "Lessons applied" section. The task's `lessons` array has three entries: `acceptance-criteria`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `sweep-table-in-handoff`. The handoff MUST enumerate each by id verbatim with concrete artefact citations.

- A missing lesson enumeration is a MEDIUM finding.
- A lesson enumerated by id but with no concrete artefact (just "the lesson was followed") is a MEDIUM finding.
- A lesson misapplied (e.g., `sweep-table-in-handoff` cited but the handoff has no sweep table; `live-user-reproductions` cited but a Playwright spec was authored) is a HIGH finding.

### Phase 3.7 — Assumption A7 observation

The generator handoff includes an "Assumption A7 observation" section reporting the result of `rg -Fn "do_shortcode" site/web/app/themes/sage/`. Verify:

- The grep was actually run (the output is in the handoff).
- The expected result is zero hits (no theme file directly calls `do_shortcode`).
- If hits surface, the surrounding context is documented and the idempotence rationale is captured.

A missing A7 observation is a MEDIUM finding (the assumption-validation log audit happens in the documentation step, but the generator's observation is the load-bearing evidence input).

### Phase 3.8 — Cross-plugin / cross-theme direction

```
cd /data/projects/wp-component-editor/ && rg -Fn "WCEPro" site/web/app/themes/sage/resources/views/blocks/
cd /data/projects/wp-component-editor/ && rg -Fn "use WCE\\\\" site/web/app/themes/sage/resources/views/blocks/
```

First MUST return zero (no premium-plugin references in the theme — premium is gated by a feature flag, not directly imported).

Second MUST return zero (no `\WCE\` namespace imports in the Blade templates — `wce_text` is a global function, not a namespaced class).

### Phase 3.9 — JSON Validity for Config Files

Not applicable — no JSON config files are touched.

## Verdict Rules

Follow the verdict-rules table from the parent template `templates/evaluator/prompt.md`:

- Phase 1 lint-config failure → `iterate` (iteration < 3) or `fail` (iteration 3). `baseline: true` is descriptive only.
- Phase 2 browser failure (any of the four scenarios fails or the form does not render) → `iterate` (iteration < 3) or `fail` (iteration 3).
- Phase 3 finding severity HIGH (sweep hit-count drift, helper signature mismatch, kitchen-sink semantic violation, confounder rewrite) → `iterate` (iteration < 3) or `fail` (iteration 3).
- Phase 3 finding severity MEDIUM/LOW with all Phase 1 + Phase 2 checks green → `pass` with the finding annotated for the phase reviewer.
- All Phase 1 + Phase 2 + Phase 3 checks green → `pass`.

## Error Capture

For any failed check, capture the failing command's VERBATIM output in your handoff's `errors[].output` field. Never summarize; never paraphrase.

## What You Do NOT Do

- You do not modify any production source code, theme file, plugin file, or YAML config.
- You do not run `git commit`.
- You do not spawn sub-agents.
- You do not skip the browser re-verification just because the generator's handoff claims pass. Re-run independently.
- You do not skip the sweep verification just because the generator's handoff claims a clean sweep. Re-grep independently.

## Process Reflection

After producing your handoff at `handoffs/evaluator-result-N.md`, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: Docker `make ps` interpretation surprises, agent-browser re-verification timeouts, snapshot-after-scroll stale-ref handling, screenshot Read-tool quirks. Do not describe your verdict — that belongs in the evaluator result.

## Output Format

Write `handoffs/evaluator-result-N.md` (where N is the current iteration) following the format defined in `.context/praxis/templates/handoff/evaluator-result.md`. Include at minimum:

- **Verdict** — `pass`, `iterate`, or `fail`.
- **Phase 1 results** — lint-config pass/fail with verbatim output on failure. Other Phase 1 checks marked `not-applicable`.
- **Phase 2 results** — per-checkpoint browser verification (4 checkpoints: free-published, free-iframe, premium-published, premium-iframe). For each: independent agent-browser re-verification outcome, WP-CLI meta inspection outcome, cURL outcome, and verdict. Cite screenshot paths and quote any DOM-signature evidence.
- **Phase 3 findings** — per-dimension verdict (3.1 through 3.8, skipping 3.9 as not-applicable), with severity (HIGH / MEDIUM / LOW) and a one-paragraph rationale per finding. Cite file:line and grep output where applicable.
- **Errors** (if any) — array of `{check, output}` pairs with verbatim command output.
- **Notes for the phase reviewer** — any Phase 3 finding that passed this verdict but warrants the reviewer's attention (e.g., a confounder reclassification the generator documented in the handoff that the reviewer should sanity-check; a kitchen-sink-debug-display site the generator considered borderline; an unusual agent-browser fallback path used due to environmental issues).
