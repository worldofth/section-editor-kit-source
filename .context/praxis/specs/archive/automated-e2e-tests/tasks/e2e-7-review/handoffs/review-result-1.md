# Review Result: e2e-7-review (iter-1)

## Output Metadata

```yaml
review_report: .context/praxis/specs/automated-e2e-tests/reviews/phase-7-review.md
recommendation: REQUEST_CHANGES
phase_number: 7
phase_title: "Kitchen-sink scenario v1"
review_type: phase-review
re_review: false

mechanical_validation:
  type_check: passed
  lint: passed
  test: passed (1777 / 1777, 19.37s)
  build: passed (2.55s)
  build_free: passed (2.32s)
  build_premium: passed (2.50s)
  kitchen_sink_free_dispatch: passed (15,356 ms / 300,000 ms = 5.1% utilisation; 10 passed + 2 skipped — from e2e-7-1 evaluator)
  kitchen_sink_premium_dispatch: passed (15,412 ms / 300,000 ms = 5.1% utilisation; 11 passed + 2 skipped — from e2e-7-1 evaluator)

assumption_log_updates:
  A6:
    previous: Confirmed (Phase 7 e2e-7-1)
    new: Confirmed (no change — Phase 7 review confirms)
    note: "Wall-clock 5.1% utilisation, 19.5x headroom on both environments. No chain-split required."
  A7:
    previous: Confirmed (Phase 7 e2e-7-1)
    new: Confirmed (no change — Phase 7 review confirms)
    note: "Six-chain structure provides useful diagnostic granularity without splitting. Heuristic threshold (60s per chain) not met."
  A10:
    previous: Invalidated (Phase 7 e2e-7-2)
    new: Invalidated (no change — Phase 7 review confirms)
    note: "Catch verdict MISSED. Two Critical findings (C1: Chain 5 globals skipped on both environments; C2: Chain 4.2 Layer 3 skipped on both environments) scope the chain-coverage gaps. Routes to Phase 8 follow-up tasks for fixture-authoring (global.yaml) + mu-plugin singleton fix."
  A2:
    status: stuck Pending — Phase 7 did not exercise pwtrace against a kitchen-sink-produced trace (no kitchen-sink failures = no trace.zip)
    recommendation: Carry forward to Phase 9 or add Phase 8 sub-task that injects deliberate failure to validate pwtrace integration
  A8:
    status: stuck Pending — no Phase 7 task surfaced an ambiguous failure exercising the heuristic
    recommendation: Carry forward to Phase 9

findings_summary:
  critical: 0  # The MISS verdict (A10 Invalidated) routes to C1 + C2 in the audit deliverable, not Section 1
  high: 2     # H1 (Chain 4.2 free-site fix path distinct from premium); H2 (Chain 4.1 bypasses React; recommend new Chain 4.3 or 7)
  medium: 5   # M1 (.gitignore comment); M2 (SectionEditor warning); M3 (audit Recommendations cross-ref); M4 (A2 stuck); M5 (A8 stuck)
  low: 4      # L1 (free chain numbering); L2 (cleanup invariant in three places); L3 (Chain 6 helper); L4 (sync vs async fs.unlink)

lesson_recommendations:
  new:
    - playwright-serial-chain-discipline (recommended weight 4)
    - regression-test-evidence-shape (recommended weight 3)
    - regression-audit-partial-revert-discipline (recommended weight 4)
    - kitchen-sink-chain-coverage-gap-as-audit-finding (recommended weight 4)
  weight_changes:
    - data-layer-context-flow: 4 → 5
    - playwright-spec-multi-layer-assertion-shape: 3 → 4
  deprecations: []

template_recommendations:
  new:
    - "generator/playwright-kitchen-sink.md (priority high — inherits from playwright-spec-multi-layer.md; codifies Serial-Chain Discipline + chain-split heuristic + per-chain afterAll cleanup pattern)"
    - "generator/playwright-deliberate-regression-audit.md (priority medium — inherits from audit.md; codifies Regression Catch Verdict block + four-step procedure + conflict-handling fallback + miss-verdict integrity rules)"
  modifications:
    - "generator/playwright-spec-multi-layer.md: Add 'When to use kitchen-sink variant' section"
    - "evaluator/prompt.md Phase 2: Subdivide Playwright-Dispatch Variant into spot-check-flavour vs kitchen-sink-flavour"
    - "documentation/deviation.md: Add per-task deviation array YAML structure snippet"

process_observations:
  common_friction:
    - "Docker site state opacity at smoke-test time (recurring across Phase 6 + Phase 7)"
    - "Large bash output exceeding inline buffer (npm run test --, 37.6 KB)"
    - "git revert / git apply -R conflicts on substantially-refactored files (audit task)"
    - "IDE diagnostics false positives on Node type imports (false 'Cannot find name node:fs')"
  effective_patterns:
    - "Static context files (predecessor-briefing.md, six-chain-breakdown.md, audit-procedure.md) replacing voluminous inline prose"
    - "Parallel Read calls at session start"
    - "Cleanup invariant verification single-batched-Bash"
    - "Audit-task evaluator burden lighter than coding-task evaluator"
  prompt_improvements:
    - "Add Docker site state preflight to spec-suite generator prompts"
    - "Codify large-bash-output tail-30 pattern in evaluator template"
    - "Add conflict-handling fallback to audit-procedure template"
    - "Project memory: IDE diagnostics PostToolUse hook false positives on Node types"

scope_change_actions_proposed_for_review_fix:
  critical_routing:
    - "Author Phase 8 follow-up tasks for global.yaml fixture (unblocks Chain 5 premium) and mu-plugin view-finder singleton fix (unblocks Chain 4.2 premium); free-site Chain 4.2 requires separate approach (Sage-based test theme OR pure-PHP _wce_data assertion path); re-run e2e-7-2 audit post-fix."
  high:
    - "H1: Phase 8 documentation distinguishes free vs premium fix paths for Chain 4.2"
    - "H2: Consider authoring Chain 4.3 (or new Chain 7) exercising React reconciliation path via UI edit on existing post"
  medium:
    - "M1: Add .gitignore comment for test-results-*/"
    - "M2: Investigate SectionEditor console warning"
    - "M3: Cross-reference C1+C2 fixes in audit deliverable Recommendations"
    - "M4: Explicitly carry A2 to Phase 9"
    - "M5: Explicitly carry A8 to Phase 9"
  low:
    - "L1: Free-spec Chain 3 placeholder for cross-env chain-number correspondence"
    - "L2: Extract cleanup invariant to shared markdown reference"
    - "L3: Defer Chain 6 helper extraction"
    - "L4: fs.unlinkSync → fs.promises.unlink"

next_action: "Human-decision step (review-pipeline.yaml). The recommendation is REQUEST_CHANGES. The human chooses APPROVE / REQUEST_CHANGES / BLOCK based on the discriminator named in the report's Recommendation section. If REQUEST_CHANGES, review-fix scope is items 1-7 listed above; if BLOCK, mark e2e-7-1 as failed (insufficient chain coverage to validate spec central thesis). Phase advancement (current_phase 7 → 8, next_task → e2e-8-1) happens at documentation step on passed outcome."
```

