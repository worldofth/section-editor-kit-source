# Review Result — ftc-9-review iter-1

```yaml
review_step: phase_review
phase: 9
spec: field-type-coverage-audit

report_location: .context/praxis/specs/field-type-coverage-audit/reviews/phase-9-review.md

verdict: APPROVE

findings_summary:
  critical: 0
  high: 0
  medium: 2
  low: 2

findings:
  - id: M1
    severity: medium
    title: "predecessor-output.md scope-boundary statement diverged silently from eventual scope; not corrected after in-conversation approval"
    file: ".context/praxis/specs/field-type-coverage-audit/tasks/ftc-9-1/generator/predecessor-output.md"
    lines: "105-111"
    summary: >
      'What's NOT in scope' section claims 'No edits to committed fixtures' / 'No new fixtures',
      but the deliverable includes a committed edit to kitchen-sink-premium.yaml and two mu-plugin
      extensions. The scope expansion was approved in-conversation per the user's guidance, but the
      static context file was not updated to reflect the amendment. A future re-read of this static
      context (e.g., during a Phase 10 audit or by a future template re-use) would surface a
      contradictory scope statement against the committed deliverable.
    proposed_fix: >
      Update predecessor-output.md lines 106-108 with a note about the in-conversation scope expansion
      and a forward-pointer to the deviation entry in tasks/index.yaml's ftc-9-1 deviations array.

  - id: M2
    severity: medium
    title: "Deviation record groups two independent mu-plugin fixes under a single entry; audit-trail visibility could be sharper"
    file: ".context/praxis/specs/field-type-coverage-audit/tasks/index.yaml"
    lines: "443-447"
    summary: >
      The ftc-9-1 deviation entry groups iter-4's exclude_from_search=>false flag and iter-5's
      WCE_E2E_Post_Search_Handler subclass into a single implementation_approach deviation. The two
      fixes are independently surfaceable and illustrate two distinct WP-internal contracts
      (exclude_from_search default for public=false post types vs WP_REST_Post_Search_Handler
      subtype gate). Splitting them into two entries would make the audit trail tighter.
    proposed_fix: >
      Split the deviation into two entries in tasks/index.yaml's ftc-9-1 deviations array, with
      descriptions pointing at the respective root-cause WordPress contracts.

  - id: L1
    severity: low
    title: "5-iteration infrastructure cost is characteristic of 'Playwright as a deeply-coupled discovery surface' friction"
    summary: >
      Of 6 iterations, 5 were structural-precondition discoveries that the Playwright dispatch
      surface revealed only at runtime (selector regex, fixture options, exclude_from_search,
      search-handler subclass, locator ambiguity). Each is mechanically catchable via a 1-second
      authoring-time grep; the cumulative iteration cost was bounded by user in-conversation
      approval but represents a recurring friction pattern. Recording as informational; the
      structural fix is in Section 3 R1.
    proposed_fix: "See Section 3 R1 — add four pre-flight discovery sub-disciplines to the playwright-spec-multi-layer.md template."

  - id: L2
    severity: low
    title: "predecessor-output.md 'Existing fixture surface' section did not anticipate subtype routing requirement"
    file: ".context/praxis/specs/field-type-coverage-audit/tasks/ftc-9-1/generator/predecessor-output.md"
    lines: "53-87"
    summary: >
      The 'Existing fixture surface' section reproduces kitchen-sink-premium.yaml's referenced_post
      field declaration without 'options.post_type', and concludes 'Opening it on a freshly-created
      wce_e2e_test post drives the empty-search code path' — which assumed the dropdown would
      surface wce_e2e_test posts. The assumption is not borne out by the production code
      (PostObjectField's getSubtypes() returns 'post' by default without options.post_type
      configured). The iter-2 fix addressed this gap.
    proposed_fix: >
      Add a one-line note to the 'Existing fixture surface' section: 'The referenced_post field
      requires options.post_type: wce_e2e_test for the SearchCombobox to query the wce_e2e_test
      subtype.'

regression_net_invariant:
  appendix: "A — Regression-Net Invariant Verification Audit"
  verdict: PASS
  baseline_hash: "main-ZP979-eQ.js"
  reverted_hash: "main-BVxLFSn8.js"
  restored_hash: "main-ZP979-eQ.js"
  reverted_failure_shape: >
    Layer 1 toBeVisible timeout after 15,000 ms on getByRole('option', { name: testPostTitle })
    at spec line 203. Error message correctly diagnoses the length-gate as cause. Diagnosable as
    'dropdown options did not resolve' — not a syntax error, not a different code path failing,
    not a Playwright-infrastructure flake.

section_2_actions:
  - "Action 1: Promote playwright-spec-multi-layer-assertion-shape from weight 4 → 5 (queued by lesson body; second consecutive successful application across Phase 8 and Phase 9 in this spec)"
  - "Action 2: Promote regression-net-chain-pair-and-reachability from weight 4 → 5 (same rationale; iter-6 reachability pre-flight was load-bearing)"
  - "Action 3: Sharpen cross-spec-test-helper-duplication-silent-drift (weight 4) with 'extract threshold just reached + byte-identical + no drift signal' sub-discipline"
  - "Action 4: Validate Phase 8's queued recipe-file-staleness-vs-runtime-read-canonical-source lesson against the Phase 9 scope-statement drift application (M1 finding) — same shape, different drift flavour"

section_3_recommendations:
  - "R1 (high): Add 4 pre-flight discovery sub-disciplines to templates/generator/playwright-spec-multi-layer.md + templates/evaluator/prompt.md (subtype routing, exclude_from_search, WP-core REST search-handler subtype-gate, combobox-locator discrimination)"
  - "R2 (medium): Add 'Scope-statement amendment protocol' sub-section to predecessor-output / static-context authoring discipline — when scope is amended in-conversation, update the static context with forward-pointer to deviation entry"
  - "R3 (low): Combine with Phase 8 R3 — extract templates/generator/playwright-spot-check-with-mu-plugin.md (third instance of Playwright spec + mu-plugin extension pattern; Phase 8 ftc-8-2, Phase 9 ftc-9-1, future similar tasks)"
  - "R4 (low): Promote 3 evaluator iter-N reflection suggestions to first-class rules in templates/evaluator/prompt.md's Playwright-Dispatch Variant (baseline-failure skip rule, permalink-check fallback rule, test-output truncation rule)"

validation_results:
  type_check: PASS
  lint: PASS
  tests: "PASS (2037 passed / 130 files / 21.97s)"
  build: "PASS (premium profile; emitted main-ZP979-eQ.js matching iter-6 baseline)"
  lint_config: PASS
  lint_config_field_types: PASS
  playwright_spot_check_premium: "PASS (inherited from iter-6 evaluator; 2 tests, 10,814 ms wall-clock, 120s budget, ~11× headroom)"

what_is_good:
  - "Regression-net invariant verification ran cleanly and produced PASS — Appendix A verdict is the load-bearing closure check for Phase 9 and is empirically confirmed"
  - "Multi-layer assertion shape correctly applied: Layer 1 empty-search code path (no .fill()/.type() before assertion) + Layer 2 REST readback with ok() guard before json()"
  - "Fixture isolation upheld at runtime: git diff tests/e2e/fixtures/ at review time is clean; afterEach DELETE with force=true; timestamp-suffixed title"
  - "Cross-source schema parity byte-identical: 11 (spec) / 17 (mu-plugin) / 1 (fixture) hits for wce_e2e_test, confirmed by review-time grep"
  - "Test-failures-never-out-of-scope honoured: 5 distinct infrastructure failures absorbed in scope across iter-1 to iter-5; zero baseline:true passed through"
  - "Live-vs-synthetic browser-gate discipline correctly applied: synthetic REST POST against committed mu-plugin-registered post type, no live-site post id references"
  - "Bundle-rebuild precondition honoured with mtime+hash verification at every iteration"
  - "Locator solution robust against field-ordering hazards: ancestor-scoped via 'Referenced Post' label, traverses to space-y-2 wrapper, selects input[role='combobox']"
  - "No describe.serial invocations; spec independently runnable"
  - "Cross-spec helper divergence correctly evaluated; 3 patterns byte-identical, no drift to consolidate"

iteration: 1
next_step: human_decision
```

