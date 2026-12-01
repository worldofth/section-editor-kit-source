# Human Decision Result — qfb-4-review (Phase 4 review)

Recorded by the orchestrator directly from the main-thread transcript.

## Decision 1: Code Findings

verdict: REQUEST_CHANGES
scope: fix all findings (every severity, including Low)
findings_to_fix:
  - id: M1
    severity: medium
    summary: >-
      scripts/design-motion.mjs is not self-contained w.r.t. the shared
      agent-browser session's emulated media state. The primary capture pass
      never resets media to `light`, and the reduced-motion probe leaves
      `prefers-reduced-motion: reduce` active after the run. Consecutive bare
      runs return durationMs 400 then 1; same collapse on a first run following
      design-floor.mjs. Robust fix belongs IN the script: reset media to `light`
      at the start of the primary capture pass and restore/reset after the
      reduced-motion probe (e.g. in a finally), so the script is self-contained
      and idempotent for every caller regardless of prior session state.
    location: scripts/design-motion.mjs (primary capture pass ~871-884; reduced-motion probe ~876)
  - id: L1
    severity: low
    summary: >-
      offLadderStaggers compares delay values across the whole variant rather
      than per semantic animation group, so unrelated animations can register a
      spurious inter-group stagger gap. Human directed "fix all", so address it.
      Note: getAnimations() carries no reliable semantic-grouping signal; if a
      clean per-group fix is not achievable, tighten the heuristic to reduce
      false positives and/or make the limitation explicit and non-misleading,
      and surface the constraint rather than silently shipping the whole-variant
      compare. Keep the manifest's `limitations` disclosure accurate to whatever
      is implemented.
    location: scripts/design-motion.mjs (evaluateCaps ~552-561; limitations array ~637)

note: >-
  The reviewer recommended APPROVE and deferred M1 to the next task touching the
  script; the human overrode to REQUEST_CHANGES / fix-all, so the fix lands now.
  M1's fix requires editing scripts/design-motion.mjs (a qfb-4-1 deliverable) —
  this is authorized by the human's fix-all decision at this review gate. After a
  successful fix, task_status_intent is `passed`.

## Decision 2: Lessons

verdict: Approve
action: >-
  Approves the reviewer's Section 2 recommendation, which is: no new lessons, no
  weight adjustments, no summary rewrites/deprecations/merges. Nothing to apply.

## Decision 3: Template Catalogue

verdict: Approve (all three)
recommendations_to_apply:
  - id: R1
    priority: medium
    template: templates/generator/node-subprocess-wrapper.md
    change: >-
      Codify the "agent-browser-driving playground script" shape as a named
      first-class variant: the four-pattern subprocess funnel (execFile /
      args-array / no-shell / no-Sync, single runAgentBrowser entry with explicit
      maxBuffer), the pure/impure split (exported pure decision functions +
      fixture tests; browser only in the evaluator smoke), and the
      determinism-envelope relationship (design-floor.mjs inside; the motion pass
      outside). Add a "## When this deviates from general.md" section.
    evidence: qfb-2-1 and qfb-4-1 both adapted the template the same way.
  - id: R2
    priority: medium
    template: templates/generator/skill-implementation.md
    change: >-
      Add an "upstream shared-session state pre-flight" step under Behavioural
      validation: when wiring a script into an agent-browser session an earlier
      script already drives, probe the emulated state (matchMedia / set media)
      before authoring the wiring prose, since agent-browser persists media
      emulation across separate CLI process invocations.
    evidence: qfb-4-2 discovered the reduced-motion cross-invocation leak only via the full road-test.
  - id: R3
    priority: low
    template: templates/evaluator/prompt-markdown-only.md
    change: >-
      Formally sanction the "markdown SKILL deliverable + [browser] validation
      realised as generator-recorded-road-test evidence-verification (not a
      re-executed mechanical run)" shape as a recognised first-class precondition
      path, with a pointer to the fr-6-1 / qfb-2-2 / qfb-4-2 precedent.
    evidence: same override independently re-derived in fr-6-1, qfb-2-2, qfb-4-2.

## Routing

- Decision 1 REQUEST_CHANGES → review-fix runs (fixes M1 + L1 in scripts/design-motion.mjs, re-runs gates).
- Decision 3 Approve → review-fix applies R1, R2, R3 template-catalogue edits inline.
- Decision 2 Approve → no lesson edits.
- After successful review-fix, documentation records task_status_intent: passed.
