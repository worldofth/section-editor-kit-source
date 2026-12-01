# Phase 7 Review — Human Decision

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

## Phase 7 Framing

Phase 7 delivers the spec's central thesis at scale: a Playwright kitchen-sink scenario covering the PHP→JSON→React→PHP cycle across six `describe.serial` chains × two environments, plus a deliberate-regression audit validating the suite catches regressions within one run.

Cross-task coordination concerns specific to Phase 7:

- **Multi-layer assertion shape applied at scale for the first time**: 6 chains × 2 environments = ~70 assertions. Phase 6 proved the shape on 6 spot-check specs; Phase 7 scales by an order of magnitude. The review's Section 1 may surface chain-coverage gaps (Layer 2 missing on a save-path chain; Layer 3 silent-skip masking a real failure) — these are High at minimum because they mask the failure modes the kitchen-sink was designed to catch.
- **Carry-forwards from prior phases get their final cross-check**: Phase 6's nine pre-approved scope expansions closed the env-var propagation chain, AdminPages.php filter routing, WP_DEBUG_DISPLAY config, and free-site permalink_structure. Phase 7's first dispatch is the canonical exercise of all four closures simultaneously. A regressed closure surfaces here if anywhere.
- **Assumption A10 closure**: e2e-7-2's audit verdict (caught / missed / partially-caught) directly determines A10's status. A `missed` verdict is **the most valuable outcome for the project** — it surfaces a real chain-coverage gap that the spec's central thesis depends on. Critical finding mandatory; recommendation defaults to BLOCK; downstream phases address before closure.
- **Triage-summariser pipeline tested in anger**: only exercised if a kitchen-sink test failed during e2e-7-1 iteration (which would invoke the run-e2e route's failure path) or during e2e-7-2's audit dispatch. A clean Phase 7 does NOT exercise the triage-summariser; that's data for Phase 8's lessons-capture task.

## Phase 7 Candidate Lesson Areas (illustrative — actual recommendations depend on review observations)

The review's Section 2 will surface specific recommendations. Phase 7's two-task scope is concrete enough that the absence of any Section 2 recommendation should be reasoned about rather than defaulted to. Candidate areas:

- **`playwright-serial-chain-discipline`** — new lesson if the chain-split heuristic and reset-point boundaries proved load-bearing across 6 chains × 2 environments. Captures the Phase 6 prohibition (`describe.serial` returns zero hits) override at chain granularity.
- **`kitchen-sink-shape-and-rhythm`** — new lesson if Phase 7 codifies chain ordering (sections → post-type → page+preview → publish+render → globals → clipboard) for future scenario specs.
- **Weight increase on `playwright-spec-multi-layer-assertion-shape`** (currently 3) if Phase 7's evidence reinforces the pattern at scale. The lesson's validation moves from "four concurrent applications across Phase 6" to "sixty-plus assertions across Phase 7".
- **Weight increase on `data-layer-context-flow`** (currently 4) if Chain 4/5 Layer 3 readback caught a regression class predicted by the lesson.
- **`regression-test-evidence-shape`** — new lesson if e2e-7-2's audit deliverable's Regression Catch Verdict block proves a useful pattern for future audits.

If the review's Section 2 includes "no new lessons recommended", that is a valid outcome — but the rationale should explain why (e.g., "Phase 7's patterns are already covered by `playwright-spec-multi-layer-assertion-shape`; weight increase suffices") rather than defaulting to silence.

## Phase 7 Candidate Template Areas (illustrative)

Section 3 candidate recommendations:

- **`generator/playwright-kitchen-sink.md`** — new template variant for serial-chain scenario specs. Inherits from `playwright-spec-multi-layer.md`; adds chain-split heuristic + reset-point patterns + per-chain `afterAll` cleanup discipline.
- **`generator/playwright-deliberate-regression-audit.md`** — new template for the regression-catch audit shape if the pattern recurs in future specs.
- **Modification to `playwright-spec-multi-layer.md`**: sharpened selection-guidance block clarifying when to use the kitchen-sink variant (serial chains; cross-environment flows) vs the parent (independent specs; single-flow). Avoids the e2e-7-1 customisation pattern recurring in future tasks.
- **Modification to `evaluator/prompt.md`**: Phase 2 Playwright-Dispatch Variant block subdivided for spot-check vs kitchen-sink flavours (the wall-clock budgets, dispatch shape, and per-chain breakdown differ).

If Section 3 includes "no new templates recommended", same standard as Section 2: rationale required.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them, then respond.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from review report Section 1, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and addressable in Phase 8 or later
- Overall quality meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist (layer-coverage gaps, assumption-log drift, schema parity drift)
- Pattern inconsistencies need correction before Phase 8
- The review identified issues that would compound

Note: "Fix all" means every severity level — high, medium, AND low. Do not skip lows as "cosmetic" unless explicitly scoped.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked `status: failed` in the task index. Human intervention required before pipeline continues.

Use when:
- The kitchen-sink missed a real PHP-WP-React-PHP cycle regression (A10 invalidated; spec's central thesis unvalidated)
- The audit committed the regression revert (working tree corrupted)
- The cleanup invariant was violated (test artefact leaked into a commit)
- A Phase-1-through-6 carry-forward has regressed and the regression was not addressed in-task

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums")
- `BLOCK` — with brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons, weight adjustments, summary rewrites, deprecations, or merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation from review report Section 2, or "None"]

For each, respond with one of:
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

The review report may contain template catalogue recommendations: pattern additions, modifications, deprecations.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation from review report Section 3, or "None"]

For each, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If no template catalogue recommendations: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human responds to all three decision points, the orchestrator routes:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category.
