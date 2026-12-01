# Human Decision: e2e-1-review — Phase 1 Review Outcome

This step pauses the pipeline for the human to review the Phase 1 review report. The orchestrator presents the findings across **three sequential decision gates** — code findings, lessons, template catalogue — and writes a handoff capturing the verdicts. Complete all three before the orchestrator routes to the next step.

This step adapts `.context/praxis/templates/review/human-decision.md`. The three-gate structure is preserved verbatim; only the introductory framing is phase-specific.

The orchestrator runs this step in the **main conversation thread**, not in a subagent — the live dialogue with the human is what makes the decisions binding.

## Phase Context

Phase 1 of `automated-e2e-tests` covers two implementation tasks (`e2e-1-1` and `e2e-1-2`) — Playwright/Vitest infrastructure scaffold and the `wpce/theme_directory` filter on the free plugin entry. The review report at `.context/praxis/specs/automated-e2e-tests/reviews/phase-1-review.md` is now available; read it before presenting decisions to the human.

The Phase 1-Specific Analyses appendix in the report enumerates seven dimensions (A1–A7). Surface any failures from those dimensions in Decision 1 below — they are routed into Section 1 (Code Findings) per the review prompt.

---

## Decision 1: Code Findings

The review report's Section 1 contains code findings organized by severity (Critical / High / Medium / Low) plus the Phase 1-Specific Analyses appendix that backs them.

**Present findings from Section 1 of the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"; common for Phase 1: A3 default-preserves-behaviour violations, env-var gate re-introduction]
- **High** — [list high-severity findings, or "None"; common for Phase 1: missing exclude in vite.config.ts or playwright.config.ts, hyphen-form filter name, lesson-claimed-but-code-contradicts]
- **Medium** — [list medium-severity findings, or "None"; common for Phase 1: missing Deviations entry for the @playwright/test divergence, prescribed-lesson-not-mentioned in progress session]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline skips review-fix and proceeds to documentation, recording a clean Phase 1 close-out.

Use when:
- All seven Phase 1-Specific Analyses (A1–A7) passed
- No Critical or High findings exist
- All findings are minor and can be addressed in future work or as Low-severity follow-ups

**REQUEST_CHANGES** — Issues need fixing. The pipeline routes to the review-fix step.

Use when:
- High-severity findings exist (most likely a missing exclude in one of the two configs, or a filter-name drift)
- Pattern inconsistencies need correction before they propagate to Phase 2 (which builds on `playwright.config.ts`) or Phase 3 (which references the filter NAME)

Note: "Fix all" means **every severity level** — High, Medium, AND Low. Do not skip Low-severity findings unless you explicitly scope which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task (`e2e-1-1` or `e2e-1-2`) is marked `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- Critical findings exist that undermine fixture isolation or production-runtime behaviour preservation (e.g., a divergent A3 default that would shift filesystem reads silently)
- The premium-suite gate was re-introduced (lesson `premium-suite-default-test` violated)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report's Section 2 may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

**Present lesson recommendations from Section 2 of the review report here:**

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

The review report's Section 3 may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations.

**Present template catalogue recommendations from Section 3 of the review report here:**

- [list each recommendation, or "None"]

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
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits inline
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates inline

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

The orchestrator writes a handoff at `handoffs/human-decision-result-{iteration}.md` recording all three verdicts verbatim. The downstream review-fix step (if it runs) reads this handoff to scope its remediation; the documentation step reads it to record the decisions in the progress session.

## Output Format

The orchestrator writes the human-decision handoff to `handoffs/human-decision-result-{iteration}.md` capturing:

- The verdict for each decision (APPROVE/REQUEST_CHANGES/BLOCK for Decision 1; per-item Approve/Modify/Skip for Decisions 2 and 3)
- The full text of any rationale or scoping the human provided
- The list of findings/recommendations in scope for review-fix (derived from the verdicts)

The downstream review-fix step is conditional — it runs only if Decision 1 is REQUEST_CHANGES or BLOCK, OR if any Decision 2/3 entry is Approve/Modify.
