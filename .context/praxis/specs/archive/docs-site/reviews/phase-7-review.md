# Code Review: docs-site - Phase 7: Editing (content-editor track)

## Summary

Phase 7 has one implementation task (ds-7-1) and this review (ds-7-review). ds-7-1 authored
five editor-track MDX pages in place over ds-2-1's stubs, as prose only (no screenshots),
grounded in the live React-app source under `src/`:

- `editing/composing-pages.mdx` — the section list as an accordion of cards; add via the
  single-type-auto-add vs. picker (Sections / Global Sections / Clipboard tabs); drag-to-reorder
  scoped WITHIN a level (each `ComponentList` owns its own dnd-kit `DndContext`); duplicate/remove
  with the inline confirm and the stronger inline-section warning; recursive nesting.
- `editing/editing-values.mdx` — filling fields as a form; conditional visibility via `showWhen`
  subscribing to a sibling field, with the two source-verified comparison subtleties (boolean-false
  matches empty/unset; numeric `0` is NOT treated as off).
- `editing/history-and-clipboard.mdx` — undo/redo with the 500 ms same-field coalescing window
  (section ops never coalesce); a read-only JSON source view; the per-user server-side section
  clipboard capped at 50 entries.
- `editing/lost-values.mdx` — the Inactive Fields panel (count badge, per-entry truncated preview,
  Copy, undoable Delete); recovery on next mount; cross-linked to `core-concepts/lost-values.mdx`
  rather than duplicating it.
- `editing/live-preview.mdx` — the split-pane preview; FREE + opt-in per post type via
  `preview: true`; `$sekAttr` fidelity marker; debounced fragment-vs-full-reload update mechanism.

There are no generated fragments in the editor track and no live agent-browser walkthrough gate —
the single gate is `docs-build`, which passes. The prose-only decision (human-confirmed at task
creation) governs the whole track; ds-7-1 matches it, and the deferred/never-captured
`editor-inactive-fields-panel.png` shot is not referenced anywhere. No `src/` source was touched.

The implementation is clean, accurate, and fully scope-contained. No findings at any severity.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| docs-site/src/content/docs/editing/composing-pages.mdx | body authored in place; frontmatter untouched | PASS |
| docs-site/src/content/docs/editing/editing-values.mdx | body authored in place; frontmatter untouched | PASS |
| docs-site/src/content/docs/editing/history-and-clipboard.mdx | body authored in place; frontmatter untouched | PASS |
| docs-site/src/content/docs/editing/lost-values.mdx | body authored in place; frontmatter untouched | PASS |
| docs-site/src/content/docs/editing/live-preview.mdx | body authored in place; frontmatter untouched | PASS |

Scope confirmed via `git diff --name-status 2f5e74fd..6ccdbf9a` (the ds-7-1 commit): the only
product-source changes are the five `editing/*.mdx` pages; the remainder are task-folder handoffs,
`progress/`, and `tasks/index.yaml`. No edit to `astro.config.mjs`, other parts' stubs,
dev-track/reference pages, or anything under `src/` (the React app).

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| docs-build (`cd docs-site && npm run build`) | PASS | Re-run independently, exit 0. All five `/editing/*` routes present; frontmatter validation and MDX/internal-link compile clean. Only pre-existing, diff-unrelated warnings (404 sitemap entry, missing `site` config). |
| Prose-only / no deferred-PNG reference | PASS | `rg -n '!\[|astro:assets|\.png' docs-site/src/content/docs/editing/` → exit 1 (no matches). `rg -n 'editor-inactive-fields-panel' docs-site/src/content/docs/editing/` → exit 1 (no matches). |
| Type-check / Lint / Tests / Build (root suites) | N/A | No `src/`/`.php` source touched this phase. |
| docs-test | N/A | No generator unit surface added; the editor track consumes no `_generated` fragments. |

There is no generated-fragment-integrity row this phase by design.

## What's Good

