# Human Decision — pds-3-review (Phase 3: Release pipeline)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread, not in a subagent:

1. Read the Phase 3 review report at `.context/praxis/specs/plugin-directory-submission/reviews/phase-3-review.md` (or `phase-3-re-review.md`).
2. Present its three sections to the human across the three sequential decision gates below.
3. Record the human's answers in the human-decision handoff.

Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics and response formats; this file adapts it to Phase 3. Ask inline in the conversation (do not use a question-picker tool), and wait for each answer before moving to the next gate.

---

## Decision 1: Code Findings

Present Section 1's findings grouped by severity, plus the appendix verdicts:

- **Critical**: [list, or "None"]
- **High**: [list, or "None"]
- **Medium**: [list, or "None"]
- **Low**: [list, or "None"]
- **Appendix A (Distribution Acceptance Closure)**: MET/UNMET for AC 4 clauses (a)–(f), with the Phase-5 split for "runnable" stated

Options:

- **APPROVE**: no code issues need fixing now.
- **REQUEST_CHANGES**: proceed to review-fix. "Fix all" means every severity, including Low.
- **BLOCK**: critical issues. The most relevant task is marked `failed`.

Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low:

- a non-deterministic ZIP;
- a map, symlink, dev package or strip-list file in the artifact;
- a missing runtime-read file;
- a rule that does not fire;
- an allowlisted leak;
- a side effect on a committed tree.

**Phase-3 sign-off points.** Present each one with the reviewer's read and record the human's answer:

- **Allowlist contents.** Show every excused line (path, token, line text, reason) from both allowlists. Options: approve as is; remove an entry (which then fails the gate until the source line changes, a review-fix or Task Creation Path item); or reword a reason (a review-fix item).
- **`--allow-placeholder-urls` until pds-6-1.** Options:
  - keep the loud bypass for pds-5-2's loop;
  - run Phase 5 with the rule red and read past it;
  - change the rule's behaviour (a review-fix item).
- **Release wiring.** Options:
  - keep `package:free` and `check:package` as separate steps that the Phase 6 runbook (pds-6-2) sequences;
  - make `package:free` run `check:package` at the end (a review-fix item in `scripts/package-free.mjs` and `package.json`);
  - add a combined `release:free` script (a review-fix item).

  State the D1 consequence before the human chooses: until pds-6-1, `check:package` exits 1 (the placeholder rule), so either wiring option would make the wired command exit non-zero. That breaks the `package-free` token's expected exit 0 and Phase 5's packaging. Wiring now must pass `--allow-placeholder-urls` (with a coordination note to drop it at pds-6-1), or the wiring waits for pds-6-1.
- **Tier A freshness.** Options:
  - accept today's snapshot list;
  - schedule a later task that computes pro-minus-free at check time (a coordination note, which the documentation step emits; or a Task Creation Path item, which is a review-fix item).

**Routing rule.** Any sign-off answer that changes code, the allowlist (removing **or rewording** an entry), the release wiring (either wiring option, including a combined `release:free` script), or creates a task (a Task Creation Path item) makes Decision 1 `REQUEST_CHANGES` for that item, even if every code finding is approved. Review-fix runs only on `REQUEST_CHANGES`, so an `APPROVE` plus such an answer would leave the item unrouted. Record it that way. Only answers that need no change (approve as is, keep separate steps, accept the snapshot) or only a coordination note (which the documentation step emits) stay under `APPROVE`.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES: <which findings / which sign-off point>`, or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations, or "None".

Present only what the report's Section 2 contains. Do not add candidates of your own here; the review prompt already asked the reviewer to weigh the likely ones.

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations, or "None".

Present only what the report's Section 3 contains. Do not add candidates of your own here.

For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in the human-decision handoff. The orchestrator routes as follows:

- Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step.
- Decision 2 and Decision 3 Approve/Modify entries are applied inline by review-fix, regardless of the code-fix decision.
- The four sign-off answers are recorded for the documentation step.
- The documentation step always runs afterwards.

"Fix all" in any decision means every item in that category.
