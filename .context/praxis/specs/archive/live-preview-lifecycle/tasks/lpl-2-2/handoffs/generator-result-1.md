# Generator Result — lpl-2-2: Migrate every section template to `{!! $sekAttr !!}`

## What was implemented

Completed the server anchor contract lpl-2-1 threaded: every section template in the frozen
inventory now self-emits its `data-section-id` anchor via `{!! $sekAttr !!}` on its top-level
element, instead of relying on lpl-2-1's detection-with-fallback mechanism (which wrapped
unmarked templates in a legacy `<div data-section-id>` and recorded a warning). After this
migration, preview output carries the anchor on the template root itself for all eight
inventory templates, and live pages remain byte-identical to raw template output (`$sekAttr`
resolves to `''` outside preview context, so the marker contributes nothing to the live-page
DOM).

Each of the eight files is single-root (verified by reading every file in full before editing,
per the runtime-read requirement) — no multi-root templates were discovered, so every edit was a
single-line change: the marker placed flush against the closing quote of the last attribute on
the template's one top-level element, exactly per the prescribed pattern.

**The double-emission fix** (`kitchen-sink.blade.php`): line 1's hardcoded
`data-section-id="{{ $data['sectionId'] ?? '' }}"` — sourced from a section field literally named
`sectionId`, unrelated to the anchor contract — is REPLACED (not augmented) by `{!! $sekAttr !!}`.
This closes the latent double-emission blast-radius §(c)1 documented: today's preview DOM carried
two id-bearing elements for this template (the plugin's fallback/wrapper mechanism plus this
self-emitted one); now there is exactly one, sourced from the contract's own variable. Lines 8–11
(the `<pre>` display of the hidden `sectionId` field's value, part of the field-type verification
grid) were read and confirmed to be an unrelated field display — left untouched per the brief's
explicit red-herring warning.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/content-22.blade.php` — added `{!! $sekAttr !!}` to the `<section class="section_content22">` root (line 1).
- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` — added `{!! $sekAttr !!}` to the `<section class="section_cta1">` root (line 1).
- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/feature-layout-3.blade.php` — added `{!! $sekAttr !!}` to the `<section class="section_layout3">` root (line 1).
- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/header-5.blade.php` — added `{!! $sekAttr !!}` to the `<header class="section_header5 text-color-white">` root (line 1).
- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` — replaced the hardcoded `data-section-id="{{ $data['sectionId'] ?? '' }}"` with `{!! $sekAttr !!}` on the `<div class="section_kitchen_sink">` root (line 1); double-emission fix. Lines 8–11 (unrelated `sectionId` field display) untouched.
- `/data/projects/wp-component-editor/site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php` — added `{!! $sekAttr !!}` to the `<div class="sek-section mass-migration-test">` root (line 1).
- `/data/projects/wp-component-editor/tests/e2e/fixtures/views/blocks/kitchen-sink-free.blade.php` — added `{!! $sekAttr !!}` to the `<section class="sek-kitchen-sink-free">` root (line 26, after the leading Blade comment block).
- `/data/projects/wp-component-editor/tests/e2e/fixtures/views/blocks/kitchen-sink-premium.blade.php` — added `{!! $sekAttr !!}` to the `<section class="sek-kitchen-sink-premium">` root (line 17, after the leading Blade comment block).

`_test-data-dump.blade.php` (included partial, not a section root) and the `.yaml` config files
under `views/blocks/` were left untouched, per the brief.

## Deviations

None. Runtime read confirmed the task-creation-time line numbers and top-level-element
descriptions for all eight files matched the live files exactly (no drift since lpl-2-1's edits —
lpl-2-1 touched `sek-section.blade.php` and the PHP render engines, not any file in this task's
inventory). All eight roots were single-root; no multi-root discovery, no threading gap
encountered, no spec-assertion edit needed (not run here — Playwright dispatch is the evaluator's
scope per the brief).

## Acceptance-gate self-checks

1. **Completion grep** — `rg -Fl '{!! $sekAttr !!}' site/web/app/themes/sage/resources/views/blocks/ tests/e2e/fixtures/views/blocks/` returned exactly the 8 inventory files (content-22, cta-1, feature-layout-3, header-5, kitchen-sink, mass-migration-test under theme blocks/; kitchen-sink-free, kitchen-sink-premium under the e2e fixture blocks/). `_test-data-dump.blade.php` did not appear.
2. **Double-emission sweep** — `rg -Fn 'data-section-id' site/web/app/themes/sage/resources/views/blocks/ tests/e2e/fixtures/views/blocks/; echo "SWEEP_DONE exit=$?"` printed `SWEEP_DONE exit=1` (zero hits) — kitchen-sink's hardcoded anchor was the only one and it is gone.
3. **Per-file root coverage** — every one of the 8 files was read in full before editing; each has exactly one top-level element, and each now carries `{!! $sekAttr !!}` on that element (confirmed via the per-file diffs below and re-enumeration against the frozen inventory table). No multi-root templates found.
4. **Targeted validation**:
   - `make isAccessible SITE=free` → `OK: https://free.sek.dev.tom-hopkins.com returned HTTP 200`; `make isAccessible SITE=premium` → `OK: https://sek.dev.tom-hopkins.com returned HTTP 200` (stack was already up; no `make up` needed).
   - `make test` → both suites green: free-plugin suite `Tests: 476, Assertions: 1438, Skipped: 1` (the 1 skip is the same pre-existing/unrelated skip lpl-2-1 documented); premium-plugin suite `OK (261 tests, 1369 assertions)`. Identical counts to lpl-2-1's baseline — this task's diff touches no PHP or test file, so an unchanged count is the expected (and confirmed) outcome.
   - `npm run lint:config` → `11 files checked, 11 passed, 0 failed` (blocks configs) and `3 files checked, 3 passed, 0 failed` (post-type configs). Clean.
   - Playwright dispatches and browser fidelity checks were intentionally NOT run here — evaluator scope per the brief.
