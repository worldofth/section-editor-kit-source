# Human Decision: far-8-review — Phase 8 (End-to-End Validation)

This step pauses the pipeline for human review of the Phase 8 report. The orchestrator reads this prompt in the main conversation thread (not as a subagent) and walks the human through three sequential decision gates. All three must be answered before the orchestrator proceeds.

Phase 8 is the last substantive content phase of the frameworks-and-routes spec. Phase 9 backports spec-authored lessons and templates; Phase 999 is spec closure. If blocking issues surface in this review, prefer REQUEST_CHANGES over deferring to the full-spec review — remediation scoped to the phase that surfaced it is cleaner than cross-phase carry-over, and Phase 9 has its own substantive scope that should not absorb Phase 8's corrective work.

---

## Decision 1: Code Findings

The review report contains code findings organised by severity.

**Present findings from `reviews/phase-8-review.md` here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline skips the review-fix step and continues to documentation, which records the clean pass.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can reasonably be addressed in future work or Phase 9 as backport material
- The migration holds together end-to-end and A1's assumption log entry is updated

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to review-fix for code remediation, then documentation.

Use when:
- High-severity findings exist (broken routing chain, sweep leaks outside documented preserves, `context/praxis/` drift committed)
- Pattern inconsistencies would propagate into future frameworks (e.g., the second framework the user plans to build next inherits Phase 8's gaps)
- The init route surfaced a bug that warrants correction before the spec closes
- Decay audit classification missed a *rewrite* that would actively mislead sessions

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless you explicitly scope which severities to address.

**BLOCK** — Critical issues must be resolved immediately. far-8-1 is marked as `status: failed` in the task index. Human intervention is required before Phase 9 can begin.

Use when:
- The routing chain is broken end-to-end (a file referenced by the chain does not exist, or the four-case protocol cannot disambiguate the traversal prompt)
- The bootstrap cycle revealed a data-loss risk in init or re-population
- The migration as committed corrupts `context/praxis/` or `.claude/` content
- Assumption A1 is actively invalidated (not just "partially validated pending real-session use") by Phase 8's evidence

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, M2, and all lows")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review may recommend new lessons, weight adjustments, summary rewrites, deprecations, or merges based on Phase 8's experience.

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

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review may recommend catalogue additions, modifications, or deprecations. Phase 8's customisations (evaluator-first framing inside a standard pipeline, Phase 1 mechanical-check replacement with task-specific sub-phases, static context file for copy-paste-critical patterns) have now been used in multiple phases across this spec and may warrant catalogue entries.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 APPROVE** → skip review-fix, continue directly to documentation step (records the clean pass, advances `next_task` to `far-9-1`)
- **Decision 1 REQUEST_CHANGES or BLOCK** → trigger review-fix for code remediation, then documentation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits (always inline, regardless of Decision 1)
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates (always inline, regardless of Decision 1)

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

The orchestrator writes the human's decisions to `handoffs/human-decision-result.md` and passes it forward to the review-fix and documentation steps so the remediation scope is authoritative across the rest of the pipeline.
