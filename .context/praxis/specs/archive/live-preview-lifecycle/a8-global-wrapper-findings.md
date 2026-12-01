# A8 Findings — Global-Wrapper Fragment Path

## 1. Header

- **Date**: 2026-07-16
- **Task**: lpl-3-2 (`.context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-2/`)
- **Author**: generator agent (autonomous diagnostic run)
- **Working-tree-at-start assertion**: `git status --porcelain` was clean at session start (verified
  before any change; `main` at commit `baf4af67`).
- **Target**: premium Docker site (`sek.dev.tom-hopkins.com`, container `sek_premium_php_cli` /
  `sek_premium_mysql` / `sek_premium_php_fpm`, verified via `make ps SITE=premium`).
  - Throwaway page: post id **286**, title "A8 diagnostic" (created via `wp post create
    --post_type=page --post_status=publish --porcelain`).
  - Global-section row: `unique_id` **378688b5-de4d-4bbe-a9b0-dfc7c43e618a**, name "A8 Global
    Diagnostic", containing one `blocks.cta-1`-templated "Call to Action" child (heading "A8
    diagnostic CTA heading"), created through the Global Sections admin UI (no pre-existing global
    sections were found — `SELECT * FROM wp_sek_global_sections` returned zero rows before this
    task).
  - Page content: two top-level sections — one `__global_wrapper__` instance referencing the row
    above (instance id `c0a70765-ec80-4b4e-9a83-922065abd9da`), one ordinary sibling `blocks.cta-1`
    "Call to Action" section (instance id `c879e032-e148-4036-b665-b9d0913e9926`, text "A8
    diagnostic sibling CTA text").
- **Fixture-isolation assertion**: page 286 was deleted (`wp post delete 286 --force`) and the
  global-section row was deleted (`DELETE FROM wp_sek_global_sections WHERE unique_id=
  '378688b5-de4d-4bbe-a9b0-dfc7c43e618a'`, verified `COUNT(*) = 0` afterward) in cleanup. All
  in-editor probe edits (field edits, duplications, a full-reload trigger) were never saved back to
  WordPress — `wp post meta get 286 _sek_data` immediately before deletion showed byte-identical
  content to the single post-creation save, confirming every probe operated purely on client-side
  React state plus the server's stateless preview endpoints, never touching persisted data.

## 2. Summary

**Outcome: B — degraded.** Editing/adding a `__global_wrapper__` reference while live preview is
open reaches `PreviewController::renderFragments`, which silently drops the wrapper's fragment
(its `templatePath` is always empty, tripping the `empty($templatePath) → continue` guard) and
returns an empty `fragments` object with no warning and no error. The client receives this cleanly,
takes no action for that id, and the global section's own preview content goes stale — but nothing
crashes, the sibling section and the rest of the preview surface keep working normally, and a full
preview reload (any `triggersPreviewRefresh` field) restores correct rendering via the unaffected
full-page path. A separate, more severe client-side crash was found while probing this path — see
§6 — but it does not occur on the fragment/render path A8 concerns and does not change this
Outcome-B verdict.

## 3. Outcome decision: B

**Empirical signature observed** (matches the architectural-question's Outcome B definition
verbatim): the preview surface as a whole keeps working — sibling edits update in place (§4.3),
nothing crashes across three independent global-wrapper mutation cycles (§4.5), the new client's
tracked-id scoping leaves the wrapper's anchor-less children untouched (§4.1, §4.3) — but the
global section's own fragment is non-functional: the fragments response carries an **empty**
`fragments` payload for the wrapper's id (not a `sek-preview-error` div, but functionally
equivalent — no usable HTML is ever produced), and the wrapper's rendering **goes stale until a
full preview reload** (§4.2, §4.4).

**Rejecting Outcome A (works)**: editing/adding a global reference never produces usable HTML on
the fragment path — the response is unconditionally `{"fragments":[]}` for the wrapper's id, every
time (§4.2, §4.5), so A8 does not hold as originally assumed.