## Recommendation Rationale

**REQUEST_CHANGES** rather than APPROVE or BLOCK because:

- The kitchen-sink chains that DO exercise their facets (Chains 1, 2, 3, 4.1, 6) are all green and Layer 1+2 covered. The kitchen-sink HOLDS its regression-net function for those chains.
- The two Critical chain-coverage gaps (C1: missing global.yaml fixture; C2: mu-plugin view-finder singleton bug) are precisely scoped, file:symbol-cited, and routable to Phase 8 follow-up tasks.
- The audit's MISSED verdict surfaces precisely the gap the spec needs to address. The audit-procedure framework explicitly anticipates this outcome ("a missed regression is more valuable than a forced catch because it scopes a fix for downstream phases"). The audit IS the work product; the gap-surfacing IS its value.
- BLOCK would require the kitchen-sink to be fundamentally unable to catch the regression class it was designed for; REQUEST_CHANGES is appropriate when the kitchen-sink HOLDS its function for chains it does exercise and the gaps are scoped + routable.
- APPROVE would require either the catch verdict to be positive OR the C1+C2 gaps to be deferred without scoping; neither holds. The gaps need scoping into Phase 8 work; APPROVE without that scoping leaves the Phase 7 acceptance criterion #10 unmet without follow-up commitment.

The discriminator preserves Phase 7's audit-as-deliverable framing (the audit's value is precise gap-surfacing, not theatre catching) while routing the structural fixes to the appropriate downstream phase (Phase 8). This is consistent with the spec's central thesis that the regression-net is built incrementally — Phase 7 establishes the kitchen-sink at scale; Phase 8 captures lessons + addresses follow-up infrastructure gaps; Phase 9 holistically reviews.

## Notes for Human-Decision Step

The decision turns on the framing of the MISS verdict:

- If the human treats A10 Invalidated as the spec's central thesis being unvalidated and unrecoverable in Phase 8, BLOCK is the right call. The relevant task to mark as `failed` would be e2e-7-1 (insufficient chain coverage). The audit (e2e-7-2) executed faithfully; failing it for the gap it surfaced is incorrect attribution.
- If the human treats A10 Invalidated as the audit doing exactly what audits should do — surfacing precisely-scoped gaps that route to follow-up — REQUEST_CHANGES is the right call. The C1 + C2 fixes are mechanically simple (one fixture file; one mu-plugin singleton-binding fix) and well within Phase 8's scope.
- APPROVE is not recommended because it would leave criterion #10 unmet without the C1 + C2 scoping commitment.

This review recommends REQUEST_CHANGES.
