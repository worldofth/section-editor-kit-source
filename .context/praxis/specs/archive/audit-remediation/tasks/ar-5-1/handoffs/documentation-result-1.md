session_file: .context/praxis/specs/audit-remediation/progress/session-010.md
session_number: 10
commit_message: |
  [ar-5-1]: chore - Record dual-build export verdict table and advance A1/A2 assumptions

  The dual-build findReferences sweep across all 50 audit findings produced a
  per-finding verdict table classifying each symbol into one of nine buckets
  (over-scoped-type-only, test-only-consumer, vendored-keep, value-dead,
  already-remediated, false-reading, tree-shaken-costless,
  runtime-intentional-dynamic, uncertain). The verified actionable count is 30
  symbols across 20 files (29 export-keyword drops + 1 value-const delete),
  split from 45 examinable findings (5 already-remediated by ar-4-1 excluded).
  
  A1 advances to Refined: the full sweep is 67% actionable, materially higher
  than the assumed ~50%, driven by a large uniform cluster of Props/Options/
  Return interfaces exported alongside owning components/hooks but never
  imported. A2 is Confirmed/strengthened: zero of the 50 findings are
  feature-flag false-readings or registry-dispatched field components. The
  sweep's dual-build evidence (LSP findReferences against free + premium
  profiles, manual registry-string-key grep, manual PHP reasoning) is grounded
  per finding with method-matched evidence. The four Props candidates
  (pre-classified as false-reading in spec.md) were refined to
  over-scoped-type-only based on evidence; both the component and the
  refinement are recorded with a finding-of-note for the review gate.
  
  This is an audit deliverable (no source edits): git status shows only the
  verdict table, handoff artefacts, and index updates. The confirmed-actionable
  subset is formally narrowed in the Recommendations section and handed to
  ar-5-2.

  Co-Authored-By: {orchestrator will substitute}

task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""

task_status_change:
  from: pending
  to: passed

phase_completed: null

deviations_recorded:
  - type: validation_refinement
    description: "A1 refinement: Full export sweep is 67% actionable (30/45 examinable), materially higher than assumed ~50%, driven by a large uniform cluster of 29 Props/Options/Return interfaces exported alongside owning components/hooks but never imported externally."
    pre_approved: true

avl_audit_outcome: |
  A1 ("Full export sweep matches sample split (~half actionable)") → Refined.
  Validated When: Phase 5 (ar-5-1).
  Validation Method: Dual-build findReferences verdict table (50 findings,
  30 actionable; 5 already-remediated by ar-4-1 excluded). Split is 67%
  actionable (30 of 45 examinable), driven by a large uniform cluster of 29
  Props/Options/Return interfaces exported alongside owning components/hooks
  but never imported.
  Outcome: Confirmed actionable vs intentional split: 30 actionable (29
  over-scoped-type-only + 1 value-dead) and 20 decided-to-keep-or-already-done
  (8 test-only + 7 vendored + 5 already-remediated rows). Live actionable % is
  67%, driven by a single identifiable architectural pattern (type-only
  over-scope of interface exports), validating the sweep method.
  
  A2 ("No feature-flag false-reading cluster beyond ~3–5 lazy exports") →
  Confirmed.
  Validated When: Phase 5 (ar-5-1).
  Validation Method: findReferences dual-build (free + premium profiles)
  across all 50 findings; manual registry-string-key grep against
  FieldRenderer.tsx EAGER/LAZY registries; zero flagged symbols are
  feature-flag-gated or registry-dispatched.
  Outcome: Zero of the 50 findings are feature-flag false-readings. The four
  Props candidates (pre-classified in spec.md as false-reading) were refined to
  over-scoped-type-only based on evidence (components are live; only the Props
  type exports are unimported). All 50 flagged symbols are types, interfaces,
  type-aliases, or runtime value consts — none is a field component held in
  registries. The dual-build dual-method evidence confirms no symbol is
  live-in-premium-only or dynamically dispatched.

diagram_updates: null

audit_summary:
  headline_counts:
    over-scoped-type-only: 29
    test-only-consumer: 8
    vendored-keep: 7
    value-dead: 1
    already-remediated: 5
    false-reading: 0
    tree-shaken-costless: 0
    runtime-intentional-dynamic: 0
    uncertain: 0
  medium_findings: []
  high_findings: []
  out_of_scope_observations:
    - id: "RowActions.editUrl dead field"
      description: "The RowActionsProps.editUrl field is a dead prop (never destructured; PHP supplies the link). Removal is a data-shape edit touching three files — outside export-visibility narrowing scope for ar-5-2. Surfaced for human decision."
    - id: "MULTI_VALUE_ARRAY_TYPES doc-comment"
      description: "The const carries a false doc-comment ('Shared between FieldRenderer and data layer'; nothing consumes it). If ar-5-2 deletes the const, the comment goes with it; noted for completeness."
    - id: "test-only-consumer exports as a pattern"
      description: "Eight interfaces/functions are exported solely for paired .test files (three explicitly annotated 'exported for testing'). Per spec these are a declared non-goal; if the project adopts a ReturnType inference convention or test-utils re-export module, this surface could shrink — but that is a convention decision for a human."
  routes_audited: []
  units_audited:
    - components-fields (4 findings)
    - components-ui (14 findings)
    - admin (12 findings)
    - src-hooks (16 findings)
    - src-lib (4 findings)
  deliverable_path: ".context/praxis/specs/audit-remediation/tasks/ar-5-1/export-verdict-table.md"
