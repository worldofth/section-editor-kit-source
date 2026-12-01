# Human Decision Prompt: disc-4-review

This step pauses the pipeline for human review of Phase 4. The orchestrator presents the review report's findings across three sequential decision points. The human must respond to each before the orchestrator proceeds. All three decisions feed a single review-fix step.

The script below is the template the orchestrator fills in from the review report at `reviews/phase-4-review.md`. Placeholders like `[...]` are for the orchestrator to populate from the review report at dispatch time, not for the human to edit.

---

## Decision 1: Code Findings

The review report contains Phase 4 code findings organised by severity. The Phase 4-specific focus areas (F1-F6) produce findings that map to these severity buckets.

**Findings from the review report:**

- **Critical** — [list critical findings, typically no-fix-discipline violations, audit fabrication of live-facilitation coverage, or portability leaks; or "None"]
- **High** — [list high-severity findings: phase-gate collapse, missing main-thread / no-sub-agent Boundaries statement, contract-element missing as structural section, unparseable Element 4 appendix, schema inconsistency with init output, Acceptance Reasoning drift; or "None"]
- **Medium** — [list medium-severity findings: facilitator-notes contradiction, v1-coverage-rule missing future-direction marker, prose drift, missing per-unit verdict table row; or "None"]
- **Low** — [list low-severity findings: typos, nitpicks, cosmetic inconsistencies; or "None"]

**Phase 5 replication readiness:** [explicit verdict from F6 — green-lit / needs-remediation-first / blocked]

### Options

**APPROVE** — No code issues need fixing. The pipeline proceeds past review-fix for code; Phase 4 is accepted as-is and Phase 5 may begin.

Use when:
- No critical or high findings exist
- Phase 5 replication readiness is green-lit (F6)
- All findings are minor and can be addressed in future phases
- The discovery-identity SKILL.md is pattern-clean enough to copy three times without baking in flaws

**REQUEST_CHANGES** — Issues need fixing before Phase 5 begins. The pipeline continues to review-fix for code remediation.

Use when:
- High findings exist (phase-gate collapse, missing Boundaries statement, contract-element gap, unparseable appendix, schema inconsistency with init output, Acceptance Reasoning drift that survives re-read)
- F6 surfaces a pattern-validity issue that would propagate into Phase 5 replication
- disc-4-2's findings flag load-bearing issues that block Phase 5

Note: "Fix all" in this gate means every severity — High, Medium, AND Low. Do not skip low-severity findings unless you explicitly scope which to address. The `review-fix-all-scope` lesson applies here.

**BLOCK** — Critical issues must be resolved immediately. Phase 4 cannot advance. The most relevant task is marked `status: failed` in the task index.

Use when:
- A no-fix-discipline violation means the working tree has drift not surfaced in the review
- The audit fabricated live-facilitation coverage (disc-4-2 violated the autonomous-vs-live boundary)
- The discovery-identity SKILL.md is fundamentally mis-shaped (e.g., autonomous-pipeline structure instead of conversational) — requires re-authoring, not patching

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to fix (e.g., "REQUEST_CHANGES: fix H1, H2, H3 and all mediums")
- `BLOCK` — with explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons observed during Phase 4, weight adjustments (e.g., `conversational-vs-autonomous` applied cleanly on a novel conversational-workshop skill — promote from 4 to 5?), summary rewrites, deprecations, or merges.

**Lesson recommendations from the review report:**

- [list each recommendation with rationale from the report, or "None"]

For each recommendation, respond with:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change weight to 5 instead of reset
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template-catalogue recommendations. A likely Phase 4 candidate: the disc-4-1 manifest customised `generator/skill-implementation.md` by combining patterns from create-spec and pause. If Phase 5 will replicate three more session skills using the same combined-pattern shape, propose a new `generator/session-skill.md` template so Phase 5 can use it directly without re-combining each time. Another candidate: the disc-4-2 manifest customised `generator/audit.md` with the autonomous-vs-live boundary; propose either a variant (`generator/conversational-audit.md`) or a section added to `generator/audit.md`.

**Template-catalogue recommendations from the review report:**

- [list each recommendation, or "None"]

For each recommendation, respond with:
- **Approve** — apply this change as written
- **Modify** — apply with modifications
- **Skip** — do not apply

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope the autonomous-vs-live section to audit.md's Suited-for clause rather than a new variant
T3: Skip
```

If there are no template recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES** → review-fix runs, applying the scoped code fixes plus all approved Decision 2 and Decision 3 changes inline
- **Decision 1 APPROVE** → review-fix is skipped; if Decision 2 or Decision 3 has Approve/Modify entries, review-fix still runs for those inline edits
- **Decision 1 BLOCK** → the task is marked failed; Phase 4 does not advance until the blocker is resolved

The review-fix step reads both the review report AND the human-decision handoff. It must honour the scoping recorded in the human-decision handoff rather than re-asking for scope at runtime (same semantic-drift note as disc-3-review — the review-fix template assumes it handles scoping itself; this task's review-fix prompt compensates explicitly).
