# Human Decision — Phase 9 Review

**Verdict:** APPROVE

## Per-finding disposition (code)

- **M1** (scope-statement drift in predecessor-output.md): **skip**
- **M2** (deviation record groups two distinct WP contracts): **skip**
- **L1** (5-iteration infrastructure cost / Playwright discovery friction): **skip**
- **L2** (predecessor-output.md missing options.post_type note): **skip**

No code remediation requested. No edits to task artefacts, spec deliverables, or fixtures.

## Lessons updates

**Verdict:** approve

Proceed with the lessons-side actions queued by the reviewer in Section 2:

- Promote `playwright-spec-multi-layer-assertion-shape` from weight 4 → 5 (second consecutive successful application after Phase 8).
- Promote `regression-net-chain-pair-and-reachability` from weight 4 → 5 (second consecutive successful application after Phase 8).
- Sharpen `cross-spec-test-helper-duplication-silent-drift` with the extract-threshold-just-reached sub-discipline observed in Phase 9.
- Validate Phase 8's queued `recipe-file-staleness-vs-runtime-read-canonical-source` against Phase 9's scope-statement drift application; if it generalises cleanly, fold the Phase 9 observation into that lesson; otherwise carry it as a separate lesson candidate.

## Template updates

**Verdict:** approve

Proceed with the template-side recommendations:

- **R1 (high):** Add four pre-flight discovery sub-disciplines to `templates/generator/playwright-spec-multi-layer.md` covering all four iter-1 → iter-5 friction patterns surfaced in Phase 9.
- **R2 (medium):** Add a scope-statement amendment protocol to predecessor-output authoring (so in-conversation scope expansions feed back into the static "What's NOT in scope" section before the next pipeline step begins).
- **R3 (low):** Combine with Phase 8 R3 to extract `templates/generator/playwright-spot-check-with-mu-plugin.md` as a first-class spot-check template variant.
- **R4 (low):** Promote three evaluator iter-N suggestions identified in the review report to first-class rules in the relevant template(s).

## Scope for review-fix

The review-fix step should execute the lessons and template updates above. No code-side remediation. No deliverable re-authoring. No fixture changes.
