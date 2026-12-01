# Human Decision Prompt: e2e-3-review — Phase 3 (Fixture Infrastructure)

This step pauses the pipeline for human review. The orchestrator reads the review report at `.context/praxis/specs/automated-e2e-tests/reviews/phase-3-review.md` and presents findings across three sequential decision points. Complete all three before the orchestrator proceeds.

This adapts `.context/praxis/templates/review/human-decision.md`. The three-gate structure (Decisions 1–3 mapped to Sections 1–3) is preserved verbatim. Phase-3 framing is added at the top to orient the human; do not collapse the three gates into one.

---

## Phase 3 Framing

Phase 3 produces the fixture-isolation surface that every later phase consumes. Three implementation tasks landed (e2e-3-1 mu-plugin, e2e-3-2 fixture tree, e2e-3-3 lifecycle scripts). The cross-task coordination concerns to expect in Decision 1's findings:

- **Path-parity composition** — the mu-plugin's `__DIR__` resolution must compose with the lifecycle script's env-var contributions to produce a working absolute fixtures path at the MOUNTED location. A break here is typically Critical (silent fail at Phase 6/7 scenario time).
- **Env-var propagation** — `process.env` mutations in `globalSetup` set the variable in the Playwright runner; whether they reach the Docker container's PHP runtime depends on the docker-compose configuration. Gaps here are typically High (the lifecycle smoke would have surfaced runtime failures, but propagation discipline is worth re-confirming).
- **Vitest exclude regression** — new `tests/e2e/shared/*.ts` files share the `.ts` extension with Vitest specs; if the exclude was missed or weakened, Vitest discovery would import them and fail. Typically High but loud.
- **Tests-never-commit residue** — the lifecycle contract requires a clean working tree post-teardown; residue would indicate broken cleanup. Typically Critical because it directly violates a load-bearing invariant.
- **Schema-parity drift** — five identifiers must agree byte-for-byte across multiple sources (filter name, post-type slug, env var, two section handles, mu-plugin filename). Drift is Critical regardless of severity ranking elsewhere — `cross-source-schema-parity` is weight-5 fundamental.

Decisions 2 and 3 are equally important and must NOT be skipped. Phase 3 introduced three implementation tasks across distinct technical surfaces, and there is real signal worth capturing in lesson and template-catalogue evolution — if the review report's Section 2 or 3 reads "No recommendations", that itself is a finding and Decision 2/3 should be APPROVE-with-note rather than collapsed away.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from the report's Section 1 + Phase-3-Specific Analyses, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before they propagate (e.g., schema-parity drift, path-parity composition issues)
- The review identified issues that would compound in later phases (e.g., env-var propagation gap, Vitest exclude regression)

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- Tests-never-commit residue is observed in the working tree at review time (cleanup contract is broken)
- Acceptance criterion A4 (inert-without-env-var) is violated by the mu-plugin's structure
- A mu-plugin loads inside the existing 543 PHP test suite (env-gate failure with global side effects)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix C1 and all highs")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation from the report's Section 2, or "None"]

Phase 3 candidate lesson areas (illustrative):
- Env-var propagation through Docker requires container-side configuration, not just runner-side mutation (potential new lesson)
- Playwright `globalSetup` that throws does NOT trigger `globalTeardown` — setup must roll back its own mounts on failure (potential new lesson)
- `fixture-isolation-for-round-trip-tests` weight increase (currently 4) — three tasks applied it cleanly across a phase boundary (potential weight adjustment)

For each recommendation, respond with one of:
- `ACCEPT` — apply the change in review-fix
- `REJECT` — do not apply (with brief rationale)
- `MODIFY: <new shape>` — apply with the modified shape

If the report's Section 2 reads "No recommendations", confirm by inspection whether you agree (Phase 3's three-task scope across PHP + YAML + TypeScript surfaces is a rich corpus — the absence of any recommendation is unusual and may indicate the review missed signal).

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations.

**Present template recommendations from the review report here:**

- [list each recommendation from the report's Section 3, or "None"]

Phase 3 candidate catalogue areas (illustrative):
- A `generator/mu-plugin.md` template (e2e-3-1's general.md adaptation re-derived several mu-plugin-shape conventions that future similar tasks would benefit from)
- A `generator/playwright-lifecycle.md` template (e2e-3-3's general.md adaptation captured globalSetup/globalTeardown patterns that Phase 6+ tasks may need)
- An evaluator addition for `lifecycle-smoke` as a structured Phase 3 evaluator phase

For each recommendation, respond with one of:
- `ACCEPT` — apply the change in review-fix
- `REJECT` — do not apply (with brief rationale)
- `MODIFY: <new shape>` — apply with the modified shape

---

## After All Three Decisions

Write the human-decision handoff to `handoffs/human-decision-result.md` capturing all three decisions verbatim. The orchestrator reads this handoff to determine routing:

- All three `APPROVE` (or APPROVE-with-notes) → skip review-fix → run documentation
- Any `REQUEST_CHANGES` or `ACCEPT` (lessons/catalogue) → run review-fix with the scoped findings → run documentation
- Any `BLOCK` → halt the pipeline; mark the relevant task `status: failed`; require human intervention before resuming

The review-fix subagent MUST honour the human-decision handoff's scope rather than re-asking the human. If the handoff says "fix C1, H1, H2", the subagent fixes exactly those — no scope creep, no re-scoping.
