# Documentation Result — ffr-1-4: Rework design-motion.mjs for built output

## Summary

Task ffr-1-4 passed with a deviation session (session-002.md). The motion gate's URL→on-disk-sibling-write logic and CSS-fetch workaround were successfully retargeted from Vite-dev to Astro build-then-serve. All four load-bearing surfaces integrated on the first attempt; no blocker surfaced for the Phase 1 go/no-go gate. Two deviations recorded (both pre_approved: false, budget_counted: false, reflecting adaptive implementation details and runtime observations). Status updated to passed; next_task set to ffr-1-2 (the parked nav-script rework).

## Documentation Handoff

```yaml
session_file: .context/praxis/specs/frontend-flow-restructure/progress/session-002.md
session_number: 2

commit_message: |
  [ffr-1-4]: refactor - Rework design-motion.mjs for Astro built-output model

  The motion gate's URL→on-disk-sibling-write logic was retargeted from the
  retired Vite-dev static-HTML model to ffr-1-1's Astro build-then-serve
  model. All four load-bearing surfaces were adapted: served-root constant
  (PLAYGROUND_DIR → BUILT_OUTPUT_DIR = playground/dist), stylesheet matcher
  (STYLESHEET_LINK_RE now anchors on rel="stylesheet" with a companion
  STYLESHEET_HREF_RE extractor), ?direct suffix removal, and determinism rule
  preservation (no regex change needed). design-motion.test.ts updated to
  build fresh and read the real built page/CSS instead of stale fixtures.
  Live motion-probe run confirmed end-to-end integration: temp siblings write
  under playground/dist/ and are served; stylesheet fetches without ?direct;
  determinism rule is found and stripped. All validations green: 26/26 target
  tests, full suite 2123 tests. The pre-existing red (deleted fixture reads)
  is fixed per test-failures-never-out-of-scope.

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
    description: "Upfront live verification of all four risk surfaces before coding, rather than incremental adaptation on discovery. The built-serving reality was confirmed against ffr-1-1's tree via curl/probe writes and a throwaway motion-probe run before the scripts were touched."
    pre_approved: false
    budget_counted: false
  - type: implementation_approach
    description: "STYLESHEET_LINK_RE now matches by rel attribute instead of href literal. The built page emits exactly one <link rel=\"stylesheet\"> (Astro's compiled bundle), and the href is a content-hashed _astro/ asset, so rel is the only stable anchor."
    pre_approved: false
    budget_counted: false

diagram_updates: null

audit_summary: null
```

## Key Findings

### Assumption Validation Log Audit

**A1** (Astro's static output + clean routes preserve visual gate guarantees with acceptable rework): ffr-1-4 is the third of three rework tasks (motion script). All four load-bearing surfaces resolved smoothly — no regex changes to the determinism rule, no temp-strategy changes, only mechanical path/matcher updates. Live end-to-end proof (motion-probe run) passed. **Status remains Pending** — this task contributes strong partial evidence, but the authoritative closure of A1 is the Phase 1 review go/no-go gate after all three scripts (nav/floor/motion) are green and live-tested. Partial evidence is recorded in session-002.md under "Four Risk Surfaces — Resolution" and "Live Motion-Manifest Run."

**A2–A6**: No evidence this session. Status unchanged (Pending).

### Files Involved

**ffr-1-4 Scope (committed)**:
- `scripts/design-motion.mjs` (102 insertions, 69 deletions)
- `scripts/design-motion.test.ts` (95 insertions, 69 deletions)
- Task bookkeeping: `tasks/index.yaml`, `progress/index.yaml`, `progress/session-002.md`

**Out-of-Scope (uncommitted ffr-1-2 changes, left untouched per scoping constraints)**:
- `package.json`, `scripts/generate-playground-nav.mjs`, `scripts/generate-playground-nav.test.ts`, `playground/index.html` deletion, ffr-1-2 handoff files

### Coordination Notes

None. All deferred out-of-scope findings surfaced by ffr-1-4 are implicit (the design-floor script ffr-1-3 will observe the same built-serving guarantees); no explicit coordination notes recorded.

## Go/No-Go for Phase 1 Gate

**GO.** The motion gate survives build-then-serve at low cost. No temp-file strategy change needed (dotfiles serve fine). No determinism-rule regex change needed (ffr-1-1 preserved it matchable). The three genuine deltas (served-root, stylesheet matcher, ?direct drop) were mechanical. Live end-to-end proof passed. No blocker surfaced.

The three Phase 1 gate scripts (nav/floor/motion) are now ready for the Phase 1 review go/no-go gate once ffr-1-2 and ffr-1-3 complete their reworks.
