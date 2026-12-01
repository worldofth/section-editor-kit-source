# Human Decision — ms-8-review (Phase 8: Repo extraction)

This step pauses the pipeline for human review. The orchestrator runs it in the main conversation thread, not in a subagent:

1. Read the Phase 8 review report at `.context/praxis/specs/marketing-site/reviews/phase-8-review.md`.
2. Present its three sections to the human across the three sequential decision gates below.
3. Record the human's answers in the human-decision handoff.

Follow `.context/praxis/templates/review/human-decision.md` for the full gate semantics; this file adapts it to Phase 8.

---

## Decision 1: Code Findings

Present the review report's Section 1 findings grouped by severity, plus the Phase-8 appendix verdict (Self-Containment & Extraction Audit), since that verdict gates the phase's acceptance criteria:

- **Critical**: [list, or "None"]
- **High**: [list, or "None"]
- **Medium**: [list, or "None"]
- **Low**: [list, or "None"]
- **Appendix A (self-containment & extraction) verdict**: [MET / UNMET]

Options:

- **APPROVE**: no code issues need fixing now.
- **REQUEST_CHANGES**: proceed to review-fix. "Fix all" means every severity, including Low.
- **BLOCK**: critical issues. The most relevant task is marked `failed`.

An UNMET on the appendix is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low. That covers:

- a red fresh-clone gate;
- an unguarded out-of-tree read;
- a non-identical copy;
- a rewritten fragment set;
- a file lost in extraction;
- a tracked secret or build output;
- a monorepo still tracking a site;
- a wrong netlify config.

Remember that after extraction, a fix inside `docs-site/` or `marketing-site/` is committed in that nested repo.

**Phase-8 sign-off points.** Read each of these and either accept it or raise a REQUEST_CHANGES with specifics:

- **A4 terminal state.** A4 is "Copy-by-copy token internalization is right vs a sync step". Phase 8 used the same mechanism for docs-site's tokens and field-reference schema, and both nested repos now build from fresh clones with nothing outside them. The reviewer proposes a terminal state: Confirmed, with the drift risk accepted as a known limitation (the copies go stale silently if the monorepo regenerates its tokens or schema, until someone re-copies), or Pending, with a reason. Decide which to record.
- **Tooling visibility.** Both sites are now gitignored, nested repos inside the monorepo working tree. The reviewer reports whether ripgrep and editor search run from the monorepo root still see them, and proposes a mitigation if not. Accept the mitigation, choose a different one, or accept the reduced visibility.
- **Live deploy and remotes.** The open note owned by the follow-up live-wiring spec says any Netlify site deploying from the monorepo must be repointed, and the remotes and hosting for both repos must be created, unless remotes were added at the extraction gate. Confirm that it stays deferred.
- **Topology diagram.** The plan's optional nested-repo topology diagram: author it now (it becomes a review-fix item) or drop it.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES: <which findings / which sign-off point>`, or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges), or "None".

Likely candidates:

- `agent-git-discipline` gained a deliberate, fenced exception in ms-8-2: write-capable git allowed only inside an asserted-outside-the-repo scratch directory, for rehearsal. If the reviewer recommends recording that exception in the lesson, surface it.
- A lesson on the rehearsal-before-irreversible-operation shape, if the reviewer judges it reusable.
- A lesson on gitignored nested repos and search-tool visibility, if the tooling check found a real gap.

For each, reply `Approve` / `Modify — <change>` / `Skip`. If there are none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations (pattern additions, modifications, deprecations), or "None".

Likely candidates:

- ms-8-2's "prepare, rehearse, gate, execute, verify" pipeline: a flat pipeline with a `type: human` extraction step and a read-only post-execution verifier. It may be worth a named pattern or base pipeline for irreversible operations.
- The first flat-dialect use of `type: human` with a `decisions:` map. If it exposed friction in work-next, the reviewer should say so.
- Whether the `self-contained-astro-subpackage` sub-profile, which has now been applied across docs-site and marketing-site through Phase 8, has reached its promotion threshold.

For each, reply `Approve` / `Modify — <change>` / `Skip`. If there are none: `No template recommendations — proceeding.`

---

## After all three decisions

Record the decisions in the human-decision handoff. The orchestrator routes as follows:

- Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step.
- Decision 2 and Decision 3 Approve/Modify entries are applied inline by review-fix, regardless of the code-fix decision.
- The A4 and visibility sign-offs are recorded for the documentation step.
- The documentation step always runs afterwards, to record the outcome and close the review task.

"Fix all" in any decision means every item in that category.