**Rejecting Outcome C (broken)**: no uncaught client error, no poisoned update cycle, and no
deletion of resolved global children occurred on the fragment/render path itself across three
repeated cycles (§4.5); the sibling section and the rest of the editor remained fully responsive
throughout, and a full reload cleanly recovers correct rendering (§4.4). The severe crash found
in §6 happens in a different subsystem (the section-*add* picker's config resolution,
`addSectionWithPatches`) that never reaches `PreviewController::renderFragments` or any fragment
POST at all — it is evidence for a different, unrelated defect, not for this Outcome decision.

## 4. Findings / evidence

### 4.1 Baseline observation (before any edit)

With the throwaway page open in the editor and live preview loaded, the resolved DOM inside
`[data-sek-sections]` was:

```
1. <section class="section_cta1"> (no data-section-id) — resolved global child, heading "A8 diagnostic CTA heading"
2. <section class="section_cta1" data-section-id="c879e032-e148-4036-b665-b9d0913e9926"> — the ordinary sibling
```

The resolved global child correctly carries **no** anchor (spec A5, confirmed still holding), and
no element anywhere carries the wrapper instance's own id (`c0a70765-...`) — consistent with the
architecture: the wrapper handle has no template of its own, so nothing in the DOM is addressable
by that id. Screenshot: `handoffs/screenshots/00-editor-loaded.png`.

### 4.2 Probe 1 — editing the global reference