- **Source-grounding discipline is exemplary.** Every load-bearing behavioural claim was verified
  against the named live source and independently re-verified here: clipboard cap
  (`ClipboardTab.tsx:14` `MAX_CLIPBOARD_ENTRIES = 50`, `:15` `SOFT_CAP_THRESHOLD = 45`), coalescing
  (`historyManager.ts:43` `coalesceWindowMs: 500` gated by `isSectionOperation`), per-level drag
  isolation (`ComponentList.tsx:52-66` code comment explicitly documents the `DndContext` boundary),
  the `showWhen` numeric-`0` subtlety (`useFieldVisibility.ts` `matchesCondition` — boolean-`false`
  matches `false`/`''`/`undefined`/`null` but NOT `0`, per the ifm-4-review M1 reference in-source),
  and live-preview tiering (`README.md:252-254` — "ships in the **free** build … **opt-in per post
  type** … `preview: true`"). The pages match source byte-for-byte on each.
- **A genuinely truer claim than the staged source.** The generator cut a fixed history-cap number
  after finding the wired limit is `VITE_HISTORY_LIMIT || (DEV ? 20 : 100)` — build-dependent and
  env-overridable — describing it qualitatively instead. This is `spec-assumption-verification`
  working as intended, catching a wrong-for-dev-builds number that the staged summary's "default
  `maxEntries: 100`" would have propagated.
- **Correct track boundaries.** `showWhen` authoring is cross-linked to
  `/defining-sections/field-types/` rather than re-specified; `triggersPreviewRefresh` mechanics are
  left to the dev track; `lost-values.mdx` complements rather than duplicates the concept page. The
  register stays docs-deep with no marketing language.
- **Prose-only convention held cleanly**, sidestepping the docs-build break that a reference to the
  never-captured `editor-inactive-fields-panel.png` would have caused, and the carry-forward is
  recorded unconditionally.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially.

### Critical (C)

None.

### High (H)

None. Specifically checked and cleared:

- **No embedded screenshots and no reference to the deferred PNG** — the sweep returns zero matches
  across the track. A reference to `editor-inactive-fields-panel.png` would have been High (broken
  build/asset); none exists.
- **No premium-gating exposition** — the only two premium mentions (`composing-pages.mdx`: "Global
  Sections tab when the premium plugin provides shared sections"; `live-preview.mdx`: "not something
  you need the premium plugin for") are tier-label-only, with zero exposition of build flags,
  feature-flag groups, gating mechanics, cross-plugin wiring, or the licensing layer. Not a finding.
- **No `src/` edit** — scope containment confirmed via `git diff --name-status` across the phase
  range; product source untouched.

### Medium (M)

None. Each Phase-7-specific accuracy dimension was spot-checked against live source and confirmed
(see Appendix A). The field-type count discipline did not come up — no page cites README's stale
"32" or any bare count; the subject matter doesn't require one, so the "43 at the time of writing"
rule correctly wasn't invoked. Author-in-place discipline holds: `rg -n 'sidebar:|order:|template:'`
over the five pages returns no matches (exit 1); frontmatter is `title`(quoted)+`description` only;
slugs unchanged. MDX-comment hazard checked (`rg -n '\{/\*'` → exit 1, no live comments). No AVL row
was overclaimed to Confirmed (ds-7-1 closes none by design).

### Low (L)

None.

### Process Observations

#### Common Friction Points

None. All three process reflections (`process-reflection-{generator,evaluator,documentation}.md`)
report empty `tool_friction` and empty `suggestions`. The generator's batched parallel Reads over
~16 source files and targeted `rg` for exported function signatures in the 1212-line
`sectionsDataLayer.ts` landed on the first attempt; `npm run build` ran clean first try; the
evaluator's self-signalling image-sweep (`exit 1 = success`) and `echo "exit=$?"` pattern removed
PIPESTATUS ambiguity.

#### Effective Patterns

- **Staged source anchor with file:line surface** (`generator/editor-track-sources.md`) let the
  generator navigate directly to the load-bearing lines rather than re-deriving them — the reflection
  explicitly credits it for the clean single-pass source reads.
- **Three-layer source verification** (generator cites file:line → evaluator re-verifies against live
  source → this review re-verifies a third time) caught nothing wrong because nothing was wrong, but
  the layering is the reason the accuracy confidence is high.

#### Prompt Improvement Recommendations

None. The prompts produced exactly the intended deliverable with zero iterations and zero friction.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

ds-7-review has no prescribed lessons of its own. ds-7-1's two prescribed lessons, verified against
the git diff and built content:

- **`spec-assumption-verification` (weight 3)** — PRESCRIBED, APPLIED, CONFIRMED BY EVIDENCE. Every
  editor-behaviour claim is grounded in live `src/` source, not remembered facts or the stale README
  "32". Independently re-verified: clipboard cap, coalescing window + section-op exclusion, per-level
  drag isolation, the `showWhen` boolean/numeric comparison rules, Delete undo-ability, and the
  free/opt-in preview tiering all match source exactly. The lesson demonstrably prevented a real
  mistake — the history-cap number was cut precisely because the live source (`HistoryContext.tsx:7`)
  diverged from the staged summary's "100". Textbook effective application.
- **`test-failures-never-out-of-scope` (weight 5)** — PRESCRIBED, APPLIED, CONFIRMED. `docs-build`
  is green (exit 0, re-run here); no red gate was passed through. No red gate arose, so the lesson
  applied in preventive mode.
- **`schema-generation-invariant`** — correctly NOT applied (no `_generated` fragments in the editor
  track). Its absence is not a finding, per the prompt.

No discrepancies: no lesson was claimed-but-contradicted, no non-prescribed lesson was violated, and
both prescribed lessons appear in session-019's `lessons_applied`.

### Suggested Actions

- **New lessons**: none. Phase 7 surfaced no un-captured pattern.
- **Weight adjustments**: none. `spec-assumption-verification` (3) and
  `test-failures-never-out-of-scope` (5) both applied cleanly at their current weights across the
  docs-content phases (ds-5-1, ds-6-1, ds-7-1); no adjustment is warranted on the strength of one
  more clean application.
- **Summary rewrites / deprecations / merges**: none.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ds-7-1** (`task-creation-result.md` present; manifest `customisations` block reviewed):

- **Prompt effectiveness**: The generator produced exactly what the task-creation reasoning
  intended — five prose-only pages authored in place, one-to-one onto the stub slugs, each subject
  grounded in the named source. Zero iterations (evaluator passed iter-1). No deviation from intent.
- **Prompt issues**: None. No generator struggle was traceable to ambiguous or conflicting
  instructions; `tool_friction: []` in all three reflections.
- **Template catalogue usage**: The manifest's three adaptations of the base templates
  (`generator/general.md` as a content-authoring brief with no agent-browser leg;
  `evaluator/prompt.md` stripped to docs-build + content/structural + domain-tuned qualitative,
  dropping the entire `_generated`-fragment apparatus; `documentation/deviation.md` for the standing
  screenshot-deferral carry-forward) all matched the task shape precisely. This mirrors the ds-6-1
  selection minus the generated-fragment concerns — a well-fitted reuse.
- **Validations accuracy**: The `[docs-build]` array was correct and complete for a prose-only MDX
  deliverable. The evaluator caught what it should (build gate + prose-only sweep + source-accuracy
  spot-check) and marked the inapplicable root suites `not-applicable` with per-line rationale rather
  than silently dropping them.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ds-7-1 | templates/base/standard-pipeline.yaml | 11 (generator/general.md as content brief, no agent-browser leg; evaluator stripped of `_generated`-fragment apparatus; documentation/deviation.md for standing carry-forward; prose-only decision; `[docs-build]`-only validations; staged source anchor; predecessor + dependency-array notes; lessons; models) | None structural — all steps ran and produced the expected handoff formats. |

### Pattern Observations

- **Customisation candidates**: The "content-authoring adaptation of `generator/general.md` with no
  agent-browser leg + evaluator stripped of the generated-fragment apparatus" pattern has now
  recurred across ds-6-1 and ds-7-1 (and partially ds-5-1). It is a stable, well-understood shape
  handled cleanly via manifest `customisations` each time. It is a *candidate* to note, but not yet
  worth a dedicated template variant — the customisations are legible and cause no friction, and the
  remaining content phase (ds-8-1) re-introduces generated fragments, so a "prose-only content"
  variant would not cover the next phase anyway. Recommend continuing with per-task manifest
  customisation.
- **Context removal candidates**: None. `editor-track-sources.md` was used and credited.
- **Optional step candidates**: None (single-task phase).
- **Handoff format candidates**: None. Every handoff parsed cleanly downstream.

### Specific Recommendations

None. Phase 7 executed cleanly end-to-end with zero iterations, zero friction, and correct template
selection. No template change would have improved the outcome. (Recording "no recommendation" here
is the audit-trail entry, not an omission.)

---

## Phase 7-Specific Analyses

### Appendix A — Editor-Track Accuracy & Screenshot-Deferral Verification

| Contract | Present? | Evidence — file/citation | Verdict |
|----------|----------|--------------------------|---------|
| composing-pages grounded in source | Yes | Per-level drag isolation matches `ComponentList.tsx:52-66` (in-source comment documents the exact `DndContext` A/B boundary), `:209-255` (`DndContext`+`SortableContext` per instance); duplicate/remove + inline confirm + inline-section stronger warning consistent with `ComponentCard.tsx` handlers. | MATCH |
| editing-values grounded in source | Yes | `showWhen` sibling subscription + comparison rules match `useFieldVisibility.ts` `matchesCondition`: boolean-`false` matches `false`/`''`/`undefined`/`null`; numeric `0` NOT treated as off (in-source comment cites ifm-4-review M1 — the page's exact nuance). | MATCH |
| history-and-clipboard grounded in source | Yes | 500 ms coalescing (`historyManager.ts:43`), `isSectionOperation` gates the coalescing branch (`:46,74`); clipboard cap 50 / soft 45 (`ClipboardTab.tsx:14-15`); source view described read-only (correct — `SourceView` reads `values`); history cap stated qualitatively (correct — wired limit `VITE_HISTORY_LIMIT || (DEV?20:100)` per `HistoryContext.tsx:7`). | MATCH |
| lost-values grounded in source | Yes | Copy/Delete + undoable Delete via `removeSectionLostValueWithPatches` pushing a `lostValue:`-prefixed history entry (`EditorStateContext.tsx`); next-mount recovery is a clearly-flagged, source-consistent inference (config reaches `ConfigProvider` as a static prop). Cross-links `/core-concepts/lost-values/`. | MATCH |
| live-preview grounded in source | Yes | Split-pane + save-as-draft state (`PreviewPanel.tsx` `!postId || postId < 0`); debounced fragment `postMessage`/`sek:update` vs full reload (`usePreview.ts`, `previewDebounce=500`); `$sekAttr` fidelity marker quoted from README. | MATCH |
| Live preview is FREE + opt-in | Yes | `live-preview.mdx:6-10` states free + opt-in per post type via `preview: true`, grounded verbatim in `README.md:250-254` ("ships in the **free** build … **opt-in per post type** … `preview: true`"). Not mis-tiered, not omitted. | MATCH |
| Prose-only / no embedded screenshots | Yes | `rg -n '!\[|astro:assets|\.png' docs-site/src/content/docs/editing/` → exit 1 (no matches). No page references `editor-inactive-fields-panel.png` → exit 1. | PASS |
| Screenshot carry-forward recorded | Yes | Unconditional `COORDINATION-NOTE (open): [ds-7-1 → ds-9-1]` present in `session-019.md:60` and `documentation-result-1.md:48`, routing editor-track screenshot wiring + the deferred inactive-fields shot to ds-9-1. | PASS |
| AVL row overclaim | No | ds-7-1 closes no AVL row (documentation step audited A1–A5, closed none — correct for a content phase over already-built machinery). `spec.md` unedited. | PASS |

### Open Coordination-Note Sweep Disposition

`rg -n 'COORDINATION-NOTE \(open\)'` across `progress/` and `tasks/` — genuine open marker lines and
their disposition:

- **[ds-7-1 → ds-9-1]** (session-019) — editor-track screenshot wiring + the deferred
  `editor-inactive-fields-panel` shot. **RE-CARRY** — this is the standing carry-forward this phase
  was required to emit; correctly present and owned by ds-9-1. Confirmed as standing scope, not a
  runtime deferral.
- **[ds-4-2] editor-inactive-fields-panel + premium-global-sections-list deferred shots**
  (session-013) — **RE-CARRY to ds-9-1.** Pre-existing; not a Phase-7 gap. The prose-only decision
  means ds-7-1 does not consume the shot; the deferral remains ds-9-1's to reconcile.
- **[ds-4-2] UsageIndexer.php usage-detection mismatch (empty-data gap)** (session-013) —
  **RE-CARRY to ds-9-1.** Pre-existing premium usage-index data gap; outside Phase 7's editor-track
  scope.
- **[ds-4-2] ~17 wp-admin PHP-deprecation-banner production re-shoot** (session-013, registered by
  ds-4-review L2) — **RE-CARRY to ds-9-1.** Cosmetic admin-capture re-shoot; not a Phase-7 gap.
- **[ds-6-1 → ds-8-1]** (session-017) — exhaustive per-type field-type reference deferred to Phase 8.
  **RE-CARRY to ds-8-1.** Owner is a not-yet-run phase; correctly still open.

(The session-014 `COORDINATION-NOTE (open)` occurrences are ds-4-review's narrative describing the
notes it *registered*, already dispositioned FIXED there — not additional open notes.) All open notes
belong to future owners (ds-8-1, ds-9-1); none is a Phase-7 obligation, and none was silently carried
past. The one note ds-7-1 was required to emit is present and correctly unconditional.

---

## Recommendation: APPROVE

Phase 7 is sound. The five editor-track pages are accurate against live source on every load-bearing
claim (independently re-verified in Appendix A), the single `docs-build` gate passes, the prose-only
convention holds with zero embedded screenshots and no reference to the deferred/never-captured PNG,
scope is fully contained (no `src/` edit), both prescribed lessons are genuinely applied (with
`spec-assumption-verification` catching a real would-be error in the history-cap number), and the
required screenshot carry-forward to ds-9-1 is recorded unconditionally. All open coordination notes
are correctly dispositioned to their future owners. There are no findings at any severity, so there
is nothing to route to review-fix.
