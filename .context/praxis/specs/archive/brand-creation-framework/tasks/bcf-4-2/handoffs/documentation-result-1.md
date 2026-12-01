---
session_file: .context/praxis/specs/brand-creation-framework/progress/session-012.md
session_number: 12
commit_message: |
  [bcf-4-2]: docs - Author 6 System question corpora

  Add the six System question corpora under .frameworks/brand/
  templates/questions/. Each corpus is one index.yaml plus N
  per-question detail markdown files (25-40 total). The index.yaml
  shape mirrors the spec's Data Models / Question corpus section
  with framework_category: system substituted. Each corpus's
  coverage_lenses[] array mirrors the corresponding bcf-4-1 System
  framework definition's Coverage map lens ids byte-for-byte (the
  cross-source-schema-parity lesson, weight 5; fourth application
  after bcf-1-3, bcf-2-2, and bcf-3-2). spacing-shape-motion's
  three-lens split (spacing-scale / shape-radius / motion-easing-
  and-duration) mirrored verbatim with question distribution
  across all three lenses. colour-system carries the smaller-scope
  ~4 questions covering the four canonical decision surfaces (seed
  + brand-relevance, role-override rationale, expression-axis
  settings, WCAG pairing assertions). components-and-rules carries
  the smaller-scope ~3-4 questions anchoring the brandWeight
  tagging discipline + session-close-generation context. All
  initial weights start at 2; no foundational weight-3 placements
  for Phase 4 System (depth-anchor surface is less obvious for the
  form-fill-bias category; usage-signal-driven promotion via
  category-retrospective is the preferred path).

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null
deviations_recorded: []
diagram_updates: null
audit_summary: null
assumptions_validation_log_audit: |
  Assumption Validation Log audit completed. Mechanical checklist walk of rows A1–A10:

  **A1** (24 workshop frameworks is the right count) — ADVANCE CANDIDATE flagged for human awareness at next review.
  Supporting evidence: six System question corpora seeded at Phase 4 close, advancing the question-corpus count from 18/24
  (Verbal + Visual complete at Phase 3 close) to 24/24 (Verbal + Visual + System complete). The entire 24-framework
  question-corpus surface is fully realised in reference content. Structural evidence the count is consistent with the spec
  is now complete. Load-bearing validation remains first real use on WPCE (Phase 7); structural realisation is fully
  complete. Consider advancing A1 from "Pending (structurally realised 18/24)" to "Pending (structurally realised in full
  24/24)" pending Phase 7 behavioural validation.

  **A5** (Visual + System workshops can embed mermaid/HTML/SVG/image-refs without friction) — Updated to "Pending
  (structurally realised, bcf-4-2 evidence added)". The six System question corpora's questions prompt for token-decision
  capture that the runner will surface as visual artefacts at session-close (token swatches, type samples, motion
  duration/easing matrices, component-metadata tables). The corpus structure is compatible with the embedded-artefact
  pattern. Load-bearing validation deferred to Phase 7 (bcf-7-1).

  **A8** (question-corpus seed for 24 frameworks is authorable in Phase 1 without carve-out) — ADVANCE CANDIDATE flagged
  for human awareness. Ready for advance from "Pending" to "Confirmed". Full closure at 24/24 is complete. Phase 1
  carried the assumption through bcf-1-3's init template; the real test was Phases 2–4 authoring the seed content. bcf-2-2
  authored Verbal nine corpora (bcf-4-2), bcf-3-2 authored Visual nine corpora (bcf-4-2), bcf-4-2 authored System six
  corpora — a four-phase parallel-file authoring pattern landing four times cleanly with zero friction. The entire
  24-framework question-corpus surface is now seeded with no carve-out friction. A8 is fully validated.

  **A2, A3, A4, A6, A7, A9, A10** — Considered and not directly affected by this task. No status changes recorded.

  The spec.md file was not edited; `git diff -- .context/praxis/specs/brand-creation-framework/spec.md` returns empty as expected.
notes: |
  With bcf-4-2 passed and all Phase 4 implementation tasks complete (bcf-4-1 + bcf-4-2), the next eligible task is
  bcf-4-review, the Phase 4 review gate. At review time, A1 and A8 advance candidates should be presented to the human
  reviewer with supporting evidence noted above. The question-corpus surface has achieved full structural closure at
  24/24 across all three categories, completing one of the major structural goals of the spec.
