# Review Prompt — ftc-9-review

You are conducting the Phase 9 review of the `field-type-coverage-audit` spec. Phase 9 is "Data-Refresh Dropdown Spot-Check" — a single-task phase whose deliverable is one new Playwright spot-check spec (`tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts`) that regression-pins ftc-7-1's removal of the empty-search length-gate from `usePostSearch` and `useUserSearch`.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. Read that template first for the universal review disciplines: the three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is **non-negotiable** and must appear in your report verbatim with equal prominence; the pre-spine headers (Summary, Changes Overview, Validation Results, What's Good) must precede Section 1; the sub-headers within Sections 2 and 3 (Prescribed vs Applied Analysis + Suggested Actions for Section 2; Task Design Assessment + Manifest Summary + Pattern Observations + Specific Recommendations for Section 3) must appear under their respective sections.

The sections below specialise the template with phase-specific focus areas. They **add to** the spine; they do not replace it.

**Worked exemplar (in-spec)**: read `.context/praxis/specs/field-type-coverage-audit/reviews/phase-8-review.md` — the most recent Phase review in this spec. It demonstrates the three-section spine + phase-specific appendices layered AFTER Section 3. Mirror its overall structure (your appendix count is one — see Output Format below — but the layering pattern is identical).

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. The spec path is `.context/praxis/specs/field-type-coverage-audit/`.

## Context Loading

Follow the master template's Context Loading Procedure (steps 1–8). The specifics for Phase 9:

1. **Task index**: read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Phase 9's tasks: `ftc-9-1` (implementation) and `ftc-9-review` (this task).
2. **Progress sessions**: read `progress/index.yaml`; filter for sessions with `task_id: ftc-9-1`. Read every matching session `.md` file. There may be multiple sessions if iterations were needed; read them in order.
3. **Task-creation handoffs**: read `tasks/ftc-9-1/handoffs/task-creation-result.md`. This handoff names the load-bearing decisions: the multi-layer template adaptation, the regression-net invariant framing, the static-context-file rationale.
4. **Generator and evaluator handoffs**: read the latest iteration of `tasks/ftc-9-1/handoffs/generator-result-*.md` AND `evaluator-result-*.md`. The evaluator's Regression-Net Invariant Verification phase is the primary input for Appendix A below — the captured asset-hash transitions and the FAIL/PASS observations across the baseline → reverted → restored cycle.
5. **Previous review check**: glob `reviews/phase-9-review.md`. If a previous review exists, this is a re-review (verification pass after remediation). Adapt per the master template's Re-Review Verification discipline.
6. **Git history**: `git log --oneline` to identify Phase 9's commits. Phase 9 starts after the last Phase 8 commit; re-verify the boundary at execution time.
7. **Git diff**: `git diff <phase-8-end-commit>..HEAD` for the full Phase 9 diff.
8. **Lessons**: read `lessons/index.yaml`. Read detail files for each of the lessons prescribed in Phase 9's tasks (from `ftc-9-1`'s `lessons` array):
   - `playwright-spec-multi-layer-assertion-shape`
   - `live-user-reproductions-belong-to-agent-browser-not-playwright`
   - `fixture-isolation-for-round-trip-tests`
   - `bundle-rebuild-precondition-for-typescript-regressions`
   - `regression-net-chain-pair-and-reachability`
9. **Config**: read `.context/praxis/config/commands.json`; re-run type-check, lint, test, build, AND a dispatch of `spot-check-premium` at review time to confirm green (`npx playwright test --project=spot-check-premium --output=test-results/premium tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts`).

## Phase-Specific Focus Areas

These focus areas inform Section 1's findings (code-level findings → Section 1) and Sections 2/3 (lessons + template catalogue → those sections). They do NOT become top-level sections in the report — the three-section spine is the report's only top-level structure outside Summary / Changes Overview / Validation Results / What's Good / appendices.

### Focus area F1 — Regression-net invariant verification

The single load-bearing concern of Phase 9. The spec exists to fail when ftc-7-1's hook fix is reverted; if it does not, the spec is regression-net theatre rather than a real net.

