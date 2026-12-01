# Audit Procedure — cef-7-7: Render-Fidelity Verification Pass

This is the runbook for cef-7-7. It drives a browser-based mutation
(page authoring → save → render) and produces a single named deliverable:
`tasks/cef-7-7/handoffs/verification-pass.md`. The procedure is derived
from cef-7-3's browser-procedure with ONE critical difference: **no Blade
workarounds**. Where cef-7-3 iteration 2 temporarily commented out the
ksFile and ksGallery Blade blocks to unblock DOM inspection, cef-7-7 must
NOT touch any source file. If the page still crashes, that is a finding
that must be logged, NOT worked around.

## Pre-existing findings to re-test (from cef-7-3 render-fidelity-findings.md)

cef-7-4, cef-7-5, and cef-7-6 should have closed the following findings
before cef-7-7 runs. Re-test each:

| Finding | Field(s) | Fixed by | Expected verdict after fix |
|---|---|---|---|
| F-1 | ksFile | cef-7-4 | pass |
| F-2 | ksSelectMultiple, ksCheckbox | cef-7-5 | pass |
| F-3 | ksRepeater | cef-7-4 | pass |
| F-4 | sectionId (HEADLINE) | cef-7-6 | pass |
| F-7 | ksGallery | cef-7-4 | pass |
| F-5 | ksSections | (resolved in cef-7-3 iteration 2) | pass |
| F-6 | ksChildren | (resolved in cef-7-3 iteration 2) | pass |
| F-8 | ksTextarea | out of scope (test-artifact) | partial (same) or skip |
| F-9 | ksOembed | out of scope (design) | partial (same) or skip |
| F-10 | date pickers | out of scope (UTC) | partial (same) or skip |

The criterion (`generator/criteria.md`) lists which findings cef-7-7 must
re-verify as `pass` and which are out of scope.

## Repository-specific paths and config

- **WordPress site**: `.claude/config/commands.json` → `wordpress` block.
- **Kitchen-sink fixture**: `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml`
  and `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`
  — MUST be byte-identical to HEAD before and after the validation.
- **Predecessor handoffs**: read each at runtime per `handoff-runtime-read`:
  - `tasks/cef-7-4/handoffs/generator-result-*.md` — what fixed in the Blade fixture
  - `tasks/cef-7-5/handoffs/generator-result-*.md` — where the multi-value fix landed
  - `tasks/cef-7-6/handoffs/generator-result-*.md` — the hidden-field propagation path
- **Test values**: `generator/test-values.md` (reused from cef-7-3).
- **Criterion map**: `generator/criteria.md` (this folder) — authoritative
  list of findings to re-test as pass and findings deliberately skipped.
- **Docker preflight**: `make ps` / `make up` / `make isAccessible`.

## Step 0 — Prerequisites

1. `git status` — MUST show a clean working tree. If anything is modified,
   surface to the human. Do not proceed with a dirty tree — you will not
   be able to credibly claim no-source-changes at the end.
2. `make ps` → running. If not, `make up`, then `make isAccessible`.
3. **Verify URLs**: `wordpress.login-url`, `wordpress.new-page-url`. Both
   must resolve (not 404, not silent fallback).
4. **Verify the Blade is unmodified**: `git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`
   must produce no output.
5. **Read predecessor handoffs** in order: cef-7-4, cef-7-5, cef-7-6.
   Note any deviations from planned scope — they may affect re-test
   expectations (e.g. cef-7-5 might have touched the ksSelectMultiple
   Blade block, which would be valid).

Record the Step 0 assertions in the deliverable's Method section.

## Step 1 — Browser Session Setup

Same as cef-7-3's Step 1:

1. `agent-browser --help`
2. `agent-browser set viewport 1280 900`
3. `agent-browser open <wordpress.login-url>`
4. `agent-browser snapshot -i`
5. Fill credentials via `@ref`. Submit.
6. Confirm dashboard loaded.

## Step 2 — Create Test Page

1. Navigate to `wordpress.new-page-url`.
2. Snapshot, confirm Gutenberg loaded.
3. Title: `cef-7-7 Verification Pass`.
4. Add the kitchen-sink section from the picker.
5. Screenshot → `handoffs/screenshots/01-page-created.png`.

## Step 3 — Populate Fields

Use `generator/test-values.md` — the deterministic value-per-handle
dictionary from cef-7-3. Populate every user-editable field. Follow
cef-7-3's interaction patterns (scalars, select/radio/button-group three-
step combobox, checkbox ticks, switch toggle, date pickers, media, compound
fields, repeater, tabs, sections, children).

Re-snapshot after any scroll / tab-switch / expand-collapse.

Screenshot → `handoffs/screenshots/02-fields-populated.png`.

## Step 4 — Save

1. Click Update via `@ref`.
2. Wait for success notice, `snapshot -i`.
3. If save fails, STOP. Capture the error message verbatim and record a
   fail-save verdict for the entire validation. Do not proceed to render.
4. Screenshot → `handoffs/screenshots/03-save-success.png`.
5. Capture permalink.

## Step 5 — Render Verification (NO WORKAROUNDS)

