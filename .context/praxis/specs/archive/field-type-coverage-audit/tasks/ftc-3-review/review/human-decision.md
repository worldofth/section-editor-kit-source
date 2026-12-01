# Human Decision — ftc-3-review: Phase 3 review (Field-Type JSON Schema)

This step pauses the pipeline for human review of Phase 3's review report. The orchestrator runs this step in the main conversation thread (not a subagent) because it requires live dialogue with the human across three sequential decision gates. Complete all three before the orchestrator proceeds.

The review report is at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-3-review.md` (or `phase-3-re-review.md` if this is a re-review). Read it before presenting the decision gates below.

---

## Decision 1: Code Findings

The review report's Section 1 contains code findings organised by severity. Review them below, then respond with one of the three options.

**Findings from the review report (orchestrator fills these in from Section 1 of the report):**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards
- The Phase 3-Specific Appendix A (Schema Pipeline Parity Audit) reports all 8 parity-table rows PASS and all three freshness/lint validations exit 0

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before they propagate (Phase 4 depends on the schema being correctly wired)
- The review identified issues that would compound in later phases (e.g., a parity drift would propagate into Phase 4's PHP loader validation)

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- Critical security vulnerabilities were found (unlikely for this phase's surface)
- Schema-generation-invariant was violated (the schema was hand-edited)
- Discovery-first lesson was violated (failing YAMLs were silently deferred or `npm run lint:config:field-types` is red)
- Cross-source schema parity is broken in a way that cascades (e.g., the package.json invocation doesn't match the lint-config.js enum)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, M2, and all lows")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report's Section 2 may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons (e.g., promoting `schema-generation-invariant` from weight 1 to weight 2 if Phase 3 was its second successful application), summary rewrites, deprecations, or merges.

**Lesson recommendations from the review report (orchestrator fills these in from Section 2 of the report):**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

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

The review report's Section 3 may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations. Likely candidates for Phase 3:

- A new shared template `evaluator/schema-pipeline-parity.md` codifying the four-sub-phase Phase X audit (cross-source identifier sweep + freshness closure + lint-config closure + generated-schema shape sanity) if Phase 4's loader-error-surfacing task or any future schema-pipeline-extension task would benefit from the same audit shape
- Adding a "schema-pipeline-extension" subsection to `generator/general.md` (or as a new `generator/schema-pipeline-extension.md` if the pattern recurs) codifying the seven-row Cross-Source Schema Parity Directive table pattern + the load-bearing order-of-operations constraint
- Updating `templates/composition-diagram.md` to surface the new templates if any are added

**Template catalogue recommendations from the review report (orchestrator fills these in from Section 3 of the report):**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to schema-pipeline tasks only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

The orchestrator passes this human-decision handoff to the review-fix step at dispatch time so the subagent knows the scoping is already decided (per the create-next-tasks skill's semantic-drift note).

Write the handoff at `handoffs/human-decision-result.md` recording each of the three decisions verbatim plus any rationale the human provided.
