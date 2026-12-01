# Human Decision — ifm-3-review

```yaml
verdict: APPROVE_WITH_FIXES

code_findings_disposition:
  M1:
    decision: option_b
    note: "Extend FR-5 / Phase 4 spec addendum declaring source paths support full dotted-path traversal. Keep getNestedAtPath/setNestedAtPath/deleteNestedAtPath helpers and test 11b. Update spec.md to make the contract explicit."
  M2:
    decision: option_a
    note: "Remove dead data-handle selector and swallowed catch from tests/e2e/free/migrations-per-page.spec.ts:206. Use .cf-section-editor__root > * visibility check (matching the IFM-M2 failure test's pattern at line 266) before the Layer-2 readback."
  M3:
    decision: fix
    note: "Address via Section 3 N1 template addendum (provider/store-subscriber ordering in wiring-sites template). The inline comment at src/App.tsx:170-177 stays as the project-local mitigation."
  L1:
    decision: defer
    note: "Defer to Phase 4 when per-section migration invocation lands."
  L2:
    decision: defer
    note: "Defer to Phase 4/5 when per-section invocation populates sectionPath."
  L3:
    decision: skip
    note: "Playwright IFM-M2 is the canonical regression net; faster signals can be added later."
  L4:
    decision: skip
    note: "Stylistic only; current discriminator is correct and exhaustive."

lesson_recommendations_disposition:
  L-1: approve  # new lesson: module-store-subscribe-before-publish-effect-ordering
  L-2: approve  # promote strict-mode-mounted-ref weight 2 -> 3
  L-3: approve  # sharpen post-mount-async-reconciliation summary
  L-4: approve  # audit-trail discipline reminder (template-level)
  L-5: defer    # whitelist-passthrough-as-silent-drop-trap — not yet codified

template_recommendations_disposition:
  N1: approve  # wiring-sites: provider/store-subscriber ordering
  N2: approve  # wiring-sites: PHP passthrough check
  N3: approve  # multi-layer assertion shape: Layer 3 invariant codification
  N4: approve  # evaluator prompt: large output handling
  N5: approve  # generator/general.md: compound-path coverage discipline
```
