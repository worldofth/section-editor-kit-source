# Human Decision Prompt — cef-8-review (Phase 8)

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

Phase 8 is the spec's closing validation. The human's decisions here determine whether the config-editor-fixes spec can move to `cef-final` (spec closure) or whether cef-8-5+ fix tasks are authored first.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

Also present the cef-8-4 spec-closure readiness verdict (READY / BLOCKED / PARTIAL) from the verification deliverable, verbatim, so the human sees the verdict explicitly before deciding.

### Options

**APPROVE** — No code issues need fixing via review-fix. Continue past the review-fix step. Use when:
- No critical or high-severity findings
- cef-8-4 verdict was READY
- Any remaining minor findings can be deferred to a follow-up spec or left as-is

Note: APPROVE with the cef-8-4 verdict at PARTIAL requires explicit rationale — name which PARTIAL findings the human accepts as tolerable.

**REQUEST_CHANGES** — Issues need fixing via review-fix. Continue to the review-fix step. Use when:
- High-severity findings exist
- cef-8-4 verdict was BLOCKED (a must-pass criterion regressed) AND the human wants to address it inline via review-fix rather than deferring
- Pattern inconsistencies need correction
- The review identified cef-8-5+ tasks the human wants authored now (review-fix can create those tasks)

Note: "Fix all" means every severity — high, medium, AND low. Do not skip lows as cosmetic unless the human explicitly scopes.

**BLOCK** — Critical issues must be resolved immediately. Marks the most relevant task as `status: failed` in the task index. Human intervention required. Use when:
- Critical data-loss or authentication risks surfaced
- Arc B fundamentally failed (config-editor could not author the kitchen-sink section at all)
- The spec's primary goal (validating the config-editor surface) was not met and cannot be salvaged within this spec's scope

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale, especially if cef-8-4 verdict was PARTIAL
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and author cef-8-5+ for M1-M3 regressions")
- `BLOCK` — with a brief explanation of what must be resolved and whether a new spec is needed

---

## Decision 2: Lessons

The review report may contain lesson recommendations. Phase 8 is the spec's closing phase; lesson recommendations may include weight-ups for lessons applied multiple times across the phase, summary rewrites, deprecations, or new lessons for novel patterns observed.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond: Approve / Modify (specify changes) / Skip.

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If no recommendations, reply: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations. Phase 8 likely surfaces novel patterns worth promoting to catalogue entries:

- `generator/ui-authoring-audit.md` — the cef-8-3 author-through-UI pattern
- `generator/audit-driven-coordinated-fix.md` — the cef-8-2 audit-defined-scope pattern
- Extensions to `generator/audit.md` if cef-8-1/cef-8-3/cef-8-4 adaptations suggest the base template should grow

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond: Approve / Modify (specify changes) / Skip.

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If no recommendations, reply: `No template recommendations — proceeding.`

---

## After All Three Decisions

The orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation (plus any cef-8-5+ task authoring the human scoped)
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits inline
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates inline

All three decisions feed into a single review-fix step. "Fix all" means every item in that category.

After review-fix (or immediately on APPROVE), the documentation step runs — it records the outcome, updates cef-8-review's status to `passed` or `failed` per `task_status_intent`, advances `next_task` to `cef-final`, and writes the progress session.