Read the evaluator handoff's Regression-Net Invariant Verification phase output. Expected evidence:

- Three asset-hash filenames captured: baseline (fix-intact) hash → reverted (fix-removed) hash → restored (fix-back) hash.
- The reverted-state dispatch produced a FAIL verdict, with the failure shape diagnosable as "dropdown options did not resolve" / "Layer 1 timeout on getByRole('option', …)" — NOT a syntax error, NOT a different code path failing.
- The restored-state dispatch produced a PASS verdict, returning to the baseline.
- The baseline hash and the restored hash should differ (because the source was edited then restored — a fresh build produces a fresh hash); the load-bearing invariant is that the spec PASSED at baseline AND at restored, and FAILED only at reverted.

Findings:

- If the evaluator did NOT run the regression-net invariant verification: **Critical** finding (the spec's correctness was not verified empirically).
- If the verification ran but the reverted-state dispatch produced a PASS: **Critical** finding (the spec does not catch the regression it was designed to catch — the assertion shape is too lenient).
- If the verification ran but failed for an unrelated reason (build error, dispatch timeout): **High** finding (the discipline was attempted but the evidence is inconclusive — request re-verification).
- If the verification ran cleanly: informational — call it out in "What's Good" prose.

### Focus area F2 — Multi-layer assertion shape

Per `playwright-spec-multi-layer-assertion-shape` (weight 4, pending bump to 5):

- Layer 1 (UI observable): the spec asserts the newly-created post appears in the dropdown's options list WITHOUT typing a search term. Read the spec body; confirm no `.fill()` / `.type()` call precedes the Layer 1 assertion.
- Layer 2 (REST readback): the spec issues `page.request.get('/wp-json/wp/v2/search?…&type=post')` and asserts the created post id is in the response array.
- Layer 3: not applicable (no cross-system readback required). Confirm the spec does NOT invent one — extraneous Layer 3 assertions against a precondition gap that always short-circuits are findings.

apiFetch rejection-shape: every `page.request.<method>` followed by `await resp.json()` has an intermediate `expect(resp.ok()).toBe(true)`. Missing rejections are **High** findings.

Conditional silent skips: any `if (preconditionMet)` guard around Layer 1 or Layer 2 that returns silently is a **Medium** finding (surface via `test.info().annotations.push` or `test.skip(true, reason)` instead).

### Focus area F3 — Fixture isolation

Per `fixture-isolation-for-round-trip-tests` (weight 5):

- The spec must NOT modify any committed fixture (`tests/e2e/fixtures/post-types/wce_e2e_test.yaml`, `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`). Run `git diff tests/e2e/fixtures/` at review time; non-empty diff is a **Critical** finding.
- Every REST POST that creates a post must have a matching `afterEach` REST DELETE with `force=true`. A missing or conditional cleanup is a **High** finding (the orphan post pollutes subsequent runs).
- The created post's title is timestamp-suffixed (e.g., `Spot Check Post ${Date.now()}`) to avoid collision on retry. A hardcoded title is a **Low** finding (the spec works but breaks on parallel re-runs).

### Focus area F4 — Cross-source schema parity

Per `cross-source-schema-parity` (weight 5): the post type name, field handles, and REST paths must agree byte-for-byte across all consumers.

Tabulate counts at review time:

```bash
rg -F 'wce_e2e_test' tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts
rg -F 'wce_e2e_test' tests/e2e/mu-plugin/
rg -F 'referenced_post' tests/e2e/fixtures/
```

Drift (a spelling that differs by a hyphen or underscore between the spec's REST URL and the mu-plugin's `register_post_type` call) is a **Critical** finding — the REST POST will 404 silently.

### Focus area F5 — Test-failures-never-out-of-scope

Per `test-failures-never-out-of-scope` (weight 5):

- For each iteration of ftc-9-1's evaluator-result handoff, search for `baseline: true` entries.
- If `baseline: true` was used to classify a failure, confirm the failure was nevertheless resolved before the task passed (fixed by the generator OR escalated to a separate fix commit). A `pass` verdict with an unresolved `baseline: true` failure is a **Critical** finding per the lesson's anchor framing.

### Focus area F6 — Live-vs-synthetic browser-gate

Per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) — applied inversely here:

