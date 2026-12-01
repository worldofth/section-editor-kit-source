# Generator Result — lpl-3-2: Exercise and record the global-wrapper fragment path (A8)

## Outcome decision: B

Editing (or, more precisely, inserting/duplicating — the only crash-free UI-exposed way to dirty
one) a `__global_wrapper__` reference while live preview is open reaches
`PreviewController::renderFragments`, which silently drops the wrapper's fragment (its
`templatePath` is always empty in the values record, tripping the `empty($templatePath) →
continue` guard at `PreviewController.php:386-388`) and returns `{"fragments":[]}` — no error, no
warning. The client (`preview.ts`'s `handleUpdate`) computes `updateIds`/`insertIds` purely from
`Object.keys(data.fragments)`, so the missing id is never touched: no DOM mutation is attempted,
nothing crashes, and the global section's own preview content simply stays stale until the next
full preview reload (confirmed recoverable — the full-page render path, unaffected, correctly
resolves `__global_wrapper__` both at initial load and after a forced reload). Sibling section
edits continued to work correctly throughout, and the wrapper's own anchor-less resolved children
were never touched by any removal step (A5 holds). Three repeated cycles (duplicate-wrapper twice,
sibling-edit three times) produced an identical, non-poisoning signature each time. This is an
exact match for the architectural-question's Outcome B ("degraded") — full evidence, verbatim
request/response payloads, screenshots, and the mechanism explanation are in the deliverable.

## What was implemented

A three-outcome diagnostic run against the premium Docker site (`sek.dev.tom-hopkins.com`):

1. Created a throwaway global-section row (`378688b5-de4d-4bbe-a9b0-dfc7c43e618a`, "A8 Global
   Diagnostic", containing a `blocks.cta-1` child) via the Global Sections admin UI — the site had
   zero pre-existing global sections.
2. Created a throwaway page (post id 286) and, through the editor UI (agent-browser), added a
   `__global_wrapper__` reference to that global section plus an ordinary sibling `blocks.cta-1`
   section, then saved.
3. Installed the `sek-preview-payload-capture` fetch-patch snippet (from `commands.json`) on the
   preview iframe's `contentWindow`, plus a custom `window.error`/`unhandledrejection` listener, and
   ran the prescribed probe sequence: baseline observation, Probe 1 (editing/inserting a
   global-wrapper reference — tried via the field's "Refresh" button, then via "Duplicate Global
   Section" once Refresh proved to be a content-equality no-op), Probe 2 (editing the sibling), a
   forced-full-reload recovery check, and a repeat-edit check across three cycles.
4. Wrote the deliverable
   `.context/praxis/specs/live-preview-lifecycle/a8-global-wrapper-findings.md` with the outcome
   decision, verbatim evidence (request/response payloads, DOM before/after, screenshots), source
   citations (`PreviewController::renderFragments`, `preview.ts`'s `handleUpdate`,
   `Bootstrap.php`'s `sek/render_global_section` handler, `sek-section.blade.php`'s recursion
   branch), recommendations for lpl-5-1's theme guide, and a prominent out-of-scope critical
   finding (see below).
5. Cleaned up: deleted the throwaway page (`wp post delete 286 --force`) and the throwaway global
   section (`DELETE FROM wp_sek_global_sections WHERE unique_id='378688b5-...'`), verified both
   gone.

## Files changed

- `.context/praxis/specs/live-preview-lifecycle/a8-global-wrapper-findings.md` (new) — the
  diagnostic deliverable.
- `.context/praxis/specs/live-preview-lifecycle/spec.md` — AVL row A8 edited: `Current Status`
  `Pending` → `Refined`, `Validated When` → `Phase 3 (lpl-3-2)`, `Validation Method` → "direct
  exercise on premium Docker site, three-outcome recording", `Outcome` → the one-sentence Outcome-B
  summary (verified via `git diff -- spec.md`, a real hunk).
- `.context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-2/handoffs/screenshots/*.png` (8
  files, new) — `00-editor-loaded.png`, `01-baseline-after-refresh.png`,
  `02-after-insert-second-wrapper.png`, `03-crash-reproduced.png`,
  `04-probe1-duplicate-wrapper-no-fragment.png`, `05-after-full-reload-duplicate-appears.png`,
  `06-probe2-sibling-edit-globals-survive.png`, `07-repeat-check-stable.png`.
- `.context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-2/handoffs/process-reflection-generator.md`
  (new) — tool-friction reflection.
- `.context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-2/handoffs/generator-result-1.md` (this
  file, new).

Throwaway page (post id 286) and throwaway global section
(`378688b5-de4d-4bbe-a9b0-dfc7c43e618a`) were both created and deleted during this task — confirmed
gone via `wp post get 286` (errors "Could not find the post") and `SELECT COUNT(*) FROM
wp_sek_global_sections` (returns `0`). No source file (`src/`, `site/web/app/plugins/`,
`site/web/app/themes/`) was touched — `git status --porcelain` at handoff time shows only the
deliverable, the spec.md hunk, and the task-folder artefacts above.

## Deviations

```yaml
deviations:
  - id: 1
    description: "Outcome B selected: renderFragments silently drops the __global_wrapper__ fragment (empty templatePath → continue guard) with no error/warning; the client leaves the DOM untouched for that id; sibling edits and the rest of the preview surface remain fully functional across 3 repeated cycles, and a full reload recovers correct rendering — a contained, recoverable degradation rather than a working path (A) or a damaging break (C)."
    pre_approved: true
    budget_counted: false
  - id: 2
    description: "Probe 1's literal instruction ('change the wrapper's reference field') could not be executed as written — the GlobalSectionField UI exposes no in-place picker to swap reference.unique_id once set, only 'Edit in new tab' (navigates away) and 'Refresh' (re-sends the same value). Adapted by (a) exercising Refresh anyway, which surfaced a genuine, separate finding (Refresh is now a content-equality no-op under lpl-3-1's dirty-tracking, so it can never dirty the wrapper), and (b) using 'Duplicate Global Section' to insert a brand-new __global_wrapper__ instance as the crash-free, guaranteed-dirty equivalent that directly exercises the fragments endpoint's handling of the handle. Both are documented in the deliverable's §4.2 with full reasoning."
    pre_approved: true
    budget_counted: false
  - id: 3
    description: "A third, more severe finding surfaced while attempting the most literal reading of Probe 1 (adding a SECOND __global_wrapper__ reference via the standard 'Add a section' picker's Global Sections tab, rather than Duplicate): an uncaught client error ('Section config not found for handle: __global_wrapper__', thrown from addSectionWithPatches) unmounts the entire React editor root. This is a genuine, reproducible, severe bug, but it occurs in a different subsystem (client-side section-add config resolution) that never reaches PreviewController::renderFragments or any fragment POST — it does not decide this task's Outcome (which concerns the fragment/render path specifically) and per the no-fix discipline was left untouched. Recorded prominently as a critical out-of-scope observation (deliverable §6) rather than folded into the Outcome decision, since folding an unrelated-mechanism crash into the fragment-path verdict would misattribute causation."
    pre_approved: true
    budget_counted: false
```

## Lessons applied

- **`three-outcome-diagnostic-framework`** (weight 4) — followed the prescribed
  observe-then-categorise discipline throughout: the probe plan (baseline → Probe 1 variants →
  Probe 2 → full-reload recovery check → repeat-edit check) was run and its verbatim evidence
  recorded (request/response payloads in deliverable §4.2–§4.3, DOM snapshots, screenshots) *before*
  the Outcome was decided; source citations (`PreviewController::renderFragments`,
  `preview.ts`'s `handleUpdate`, `usePreview.ts`'s dirty-tracking) were read to *explain* the
  observed empty-fragments signature, not to predict it upfront (source was read for
  architectural orientation before probing, per the prompt's own reading list, but the actual
  Outcome selection — B over A or C — was made only after all five probe steps produced consistent,
  reproducible evidence, including the B-vs-C discriminating repeat-cycle check in deliverable
  §4.5). The dual-recording convention was followed: the `## Outcome decision: B` heading appears
  verbatim above, and `deviations[0]` above carries the matching `pre_approved: true,
  budget_counted: false` entry with the same one-sentence rationale. Concrete artefacts that fired
  this lesson: the three-cycle repeat check (§4.5) that positively distinguished a one-off
  degradation (Outcome B) from a poisoning cycle (Outcome C), and the explicit one-sentence
  rejections of A and C recorded in both the deliverable's §3 and this handoff's summary.
