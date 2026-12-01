# Documentation Result: psl-1-4

Format followed: `documentation/deviation.md`. The generator's `generator-result-1.md` (the only iteration) lists D1 and D2, so the mechanical runtime switch in `standard.md` sent this step to the deviation template.

```yaml
session_file: /data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/progress/session-004.md
session_number: 4
commit_message: |
  [psl-1-4]: refactor - Add free editor registries and bootstrap split

  Free's editor now reads four module-level registries in
  src/editor/registries.ts (field components, selector tabs, section
  lists, editor effects) at its extension points instead of naming global
  sections. FieldRenderer, ComponentSelectorModal, App, AddComponentButton
  and InsertionPoint consult the registries, getSectionLists() is the one
  section-list enrichment, and the children branch of reconcileFields
  shares reconcileSections' all-lists fallback through one helper.

  src/main.tsx moved to src/editor/bootstrap.tsx (initSectionEditors); the
  new main.tsx is the free entry. Global sections register from a
  temporary src/globalSections/register.ts imported in main.tsx until
  psl-1-5 moves it to pro/src/.

  Deviation D1 (pre-approved): the free build no longer ships the wrapper
  section config, so a saved __global_wrapper__ section reconciles to a
  preserved lost-value stub; the HiddenInput round-trip test proves it
  safe. Deviation D2: the orphan effect raises no toast and none was
  added. Four diagrams updated; Mermaid render is the maker's to run.

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null
deviations_recorded:
  - type: technical_constraint
    description: "D1 (pre_approved: true, budget_counted: false): free build saved __global_wrapper__ now reconciles to a preserved lost-value stub; proven safe by src/editor/bootstrap.test.tsx round trip"
  - type: requirement_change
    description: "D2 (pre_approved: false, budget_counted: true): orphan effect raises no toast, today or after; prompt assumed one; none added, ordering proven with a registered test effect"
diagram_updates:
  diagrams_checked: 6
  diagrams_affected: 4
  actions:
    - path: .context/praxis/diagrams/architecture/overall-architecture.md
      action: updated
      reason: "free bootstrap plus registries; effects slot; registered field component; main.tsx references repointed"
    - path: .context/praxis/diagrams/architecture/reconciliation-flow.md
      action: updated
      reason: "entry call is initSectionEditors with getSectionLists; children branch shares the all-lists fallback"
    - path: .context/praxis/diagrams/architecture/field-type-addition-surface.md
      action: updated
      reason: "extension field types register through registerFieldComponent, no map edits"
    - path: .context/praxis/diagrams/architecture/field-type-coverage.md
      action: updated
      reason: "global-section row cells now registered; registered-types note added"
```

## Index read-back (mandatory)

```
101:  - id: psl-1-4
...
106:    status: passed
112:    failure_count: 0
113:    last_failure_reason:
116:    deviations:
117:      - description: "D1: behaviour change on the free build. ...
```

```
4:next_task: psl-1-5
40:    current_count: 1
41:    sanctioned_count: 2
42:    tasks_with_deviations: [psl-1-1, psl-1-4]
```

`status` is `passed`, `failure_count` stays 0, `last_failure_reason` is empty, `next_task` is `psl-1-5`, and `current_phase` stays 1. The per-deviation table walk: D1 filled in `tasks[psl-1-4].deviations` (Y), D2 filled (Y). `rg '^\s*deviations: \[\]'` lists only psl-1-2, psl-1-3 and later tasks, not psl-1-4. `tasks_with_deviations` was derived with `yaml.safe_load` and reads `['psl-1-1', 'psl-1-4']`. Meta counters: D1 goes to `sanctioned_count` (1 to 2, uncounted), D2 is `budget_counted: true` and moves `current_count` 0 to 1 (flags copied from the generator, not inferred). Phase 1 is not complete (psl-1-5, psl-1-6, psl-1-review pending).

## Assumption Log audit

Spec under audit: `public-source-launch` itself. Command and result: `rg -n 'Assumption Validation Log' .context/praxis/specs/public-source-launch/spec.md` gave `88:### Assumption Validation Log` (rows A1 to A8). No row was updated, `git diff --stat -- .../spec.md` is empty, and no row update is narrated. A1 ("Option A keeps one React/context instance; Pro's suites catch split regressions") gains this task's share of evidence (registries in place, one bundle per plugin, one provider tree running the registered global-section field, tab, list and effect), recorded in the session. Its validating tasks are psl-1-5 and psl-1-6, and psl-1-6 flips it, so the row stays `Pending` as found. A2 to A8 are out of scope for this task and left as found.

## Coordination notes

Sweeps: `rg -n 'COORDINATION-NOTE \((open|closed)' progress spec.md` found two notes on arrival: `[psl-1-2 → psl-1-3]` (already closed by psl-1-3, `session-002.md:64`, left as found) and `[psl-1-1 → psl-1-4]` (open, `session-001.md:95`). The inbound sweep `rg -n -F '→ psl-1-4]'` found one hit before the flip and two after (the source copy and the session-004 confirmation line).

