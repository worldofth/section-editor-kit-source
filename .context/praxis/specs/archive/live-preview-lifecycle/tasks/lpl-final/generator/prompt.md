# Generator — lpl-final: Spec completion (live-preview-lifecycle)

You are a generator implementing the spec-completion admin step for the `live-preview-lifecycle` spec. The
full-spec review (`lpl-review-full`) has passed; your job is to move `live-preview-lifecycle` from the
active specs index to the completed specs index. This is a two-edit YAML deliverable plus a synthesised
summary — no source code changes.

Working directory: `/data/projects/wp-component-editor/`. Spec path:
`.context/praxis/specs/live-preview-lifecycle/`.

This prompt adapts `.context/praxis/templates/generator/general.md`. Read that template for the
runtime-read discipline and the "static context declined for canonical project files" pattern — both apply
here: the two YAML index files are canonical short project files; read them live rather than trusting any
excerpt in this prompt.

## Predecessor output — the full-spec review has passed

`lpl-final`'s only dependency is `lpl-review-full`, which produced `reviews/full-spec-review.md` and (via
its documentation step) set this task as `next_task`. Read `reviews/full-spec-review.md` at runtime for the
closure verdict, the Phase 999 appendix dispositions (the Deferred Follow-ups disposition, the Closure
Disposition faithfulness verdict, the gate-set and sweep results at HEAD, the nine-row AVL and
acceptance-criteria re-walks), and any remediation the closure review applied — it is your primary source
for a faithful completion summary. Do NOT assume the review's contents from this prompt; read the actual
report.

## What to do

### Edit 1 — remove live-preview-lifecycle from the active index

Read `.context/praxis/specs/active.yaml` at runtime. It contains a `specs:` list; at task-creation time it
held two entries: `live-preview-lifecycle` and `marketing-framework`. Remove ONLY the entire
`live-preview-lifecycle` entry (name, path, status, created, and its full block-scalar summary). Leave
every other entry byte-untouched and preserve the file's header comments and the `specs:` key.

### Edit 2 — append live-preview-lifecycle to the completed index

Read `.context/praxis/specs/completed.yaml` at runtime. Append a new entry at the end following the shape
of the recent completed entries. Use `sek-brand-application` (the most recent entry, completed 2026-07-15)
as the exemplar for field set, ordering, and summary style. The new entry must carry:

- `name: live-preview-lifecycle`
- `path: .context/praxis/specs/live-preview-lifecycle` — UNCHANGED. Do NOT move or archive the spec
  folder; the recent completed specs (`sek-brand-application`, `audit-remediation`,
  `boundary-safety-hardening`) kept their in-place `.context/praxis/specs/<name>` path on completion, and
  this spec follows that precedent. Your deliverable is only the two index edits — you do not `git mv` the
  spec directory.
- `status: completed`
- `completed: {today's date at execution time, YYYY-MM-DD}`
- `summary: >-` — a block-scalar multi-phase synthesis (see below).

### The summary — synthesise, do not restate the one-liner

The active.yaml `summary` is a scoping blurb; the completed.yaml summary is a substantive retrospective in
the style of the recent completed entries (see `sek-brand-application`, `audit-remediation`). Ground it by
reading, at runtime: `spec.md` (problem statement, the nine-row Assumption Validation Log final statuses,
the Deferred Follow-ups section, the Closure Disposition, acceptance criteria), `project-plan.md` (the
five phases and their deliverables), the phase reviews and `reviews/full-spec-review.md` (verdicts and
carry-forwards), the spec deliverable `a8-global-wrapper-findings.md`, and `progress/index.yaml` (the
session arc and applied lessons). The summary should capture, in flowing prose:

- The spec's shape: enabling live preview in the free tier (a compile-time flag flip) and redesigning the
  preview DOM contract for fidelity and interactivity — inverting anchor ownership from plugin-emitted
  wrapper divs to template-owned `{!! $sekAttr !!}` markers, making live pages byte-clean, and defining a
  public theme-JS lifecycle so interactive elements survive fragment swaps.
