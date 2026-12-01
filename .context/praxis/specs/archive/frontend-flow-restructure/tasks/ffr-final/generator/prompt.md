# Generator — ffr-final: Spec Completion (remove from active, add to completed)

You are a generator implementing a trivial closure-bookkeeping task: migrate the `frontend-flow-restructure` spec's index entry from the active-specs index to the completed-specs index. This is a two-file YAML edit and nothing else. There is no source, no diagram, and no spec-prose work.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## What to do

Two surgical edits, in this order.

### Edit 1 — remove the entry from `.context/praxis/specs/active.yaml`

Read `.context/praxis/specs/active.yaml` live first (do not assume its contents from this prompt — a predecessor may have touched it). It currently holds exactly one spec entry: `frontend-flow-restructure`. Remove that entry so the `specs:` list becomes empty, preserving the file's header comment block verbatim. The result must leave `specs: []` (an empty list), not a dangling `specs:` key with no value and not a deleted `specs:` key.

The current shape to replace (verify against the live file; the summary block may differ slightly in wrapping):

```yaml
specs:
  - name: frontend-flow-restructure
    path: .context/praxis/specs/frontend-flow-restructure
    status: draft
    summary: >
      Restructure the frontend framework into a three-stage pipeline
      (content-hierarchy → wireframe → design, non-enforced and bidirectional),
      move the render primitive to Astro so pages reference sections reference
      elements through swappable re-pointable slots, and promote altitude
      (page/section/element) to a first-class folder dimension. Reopens both
      governing specs (frontend-framework, frontend-quality-floor-and-budgets)
      and migrates the six-source byte-symmetric pin schema to a graph model.
      Blade port explicitly out of scope. 9 phases.
```

Replace the whole block above (the `specs:` key and its single entry) with:

```yaml
specs: []
```

Keep the file's leading comment lines (the ones explaining what the active index is) exactly as they are — edit only the `specs:` block. If the live file's `specs:` block does not match the shape above (e.g., an extra entry appeared, or the wrapping differs), reconcile by structural marker: find the `- name: frontend-flow-restructure` list item and remove that entire list item; if it was the only entry, set `specs: []`.

### Edit 2 — append the completed entry to `.context/praxis/specs/completed.yaml`

Read `.context/praxis/specs/completed.yaml` live first. It is a flat top-level list of completed-spec entries (each a `- name: ... / path: ... / status: completed / completed: ... / summary: >- ...` block). The last current entry is the `jobs` framework. Append the new entry below, after the final line of the file, matching the sibling entries' shape and indentation exactly (two-space list indent, `>-` folded summary):

