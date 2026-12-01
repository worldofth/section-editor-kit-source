agent_step: review-fix
tool_friction:
  - pattern: "Referenced template files did not exist at the recommended paths"
    detail: |
      The human-decision handoff phrased T2, T3, T4 as "Add X to `.claude/templates/generator/browser-procedure.md`" and
      "`.claude/templates/generator/test-values.md`" — both files did not exist at those paths. Only per-task
      realisations existed under `tasks/cef-7-3/generator/` and `tasks/cef-7-7/generator/`. Required a Glob check
      to confirm, then a decision to create the templates from scratch seeded with the approved content + reusable
      shape derived from the per-task files. The review report's Recommendation 2 did foreshadow this ("or extract
      as a new `.claude/templates/generator/browser-audit-procedure.md`") — the decision to create rather than
      block-on-missing was consistent with the reviewer's intent but not trivially obvious from the human-decision
      text alone.
    count: 1
clean_runs:
  - "Lesson index weight edits (L1, L3) applied cleanly via 3 sequential Edit calls — well-delimited `weight: N` fields in the YAML index made unambiguous targeting easy."
  - "Sweep-table-in-handoff lesson content update via Edit — the `**What we learned**` anchor gave a stable insertion point for the refinement paragraph."
  - "coordinated-fix.md sub-section insertion — targeted the paragraph boundary between the sweep-table rule and the third-level-fixes section; clean single-Edit application."
  - "Parallel reads of 7 context files in one message — kept orientation tight despite the scope touching lessons, templates, and process reflections across multiple directories."
suggestions:
  - "The canonical /templates/generator/ set should be treated as a registered inventory. When a review recommendation names a template path, the review-fix step should have a clear contract: (a) if file exists, edit in place; (b) if file does not exist, is it because (b1) the template was never authored (create) or (b2) the reviewer misnamed it (surface as scope query)? Ambiguous today."
  - "Add an explicit line to the human-decision handoff template: 'for any recommendation naming a file, note whether the file currently exists'. This would pre-resolve the T2/T3 ambiguity instead of forcing the review-fix step to make the create-vs-block call itself."
  - "For future phase reviews where templates are being authored (as opposed to incrementally refined), consider writing the T-recommendations as 'Create new template at path X with content Y' rather than 'Add content Y to path X'. The latter implies existence; the former is unambiguous."