5. **Surface containment** — `git status --porcelain` shows exactly the 8 inventory files (all `M`), plus this task's bookkeeping artefacts (handoffs). No PHP file, no other `src/` or spec file present.

**Additional smoke check (beyond the prescribed 5)**: curled the live front-end page
(`https://sek.dev.tom-hopkins.com/sek-section-editor-test-page/`, the same post 5 lpl-2-1's
evaluator used) — HTTP 200, zero `data-section-id` occurrences (confirms `$sekAttr` correctly
resolves to `''` outside preview context and the migrated templates render byte-identical to
their unmarked-attribute state on live pages — no whitespace or stray attribute artefact from the
now-present-but-empty marker), zero fatal/undefined-variable signatures in the response body.
Also curled the preview route unauthenticated (`/sek-preview/5/full`) to sanity-check for a
threading-gap fatal — got a 301 (login redirect, expected for an unauthenticated preview request),
no fatal-error signature. No threading gap found; all four of lpl-2-1's render entry points
already pass `$sekAttr` unconditionally, and this task adds no new render path.

## Lessons applied

- **`refactors-replace`** (weight 4): kitchen-sink's hardcoded `data-section-id` anchor is
  REPLACED by `{!! $sekAttr !!}`, not kept alongside it — there is no branch or fallback path left
  in the template for the old field-sourced anchor. The migration itself is total: all 8 inventory
  files carry the marker; none were left partially migrated (confirmed via the completion grep
  matching exactly 8, not fewer).
- **`string-rename-breaks-value-asserting-e2e-specs`** (weight 3): this task changes the markup
  four e2e specs (`tests/e2e/free/kitchen-sink.spec.ts`, `tests/e2e/premium/kitchen-sink.spec.ts`,
  `tests/e2e/premium/mass-migration-admin.spec.ts` ×2 chains) assert BY VALUE against the
  fragments payload. None of these specs were touched in this diff (no shape assertion was
  identified as failing against the new contract during authoring — the blast-radius doc notes
  none asserts the wrapper opening tag literally, only inner content like `class="test-data-dump"`
  / `data-test-data=`, which this task's edits do not change). Flagging for the evaluator per the
  brief: the two kitchen-sink fixture blades (`kitchen-sink-free.blade.php`,
  `kitchen-sink-premium.blade.php`) now carry the marker on their `<section>` root, which sits
  *before* the `@include('blocks._test-data-dump', ...)` call whose output the specs actually
  assert against — the data-dump partial itself is untouched, so I assess the risk to these four
  specs as low, but the lesson requires a forced Playwright dispatch regardless of this
  assessment, which is the evaluator's job to run.
- **`playwright-concurrent-dispatch-shared-docker-race`** (weight 2): informational only for this
  step — no Playwright was run here. Noting for the evaluator: dispatch sequentially, not
  concurrently, against the shared Docker containers.
