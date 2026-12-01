# Human Decision Prompt — ftc-9-review

This is the human-decision step of the Phase 9 review. It runs in the main conversation thread (not a subagent) because it requires live dialogue with the human.

This prompt adapts `.context/praxis/templates/review/human-decision.md`. The three-gate structure (Code Findings, Lessons, Template Catalogue) is preserved verbatim. The phase-specific framing below highlights the Phase 9 signals the human should weigh when deciding.

## Working Directory

`/data/projects/wp-component-editor/`. The review report lives at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-9-review.md`.

## Pre-Decision Context

Phase 9 is the regression-net phase — a single Playwright spot-check spec that pins ftc-7-1's hook fix (empty-search length-gate removal). The review has produced a structured report with the three-section spine + one Phase-9-specific appendix (Regression-Net Invariant Verification Audit).

**The load-bearing Phase 9 signal is Appendix A.** The whole point of the spec is to fail under the reverted-fix state; the appendix tabulates the asset-hash transitions and dispatch verdicts captured by the evaluator. The human-decision step should weight Appendix A's verdict particularly heavily — a PASS verdict is the closure check for Phase 9 as a whole.

The second-most load-bearing signal is the multi-layer assertion shape (Layer 1 + Layer 2 present, non-conditional) and the fixture-isolation discipline (no committed-fixture mutation, `afterEach` REST DELETE present).

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Walk through the report's Section 1 + Appendix A before deciding.

**Present findings from the review report here, grouped by severity** (the orchestrator extracts from `reviews/phase-9-review.md`):

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

**Phase 9-specific signals to weigh:**

- Appendix A verdict: PASS / CONDITIONAL PASS / FAIL / NOT RUN. A FAIL or NOT RUN verdict is a Critical finding — the spec's correctness is not established. CONDITIONAL PASS is a Medium finding (re-verification required). PASS is the closure-gate signal.
- Multi-layer shape: missing apiFetch rejection-shape `expect(resp.ok()).toBe(true)` calls are High. Conditional silent skips around Layer 1 / 2 are Medium.
- Fixture isolation: any non-empty `git diff tests/e2e/fixtures/` is a Critical finding (the committed fixture has been mutated). Missing `afterEach` REST DELETE is a High finding.
- Cross-source schema parity: drift on `wce_e2e_test` between spec REST URLs and the mu-plugin's `register_post_type` is a Critical finding (REST POST 404s silently).
- `baseline: true` failures that slipped through: Critical per `test-failures-never-out-of-scope` (weight 5).
- Live-vs-synthetic mis-choice: the spec referencing a live-site post (222 / 224) instead of synthetic REST-created posts is a High finding (wrong-tool signal).

### Options

**APPROVE** — No code issues need fixing.

Use when:
- No Critical or High findings exist.
- Appendix A verdict is PASS — baseline=PASS, reverted=FAIL with diagnosable shape (dropdown options didn't resolve), restored=PASS.
- Multi-layer shape is intact; apiFetch rejection-shape is honoured everywhere.
- Fixture isolation is clean (`git diff tests/e2e/fixtures/` empty after dispatch).
- Cross-source schema parity counts match across spec + mu-plugin + fixtures.
- No `baseline: true` slipthroughs.

**REQUEST_CHANGES** — Issues need fixing.

Use when:
- One or more Critical / High findings can be remediated inline (e.g., a missing `expect(resp.ok()).toBe(true)` is added; a missing `afterEach` REST DELETE is added; a Layer 2 assertion that's too lenient is tightened; a conditional silent skip is surfaced via `test.info().annotations.push`).
- The remediation is bounded to the single deliverable spec file.

Note: "Fix all" means every severity level — High, Medium, AND Low. Do not skip Low findings unless explicitly scoping (e.g., "REQUEST_CHANGES: fix all Highs only").

**BLOCK** — Critical issues must be resolved immediately.

Use when:
- Appendix A verdict is FAIL (reverted-state dispatch produced PASS — the spec doesn't catch its target regression). This requires re-authoring the spec's assertion shape; not an inline fix.
- A committed fixture has been mutated and the corruption requires re-investigation (rare for Phase 9 since the spec creates its own post via REST, but possible if `afterEach` silently corrupted state).
- BLOCK is unlikely for Phase 9; prefer REQUEST_CHANGES when in doubt.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1 (missing apiFetch rejection-shape) and M2 (timestamp-suffixed title)")
- `BLOCK` — with a brief explanation

---

## Decision 2: Lessons

The review report may contain lesson recommendations in Section 2. Phase 9 lesson candidates that recur in retrospective from this kind of single-task regression-net phase:

- A new lesson capturing the empirical revert+rebuild+dispatch+restore verification discipline as a first-class regression-net invariant check (if Phase 9 cleanly demonstrates the pattern and a similar regression-pin phase will recur in future specs).
- Weight bump for `playwright-spec-multi-layer-assertion-shape` from 4 → 5 (already flagged in the lesson's "Phase 7 reinforcement" note; Phase 9 may be the third successful application that justifies the bump at the next compact-lessons cycle).
- A new lesson capturing the inverse application of `live-user-reproductions-belong-to-agent-browser-not-playwright` — i.e., when Playwright IS the right tool because the surface is synthetic, the discipline still applies as a positive selection signal.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If no lesson recommendations: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Phase 9 template-catalogue candidates per ftc-9-1's task-creation-result handoff:

- A new `generator/playwright-regression-pin.md` pattern codifying the single-chain spot-check + empirical-revert verification shape. Phase 9 is the first time this spec authored a Playwright spec specifically to regression-pin a previous phase's fix; if future specs need similar regression-net coverage, this codifies the pattern.
- An "Empirical Regression-Net Invariant Verification" subsection inside `evaluator/prompt.md`'s Playwright-Dispatch Variant, named as a first-class evaluator audit phase. Phase 9's evaluator runs this verification ad hoc; codifying it as a named phase makes it reusable for future regression-pin tasks.
- A reference document `references/regression-pin-recipe.md` capturing the page.request + nonce + REST POST + REST GET + REST DELETE pattern as a project-level recipe (not just a per-spec excerpt). The two existing spot-checks plus this new one would justify the extraction.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications
- **Skip** — do not apply this change

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — ...
T3: Skip
```

If no template catalogue recommendations: `No template catalogue recommendations — proceeding.`

---

## After All Three Decisions

The orchestrator writes the human-decision handoff capturing the three decisions and routes flow accordingly:

- All three APPROVE → documentation step (skip review-fix).
- Any REQUEST_CHANGES → review-fix step (with the scoped change list), then documentation.
- Any BLOCK → mark the most relevant task as `failed`, documentation step records the blocked state.
