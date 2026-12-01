# Human Decision Prompt: e2e-4-review — Phase 4 (Praxis Route Authoring)

This step pauses the pipeline for human review. The orchestrator reads the review report at `.context/praxis/specs/automated-e2e-tests/reviews/phase-4-review.md` and presents findings across three sequential decision points. Complete all three before the orchestrator proceeds.

This adapts `.context/praxis/templates/review/human-decision.md`. The three-gate structure (Decisions 1–3 mapped to Sections 1–3) is preserved verbatim. Phase-4 framing is added at the top to orient the human; do not collapse the three gates into one.

---

## Phase 4 Framing

Phase 4 lands the entry point that Phases 5–7 compose against. One implementation task (`e2e-4-1`) ships two markdown files: a new SKILL.md at `.frameworks/praxis/routes/run-e2e/SKILL.md` and a registry entry in `.frameworks/praxis/routes.md`. The cross-cutting concerns to expect in Decision 1's findings:

- **Cross-source schema parity drift** — ten identifiers must agree byte-for-byte between the SKILL.md and their canonical sources (`playwright.config.ts`, `tests/e2e/shared/global-setup.ts`, `global-teardown.ts`). Any drift is Critical regardless of where else it ranks — `cross-source-schema-parity` is weight-5 fundamental.
- **Routes-index integration breaks** — the new entry must live under `## Execution`, after `work-next`, and link to a SKILL.md that exists. A dangling link or a wrong-group placement is Critical.
- **Out-of-scope creep into Phase 5** — the SKILL.md documents a contract; Phase 5 implements it. Implementation pseudocode in the SKILL.md is High; an actual triage-summariser TypeScript file authored under `tests/e2e/shared/` is Critical.
- **Trigger-phrase collision with `work-next`** — both routes are command-execution; phrase overlap on likely user invocations is High. Generic phrases like "run the tests" or "run tests" appearing in run-e2e's trigger set are red flags.
- **Phase Po skip rationale** — `e2e-4-1` intentionally skipped Phase Po (Portability Grep) on the framing that this content is project-bound by design. If you dispute the framing, the right shape is a Section 3 catalogue recommendation (forward-debt), NOT a Section 1 finding (the e2e-4-1 task as-shipped was scoped against this framing and reversing retroactively is out-of-scope for review-fix).

Decisions 2 and 3 are equally important and must NOT be skipped. Phase 4 has only one implementation task but the prescribed lessons (`cross-source-schema-parity` weight-5, `acceptance-criteria` weight-4) are both rich enough to warrant Section 2 analysis, and the praxis-route-authoring template patterns provide Section 3 signal worth capturing. If the review report's Section 2 or 3 reads "No recommendations", that itself may be a finding (the small task footprint is not an excuse to skip — `cross-source-schema-parity`'s discipline lands cleanly across this task and earns at least an "applied effectively" annotation).

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from the report's Section 1 + Phase-4-Specific Analyses, or "None"]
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
- Cross-source schema parity drift exists on any of the ten identifiers
- The routes.md entry is in the wrong group, after the wrong sibling, or links to a missing target
- The SKILL.md is missing a required element from the five-element contract
- Trigger-phrase collision with `work-next` is detected on a likely user phrase
- Out-of-scope creep into Phase 5 implementation needs to be stripped

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless you explicitly scope which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- A `triage-summariser.ts` (or any other source file) was authored under `tests/e2e/` — the task scope was explicitly markdown-only and source-code authoring violates the Phase 5 separation
- The routes.md entry links to a SKILL.md that does not exist on disk (dangling registry link)
- The SKILL.md authored at the path documents a contract that contradicts the spec's Praxis Route requirements

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix C1 and H1+H2")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation from the report's Section 2, or "None"]

Phase 4 candidate lesson areas (illustrative):

- "Skip-Phase-Po-when-content-is-project-bound" — if the e2e-4-1 framing reproduced cleanly and the rationale held, codifying the exception pattern as a lesson would help future praxis-framework-authoring tasks make the same call quickly (potential new lesson, weight 2).
- `cross-source-schema-parity` reinforcement — Phase 4 is the first praxis-framework task in the spec to apply the weight-5 discipline; if it held cleanly across the ten-identifier audit, that's an additional validation worth capturing in the lesson's body.
- "Praxis-route argument-hint conventions" — if the work-next/create-plan/run-e2e variation surfaces an inconsistency worth codifying, a new lesson naming the convention (or its absence) helps future praxis-route-authoring tasks (potential new lesson, weight 1).

For each recommendation, respond with one of:

- `ACCEPT` — apply the change in review-fix
- `REJECT` — do not apply (with brief rationale)
- `MODIFY: <new shape>` — apply with the modified shape

If the report's Section 2 reads "No recommendations", confirm by inspection whether you agree (Phase 4's prescribed `cross-source-schema-parity` and `acceptance-criteria` lessons are both rich enough that a "no recommendations" outcome is unusual — it may indicate the review missed signal worth capturing).

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations.

**Present template recommendations from the review report here:**

- [list each recommendation from the report's Section 3, or "None"]

Phase 4 candidate catalogue areas (illustrative):

- Promote the Cross-Source Schema Parity directive into `skill-implementation.md` as a first-class section. If the e2e-4-1 adaptation pattern reproduced cleanly, it is template-promotable (the static-context-quoting layer is the operational shape future skills should default to).
- A `praxis-route-authoring.md` generator template variant. If the e2e-4-1 adaptation re-derived several praxis-route-authoring conventions that future similar tasks would benefit from (frontmatter shape, role-statement opener, routes.md registration shape), capturing them as a dedicated template variant is forward-debt-buying.
- Externalising project identifiers in praxis route SKILL.md files via config-references against `.context/praxis/config/commands.json`. If the Phase Po skip framing was disputed in Decision 1, this is the operational shape of the externalisation.
- Praxis-route argument-hint convention catalogue note. If the work-next/create-plan/run-e2e variation is material, codifying the convention (or naming it as deliberately per-route) is template-catalogue evolution.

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