```yaml
- name: frontend-flow-restructure
  path: .context/praxis/specs/frontend-flow-restructure
  status: completed
  completed: 2026-08-19
  summary: >-
    Nine-phase restructure of the frontend framework's render-and-explore pipeline
    into three non-enforced, bidirectional stages — content-hierarchy → wireframe →
    design — with the render primitive migrated from a plain-Vite static-HTML
    playground to an Astro build-then-serve project (constrained to the static
    plain-`class` / `<slot>` subset), and altitude (pages / sections / elements)
    promoted to a first-class folder dimension. Composition became the exploration
    mechanism: a page references a section references an element through swappable,
    re-pointable Astro named slots, so any child variant renders in its parent's
    context without copying and re-pointing a slot swaps which variant renders,
    while restyling a referenced child propagates to its parents automatically by
    reference. The Blade port stayed explicitly out of scope.

    Phase 1 stood up Astro and reworked the three visual-gate scripts
    (generate-playground-nav.mjs recursive/unbounded-depth nav, design-floor.mjs,
    design-motion.mjs) and their Vitest specs for the built-serving model, proving
    byte-identical determinism via agent-browser and closing at a GO human-decision
    gate (A1 Confirmed). Phase 2 authored composition-model.md and validated the
    page→section→element reference live, with a re-pointable slot swap and
    restyle-propagates-by-reference (A2, A6 Confirmed). Phase 3 migrated the pin
    from a flat four-file directory to a graph node — two new keys, child-references
    (a list of {altitude, id, variant} triples naming the graph edges) and
    render-link (the scalar path binding the durable .context/ half to the rendered
    Astro half) — held byte-symmetric across all six parity sources under a
    three-way anchor split, with the layout altitude value retired in favour of
    page/section/element and the pre-existing five-vs-six-keys drift fixed to an
    eight-key canonical set (A4 Confirmed). Phase 4 authored the text-only,
    page-only content-hierarchy route; Phase 5 rewrote wireframe as a rendered
    neutral-token grayscale-variant route without the floor/motion/budget/
    adversarial apparatus, retiring page-scaffold.md (A3 Confirmed); Phase 6
    reworked design to consume wireframe ideas, apply style via the composition
    model, and pin into altitude-keyed design/ folders under the graph schema.
    Phase 7 rescaffolded init for the altitude structure plus the Astro playground
    and updated the drift-guarded inline infra mirrors. Phase 8 made library
    graph-aware (reference mechanism ships; rich cross-altitude browse deferred and
    logged — A5 Confirmed) and touched up sitemap to key the pages/ directories.
    Phase 9 updated both flow diagrams to the three-stage/altitude/Astro shape,
    reconciled both governing specs, and wrote the Closure Disposition.

    The consequential trajectory decision — reopening two already-closed governing
    specs (frontend-framework, frontend-quality-floor-and-budgets) and voiding the
    quality-floor spec's own authoring-time no-reopen promise — was recorded in the
    durable spec record per spec-trajectory-decisions-in-spec-durable-records
    (weight 3); the quality-floor spec's Problem Statement now records that premise
    as superseded history. All eight Acceptance Criteria are Met and all six
    Assumption Validation Log rows (A1–A6) closed Confirmed with live evidence. The
    full-spec review (ffr-review-full) preceded closure. Spec folder retained at
    .context/praxis/specs/frontend-flow-restructure (physical archive move to
    archive/ deferred as separate housekeeping).
```

Before appending, confirm the file ends cleanly (read its last lines) so the new entry is separated from the previous entry by a single blank line, consistent with the spacing between existing entries. You may lightly refine the summary wording for accuracy against the shipped work if you spot a discrepancy while reading spec.md, but keep it faithful and in the sibling `>-` folded style — do not expand its scope.

## How to work

Follow `.context/praxis/templates/generator/general.md` — in particular, read each YAML file with the Read tool before editing it (a `cat` in Bash does not satisfy the Edit read precondition), prefer surgical Edit calls over Write, and keep the change minimal (these two edits and nothing else). Do not remove the spec folder, do not run `git mv`, do not touch spec.md, the diagrams, the governing specs, or any route file — the physical archive move to `archive/` is deliberately a separate post-closure housekeeping step per this task's Option-1 scoping.

`grep` is aliased to `rp` in this shell — use the Grep tool or `rg` directly, never `grep`.

## Boundaries

You do not run tests or validation checks — a separate evaluator handles that (this task has `validations: []`). You do not write progress entries or update task status — a separate documentation agent handles that, and it (not you) is what marks the spec's terminal task complete. You do not run git staging or commit commands — the orchestrator commits after all agents finish. You do not spawn sub-agents.

The task's `lessons` array is empty — state that explicitly in your handoff's "Lessons applied" section rather than opening with a mismatched "No lessons were prescribed" against a non-empty array.

## Output

Return a summary in the generator-result handoff format (`.context/praxis/templates/handoff/generator-result.md`): what was implemented (the two YAML edits), files changed (active.yaml, completed.yaml with a one-line description of each), deviations (expected: none — this is a mechanical migration), and lessons applied (the array is empty). After completing the edits, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
