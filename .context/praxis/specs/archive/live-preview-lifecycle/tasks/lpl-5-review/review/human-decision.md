# Human Decision — lpl-5-review: Phase 5, Documentation

This step pauses the pipeline for human review. The orchestrator runs it in the MAIN
conversation thread (not a subagent), reads the review report at
`{spec_path}/reviews/phase-5-review.md`, and presents the findings across three sequential
decision points. Complete all three before the orchestrator proceeds. This adapts
`.context/praxis/templates/review/human-decision.md` — the three-gate structure is intact;
Decision 1 additionally surfaces the two appendix verdicts. No spec Review Trigger names
Phase 5, so there is no trigger-resolution block; the standing triggers (deviation count,
user request) apply as always.

---

## Decision 1: Code Findings

Present the findings from the review report, grouped by severity:

- **Critical** — [list critical findings, or "None"]
- **High** — [list high findings, or "None"]
- **Medium** — [list medium findings, or "None"]
- **Low** — [list low findings, or "None"]

Also surface, inline at this gate (from the `## Phase 5-Specific Analyses` appendix):

- **Guide truthfulness verdict** — the review's independent code-read: whether every
  documented signature/event/ordering/fallback claim held against `app.js`, `preview.ts`,
  `PreviewController.php`, and the blade partials; the L1/L2 obligation outcomes; the A2
  upgrade-note presence.
- **Closure-readiness verdict** — READY or GAPS: the nine-row AVL state, the phases table,
  the Closure Disposition's fidelity spot-check against the human-decision handoffs it
  summarises. This verdict feeds lpl-review-full directly.
- **Guide readability** — the review's prose-quality judgement (explicitly this gate's
  material: upstream checks verified claims, not readability). If the review flags the
  guide as technically correct but hard to adopt, that is a legitimate REQUEST_CHANGES
  ground even with zero severity findings.

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past review-fix to
documentation. Use when there are no Critical/High findings and the guide reads as adoptable
documentation of the shipped contract.

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to review-fix. Use when
High-severity findings exist, when any guide claim contradicts shipped code, when either
L1/L2 obligation is unmet, or when the spec record misstates a decision arc — those
propagate into what theme authors adopt and what the full-spec review reads. Note: "fix all"
means every severity including low (`review-fix-all-scope`).

**BLOCK** — Critical issues must be resolved immediately; the most relevant task is marked
`status: failed`. Use for a fabricated contract claim shipped in the guide, a corrupted spec
record, or phase-diff leakage into runtime code.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings (e.g., "REQUEST_CHANGES: H1 plus
  all mediums")
- `BLOCK` — with a brief explanation

---

## Decision 2: Lessons

Present each Section 2 recommendation (new lessons, weight adjustments, summary rewrites,
deprecations, merges) — or "None".

For each: **Approve** / **Modify** (specify) / **Skip**.

### Response Format (Decision 2)

```
L-rec-1: Approve
L-rec-2: Modify — change summary to "..."
L-rec-3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present each Section 3 recommendation (template additions, modifications, selection-guidance
updates) — or "None". Note for this phase: the review was asked to assess whether a
product-docs generator brief and the markdown-only-evaluator "single trivial gate composes
as Phase 0" override deserve catalogue codification — recommendations of that shape land
here.

For each: **Approve** / **Modify** (specify) / **Skip**.

### Response Format (Decision 3)

```
T-rec-1: Approve
T-rec-2: Modify — scope it to X only
T-rec-3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations —
proceeding.`

---

## After All Three Decisions

The orchestrator routes accordingly:

- **Decision 1 APPROVE** (and no approved Decision 2/3 items) → skip review-fix;
  documentation records the clean pass.
- **Decision 1 REQUEST_CHANGES or BLOCK** → review-fix runs for remediation (BLOCK
  additionally marks the named task failed via the documentation step).
- **Decision 2/3 Approve/Modify entries** → review-fix applies the lesson index and template
  catalogue edits (review-fix runs for these even when Decision 1 was APPROVE).

Write the handoff artifact (`handoffs/human-decision-result.md`) recording all three
verdicts and any scoping verbatim.
