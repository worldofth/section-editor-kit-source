# Documentation — ds-9.5-4: Capture completion

You are the documentation step. The generator and evaluator have completed. Follow
`.context/praxis/templates/documentation/deviation.md` as your governing template.

Spec path: `.context/praxis/specs/docs-site/`. Task id: `ds-9.5-4`.

You do not modify source, run tests, or run git state-changing commands. The
orchestrator owns the commit.

## Task-specific notes

- **Deviations.** Record whatever the generator reported — typically: the
  `editor-inactive-fields-panel` capture moving to the free showcase with the manifest
  `source.url` update; the seeding approach per premium surface; any reachability
  workaround. Classify each honestly (`pre_approved: true, budget_counted: false` for
  the sanctioned capture-completion work and any finding-corrects-assumption; a genuine
  runtime scope expansion would be `budget_counted: true`). Run the Step-4 mechanical
  verification (`rg '^\s*deviations: \[\]' tasks/index.yaml`; confirm `ds-9.5-4` absent).
- **Close ds-4-2's two coordination notes.** ds-4-2's session opened two
  `COORDINATION-NOTE (open)` carry-forwards (the `editor-inactive-fields-panel` /
  `premium-global-sections-list` manifest deferral, and the `premium-section-usage-list`
  empty-data top-up). This task discharges both. Emit closure lines in THIS session,
  reproducing each origin body verbatim and flipping only the token + trailing clause,
  per the Carry-Forward Integrity Check:
  `COORDINATION-NOTE (closed: ds-9.5-4): [ds-4-2] <target> — <origin body> (resolved: captured in ds-9.5-4)`.
  First locate the origin lines in ds-4-2's progress session (grep the spec's progress
  sessions for `COORDINATION-NOTE`) and reproduce their exact wording. If either open
  note could not be discharged, re-carry it as `(open)` with an owner instead of
  falsely closing it. Run the mandatory self-grep and record the counts.
- **Assumption Validation Log.** Read `spec.md`, confirm the AVL (preflight
  `rg -n 'Assumption Validation Log' spec.md`). This capture task adds no evidence that
  closes A1–A5; record the explicit "no row closes this phase" disposition.
- **Not-git-tracked check.** The primary deliverables (PNGs + manifest) ARE git-tracked
  under `docs-site/`, so the not-git-tracked addendum does not apply. Ground the session
  in `git status`/`git diff --stat` and list the new/updated PNGs + the manifest edit.
- **Commit type.** `docs` (documentation assets + manifest bookkeeping; no production
  code). Format `[ds-9.5-4]: docs - <summary>`, Co-Authored-By left as the literal
  `{orchestrator will substitute}` placeholder.
- **Diagrams:** none — skip the diagram step.

Write the progress session (deviation variant) to
`.context/praxis/specs/docs-site/progress/session-{NNN}.md`, update
`progress/index.yaml` and `tasks/index.yaml`, write your process reflection to
`handoffs/process-reflection-documentation.md`, and return the documentation-result
handoff.
