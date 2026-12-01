# Evaluator Result: lpl-3-1

## Status

```yaml
status:
  type-check: passed
  lint: passed
  test: passed
  build:free: passed
  build:premium: passed
  php-test: passed
  browser: failed
  overall: failed
verdict: iterate
iteration: 1
```

## Phase 1 — Mechanical checks (all green)

| Check | Command | Exit | Notes |
|---|---|---|---|
| type-check | `npm run type-check` | 0 | clean |
| lint | `npm run lint` | 0 | clean |
| test | `npm run test` | 0 | 131 test files, 2073 tests passed, 25.57s. Includes `src/preview/preview.test.ts` (53 tests) and `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` (9 tests), both green. |
| build:free | `npm run build:free` | 0 | `preview-DEXbx2ST.js` emitted |
| build:premium | `npm run build:premium` | 0 | `preview-DEXbx2ST.js` emitted (same hash as free — expected, preview.ts doesn't branch on build profile) |
| php-test | `make test` (preceded by `make up SITE=free`, `make up SITE=premium`, `make isAccessible` both sites — all idempotent, both returned HTTP 200) | 0 | Free-plugin suite: 476 tests, 1438 assertions, OK (1 skipped). Premium-plugin suite: 261 tests, 1369 assertions, OK. |

Surface containment (git status/diff, before running anything): exactly `src/preview/preview.ts`, `src/preview/preview.test.ts`, `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`, plus this task's own bookkeeping under `handoffs/`. No PHP, Blade, theme, `usePreview.ts`, `types.ts`, or `PreviewPanel.tsx` in the diff — confirmed via `git status --porcelain` and `git diff --stat -- src/hooks/usePreview.ts src/types/previewConfig.ts` (empty).

**Bundle freshness** (checked after Phase 1's builds ran):

```
2026-07-16 18:54:30.526323634 +0100 site/web/app/plugins/section-editor-kit/dist/assets/preview-DEXbx2ST.js
2026-07-16 18:54:31.446318097 +0100 site/web/app/plugins/section-editor-kit-pro/dist/assets/preview-DEXbx2ST.js
2026-07-16 18:42:20.027386555 +0100 src/preview/preview.ts
```

Both `preview-DEXbx2ST.js` dist files (free and premium) postdate `src/preview/preview.ts` — freshness confirmed. Same chunk hash (`DEXbx2ST`) in both profiles is expected (no profile-conditional code in this module). This was the session's first build, so there is no distinct pre-Phase-1 "before" hash to compare against; the freshness check is source-mtime vs. dist-mtime, which passes.

No errors to report for Phase 1 — no `errors[]` entries needed.

## Phase 2 — Browser phase (premium site)

**Docker pre-check**: `make ps SITE=premium` → all 4 containers up. `make isAccessible SITE=premium` → HTTP 200.

**Fixture**: page ID 5 ("SEK Section Editor Test Page"), discovered via `wp post list --post_type=page` + `wp post meta list <id> --keys=_sek_data`. 4 top-level sections: Hero (`f0ccc40e-...`), Call to Action (`279c393a-...`), Feature Layout (`28b5e36b-...`), Field Showcase (`7864283e-...`, pre-existing unrelated content issue — its `templatePath` is `sections.showcase`, which the server reports as "not found or disallowed" and renders as a `sek-preview-error` div; this is pre-existing fixture data, not a regression from this diff, and does not block anchor/lifecycle observation on the other 3 sections).

### Checkpoints

```yaml
browser_checkpoints:
  - description: "Login and navigate to editor; confirm two-column layout + preview iframe load"
    status: passed
    screenshot: ".context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/handoffs/screenshots/checkpoint-01-editor-loaded.png"
    detail: >
      iframe present (442x900). contentDocument.readyState === 'complete', body has 13 children,
      [data-sek-sections] present. Load verified via performance.getEntriesByType('resource')
      showing POST to https://sek.dev.tom-hopkins.com/sek-preview/5/full (agent-browser's
      `network requests` command intermittently returned "No requests captured" for unfiltered/
      wildcard queries in this session even though filtered queries and performance entries showed
      real traffic — used performance entries as the reliable network-load signal instead).

  - description: "Anchor placement + zero fallback warnings"
    status: passed
    screenshot: ".context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/handoffs/screenshots/checkpoint-01-editor-loaded.png"
    detail: >
      Direct children of [data-sek-sections]: <header data-section-id> (Hero), <section
      data-section-id> (CTA), <section data-section-id> (Feature Layout) — anchors on template
      roots, no plugin wrapper divs. Console log searched for the "[SEK Preview]" prefix
      (fallback-detection warning source) — zero matches. Confirms all in-repo templates used by
      this fixture are migrated.

  - description: "Lifecycle instrumentation + text-field edit: destroy-before-init, DOM updated in place, fragments POST shape"
    status: passed
    screenshot: ".context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/handoffs/screenshots/checkpoint-02-inplace-update.png"
    detail: >
      Edited Hero's Heading field to "SEK Lifecycle Test Heading". __sekLog recorded, in order:
      destroy(childElementCount=1, attached=true) -> evt:destroy(hasContainer=true) ->
      init(childElementCount=1, attached=true) -> evt:init(hasContainer=true). Edited section's DOM
      updated in place; <header> root retained data-section-id anchor and new text. Captured
      fragments POST (https://sek.dev.tom-hopkins.com/sek-preview/5/fragments, status 200):
      response body `{"fragments":{"f0ccc40e-...":"<header class=\"section_header5...\"
      data-section-id=\"f0ccc40e-...\">..."}}` — no `warnings` key, fragment root carries the
      anchor.

  - description: "Add a section via the picker modal: init fires once, no destroy"
    status: passed
    screenshot: ".context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/handoffs/screenshots/checkpoint-03-section-added.png"
    detail: >
      Used the "Add a section" -> "Call to Action" picker (not a per-section Duplicate button — see
      Tool Friction below for why the first attempt via a stale ref was discarded and redone
      cleanly). Captured postMessage: {type:"sek:update", sections:[{id:"0569cc57-...",
      handle:"cta", templatePath:"blocks.cta-1", ...}], allSectionIds:[...5 ids...]}. __sekLog
      (hook-call ground truth, ignoring duplicate evt:* entries from repeated instrumentation calls
      across this session — see Tool Friction): exactly one init(childElementCount=1,
      attached=true), zero destroy. Preview iframe grew to 5 direct children with the new id
      present.

  - description: "Delete the added section: destroy fires while attached"
    status: passed
    screenshot: "(covered by checkpoint-03/04 sequence; no dedicated screenshot taken for this sub-step)"
    detail: >
      Removed the newly-added Call to Action (confirm-remove flow). __sekLog: exactly one
      destroy(childElementCount=1, attached=true), zero init. Preview iframe returned to the
      original 4 ids.

  - description: "Drag-reorder two sections: DOM order matches editor AND __sekLog gains no entries"
    status: failed
    screenshot: ".context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/handoffs/screenshots/checkpoint-04-reorder-unexpected-lifecycle.png"
    expected: >
      Per task brief Scenario A step 6: dragging Call to Action and Feature Layout to swap
      positions should update DOM order to match the sidebar with __sekLog gaining NO entries
      (reorder-only batches must not re-init/re-destroy).
    observed: >
      DOM order DID update correctly to match the sidebar (f0ccc40e, 28b5e36b, 279c393a, 7864283e
      — Hero, Feature Layout, CTA, Field Showcase). However __sekLog gained 2 destroy + 2 init hook
      calls (not zero). Root-cause isolated via captured postMessage: the "sek:update" message sent
      by the parent editor for this drag included BOTH swapped sections' full (unchanged) data in
      `sections`: `{type:"sek:update", sections:[{id:"28b5e36b-...",
      handle:"feature-layout-3",...},{id:"279c393a-...",handle:"cta",...}],
      allSectionIds:[...reordered...]}`. preview.ts's handleUpdate() correctly follows its
      documented contract (any id present in the server's returned fragments gets the full
      destroy+init lifecycle, per src/preview/preview.ts:270-330) — it has no mechanism to detect
      "this fragment's content is byte-identical to what's already rendered, this is really just a
      move." The decision to include reordered-but-unchanged sections in `sections` is made
      upstream, in src/hooks/usePreview.ts's index-based dirty-tracking (sendUpdate(), lines
      143-168: walkSectionArrays + dirtySectionIndices flags an item dirty whenever its ARRAY INDEX
      shifted, which a reorder always does, regardless of content equality). `git diff --stat --
      src/hooks/usePreview.ts` and `git status --porcelain -- src/hooks/usePreview.ts` both confirm
      zero changes to that file in this diff — it is unmodified, pre-existing behavior, and
      `usePreview.ts` is explicitly named as an out-of-scope file for this task ("NO ...
      `usePreview.ts`/`types.ts`/`PreviewPanel.tsx` ... should change"). preview.ts's OWN
      reorder-only path (reorderSections(), lines 122-143) is unit-tested directly against a
      synthetic message with an empty `sections` array and fires zero hooks — that scenario is
      covered and passes (see preview.test.ts's "reorder identity preservation" describe block,
      part of the full Vitest pass in Phase 1). This finding is therefore reported faithfully as an
      observed checkpoint failure per this evaluator's mandate to not editorialize failures away,
      but the evidence conclusively attributes root cause to a file this task is forbidden from
      touching. See Feedback below for the disposition recommendation.
```

### Scenario B — Playwright re-run (A9 evidence)

- Project name confirmed: `spot-check-premium` (`rg -F "name:" playwright.config.ts`).
- Changed-value substring sweep: the diff's only DOM-reaching string-value change is the
  `MassMigrationPreviewDialog.test.tsx` popup fixtures' anchor moving from `<div
  data-section-id="section-abc">` to `<section class="section_hero" data-section-id="section-abc">`
  (and the analogous `section-def` fixture). Swept stems: `"My Title"`, `"section-abc"`,
  `"section_hero"`, `"section-def"`, `"Section content"` against `tests/e2e/` via `rg -i -F` —
  zero genuine matches (the only hits were an unrelated "Section Content" field *label* string in
  fixture YAMLs, not the fixture HTML text). Sweep input was non-empty (matches the generator
  handoff's own disclosure under `string-rename-breaks-value-asserting-e2e-specs`), and the result
  is clean.
- Dispatch (single process, sequential):
  `npx playwright test tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts --project=spot-check-premium --output test-results/spot-check-live-preview`
  → **2 passed** (`setup-premium` authenticate + the spot-check spec), **8.6s** wall-clock, exit 0.
  **Unedited** — no spec changes were needed, consistent with the `sek:*` postMessage contract
  being unchanged by this diff.

## Errors

```yaml
errors:
  - check: browser
    command: "agent-browser drag-reorder of Call to Action / Feature Layout on page 5 (premium), instrumented via w.sekInit/w.sekDestroy/sek:init/sek:destroy listeners"
    exit_code: n/a
    baseline: false
    output: |
      Expected: __sekLog gains zero entries for a drag-reorder of two sections (DOM order updates,
      no lifecycle hooks fire).
      Observed: __sekLog gained 2 destroy + 2 init hook calls. Captured sek:update postMessage:
      {"type":"sek:update","sections":[{"handle":"feature-layout-3","id":"28b5e36b-6d95-48ec-9574-33f3326c93f0","templatePath":"blocks.feature-layout-3","values":{"description":"","heading":"","image":null}},{"handle":"cta","id":"279c393a-63a2-4923-9d5c-775566ec1d4f","templatePath":"blocks.cta-1","values":{"button":[{"handle":"button_config","id":"b369baf0-e0df-4d71-94e0-e36d0f6c48a1","values":{"text":"","url":""}}],"text":""}}],"allSectionIds":["f0ccc40e-7dfc-4665-9c9f-67dd60293a38","28b5e36b-6d95-48ec-9574-33f3326c93f0","279c393a-63a2-4923-9d5c-775566ec1d4f","7864283e-118c-45b4-adf0-6051d2c7e75c"]}
      Root cause: src/hooks/usePreview.ts (confirmed zero diff, out of scope for lpl-3-1) includes
      both reordered sections' unchanged values in `sections` because its dirty-tracking is
      index-based (walkSectionArrays + dirtySectionIndices in sendUpdate(), lines 143-168) and
      cannot distinguish "index shifted, content identical" from "content changed at this index".
      preview.ts (this diff) correctly executes its documented contract given that message: any id
      present in the server's fragments response gets full destroy+init lifecycle
      (src/preview/preview.ts:270-330). preview.ts's own reorder-only code path
      (reorderSections(), lines 122-143) is directly unit-tested with a sections:[] message and
      fires zero hooks — that test passes as part of the Phase 1 Vitest run.
```

## Phase 3 — Qualitative code review

**Not run.** Per the prompt: "Runs only when Phases 1 and 2 pass." Phase 2 surfaced a failed
checkpoint (above), so Phase 3 is skipped this iteration. Note for whoever picks up iteration 2:
the evaluator did read the full `src/preview/preview.ts` in the course of root-causing the reorder
finding (reproduced in this handoff, lines 1-419) and it appears internally consistent with the
generator's described lifecycle contract (wrapper insert/destroy mechanics, batch ordering,
`:scope >`-scoped tracked-id removal, `queryOwnSet`'s per-id `CSS.escape`d selector) — but this was
incidental reading in service of the browser finding, not a systematic Phase 3 pass, and should not
be treated as a substitute for it.

## A9 Disposition Facts

- Playwright spec `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts`: **passed**,
  **unedited**, 2/2 tests, 8.6s wall-clock, project `spot-check-premium`.
- Lifecycle instrumentation log excerpts: see Checkpoints section above (edit / add / delete all
  clean; reorder shows the destroy+init anomaly with full postMessage evidence).

## Feedback

```yaml
feedback:
  - issue: >
      Live drag-reorder in the premium editor (page 5, Call to Action <-> Feature Layout swap)
      causes preview.ts to run full destroy+init lifecycle on both moved sections instead of a
      pure reorder, contradicting the literal wording of this task's Scenario A step 6 acceptance
      check ("__sekLog gains NO entries" on reorder).
    why: >
      Root cause is fully attributable to src/hooks/usePreview.ts's index-based dirty-tracking
      (unmodified by this diff, and explicitly listed as an out-of-scope file for lpl-3-1). preview.ts
      itself has no defect here: it correctly applies its documented "any id present in the
      fragments response gets full lifecycle" rule, and its own reorder-only code path is directly
      unit-tested and passes. Sending this back to the generator to "fix" within lpl-3-1's declared
      three-file surface is not possible without either (a) violating the file-containment rule by
      touching usePreview.ts, or (b) adding content-equality dedup logic to preview.ts that goes
      beyond what the brief specified (comparing incoming fragment HTML against currently-rendered
      HTML before deciding to re-fire hooks) — itself a design decision a human should weigh in on
      given it changes the client/server contract's implicit trust model (client currently trusts
      "if the server returned a fragment for this id, render it," full stop).
    suggestion: >
      Recommend the human/orchestrator reviewing this iteration make an explicit scope call rather
      than treating this as a normal iterate-and-fix loop: either (a) descope this specific
      reorder-no-lifecycle live-browser assertion for lpl-3-1 as a known, tracked limitation (the
      unit-tested reorder-only path remains the source of truth for preview.ts's contract), with a
      follow-up task against usePreview.ts's dirty-tracking to fix the upstream index-diffing gap,
      or (b) explicitly amend lpl-3-1's surface to permit a documented preview.ts-side
      content-equality check. Either way this should not consume this task's iteration budget on a
      fix the generator cannot make within its current file-containment rule.
    files: ["src/preview/preview.ts", "src/hooks/usePreview.ts"]
```

## Verdict

```yaml
verdict: iterate
iteration: 1
```

Applied strictly per the verdict rules table (any browser check failure, iteration < 3 -> iterate),
notwithstanding the root-cause attribution above pointing outside this task's file surface — that
attribution is provided as context for the human/orchestrator decision, not as a self-granted
exception to the verdict rule.
