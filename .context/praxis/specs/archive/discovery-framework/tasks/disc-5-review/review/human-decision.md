# Human Decision: Phase 5 Review

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The Phase 5 review's primary risk dimension is replication-debt across the four sibling category-session skills (discovery-identity from Phase 4 plus three new from Phase 5). The cross-source schema parity finding from Phase 4 (HIGH) is the precedent for how seriously to weight any schema or pattern drift across siblings. Read the review report's Code Findings section closely before deciding — Phase 6 (category-retrospective) reads the session artefacts produced by Phase 5's skills, so drift here corrupts every retrospective downstream.

---

## Decision 1: Code Findings

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed later
- Cross-source schema parity holds across all four sibling files
- No stale-identity-reference leaks in load-bearing sections
- IS-vs-SOUNDS-split discipline is honoured in discovery-messaging

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step.

Use when:
- Any cross-source schema parity violation exists (HIGH per Phase 4 precedent)
- Stale-identity-reference leak in a load-bearing section (HIGH)
- IS-vs-SOUNDS-split discipline missing from discovery-messaging's three-word-brief-voice paragraph (MEDIUM-HIGH — this is the operational expression of the Phase 2 framework-count decision)
- Generic facilitator notes that could apply to any framework (MEDIUM)
- routes.md Status paragraph is stale or trigger phrases misaligned (LOW-MEDIUM)

Note: "Fix all" means every severity level — high, medium, and low. Do not skip lows as cosmetic.

**BLOCK** — Critical issues must be resolved immediately. Mark the most relevant task as `status: failed`.

Use when:
- A sibling SKILL.md is structurally broken (missing sections, malformed frontmatter)
- Schema drift would make session artefacts unreadable for the retrospective route
- Multiple HIGH findings indicate the replication discipline failed at pattern level

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, all mediums")
- `BLOCK` — with brief explanation

---

## Decision 2: Lessons

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

Phase 5 likely surfaces signal on `cross-source-schema-parity` (validating its weight 2 → 3 promotion candidate from Phase 4) and possibly on `cross-category-schema-parity-via-predecessor-read` (the runtime-read-the-predecessor discipline both lessons share). If the review recommends weight changes, evaluate whether Phase 5's three-skill replication earned the promotion.

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If no lesson recommendations: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

Phase 5 was the validating run for `generator/session-skill.md`. If the template served the three replication tasks well without per-task customisation pressure, that is signal to keep it as-is. If the three task-creation-result handoffs report repeated customisations, the recommendation may be to fold them into the template. The static-context patterns (`predecessor-output.md`, `category-context.md`) used in disc-5-1/2/3 may also warrant `composition-diagram.md` documentation.

For each recommendation:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If no template recommendations: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category.
