session_file: .context/praxis/specs/marketing-framework/progress/session-023.md
session_number: 23
commit_message: |
  [mf-6-3]: feat - Author check route SKILL (ad-hoc idea-vs-plan evaluation)

  Authored `.frameworks/marketing/routes/check/SKILL.md`, the lightweight ad-hoc conversation route that evaluates an idea against an active marketing plan. The route implements the two pre-pinned design decisions: verdict-vocabulary rename (plan-relative outcomes "fits the plan," "fits with adjustment," "outside the plan" replace the brand donor's original three-word set), and plan-absent degradation (graceful fallback when plan.md does not yet exist, distinct from the four resource-layer refusals).

  The route enforces capacity-arithmetic rigor: every outcome citing a recurring cost must name the arithmetic against the cycle's capacity envelope; an outcome without this grounding is incomplete. The optional-note artefact is offered once at close, written only on acceptance, with conditional commit discipline (narrow git add on the note path only, never git add -A or -., no commit if no note artefact lands).

  The four resource-layer gates (foundation, tree, subject bootstrap, active cycle) execute in settled order, each closing with "No check was run." on refusal. The plan-absent degradation presents two sub-cases: provisional evaluation against capacity envelope plus any session artefacts when plan.md is absent but sessions exist, and honest no-verdict close naming the orchestrator when neither plan nor sessions exist.

  Delivered as-specified with no deviations from task prompt structure or the two pre-pinned design decisions. Generator's self-correction (rewriting Element 1 and NOT-Do to describe donor vocabulary indirectly to pass literal-negation anti-grep checks) was caught internally and re-verified before handoff. Evaluator confirmed clean pass on iteration 1 across structural, pattern-parity, portability, and qualitative review phases.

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

coordination_notes:
  - "COORDINATION-NOTE (closed: phase-6-review): [mf-6-3] Literal-negation anti-grep gotcha in route NOT-Do sections — When a route's Boundaries/NOT-Do section must assert a donor-vocabulary rename by naming forbidden strings inside a negation sentence (e.g. \"never produces 'Aligned'\"), a plain-string-match zero-hit check (rg -F) will still match the forbidden word regardless of the surrounding negation prose. The generator caught this in the self-correction phase, rewrote Element 1 and NOT-Do to describe the donor vocabulary indirectly (\"the brand donor's three-word verdict set\" without quoting the words), re-grepped to confirm zero hits. The trap is not specific to this route and will recur for any future marketing or brand route whose deliverable must assert a donor-vocabulary rename by name. Deferred as open since caught and corrected within this task's scope; flagged for future route authoring guidance."

assumption_log_audit:
  - row_id: A6
    action: "not_closed"
    disposition: "Pending — Phase 8 + SEK's first cycle"
    notes: "Row A6 (Cycle subtree granularity) states that check notes are subject-scoped, cycle-agnostic artefacts. Task mf-6-3 realises the authoring surface for this artefact class, fulfilling one half of A6's cut (check subject-scoped). Authoring the surface is not closing evidence per task prompt guidance; status stays Pending. Validation disposition Phase 8 (behavioural scenarios) and SEK's first real cycle (reality test) will gather evidence on the full cut (check subject-scoped, plan artefacts cycle-scoped)."
