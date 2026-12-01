# Documentation Result — qfb-2-1

## Summary

Task qfb-2-1 (Pin Impeccable detector + build the flatten-and-invoke floor wrapper) completed after one iterate cycle (generator iteration 1 → evaluator iteration 1 iterate, generator iteration 2 → evaluator iteration 2 pass). Final status: **passed**.

## Handoff Fields

### session_file
`.context/praxis/specs/frontend-quality-floor-and-budgets/progress/session-004.md`

### session_number
4

### commit_message
```
[qfb-2-1]: feat - Pin Impeccable detector + build flatten-and-invoke floor wrapper

Pinned impeccable@3.5.0 npm package (exact version match to verified local checkout; all six runtime dependencies installed into node_modules/). Built flatten-and-invoke wrapper script (scripts/design-floor.mjs) that navigates to variant URL via agent-browser, inlines computed styles via browser's getComputedStyle, feeds flattened HTML to detector with parsed design-contract, returns findings unmodified.

Added Vitest test (scripts/design-floor.test.ts, node environment) proving known-bad fixture fires full detector engine (low-contrast assertion), clean fixture returns empty. Fixtures: bad-hero.html (deliberately non-compliant, 770 bytes, inline-style-only), clean-hero.html (compliant, 628 bytes, inline-style-only, pre-flattened).

Fixed two iter-1 evaluator findings in iter-2: (1) suppressed puppeteer Chromium download via package.json puppeteer.skipDownload config (documented inline at detection pin site); (2) re-ran subprocess-injection sweep fresh and recorded actual transcript (two comment-line false-positives, correctly disclosed). All validation gates green after iter-2: type-check (0 errors), lint (0 errors), test (133 files / 2083 tests). Live agent-browser smoke confirmed end-to-end: wrapper returned real findings against playground variant with genuine resolved CSS values.

Five deviations recorded: npm install --legacy-peer-deps (pre-existing peer conflict, fixed in-scope), Element polyfill guard in setup.ts (required for node-environment test), clean-hero fixture authoring (pre-approved, fixture-specific), node environment annotation on test (load-bearing for detector flag), overrides.puppeteer attempt (exploratory, reverted). Three budget-counted deviations.

A1 and A4 assumptions recorded with partial evidence from live browser smoke: flatten mechanism confirmed to resolve styles and feed detector real DOM; contract and detector confirmed to coexist correctly under live execution.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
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
`null` (qfb-2-2 and qfb-2-review remain in Phase 2)

### deviations_recorded
```yaml
  - type: validation_failure
    description: "npm install required --legacy-peer-deps flag due to pre-existing @types/node peer-version conflict between @wordpress/e2e-test-utils-playwright@1.45.0 (requires ^20.17.10) and installed @types/node@20.19.43."
    
  - type: validation_failure
    description: "src/test/setup.ts Element polyfill guards: ReferenceError when design-floor.test.ts runs under @vitest-environment node (setup.ts runs project-wide but node environment has no Element global)."

  - type: implementation_approach
    description: "clean-hero.html fixture omits body/html background; uses unstyled body + coloured inner container (pre-approved fixture-authoring choice)."

  - type: validation_failure
    description: "scripts/design-floor.test.ts @vitest-environment node annotation required for detector's DETECTOR_IS_BROWSER flag to resolve correctly (paired with Element guard fix)."

  - type: implementation_approach
    description: "package.json overrides.puppeteer: false attempted and reverted during iteration 2 (exploratory fix, not in final diff; final fix: puppeteer.skipDownload config)."
```

### diagram_updates
```yaml
diagrams_checked: 1
diagrams_affected: 0
actions: []
```

**Rationale**: The task's listed diagram (`architecture/frontend-quality-floor-flow.md`) remains prescriptive for this spec; the wrapper's landing does not alter the architecture flow diagram structure. The diagram describes the detector integration seam, and the wrapper implements that seam faithfully — no structural update needed.

### audit_summary
`null` (This is not an audit-style task; the deliverable is a wrapper script and fixtures, not a findings document.)

## Assumption Validation Log Audit

Read `spec.md` and walked the Assumption Validation Log (rows A1–A6 present at lines 46–56).

**A1** (flatten step reliability): Updated with Phase 2 partial evidence. Evaluator's live browser smoke independently confirmed the flatten mechanism: opened raw source page (zero inline styles, utility classes only), reconstructed FLATTEN_SCRIPT byte-for-byte and ran via agent-browser eval, inspected returned outerHTML (every element carries fully-resolved inline styles, zero var() tokens). Detector received flattened DOM and returned real contrast-ratio findings. Recorded as partial evidence (one variant confirmed, full cross-variant certification remains Pending); did not overclaim to Confirmed.

**A4** (contract/parser coexistence): Updated with Phase 2 reinforcement. Evaluator independently traced detector's `normalizeDesignSystem` code path and confirmed correct ingestion; live smoke proved design-system injection resolved correctly with multiple `design-system-*` drift detections showing correctly-parsed role values (e.g., 8px for rounded binding). Phase 1 evidence (parser round-trip + unknown-key inertness) plus Phase 2 evidence (live code path + real execution) both recorded; Current Status remains Pending (full certification deferred to Phase 2 contemplative pause review).

**A2, A3, A5, A6**: No updates this phase. These rows are scoped to later phases (A2/A3/A5 Phase 3+, A6 Phase 4+). No evidence produced or required this phase.

No rows closed to Confirmed. Explicit disposition: A1 and A4 both carry grounded partial evidence at Pending status; full certifications are scheduled for Phase 2 review-trigger contemplative pause.

## Coordination Notes

None. Both iter-1 evaluator findings (undisclosed puppeteer subtree, stale sweep transcript) were resolved by iter-2 fixes within this task's edit scope; no deferred out-of-scope findings requiring downstream coordination.

## Lessons Applied Summary

Three prescribed lessons confirmed applied in the generator deliverables:
- `subprocess-injection-via-args-array` — single funnel point (`runAgentBrowser` at line 166), every call site passes array literals, `execFile` imported once, zero `Sync` variants
- `inline-embedded-infra-copy-drifts-without-a-seed-directory` — did not fire (npm-package pin chosen, no vendored copy)
- `test-failures-never-out-of-scope` — applied twice (npm install ERESOLVE fixed in-scope iter-1, Element guard fixed in-scope iter-1)

All three lessons visible in the deliverable and correctly named in the session `### Lessons Applied` block.

## Key Findings from Generator Iterations

**Iteration 1 findings (evaluator iter-1, verdict iterate):**
1. Undisclosed puppeteer optional-dependency subtree in package-lock.json (466 insertions/28 deletions diff), pulled in full Chromium-download capability (~2.5 GB post-install), triggered by `impeccable@3.5.0`'s `optionalDependencies: { puppeteer: "^25.1.0" }`.
2. Stale subprocess-injection-sweep transcript: committed sweep implied zero matches for `rg -F 'shell: true'` but re-running produced two comment-line false-positives (not executable code, but transcripts must match live runs).

**Iteration 2 fixes (generator iter-2, evaluator iter-2, verdict pass):**
1. Added `"puppeteer": { "skipDownload": true }` to package.json — leverages puppeteer's own `getConfiguration()` mechanism to suppress download; empirically verified (removed puppeteer packages, re-ran `npm install`, confirmed ~/.cache/puppeteer remained absent).
2. Re-ran sweep fresh and recorded actual output (two comment-line false-positives correctly disclosed; underlying code discipline confirmed by independent evaluator audit).

Both findings resolved within task scope; no regressions introduced by iter-2 changes (all mechanical checks and live browser smoke re-confirmed green).