**UI mechanism note**: the referencing page's `GlobalSectionField` (`src/components/fields/
GlobalSectionField.tsx`) exposes no in-place picker to swap `reference.unique_id` once set — only
"Edit in new tab" (navigates away to the global section's own editor) and "Refresh" (re-fires
`onChange({ unique_id: uniqueId })` with the *same* value, per the component's own inline comment:
"re-trigger the preview by calling onChange with a fresh object literal"). Both **Refresh** and
**Duplicate Global Section** (which inserts a brand-new `__global_wrapper__` instance with a fresh
id, same reference) were exercised as the two real, crash-free, UI-exposed ways to dirty a
global-wrapper section under live preview. (A third avenue — the "Global Sections" tab of the
section-*add* picker used a second time — was also attempted and is documented separately in §6;
it crashes before reaching the fragment path at all and is excluded from this Outcome decision.)

**Refresh button — sub-finding, informational**: clicking Refresh produced exactly one fetch,
verbatim:

```
POST https://sek.dev.tom-hopkins.com/sek-preview/286/fragments
reqBody: {"sections":[]}
status: 200
resText: {"fragments":[]}
```

No entry for the wrapper's id appears even in the *request* body. Root cause (confirmed by reading
`src/hooks/usePreview.ts:136-206`, `sendUpdate`): `getDirtySectionsSince(watermark)` (the coarse,
path-based gate) is non-empty — a genuine immer patch was recorded — so `sendUpdate` does not
early-return, but the id-keyed content comparison introduced by lpl-3-1 (`sectionValuesEqual`,
`usePreview.ts:72-75`, `===` fast path falling back to `JSON.stringify` equality) excludes the
wrapper from `sectionData` because `{unique_id: "378688b5-..."}` is byte-identical before and
after the click — only the object *reference* changed, not its content. **This means the Refresh
button, whose sole documented purpose is "re-trigger the preview," can never again cause the
wrapper's own content to be resent on the fragment path** under the current (post-lpl-3-1)
dirty-tracking model; the comment inside `GlobalSectionField.tsx:85-93` describing the old
index-based behavior ("the patch is recorded... usePreview picks up the dirty section") is stale
relative to lpl-3-1's rewrite. This is a genuine, separate, small defect worth naming in
Recommendations, but it does not by itself answer A8 (no fragment for the wrapper was ever
attempted, successfully or not).

**Duplicate Global Section — the direct test**: clicking "Duplicate Global Section" inserts a
brand-new `__global_wrapper__` instance (guaranteed dirty — no prior baseline for its id). This
produced, verbatim:

```
POST https://sek.dev.tom-hopkins.com/sek-preview/286/fragments
reqBody: {"sections":[{"id":"58ccbced-1f76-4d30-b17d-f141686ebce2","templatePath":"","handle":"__global_wrapper__","values":{"reference":{"unique_id":"378688b5-de4d-4bbe-a9b0-dfc7c43e618a"}}}]}
status: 200
resText: {"fragments":[]}
```

`"templatePath":""` confirms the spec's suspicion directly: a `__global_wrapper__` instance
carries no `templatePath` in the values record (confirmed independently via `wp post meta get 286
_sek_data`: the wrapper's stored entry has only `id`/`handle`/`values`/`order`, no `templatePath`
key at all). Server-side, `PreviewController::renderFragments`
(`site/web/app/plugins/section-editor-kit/includes/PreviewController.php:374-445`) reads
`$templatePath = $section['templatePath'] ?? ''` (line 383) and immediately hits `if
(empty($id) || empty($templatePath)) { continue; }` (lines 386-388) — the wrapper's fragment is
skipped entirely, before `isAllowedPath`, before the render call, before the detection/fallback
logic, before the `warnings[]` channel. No error is thrown; no warning is recorded; the entry is
simply absent from the response. This is why `resText` is `{"fragments":[]}` — an empty JSON
array (PHP's `json_encode` of an empty associative array `[]`), not an object with an error key.

**Client reaction**: `preview.ts`'s `handleUpdate` (`src/preview/preview.ts:216-362`) computes
`updateIds`/`insertIds` purely from `Object.keys(data.fragments)` (line 272) — since the wrapper's
id is absent from `data.fragments`, it is never classified as update or insert, so **no DOM
mutation is attempted for it at all**: no wrapper insertion, no lifecycle hooks, no error state.
Confirmed empirically — the preview DOM after the Duplicate click was unchanged from baseline
(still exactly 2 direct children; the duplicated wrapper's resolved content never appeared).
Screenshot: `handoffs/screenshots/04-probe1-duplicate-wrapper-no-fragment.png`.

### 4.3 Probe 2 — editing the sibling section

Editing the sibling CTA's text field (`"A8 diagnostic sibling CTA text"` →
`"...EDITED"`) produced, verbatim:

```
POST https://sek.dev.tom-hopkins.com/sek-preview/286/fragments
reqBody: {"sections":[{"id":"c879e032-e148-4036-b665-b9d0913e9926","templatePath":"blocks.cta-1","handle":"cta","values":{"text":"A8 diagnostic sibling CTA text EDITED","button":[{"id":"c1e3fbad-91b0-4425-8933-11416e591460","handle":"button_config","values":{"text":"Click me","url":""}}]}}]}
status: 200
resText: {"fragments":{"c879e032-e148-4036-b665-b9d0913e9926":"<section class=\"section_cta1\" data-section-id=\"c879e032-e148-4036-b665-b9d0913e9926\">...</section>\n"}}
```

The sibling's fragment landed correctly (a real, anchored `<section>` element, applied via the
normal update path). The DOM read immediately after showed the sibling's element set replaced
in-place while **both** resolved global-wrapper elements (the original plus the earlier duplicate,
still anchor-less) remained untouched — same node content, same position. No console errors, no
`sek-preview-error`. Screenshot:
`handoffs/screenshots/06-probe2-sibling-edit-globals-survive.png`.

### 4.4 Full-reload recovery (contained-degradation evidence)

To confirm the degradation is recoverable rather than permanent, the `bg_color_2` field
(`site/web/app/themes/sage/config/post-types/main.yaml:31-34`, `triggersPreviewRefresh: true`) was
changed, which forces `usePreview.ts`'s `needsFullReload` branch
(`src/hooks/usePreview.ts:151-170`) and triggers `PreviewPanel`'s `/full` endpoint POST — the
same full-Sage-template path used at initial load (point C in the render-threading research,
`sek-section.blade.php`'s `__global_wrapper__` branch, `Bootstrap.php:116-127`'s
`sek/render_global_section` handler). After this reload, the DOM correctly showed **three**
sections: both resolved global-wrapper copies (each rendering "A8 diagnostic CTA heading",
anchor-less) plus the sibling — the previously-invisible duplicate now rendered correctly.
Screenshot: `handoffs/screenshots/05-after-full-reload-duplicate-appears.png`. This directly
confirms Outcome B's "goes stale until a full preview reload" clause: the full-page render engine
handles `__global_wrapper__` correctly (as it always has, per lpl-2-1/lpl-3-1's closed A5 row);
only the incremental fragment path silently fails for this handle.

### 4.5 Repeat-edit check (B-vs-C discriminator)

Both mutation paths were repeated a second and third time in the same session:

- Sibling edited twice more (`"...EDITED"` → `"...EDITED AGAIN"` → `"...FINAL CHECK"`): each
  edit produced a correct, anchored fragment and a successful in-place DOM update; no degradation,
  no accumulation of stale state.
- A second global-wrapper instance (the second copy, from §4.4) was duplicated again (fourth
  instance, third exercise of the fragment-path gap): produced the identical signature —
  `reqBody` carrying `{"id":"6ee0f84f-...","templatePath":"","handle":"__global_wrapper__",...}`,
  `resText` = `{"fragments":[]}`, no crash, `document.querySelectorAll('iframe').length` stayed at
  `1` throughout. An `error`/`unhandledrejection` listener installed on the top window (mirroring
  the fetch-capture pattern) recorded **zero** entries across this entire probe sequence.

The behaviour is stable and identical on every repetition — a clean, reproducible one-off
degradation per mutation, not an accumulating/poisoning cycle. This is the concrete evidence for
rejecting Outcome C's "poisons the whole update cycle" clause.

## 5. Recommendations for successor(s)

**No fix is authored by this task.** For Outcome B, the spec's own action path (architectural-
question.md) calls for: record the evidence and the exact degradation shape (done, above), reject
A and C (done, above), update AVL row A8 → `Refined` with the qualification (done, §7 below), and
supply documented-limitation wording for lpl-5-1's theme-author guide. Candidate wording:

> **Global sections and live preview.** Adding or duplicating a global-section reference while
> live preview is open does not update incrementally — the preview silently keeps showing the
> section's prior state (or nothing, for a brand-new reference) until the next full preview reload
> (triggered automatically by certain settings fields, or by reopening the editor). Editing fields
> *inside* the referenced global section from its own editor and returning does not currently
> refresh the reference's preview at all (the "Refresh" control re-sends the same reference value
> and is a no-op under the current dirty-tracking model). This is a known limitation of the
> fragment-rendering path for global sections; full-page preview and the published page always
> render global-section content correctly.

A future fix task (not authored here — human scope decision per the spec's own framing, though
this is Outcome B rather than the Review-Trigger-firing Outcome C) would need to either (a) give
the fragments endpoint a resolution path for `__global_wrapper__` mirroring the Blade partial's
`sek/render_global_section` action (so `renderFragments` can produce real HTML for a wrapper id
instead of skipping it), or (b) have the client treat a `__global_wrapper__` id as
always-full-reload (extending the existing `triggersPreviewRefresh` mechanism) rather than
attempting a fragment update it can never satisfy. Either direction is real design work, not a
"1hr surgical patch" — sizing is a decision for whoever scopes that task, not this diagnostic.

Separately, the Refresh-button no-op (§4.2) is a small, independently fixable defect (either make
`sectionValuesEqual` an intentional non-guard for this one field, or give `GlobalSectionField` a
different dirtying mechanism, or simply delete the now-nonfunctional Refresh affordance and its
stale comment) — worth a follow-up ticket regardless of how the larger fragment-path gap is
resolved.

## 6. Out-of-scope observations

**Critical, unrelated, reproducible client crash — NOT part of this Outcome decision.** Attempting
to add a **second** `__global_wrapper__` reference to the same page via the standard "Add a
section" picker's "Global Sections" tab (as opposed to the "Duplicate Global Section" button used
for this task's actual probes) throws an uncaught error that unmounts the entire React editor root
— not just the preview iframe. Reproduced twice, byte-identical stack both times:

```
Uncaught Error: Section config not found for handle: __global_wrapper__
    at main-Bpft1Zr3.js:1772:13
    at Immer2.produce (main-Bpft1Zr3.js:623:20)
    at Immer2.produceWithPatches (main-Bpft1Zr3.js:659:27)
    at addSectionWithPatches (main-Bpft1Zr3.js:1883:10)