## Summary

Phase 9 review verdict: **APPROVE**. The single load-bearing concern for Phase 9 — the regression-net invariant — is empirically confirmed with a PASS verdict in Appendix A. The asset-hash chain `main-ZP979-eQ.js` (baseline PASS) → `main-BVxLFSn8.js` (reverted FAIL with Layer 1 timeout, diagnosable as the length-gate reintroduction) → `main-ZP979-eQ.js` (restored PASS) confirms the spec catches the regression it was designed to catch. The failure shape under revert is the exact Layer 1 timeout on `getByRole('option', …)` at spec line 203 that the prompt's Regression-Net Invariant section predicted.

All five prescribed lessons fired effectively. Six additional lessons fired correctly across the six-iteration cycle. The fixture-isolation discipline is honoured (clean `git diff tests/e2e/fixtures/` at review time); cross-source schema parity is byte-identical at the grep-tabulated counts; the live-vs-synthetic browser-gate discipline correctly applies Playwright (not agent-browser) to a synthetic mu-plugin-registered post type.

Two Medium findings (M1 scope-statement drift in predecessor-output.md, M2 deviation grouping audit-trail visibility) and two Low findings (L1 iteration cost characteristic of Playwright-as-discovery-surface friction, L2 missing subtype-routing note in predecessor-output.md "Existing fixture surface" section) are surfaced. None are deliverable defects; all are bounded documentation/audit-trail/template improvements.

Review report saved to `.context/praxis/specs/field-type-coverage-audit/reviews/phase-9-review.md`.
