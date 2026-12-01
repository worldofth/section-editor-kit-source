# Human Decision: audit-3-review

This step pauses Phase 3's review pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

This script **adapts** `.context/praxis/templates/review/human-decision.md`. Only the introductory framing is phase-specific; the three sequential decision gates are preserved verbatim from the template.

## Phase 3 Context

The review for `audit-route` Phase 3 (Route Skeleton + Recon + Baseline) is complete. Phase 3 produced the audit-route's orchestration prose: the SKILL.md route shell with nine phase sections (audit-3-1), the Phase 0 deterministic-baseline procedure (audit-3-2), and the Phase 1 (recon) + Phase 2 (step-2 human-decision gate) procedures plus a reality-test recon dry run validating Assumption A5 (audit-3-3). Plus the routes.md registry edit adding the Audit section (audit-3-1).

The review report at `.context/praxis/specs/audit-route/reviews/phase-3-review.md` covers seven phase-specific dimensions: route shell completeness; routes.md insertion correctness; Phase 0 procedure correctness; Phase 1 + Phase 2 procedure correctness; cross-source-schema-parity across the combined ~69 identifier surface; handoff-runtime-read application audit (audit-3-2 against single predecessor; audit-3-3 against two predecessors); reality-test outcome assessment (A5 verdict grounded; in-scope fixes targeted; manifest at end of dry run reflects Phase 0 + Phase 1 status: complete).

Read the review report in full before responding to the three decision gates below.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from the review report's Section 1 § Critical, or "None"]
- **High** — [list high-severity findings from Section 1 § High, or "None"]
- **Medium** — [list medium-severity findings from Section 1 § Medium, or "None"]
- **Low** — [list low-severity findings from Section 1 § Low, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline skips the review-fix step and continues to documentation.

Use when:
- No critical or high-severity findings exist
- All findings are minor and acceptable to address in future work
- The overall route-shell quality meets your standards (SKILL.md complete; routes.md edit clean; Phase 0/1/2 procedures correct; reality-test A5 verdict grounded)

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for remediation.

Use when:
- High-severity findings exist (e.g., cross-source-schema-parity drift between SKILL.md and audit-pipeline.yaml step IDs; baseline command drift from commands.json; Phase 1/2 handoff path drift; pin sentence missing; trigger phrases inconsistent between SKILL frontmatter and routes.md audit entry)
- Pattern inconsistencies need correction before Phase 4 (audit-4-1) consumes the SKILL (Phase 4 will edit Phase 3+ section stubs, so consistent conventions matter)
- The review surfaced issues that would compound when Phase 4 begins authoring the finder-wave procedure

Note: "Fix all" means every severity level — high, medium, AND low. Do not skip low-severity findings unless you explicitly scope which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed`. Human intervention is required.

Use when:
- A5 (recon-plan-quality) is Invalidated and the recon design is fundamentally broken — Phase 4 cannot proceed without spec-level revision
- SKILL.md frontmatter is malformed and the route is not invocable (the routing protocol would skip it)
- routes.md edit broke existing route entries

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H3, and the A5 row in spec.md")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report's Section 2 may contain lesson recommendations: new lessons, weight adjustments, summary rewrites, deprecations, or merges. Given Phase 3's clean application of three already-fundamental lessons (`cross-source-schema-parity`, `handoff-runtime-read`, `test-failures-never-out-of-scope` — all weight 5), expect Section 2 to likely propose:

- No new lesson promotions from Phase 3 (the three prescribed lessons covered the surface cleanly)
- A possible new lesson candidate: `reality-test-as-acceptance-criterion` — first surfaced in audit-3-3 (the generator's deliverable includes a live exercise of the procedure with observations recorded in the handoff). Worth flagging as observation; defer promotion until Phases 4 and 5 confirm the pattern recurs.
- A possible new lesson candidate: `four-static-context-file-pattern` — audit-3-3 used four static-context files (predecessor-briefing + canonical-sources + cross-source-parity-table + reality-test-protocol) vs the typical three. Worth flagging if the pattern recurs.

**Present lesson recommendations from the review report here:**

- [list each recommendation from Section 2 § Suggested Actions, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

Reply with the per-recommendation decisions, for example:
- `Approve recommendation L1`
- `Modify L2: change summary to "..."`
- `Skip L3`
- Or `Approve all` / `Skip all` if blanket

---

## Decision 3: Template Catalogue Recommendations

The review report's Section 3 may contain template catalogue recommendations. Given Phase 3's surface (one new SKILL.md created + one routes.md edit + two SKILL section expansions + reality-test execution), expect Section 3 to likely propose:

- **praxis-route-update.md** promotion to first-class new-route-creation template (audit-3-1 combined it with skill-implementation.md; if the precedent works, the next new-route case can use it directly).
- **prompt-markdown-only-with-reality-test.md** as an evaluator template variant capturing audit-3-3's Phase R (Reality-Test Verification) addition. Or absorb the pattern into prompt-markdown-only.md as a conditional phase like Phase R when a reality-test acceptance criterion is prescribed.
- **Four-static-context-file authoring pattern** codification as a new task-creation template if the pattern recurs in Phases 4 and 5.
- **`## Reality-Test Execution Notes` handoff section** as a generator-result template variant if reality-test execution becomes a recurring task shape.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation from Section 3 § Specific Recommendations, or "None"]

For each, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

Reply with the per-recommendation decisions, same shape as Decision 2.

---

## Routing

After all three decisions are recorded, the orchestrator interprets the decisions:

- **All Decision 1 APPROVE + no Section 2/3 changes approved** → skip review-fix, proceed to documentation step (passes the task)
- **Decision 1 REQUEST_CHANGES OR any Section 2/3 changes approved** → run review-fix step (remediation), then documentation
- **Decision 1 BLOCK** → mark task `status: failed`, skip review-fix and documentation, halt the pipeline
