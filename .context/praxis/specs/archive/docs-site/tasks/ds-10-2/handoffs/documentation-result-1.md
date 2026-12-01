# Documentation Result — ds-10-2: Make per-post-type opt-in explicit in the docs

## Handoff Summary

Generator and evaluator both completed successfully. The documentation step has recorded the deviations, confirmed the AVL audit (no rows close), verified task status transitions, and updated the progress and task indexes.

## Fields

### session_file
`.context/praxis/specs/docs-site/progress/session-035.md`

### session_number
35

### commit_message

```
[ds-10-2]: docs - clarify per-post-type opt-in gate in three docs pages

Reconciled prose across getting-started/install.mdx, defining-sections/sek-yml.mdx, 
and reference/sek-yml.mdx to explicitly state the per-post-type takeover condition: 
SEK takes over a post type's editor only when a config resolves for it (either a 
per-type file or main.yaml catch-all). An unconfigured post type keeps its native 
WordPress editor, even with the theme opted in via .sek.yml.

Three additive edits: sharpened the install.mdx intro note to state the condition 
plainly with a cross-link; added a paragraph to sek-yml.mdx distinguishing theme-level 
opt-in (binary) from per-post-type takeover (config-resolution-gated), cross-referencing 
the existing Post-type configs section; mirrored the same reframe in reference/sek-yml.mdx 
with a cross-link to the narrative page.

All edits link to the existing #post-type-configs anchor (no new headings added).
Starlight build passed (33 pages, all cross-links validated).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

### task_status_intent_received

```yaml
status: passed
failure_count: 0
reason: ""
```

### task_status_change

```yaml
from: pending
to: passed
```

### phase_completed

`null` — Phase 10 has other pending tasks (ds-10-3 through ds-10-7 and ds-10-review), so the phase does not complete with ds-10-2.

### deviations_recorded

```yaml
  - type: technical_constraint
    description: "Second regex pass required to catch line-wrapped target (install.mdx:49-51 spans 'The SEK editor replaces the\\n   default editor'). Regex matches per physical line; logical sentences spanning line-wraps are missed by the primary pass. Deviation corrects task-creation assumption about completeness-sweep coverage for future MDX-content tasks."

  - type: requirement_change
    description: "Task's 'additive and minimal' boundary clarified in practice: cross-references reuse the existing #post-type-configs anchor (no new headings added). Starlight validates internal anchors at build time; reusing the existing anchor confirmed safe."
```

### diagram_updates

`null` — No diagrams associated with this task.

### audit_summary

`null` — This is not an audit-style task.

## Assumption Log Audit Notes

The docs-site spec.md contains an Assumption Validation Log with five assumptions (A1–A5) established and validated during phases 1–5:

- A1 (Astro integration viability): Confirmed (Phase 3, ds-3-1)
- A2 (Docs build consumption of committed artifacts): Confirmed (Phase 8, ds-8-1)
- A3 (Relative import resolution in Netlify): Refined (Phase 1, ds-1-3)
- A4 (Getting-started walkthrough reproducibility): Confirmed (Phase 5, ds-5-1)
- A5 (Starlight peer-dependency compatibility): Refined (Phase 1, ds-1-1)

**Disposition**: No rows close this phase. Task ds-10-2 is a documentation-content refinement (edits to three MDX pages' prose to clarify per-post-type takeover gate behaviour from ds-10-1's shipped code change). The AVL assumptions govern technical-infrastructure aspects (Astro integration, build isolation, deploy topology, walkthrough reproducibility, Starlight compatibility) — none of which are exercised or advanced by content prose edits. All five assumptions remain at their current status (Confirmed or Refined, as recorded in phases 1–5) and are not updated by this task's evidence. The AVL stands unmodified after this documentation step.

## Coordination Notes

None. No cross-task prerequisites surfaced. All three edited files (install.mdx, sek-yml.mdx, reference/sek-yml.mdx) lie within this task's scope. Cross-links point to an existing anchor (`#post-type-configs`) that was neither created nor modified by this task.

## Lessons Applied (Task-Level)

The generator reported four prescribed lessons applied to this task's execution:

1. **enumerate-then-reconcile-for-completeness-contracts (weight 3, prescribed)** — The generator ran the prompt's exact regex, then a second independent regex sweep to catch the line-wrap gap (Deviation 1), then read every hit's surrounding prose and reconciled all into the enumerate-then-reconcile table (including `not-relevant` hits). Evidence: generator-result-1.md § "Enumerate-then-reconcile table" accounting for all 146 regex matches with disposition per row.

2. **handoff-runtime-read (weight 5, implied)** — The generator read ds-10-1's generator-result-1.md and evaluator-result-1.md before drafting prose, grounding every new sentence in specific claims from those handoffs. Evidence: generator-result-1.md § "Predecessor grounding — ds-10-1 (mandatory runtime read)" with cited facts (MetaBox::register, shouldUseBlockEditor, main.yaml catch-all) from ds-10-1's results.

3. **spec-assumption-verification (weight 3)** — The prompt's line-number pointers for named reframe targets (install.mdx:49-51, install.mdx:30-32, sek-yml.mdx:25, reference/sek-yml.mdx:20) were checked against live file content before editing; they matched with no drift since task-creation. Evidence: generator-result-1.md noting "the line numbers matched".

4. **test-failures-never-out-of-scope (weight 5)** — The generator ran the full `docs-build` gate (cd docs-site && npm run build) and confirmed exit 0 before handing forward. Starlight's internal-link validation passed for all three cross-links; a dangling anchor would have failed the build. Evidence: generator-result-1.md § "docs-build" recording exit 0, "33 page(s) built in 1.43s", and successful Starlight validation.

## Mechanical Verification

- [x] Deviations recorded with `pre_approved` and `budget_counted` fields in tasks/index.yaml
- [x] Progress session written to `.context/praxis/specs/docs-site/progress/session-035.md`
- [x] Progress index incremented (total_sessions: 34→35, last_session: 34→35)
- [x] Task index updated (status: pending→passed, next_task: ds-10-2→ds-10-3)
- [x] Process reflection written to `.context/praxis/specs/docs-site/tasks/ds-10-2/handoffs/process-reflection-documentation.md`
- [x] No COORDINATION-NOTE register discipline needed (no open notes to carry forward)

All documentation steps completed. Ready for orchestrator commit and next-task dispatch.