```

Effect: `document.querySelectorAll('iframe').length` drops to `0`; `.sek-editor__root`'s
`innerHTML` becomes empty (`""`); the entire section-editing UI disappears (Screenshot:
`handoffs/screenshots/03-crash-reproduced.png`, reproduced after `02-after-insert-second-wrapper.png`
showed the same collapse on first occurrence). A full browser page reload (navigating back to
`post.php?post=286&action=edit`) fully recovers the editor (the crash was never persisted — no
`Update` click occurred), confirming this is a client-side render crash, not data corruption.

This never reaches `PreviewController::renderFragments` or any `/sek-preview/*` endpoint — it
happens entirely inside client-side section-add config resolution (`addSectionWithPatches`,
compiled from `src/lib/sectionsDataLayer.ts`'s add-section recipe machinery), before any preview
message is even constructed. It is a different subsystem from the one this task diagnoses, and per
the no-fix discipline this diagnostic leaves it untouched — but its severity (a full editor crash,
not merely a preview degradation) and its direct adjacency to `__global_wrapper__` handling make it
worth flagging prominently for separate triage, likely as its own audited/fixed task. Suspected
cause (not verified further, per no-fix discipline): `App.tsx`/`main.tsx`'s comments describe
merging `GLOBAL_SECTION_WRAPPER_CONFIG` into `sectionLists` specifically so that
`ConfigContext.getSectionConfig('__global_wrapper__')` resolves; `AddComponentButton.tsx`'s own
comment ("When the config is not in availableSections (e.g. __global_wrapper__ from...)") suggests
the *second* add attempt reaches a different code path than the dedicated "Global Sections" tab's
first-click flow, one that does the handle→config lookup against `availableSections` directly
rather than through the merged `sectionLists`. Unconfirmed; a future task's diagnostic prerogative.

**Field-mapping oddity, cosmetic, unrelated to A8**: the sibling `blocks.cta-1` section's "CTA
Text \*" / "Button Text \*" field values did not appear in the rendered `<h2>`/button text in
either the preview DOM or the fragment HTML (both stayed empty despite non-empty stored values),
while the *same* Blade template (`blocks/cta-1.blade.php`) rendered the global section's "Heading"
field correctly. Two different `SectionConfig` entries (both labelled "Call to Action" in the
picker) appear to share one Blade template with differing expected variable names. Left
completely untouched — noted only because it was visible in every screenshot's rendered text and a
reader comparing screenshots to reqBody payloads might otherwise wonder why the sibling's edited
text isn't visible in the fragment HTML shown in §4.3 (it is present in `values.text` in the
request; the template simply doesn't bind it to visible markup).

## 7. Git status confirmation

`git status --porcelain` at deliverable-write time shows exactly:

```
?? .context/praxis/specs/live-preview-lifecycle/a8-global-wrapper-findings.md
 M .context/praxis/specs/live-preview-lifecycle/spec.md
?? .context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-2/handoffs/
```

No source file (`src/`, `site/web/app/plugins/`, `site/web/app/themes/`) was modified. The
throwaway page (post 286) and the throwaway global-section row
(`378688b5-de4d-4bbe-a9b0-dfc7c43e618a`) were both deleted in cleanup, verified via `wp post get
286` (post no longer exists) and `SELECT COUNT(*) FROM wp_sek_global_sections` (returns `0`).