1. `agent-browser navigate <permalink>`.
2. Wait for render, `snapshot -i`.
3. Screenshot → `handoffs/screenshots/04-rendered-page.png`.
4. **If the page returns a 500 or PHP fatal**: DO NOT comment out the
   offending Blade block (cef-7-3 iteration 2 did this; cef-7-7 must NOT).
   Instead, record the crash verbatim in the deliverable as a finding.
   The verification pass fails. Log which field type triggered the crash
   and which predecessor fix task was expected to close it.
5. **Headline test** (F-4): locate `[data-handle="sectionId"]` inner
   `<pre>` content AND the inner `<div data-section-id="...">` (emitted
   by kitchen-sink.blade.php, NOT the wce-sections outer wrapper's UUID).
   Both must show `kitchen-sink-section-id`.
6. **F-1 re-test**: `[data-handle="ksFile"]` — non-empty value (ID or URL).
7. **F-7 re-test**: `[data-handle="ksGallery"]` — `<ul>` with one `<li>`
   per item, each `<li>` showing real ID or URL.
8. **F-3 re-test**: `[data-handle="ksRepeater"]` — each row's `platform:`
   and `url:` non-empty and matching test-values.
9. **F-2 re-test**: `[data-handle="ksSelectMultiple"]` and
   `[data-handle="ksCheckbox"]` — both show `<ul>` with two `<li>`s
   (Alpha + Gamma; Feature 1 + Feature 3) non-empty. Also verify via
   WP-CLI: `docker compose exec php-cli wp --allow-root post meta get
   <post-id> _wce_data` — both values must be JSON arrays.
10. **All other fields**: re-verify each per cef-7-3's Step 5 pattern.
    Expected: same verdicts as cef-7-3 for fields that were already `pass`,
    new `pass` verdicts for F-1/F-2/F-3/F-4/F-7.

## Step 6 — Cleanup

1. Trash the test page.
2. Screenshot → `handoffs/screenshots/05-page-trashed.png`.
3. `agent-browser close`.
4. `git status` — MUST show only:
   - `handoffs/verification-pass.md` (new)
   - `handoffs/screenshots/` (new)
   - Generator/evaluator/documentation bookkeeping handoffs
   - No source, fixture, or config files.
5. Explicit check: `git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`
   and `git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml`
   — both must be empty.

## Step 7 — Compose the deliverable

Write `handoffs/verification-pass.md` with this structure:

```markdown
# Verification Pass — cef-7-7

**Validation date**: [YYYY-MM-DD]
**Validator**: cef-7-7 generator
**Working tree at start**: clean (recorded from Step 0)
**URL verification**: login-url + new-page-url both confirmed
**Blade unmodified assertion**: git diff empty for kitchen-sink.blade.php and kitchen-sink.yaml
**Predecessor tasks verified**: cef-7-4 handoff read, cef-7-5 handoff read, cef-7-6 handoff read
**Test page**: "cef-7-7 Verification Pass", ID [N], permalink [URL], moved to Trash
**Method**: Browser scenario via agent-browser. No source-file modifications. No Blade workarounds. Any render-time crash is logged as a finding, not worked around.

## Criterion match

| Finding from cef-7-3 | Expected verdict | Actual verdict | Pass? |
|---|---|---|---|
| F-1 (ksFile) | pass | [actual] | [yes/no] |
| F-2 (ksSelectMultiple + ksCheckbox) | pass | [actual] | [yes/no] |
| F-3 (ksRepeater) | pass | [actual] | [yes/no] |
| F-4 (sectionId HEADLINE) | pass | [actual] | [yes/no] |
| F-7 (ksGallery) | pass | [actual] | [yes/no] |

All five criteria must resolve to `yes` for cef-7-7 to be considered a
verification pass.

## Full per-field render results

[same table shape as cef-7-3's findings document — one row per authored
field — but verdicts are compared against cef-7-3's table to flag
regressions.]

## Regressions from cef-7-3

[If any field that passed in cef-7-3 now fails, list here with detail.
Otherwise: "No regressions."]

## Residual findings (if any criterion failed)

[One section per unresolved criterion. Include DOM evidence and a
recommendation: either a cef-7-fix-N task, or a finding for the Arc B
follow-up spec.]

## Out-of-scope observations

[Same as cef-7-3's section; log anything noticed but NOT fixed.]
```

## Step 8 — Self-check

Before writing the generator-result handoff:

- `handoffs/verification-pass.md` exists and is non-empty.
- The five criterion-match rows are all filled.
- If any criterion failed, a recommended follow-up exists.
- All 5 screenshots present.
- `git status` clean except for task-folder outputs.
- No workaround applied to any Blade or WCE source file.

If any check fails, fix only the deliverable. Never edit source to make
a check pass — `out-of-scope-validation` applies.

## Out of scope

- Fixing any field that still fails — that becomes a cef-7-8+ task or
  Arc B spec input. Log, do not fix.
- Modifying the kitchen-sink fixture or any Blade template.
- Permanently deleting the test page.
- Modifying any WCE plugin source, React source, or configs.
