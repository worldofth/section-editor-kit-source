# Human Decision: audit-2-review

This step pauses Phase 2's review pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

This script **adapts** `.context/praxis/templates/review/human-decision.md`. Only the introductory framing is phase-specific; the three sequential decision gates are preserved verbatim from the template.

## Phase 2 Context

The review for `audit-route` Phase 2 (Pipeline Templates) is complete. Phase 2 produced the audit-route's pipeline vocabulary: one base pipeline YAML (`templates/base/audit-pipeline.yaml`), six audit-* generator templates (recon, finder, verifier, synthesis-vertical, synthesis-horizontal, overview), one handoff template (`templates/handoff/audit-finding.md`), and two human-decision-gate templates (`templates/review/audit-step2-decision.md`, `templates/review/audit-synthesis-review-decision.md`). Plus two edits to `composition-diagram.md` registering all nine new template artefacts.

The review report at `.context/praxis/specs/audit-route/reviews/phase-2-review.md` covers audit-pipeline.yaml step set against spec, cross-template schema parity across the six audit-* generators, audit-overview.md's three-section spine byte-identity against phase-review.md, audit-finding.md shape against generator-result.md + spec Data Models, the two human-decision templates against human-decision.md, composition-diagram.md coherence after two phase-2 edits, forward-dependency resolution between audit-2-2 and audit-2-3, and the task-title vs project-plan discrepancy for audit-2-2.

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
- All findings are minor and can be addressed in future work
- The overall pipeline-template quality meets your standards (step-ID parity, cross-template schema parity, three-section spine byte-identity, composition-diagram coherence)

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist (e.g., audit-pipeline.yaml step IDs don't derive from spec phase names; cross-template schema parity broken across audit-* generators; handoff path mismatches between audit-pipeline.yaml and the templates)
- Pattern inconsistencies need correction before Phase 3 consumes the templates (the route SKILL.md in Phase 3 references step IDs from audit-pipeline.yaml and per-step generator templates)
- The review identified issues that would compound when Phase 3 begins authoring the orchestration prose

Note: "Fix all" means every severity level — high, medium, AND low. Do not skip low-severity findings unless you explicitly scope which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed`. Human intervention is required.

Use when:
- audit-overview.md's three-section spine wording has drifted from phase-review.md (breaks the downstream review-fix parser contract — Critical)
- audit-pipeline.yaml step IDs cannot be mapped to spec.md's Phase 0–8 phase names (the canonical pipeline vocabulary is broken)
- composition-diagram.md was left in an internally inconsistent state (entries in subsections don't agree with the Template Reference list, or section anchors are corrupted)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and the audit-2-2 title slip")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report's Section 2 may contain lesson recommendations: new lessons, weight adjustments, summary rewrites, deprecations, or merges. Given Phase 2's load-bearing application of `handoff-runtime-read` (audit-2-3 re-read composition-diagram.md before each Edit because audit-2-1 had already touched the file earlier in the phase) and Phase 2's continued reliance on `cross-source-schema-parity` (used across all three implementation tasks at increasing scale — 9 step IDs, 6-templates schema parity, 3 section-spine headings byte-identical to phase-review.md), expect Section 2 to likely propose:

- A weight adjustment to `handoff-runtime-read` if it applied cleanly
- A new lesson candidate for heterogeneous-deliverable tasks (audit-2-3's three-template-category combining pattern)
- A new lesson candidate for forward-dependency-acceptable-when-coordinated-within-phase (audit-2-2's references to audit-2-3's audit-finding.md template)

**Present lesson recommendations from the review report here:**

- [list each recommendation from Section 2 § Suggested Actions, or "None"]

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

The review report's Section 3 may contain template catalogue recommendations: new patterns, modifications, or selection-guidance updates. Phase 2's three tasks used three different generator-template bases — audit-2-1 used `coding/skill-implementation.md` directly (heterogeneous deliverable); audit-2-2 used `coding/catalogue-entry.md` (first-class catalogue base) with documented schema departures; audit-2-3 used `coding/skill-implementation.md` as catch-all with combining-patterns overlay (heterogeneous across three template categories). Possible Section 3 recommendations:

- **Promote audit-pipeline.yaml as a new base pipeline pattern**: with one application (this spec), it's a pattern candidate; future audit-class specs would benefit from `audit-pipeline` being a first-class entry alongside standard/review/evaluator-first in composition-diagram.md's Pipeline Types section.
- **Extend coding/catalogue-entry.md for the generator-template-family case**: audit-2-2 applied catalogue-entry.md with documented schema departures (no frontmatter, no pin sentence, no six-H2 catalogue set). If this departure recurs (other phases author families of generator templates with cross-template schema parity), catalogue-entry.md may warrant a "generator-template-family variant" sub-mode.
- **New first-class template for heterogeneous-deliverable tasks**: audit-2-3's three-template-category span was handled by skill-implementation.md plus a combining-patterns prompt overlay. If this shape recurs, a new `coding/heterogeneous-deliverable.md` first-class template may be worth authoring.
- **composition-diagram.md size growth**: Phase 2 added ~250–400 lines to a file already at 716 lines pre-Phase 2. Section 3 may surface the file's growth trajectory and propose a split into sub-catalogues or an explicit size budget.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation from Section 3 § Specific Recommendations, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to X only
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
