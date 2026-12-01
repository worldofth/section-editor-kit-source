# Human Decision Prompt: e2e-6-review — Phase 6 (Spot-Check Suite v1)

This step pauses the pipeline for human review. The orchestrator presents the Phase 6 review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

This adapts `.context/praxis/templates/review/human-decision.md` for the Phase 6 context. The base template's three-gate structure (Decision 1 = code findings, Decision 2 = lessons, Decision 3 = templates) is preserved verbatim. Phase 6 framing below orients the human to cross-task coordination concerns specific to this phase before the gates open.

---

## Phase 6 Framing

Phase 6 is the first phase of the `automated-e2e-tests` spec to:

- **Apply the multi-layer assertion shape** (UI → on-disk YAML → optional REST meta) at scale across six spot-check spec files. The mechanism is the regression-net for `data-layer-context-flow`'s save-handoff surface.
- **Exercise Phase 3's mu-plugin filter override** (`wpce/theme_directory` → `tests/e2e/fixtures/`) in real test-driven save flows. Until Phase 6, the mu-plugin had been verified inert when not loaded, but had not been verified to redirect saves correctly under `WCE_E2E_FIXTURES=1`.
- **Close (or not) the e2e-3-3 carry-forward S7** — the `WCE_E2E_FIXTURES_PATH` env-var propagation through Docker compose to PHP-FPM pool conf to the mu-plugin's `getenv()`. If Phase 6's cleanup-invariant verification holds, the propagation chain is verified working end-to-end and S7 is effectively closed; if it doesn't hold, Phase 7's kitchen-sink (which depends on the same propagation over a longer-running scenario) cannot proceed without remediation.
- **Test Phase 5's triage pipeline** — IF any spot-check failed during the iterations and the run-e2e route was invoked. A clean Phase 6 run does not exercise this; a failure-then-fix cycle does.

These cross-cutting concerns mean Phase 6's review surfaces patterns Phase 7 will reuse, lessons Phase 7's authoring should inherit, and template-catalogue insights that may be worth codifying before Phase 7 starts. Decisions 2 and 3 are equally important and must NOT be skipped — Phase 6's single-task scope is concrete enough that the absence of any Section 2/3 recommendation is itself a finding.

---

## Decision 1: Code Findings

The review report contains code findings organised by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None". Phase 6 critical findings are typically: fixture-isolation invariant violated (modified shipping theme, leftover runtime mu-plugin, or drifted fixture YAML); carry-forward S7 propagation chain broken end-to-end.]
- **High** — [list high-severity findings, or "None". Phase 6 high findings are typically: multi-layer-assertion gaps in save-path specs; cross-source schema parity drift; premium-only spec misplaced under tests/e2e/free/; type-safety violations.]
- **Medium** — [list medium-severity findings, or "None". Phase 6 medium findings are typically: wall-clock budget over but close (121000–130000ms); independent-spec teardown gaps that don't affect the immediate test but risk future cross-test contamination; pattern inconsistencies vs e2e-2-1's setup-spec idioms.]
- **Low** — [list low-severity findings, or "None". Phase 6 low findings are typically: stylistic, naming consistency, comment quality.]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist.
- All findings are minor and can be addressed in future work.
- The fixture-isolation invariant verification passed cleanly.
- The wall-clock acceptance criterion (under 120000ms per environment) was met.

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now.
- Multi-layer-assertion gaps in save-path specs (the regression-net is incomplete).
- Cross-source schema parity drift (silent project-skip or fixture-not-found at runtime).
- Wall-clock budget over but recoverable.
- Pattern inconsistencies need correction before Phase 7 inherits them.

Note: "Fix all" means every severity level — high, medium, AND low. Do not skip low-severity findings unless explicitly scoped which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- Fixture-isolation invariant violated (the spec's central premise has not held).
- Carry-forward S7 propagation chain broken end-to-end (Phase 7 cannot proceed).
- Architectural problems undermine the spec's regression-net function.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale.
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums"). Default scope is "fix all".
- `BLOCK` — with a brief explanation of what must be resolved before the pipeline can proceed.

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

Phase 6 candidate lesson areas (illustrative — actual scope is whatever the review report says):

- A new `multi-layer-assertion-shape` lesson if the pattern proved repeatedly load-bearing across all six specs and the mechanism (UI → on-disk YAML → optional REST meta as the regression-net) is worth codifying as transferable beyond this spec.
- A new `playwright-fixture-isolation-runtime-verified` lesson if Phase 6's cleanup-invariant verification closes the e2e-3-3 carry-forward S7 — the lesson would document the three-layer env-var propagation chain (runner → docker-compose → FPM pool conf → mu-plugin `getenv()`) and the smoke verification protocol (Docker container env-var inspection + manual save-path check) for future single-mu-plugin tasks in other specs.
- A weight increase on `data-layer-context-flow` (currently weight 4) if Phase 6's evidence reinforces the load-bearing nature of the mutation-wiring surface — but most likely the existing weight already reflects this.
- A weight adjustment or summary rewrite on a lesson if its application revealed a gap.
- "No new lessons recommended" with rationale is a valid outcome — but the absence of any Section 2 recommendation IS itself a finding to consider; the review report's Section 2 must justify the empty case.

For each recommendation, respond with one of:
- **Approve** — apply this change as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

Phase 6 candidate template areas (illustrative — actual scope is whatever the review report says):

- A new `generator/playwright-spec-multi-layer.md` template variant for save-path Playwright specs (spot-checks + kitchen-sink chains), inheriting from `playwright-spec.md`'s four invariants and adding the multi-layer-assertion + fixture-isolation-runtime-invariant + apiFetch-rejection-shape + independent-spec-discipline sections this task layered on top. Phase 7's kitchen-sink will reuse the same shape.
- A sharpened selection-guidance block in `playwright-spec.md` clarifying when to use the existing template (setup specs + project topology) vs. the new multi-layer variant (test bodies asserting save round-trips). Update the composition diagram entry accordingly.
- A sharpened `evaluator/prompt.md` Phase 2 block documenting the Playwright-dispatch-flavoured browser testing shape (the rewrite this task did from the agent-browser-flavoured default).
- A new `generator/playwright-spec-spot-check.md` if Phase 6's specific shape (independent specs, no POM, multi-layer assertions) warrants codifying separately from a kitchen-sink-flavoured variant — this is a finer-grained alternative to the multi-layer template and may not be needed.
- "No template recommendations" with rationale is a valid outcome — but the absence IS itself a finding to consider.

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to spot-check context only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation.
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits.
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates.

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

The documentation step always runs after — on APPROVE OR successful REQUEST_CHANGES remediation, it advances `current_phase` from 6 to 7, updates `next_task` to `e2e-7-1` (which depends on `[e2e-2-1, e2e-3-3, e2e-5-2, e2e-6-1]` — all passed by close of Phase 6), and registers the progress session. On BLOCK, it records the failed status without advancing `current_phase`.
