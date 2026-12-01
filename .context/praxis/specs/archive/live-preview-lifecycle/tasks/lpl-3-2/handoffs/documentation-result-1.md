# Documentation Result — lpl-3-2: A8 global-wrapper diagnostic

```yaml
session_file: .context/praxis/specs/live-preview-lifecycle/progress/session-008.md
session_number: 8

commit_message: |
  [lpl-3-2]: chore - Record A8 global-wrapper diagnostic (Outcome B)
  
  Diagnostic run on premium Docker site exercised the global-wrapper fragment
  path under live preview across three probe cycles. PreviewController renders
  with an empty templatePath for __global_wrapper__, silently skipping the
  wrapper's fragment (no error, no warning) and returning {"fragments":[]}. The
  client takes no action for the missing id; the wrapper's preview content
  silently goes stale until full reload, while sibling edits and the rest of
  the surface remain functional — contained degradation (Outcome B), not
  broken (Outcome C). Recorded with verbatim evidence (request/response
  payloads, DOM snapshots, 8 screenshots), source citations, and an
  out-of-scope critical observation. AVL row A8 updated: Current Status
  Pending → Refined, Validated When → Phase 3 (lpl-3-2), Outcome → B summary.
  Review Trigger does not fire (fires only for Outcome C).
  
  Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>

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
    description: "Outcome B selected (pre_approved, budget_uncounted)"
  - type: implementation_approach
    description: "Probe 1 adapted from literal field change to UI-available Refresh and Duplicate patterns (pre_approved, budget_uncounted)"
  - type: implementation_approach
    description: "Out-of-scope client-side crash excluded from Outcome decision per no-fix discipline (pre_approved, budget_uncounted)"

diagram_updates: null

audit_summary:
  headline_counts:
    pass: 1
  medium_findings: []
  high_findings: []
  out_of_scope_observations:
    - label: "Client-side config-resolution crash"
      description: "Uncaught error 'Section config not found for handle: __global_wrapper__' unmounts editor root when using section-add picker; separate subsystem from fragment/render path; recorded in deliverable §6; excluded from Outcome-B decision per no-fix discipline"
  routes_audited: []
  units_audited:
    - "Three-outcome diagnostic probe cycle (baseline → Probe 1 → Probe 2 → full reload → repeat edit)"
  deliverable_path: ".context/praxis/specs/live-preview-lifecycle/a8-global-wrapper-findings.md"
```

## Summary

**Outcome: B (degraded)** — The global-wrapper fragment path silently drops the wrapper's fragment due to an empty templatePath value, returning no error but also no usable HTML. The preview surface remains functional for all other operations; the degradation is recoverable via full reload.

**Review Trigger: NO** — Outcome B does not fire the Review Trigger (fires only for Outcome C). Phase 3 review proceeds without a scope decision gate.

**Audit Result: PASS** — All structural, pattern, evidence-reproducibility, and qualitative phases verified. Generator provided clean output with correctly shaped deviations; evaluator confirmed at iteration 1 with no findings; documentation recording is complete and consistent.

**Next Task: lpl-3-review** — Phase 3 review (client rewrite + lifecycle) may proceed. The A8 finding is recorded as a known degradation that does not block the phase.

---