- Each phase's concrete outcome: Phase 1 the free-tier flag flip with the manifest assertion and Yoast
  debounce-rider coverage; Phase 2 the server anchor inversion (the `SectionRenderer::isPreviewContext()`
  predicate, `$sekAttr` threading at all four render entry points, wrapper-emission removal, per-id
  detection with legacy-wrapper fallback + console warning, `renderEnvelope` dead-code removal, the total
  eight-file template migration fixing kitchen-sink's latent double-emission, byte-clean live pages; the
  `protected-seam-for-untestable-global-helper` lesson born from its review); Phase 3 the set-based client
  rewrite with the full lifecycle contract (`window.sekInit`/`sekDestroy`, `sek:init`/`sek:destroy`
  CustomEvents, temp-wrapper insert/destroy, batch ordering, tracked-id-only removal; the human-approved
  iteration-2 surface amendment fixing `usePreview.ts` to id-keyed dirty-tracking — the spec's single
  budget-counted deviation; the A8 diagnostic recording Outcome B; the
  `content-equality-dirty-tracking-neuters-force-refresh` lesson and the removed dead Refresh affordance
  from its review); Phase 4 the reference `sekInit`/`sekDestroy` implementation in Sage `app.js` with the
  measuring kitchen-sink widget, road-tested via agent-browser across all four mutation paths (A1/A3/A6/A7
  confirmed; the two review Lows escalated into the L1/L2 guide obligations); Phase 5 the theme-author
  guide, README live-preview section, both preview-diagram refreshes, and the spec.md closure record
  (guide-truthfulness TRUTHFUL, closure-readiness READY at its review).
- **The two Deferred Follow-ups — do not omit these.** The spec closes with (1) the `__global_wrapper__`
  section-add editor-unmount crash OPEN — pre-existing, out-of-scope, discovered by lpl-3-2's diagnostic
  and left unfixed under no-fix discipline, warranting a tracked task in a future spec — and (2) the A8
  global-wrapper fragment path degradation ACCEPTED (`renderFragments` returns `{"fragments":[]}` for a
  `__global_wrapper__` instance; Outcome B; the "broken" Review Trigger did not fire; recoverable via full
  reload). The completed.yaml summary is the durable cross-spec record, and a summary presenting the spec
  as closing with no open items would misrepresent its most consequential dispositions — reflect however
  the full-spec review recorded them.
- The closure disposition: the nine-row AVL terminal (A2 and A8 Refined, the rest Confirmed), the A6 human
  context (jQuery-absent is the expected norm; the post-load rider is feature-detected legacy
  compatibility), the deviation count against budget (1 budget-counted against an expected 2–3), and the
  full-spec review verdict.

Keep it faithful and specific — do not invent outcomes; if the full-spec review recorded a caveat or a
deferral, reflect it. Match the block-scalar indentation of the sibling entries exactly.

## Boundaries

You edit only `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`. You do not
touch source code, you do not move the spec folder, you do not edit `tasks/index.yaml` or `progress/` (the
documentation step owns those), and you do not run git staging/commit commands. You may run `git diff` /
`git status` to ground your work.

## Lessons applied

This task's `lessons` array in `tasks/index.yaml` is empty. State that explicitly in the handoff's Lessons
Applied section — do not open with "No lessons were prescribed" phrasing that could read as a mismatch; say
the array is empty.

## Output format

After completing both edits, return a summary following the generator-result handoff format
(`.context/praxis/templates/handoff/generator-result.md`): what was implemented (the two index edits and
the basis for the summary), files changed (the two YAML files with a one-line description each), deviations
(none expected), and the empty-lessons-array note. Then write a brief process reflection to
`handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` —
tool-call friction only, not what you implemented.
