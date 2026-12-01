# Architectural Question — A8: does editing a `__global_wrapper__` reference produce a usable fragment?

Static context for the lpl-3-2 generator, instanced from
`.context/praxis/templates/generator/three-outcome-categorisation-context.md`. The prompt sets the
audit discipline; this file pre-shapes the verification path so the outcome is decided by
empirical observation, not by source-reading prediction.

## The question

Spec assumption A8 (confidence: LOW — the only low-confidence row in the AVL): *"Editing a global
reference produces a usable fragment today."* The fragment path renders by `templatePath`
(`PreviewController::renderFragmentView` → `SectionRenderService::renderSection`), and a
`__global_wrapper__` instance does not straightforwardly have one — its content is resolved at
Blade-render time by the premium `sek/render_global_section` action
(`section-editor-kit-pro/includes/Bootstrap.php`, the `GlobalSectionsRepository::find` handler),
a path the fragments endpoint never enters. This may be a pre-existing premium gap that predates
this spec.

The empirical question this task answers: **when a user edits a global-section reference (or a
sibling section on the same page) in the editor with live preview open, what actually happens on
the fragment path?** You will observe the real request/response payloads and the real DOM, then
categorise the outcome as exactly one of A / B / C.

## The three outcomes

- **Outcome A — works.** Empirical signature: editing the global reference produces a fragments
  POST whose response carries usable HTML for the wrapper's resolved content (or the preview
  otherwise updates the global section's rendering correctly); editing a sibling section leaves
  the global section's DOM intact; no console errors, no `sek-preview-error`. Interpretation: A8
  holds — the fragment path handles global wrappers today. Action: record the evidence, reject B
  and C with one-sentence rationales, update AVL row A8 → `Confirmed`. No production change.
- **Outcome B — degraded.** Empirical signature: the preview surface as a whole keeps working
  (sibling edits update in place; nothing crashes; the new client's tracked-id scoping leaves the
  wrapper's anchor-less children untouched), but the global section's own fragment is
  non-functional — e.g. the fragments response carries a `sek-preview-error` div for the wrapper's
  id, or empty/unusable HTML, or the wrapper's rendering goes stale until a full preview reload.
  Interpretation: A8 is partially false — editing a global reference has no working incremental
  path, but the failure is contained and recoverable. Action: record the evidence and the exact
  degradation shape, reject A and C, update AVL row A8 → `Refined` with the qualification, and
  name the degradation in the deliverable's Recommendations section as a documented-limitation
  candidate for lpl-5-1's theme guide. No production change, no fix.
- **Outcome C — broken.** Empirical signature: exercising the path breaks the preview surface
  beyond the wrapper itself — an uncaught client error, the preview stops responding to further
  edits, resolved global children are deleted from the preview DOM, or the fragments endpoint
  returns a failure that poisons the whole update cycle. Interpretation: A8 is false in a way
  that damages the product surface. Action: STOP after recording — this fires the spec's Review
  Trigger ("A8 resolves to broken → human scope decision on the global-wrapper fragment path").
  Record the evidence, reject A and B, update AVL row A8 → `Challenged` (Invalidated only if the
  evidence is conclusive), and state in the deliverable's Recommendations section that a human
  scope decision is required before any fix task is authored. Do NOT fix anything.

The outcomes are mutually exclusive and exhaustive over "what happens when the path is
exercised". If the observation genuinely straddles B and C (e.g. contained on first edit,
poisoning on repeat), categorise by the WORST reproducible behaviour and say so.

## Verification discipline

1. FIRST write down (in your working notes, then the deliverable) the probe plan: which page,
   which edits, which captures. Do this before reading any PHP source beyond what the prompt's
   reading list names.
2. Run the probes and capture verbatim evidence: the fragments POST request body and raw response
   text (via the `sek-preview-payload-capture` snippet), the preview DOM state before/after, the
   iframe console output, screenshots.
3. ONLY THEN read source to explain what you observed (`PreviewController::renderFragments`,
   `usePreview.ts`'s payload construction, the pro Bootstrap handler) — the source-read explains
   the mechanism; it does not decide the categorisation.
4. Categorise, record, and follow the chosen outcome's action path.

Anti-instinct callout: the natural move is to read `renderFragments` first and conclude "it
renders by templatePath, so it must be broken" — that prediction is exactly what A8 needs tested,
and it can be wrong in either direction (the client may never send the wrapper in `sections`; the
endpoint may error gracefully; the resolution action may fire somewhere unexpected). Observe
first.

## Action paths

- **What stays regardless of outcome**: the deliverable at
  `.context/praxis/specs/live-preview-lifecycle/a8-global-wrapper-findings.md`; the AVL row A8
  edit in `spec.md`; the throwaway page DELETED in cleanup; every screenshot under
  `handoffs/screenshots/`.
- **What changes**: nothing else. Outcome A: no code change. Outcome B: no code change (the
  degradation is documented, not fixed). Outcome C: no code change (the human decides scope).
  There is NO outcome under which this task edits production code, tests, templates, or client
  code.
- **Documentation requirements**: all outcomes flow through the deviation documentation variant;
  outcome C additionally requires the handoff and the deliverable to name the Review Trigger
  explicitly so the orchestrator pauses for the human.
- **Test latitudes**: none — this task authors no tests.

## Outcome decision: dual-recording convention (mandatory)

Record the chosen outcome in BOTH places (lesson `three-outcome-diagnostic-framework`, weight 4):

1. As a named heading in your generator-result handoff, using this exact literal shape:

   ```
   ## Outcome decision: A
   ```

   (or `B` / `C`). The evaluator greps for the heading literal `## Outcome decision:` — renaming
   it breaks the structural verification.

2. As `deviations[0]` in the handoff's deviations array:

   ```yaml
   deviations:
     - id: 1
       description: "Outcome <A|B|C> selected: <one-sentence reason>"
       pre_approved: true
       budget_counted: false
   ```

   The `pre_approved: true, budget_counted: false` pair keeps the outcome selection off the
   phase's deviation-budget signal while remaining auditable.

Both records cross-reference each other; dropping either breaks a downstream read path.

## Contract boundaries

- ✅ In scope: observing the fragment path for `__global_wrapper__` on the premium site; the
  findings document; the AVL row A8 edit; the throwaway page lifecycle (create → exercise →
  delete).
- ❌ Out of scope: fixing anything found (any outcome); editing `preview.ts` or any PHP;
  re-verifying A5 (global children need no anchors — closed by lpl-2-1 + lpl-3-1); the full-page
  or popup paths beyond what is needed to set up the fragment observation; the free site (global
  sections are premium-only).

## Why this matters beyond lpl-3-2

If Outcome C surfaces, every premium project using global sections has a live-preview hazard
today, and the fix scope (a fragment-path resolution mechanism for global wrappers) is real
machinery that must not be improvised inside a diagnostic task — that is why the Review Trigger
routes it to a human scope decision. If Outcome B surfaces, lpl-5-1's theme-author guide must
document the limitation honestly. If Outcome A surfaces, the AVL's lowest-confidence row closes
cleanly and Phase 4's road test needs no global-section scenarios.