- The spec creates a synthetic post via REST against an existing committed mu-plugin-registered post type (`wce_e2e_test`). This IS the right surface for Playwright.
- Confirm the spec does NOT reference live-site post IDs (e.g., 222, 224), DO-NOT-REVERT markers, or live-fixture.md context files.
- A spec that targets a named live-site post is a **High** finding — the wrong tool is being used; agent-browser is the correct surface for live reproductions.

## Output Format — Spine + Appendix

Save the report to `.context/praxis/specs/field-type-coverage-audit/reviews/phase-9-review.md` (or `phase-9-re-review.md` if this is a re-review).

Follow the master template's Output Format scaffold verbatim with the four pre-spine headers (Summary / Changes Overview / Validation Results / What's Good), then Section 1 / Section 2 / Section 3 with their prescribed sub-headers, then a `## Phase 9-Specific Analyses` block containing one appendix, then `## Recommendation`.

### Phase 9-Specific Analyses (appendices)

**Appendix A — Regression-Net Invariant Verification Audit.** The load-bearing audit for Phase 9 — the spec must demonstrably fail under the reverted-fix state.

Read the evaluator handoff's Regression-Net Invariant Verification phase output and tabulate:

| Asset-hash state | Filename | Dispatch verdict | Failure shape (if FAIL) |
|---|---|---|---|
| Baseline (fix intact) | `main-XXXXXXXX.js` | PASS / FAIL | — |
| Reverted (length-gate reintroduced) | `main-YYYYYYYY.js` | PASS / FAIL | "Layer 1 timeout on getByRole('option', …)" or similar |
| Restored (fix back) | `main-ZZZZZZZZ.js` | PASS / FAIL | — |

Then state the verdict for the invariant as a whole:

- **PASS** — Baseline=PASS, Reverted=FAIL with diagnosable failure shape (dropdown options didn't resolve), Restored=PASS. The spec catches the regression it was designed to catch.
- **CONDITIONAL PASS** — Baseline=PASS, Reverted=FAIL but the failure shape is ambiguous (e.g., dispatch timeout, syntax error, unrelated assertion failure). Surface as a Medium finding asking for re-verification with a cleaner reverted state.
- **FAIL** — Reverted=PASS (the spec does not catch the regression). Surface as a Critical finding — the spec is regression-net theatre.
- **NOT RUN** — The evaluator skipped the verification. Surface as a Critical finding — the spec's correctness was not empirically established.

The appendix is short for Phase 9 (single task, single load-bearing concern), but it carries equal weight to a longer multi-appendix Phase 8 closure because it IS the closure check.

## Re-Review Verification (if applicable)

If `reviews/phase-9-review.md` exists, this is a re-review. Per the master template's Re-Review Verification discipline:

- Read the previous review's findings.
- For each finding: confirm the remediation landed (via `git log` + reading the post-remediation state of the affected file).
- The Section 1 / 2 / 3 spine still applies; new findings from the remediation itself go in Section 1; verification of previous findings goes in a `## Re-Review Status` block before Section 1.

## Recommendation

After all sections + the appendix: a single `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` line. The decision rubric:

- **APPROVE** — no Critical findings, no High findings that affect the regression-net invariant, multi-layer shape is intact, fixture isolation is upheld, cross-source schema parity is byte-for-byte, and Appendix A's verdict is PASS.
- **REQUEST_CHANGES** — one or more Critical / High findings that can be remediated inline. Typical remediations: an apiFetch rejection-shape gap, a missing `afterEach` cleanup, a Layer 2 assertion that's too lenient, a `baseline: true` failure that needs revisiting. The remediation is bounded.
- **BLOCK** — a Critical finding in Appendix A (the regression-net is broken — the spec doesn't catch its target regression), OR a fixture-mutation Critical finding (a committed fixture is corrupted on disk). BLOCK is rare for Phase 9 because the deliverable is a single spec; default to REQUEST_CHANGES when in doubt.

After completing the review, write a brief process reflection to `handoffs/process-reflection-review.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