- `[psl-1-1 → psl-1-4]` children-branch fallback: closed in place at `session-001.md:95` to `(closed: psl-1-4, from psl-1-1)`, body verbatim, resolution clause appended. Evidence per named item: `src/lib/sectionsDataLayer.ts:88` (`reconcileSections` calls `findInstanceSectionConfig`), `:321` (children branch calls it), `:117` (the one helper), and `src/lib/sectionsDataLayer.test.ts:4549` (the describe block). The note names only that one branch, so no further row needs re-reading. State-prefix count `rg -n '^COORDINATION-NOTE \(closed: psl-1-4' progress` returns 2 lines (the flipped source copy and the session-004 confirmation line); zero `(open)` copies remain addressed to psl-1-4.
- psl-1-1's prose note (fold `isSynthetic` into a helper) is done through `isRegisteredSectionConfig`; recorded as `review-addressed, no token` in session-004.
- No note to psl-1-5 is emitted: the generator deferred nothing beyond the planned temporary import, which is in psl-1-5's plan and listed in the session.
- One new token, emitted below, for the unrendered Mermaid edits.

```
COORDINATION-NOTE (open): [psl-1-4 → psl-1-review] .context/praxis/diagrams/architecture/overall-architecture.md, reconciliation-flow.md, field-type-addition-surface.md — four diagrams were edited directly and the Mermaid render was not run (deferred: the auto-mode classifier denies the mermaid-cli runner to dispatched steps); the maker runs `npx --yes @mermaid-js/mermaid-cli -i <path> -o <scratch>/<name>.svg` for each and reports the exit codes
```

Self-grep: `rg -n '^COORDINATION-NOTE \(open\)' progress/session-004.md` returns 1 line (146), equal to the 1 open note carried.

## Diagram decisions

- `overall-architecture.md`: updated (minor). Registries node feeding reconcile, `initSectionEditors()` entry, orphan hook as a registered effect in the `EditorEffects` slot after `AppContent` and `Toaster`, lazy-field node reads the registry.
- `reconciliation-flow.md`: updated (minor). Entry call and list source, `MATCH_CHILD` shared fallback, stale `DevApp.tsx` mention replaced. Descent unchanged.
- `recursive-nesting.md`: no impact. Descent unchanged, no `main.tsx` or enrichment reference, the `global-section` dispatch edge still holds behaviourally.
- `field-type-addition-surface.md`: updated (minor). Step 3 and the Step 1 compound branch describe registration for extension types.
- `field-type-coverage.md`: updated (minor). `global-section` row cells and a registered-types note.
- `validation-flow.md`: no impact, confirmed (no `global`, `main.tsx` or `__global` mention; validation untouched).

Mermaid parse check: each edit was a label or node addition with balanced brackets and quotes and no `;`, `<` or `>` outside `<br/>` and `<em>`. Fence diffs were read, not rendered; the render is the maker's (token above).

## Staging list (single monorepo)

Built from `git status --porcelain` at the repo root, plus the task `handoffs/` directory, the session and both indexes. The nested repos are not involved.

- `.context/praxis/specs/public-source-launch/tasks/psl-1-4/handoffs/` (whole directory, including `screenshots/`, `eval-readback-*.json`, `readback-*.json`, `index.yaml`, generator, evaluator and documentation results and every process reflection)
- `.context/praxis/specs/public-source-launch/progress/session-004.md`
- `.context/praxis/specs/public-source-launch/progress/session-001.md` (note flip)
- `.context/praxis/specs/public-source-launch/progress/index.yaml`
- `.context/praxis/specs/public-source-launch/tasks/index.yaml`
- `.context/praxis/diagrams/architecture/overall-architecture.md`, `reconciliation-flow.md`, `field-type-addition-surface.md`, `field-type-coverage.md`
- New source: `src/editor/` (all files), `src/globalSections/` (all files), `src/components/sectionSelectCallers.test.tsx`
- Modified source: `src/main.tsx`, `src/App.tsx`, `src/types/index.ts`, `src/components/AddComponentButton.tsx`, `ComponentSelectorModal.tsx`, `ComponentSelectorModal.test.tsx`, `GlobalSectionsTab.tsx`, `HiddenInput.tsx`, `InsertionPoint.tsx`, `InsertionPoint.test.tsx`, `src/components/fields/FieldRenderer.tsx`, `FieldRenderer.test.tsx`, `src/contexts/ConfigContext.tsx`, `EditorStateContext.tsx`, `src/hooks/useGlobalSectionOrphanReconciliation.ts`, `src/lib/apiFetchClient.ts`, `migrations/migrateSections.ts`, `queryClient.ts`, `sectionLists.ts`, `sectionsDataLayer.ts`, `sectionsDataLayer.test.ts`

The orchestrator's `git add -A` covers all of this. Nothing is staged and nothing was committed by this step.
