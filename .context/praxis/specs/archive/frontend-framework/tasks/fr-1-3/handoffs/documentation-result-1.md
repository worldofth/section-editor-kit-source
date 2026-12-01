session_file: .context/praxis/specs/frontend-framework/progress/session-003.md
session_number: 3
commit_message: |
  [fr-1-3]: docs - context-consumption reference + design-artefact templates

  Authors the two remaining Phase 1 deliverables for the frontend framework:
  references/context-consumption.md, a sibling-context resolution reference
  documenting how any frontend route resolves brand/discovery/marketing
  context by subject id, and five design-artefact templates under
  templates/ (sitemap.md, priority-guide.md, page-scaffold.md as light
  Markdown + small YAML blocks; pin-meta.yaml and pin-rationale.md
  byte-locked to the spec's Data Models pin schema).

  Records one within-latitude deviation: the three planning templates'
  weight (light Markdown vs a heavier structured schema) resolves the
  spec's own explicitly-open "artefact weight" question, exercised
  concretely for the first time and pre-approved per the spec's default
  assumption. The pin schema is a parity contract (not a deviation) — this
  task is source 1 of 4 in the cross-source-schema-parity set, pinning the
  canonical-source anchor that fr-6-1 and fr-7-1 must mirror.

  Evaluator returned a clean pass: no Critical/High/Medium findings, one
  non-blocking Low style observation. Zero-hit portability grep and
  byte-for-byte pin-schema key parity both independently re-verified.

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
  - type: implementation_approach
    description: >-
      Planning-template weight (sitemap.md, priority-guide.md, page-scaffold.md) resolved to
      light Markdown + small embedded YAML blocks — the spec's own default assumption for its
      explicitly-open "artefact weight" question (spec.md "What We Don't Know"), exercised
      concretely for the first time. Recorded as pre_approved: true, budget_counted: false
      (planner-delegated shape choice within granted latitude, not a runtime scope expansion).
      The pin schema (pin-meta.yaml / pin-rationale.md) is explicitly NOT recorded as a
      deviation — it is a byte-locked parity contract mirroring spec.md Data Models exactly,
      source 1 of 4 in the cross-source-schema-parity set (fr-6-1 design, fr-7-1 library are
      the other two mirrors).
diagram_updates: null
audit_summary: null
