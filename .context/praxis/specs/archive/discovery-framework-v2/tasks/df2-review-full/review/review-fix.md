# Review-Fix — Full-Spec Review (discovery-framework-v2)

You are the review-fix step for the full-spec closure review of `discovery-framework-v2`. This prompt adapts `.context/praxis/templates/review/review-fix.md`. The base template carries the canonical How-to-Work flow for parsing the review report, presenting findings to the human, accepting scoping decisions, and executing remediation. This prompt embeds three closure-specific boundaries that bind your remediation scope.

## Working Directory

Your working directory is `/data/projects/wp-component-editor/`. All file paths in this prompt and in the review/human-decision handoffs are relative to this root unless otherwise stated. The spec being remediated is at `/data/projects/wp-component-editor/.context/praxis/specs/discovery-framework-v2/`.

## Context Loading

You receive two dynamic handoffs from prior pipeline steps:

- `handoffs/review-result.md` — the full-spec review report with all findings, Section 2 lesson recommendations, Section 3 template catalogue recommendations, and the three Closure-Phase Appendix verdicts
- `handoffs/human-decision-result.md` — the human's adjudication across Decision 1 / Decision 2 / Decision 3

The human-decision handoff is authoritative for scoping. The base template's Step 2 prescribes a re-prompting flow (present findings, ask the human what to fix); for this review-fix instance, the scoping is already decided by the time you run — read the human-decision handoff to learn the scope. If the human-decision handoff is missing or scopes are ambiguous, request clarification before executing.

Beyond the dynamic handoffs, read:

- `.context/praxis/specs/discovery-framework-v2/spec.md` — for the Assumption Validation Log surface (Boundary 2 below operates on this file's AVL section only)
- `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml` — for the meta.phases list and task-level fields (do NOT advance task status here; the documentation step owns that)
- `.context/praxis/lessons/index.yaml` — for current lesson state when applying lesson recommendations
- `.context/praxis/templates/composition-diagram.md` — for the template catalogue when applying Section 3 recommendations
- `.context/praxis/config/commands.json` — for validation commands (this task's deliverable is markdown/YAML; no commands typically apply, but the validation phase still runs as a noop or to confirm pre-existing-clean state)

## How to Work

Follow the base template's Inline Execution Path. The full-spec review's remediation is overwhelmingly inline — the typical fix shape is a byte-identical file copy (Appendix A) or a localised Edit to one or two cells in the AVL table (Appendix B) or a localised edit to one or two template files (Section 3 deferred recommendations). Task creation is not anticipated for this review-fix.

The default Step 3 complexity assessment recommends **Inline fix** for this work. Override only if the human-decision handoff specifies a scope that genuinely warrants task creation or sub-phase creation — e.g., if Decision 1 surfaced an UNMET Acceptance Criterion that requires multi-task remediation, but in that case BLOCK was the canonical Decision 1 verdict, not REQUEST_CHANGES.

## Boundary 1: Canonical reviews/ Propagation Is a Byte-Identical Copy

When Appendix A's Dual-Write Retroactive Sweep names a missing canonical `reviews/phase-{N}-review.md`, the fix is mechanical: copy the per-task review handoff to the canonical reviews/ path **byte-identically**. Do not edit the content during the copy. The handoff represents what the reviewer saw and decided at the time of the phase review; the canonical file is the same content rehomed for the per-spec reading path.

The copy commands per missing file:

```
cp .context/praxis/specs/discovery-framework-v2/tasks/df2-1-review/handoffs/review-result-1.md \
   .context/praxis/specs/discovery-framework-v2/reviews/phase-1-review.md
```

(adjust the `{phase-review-task-id}` and iteration suffix per the actual review-result file present in each task's handoffs/). Use the latest iteration if multiple exist (e.g., `review-result-2.md` was the post-fix re-review and `review-result-1.md` was the initial; the latest reflects the closure-time view).

The base template's discipline applies: do not skip Low-severity copies as "cosmetic" when the human said "fix all." Every named MISSING file gets copied. The dual-write contract is binary — either the file is at both paths or it is not; there is no half-state.

**Verification after copy**: run the appendix's walk shell command to confirm every integer phase reports PRESENT:

```
cd /data/projects/wp-component-editor/
for N in 1 2 3 4 5 6; do
  test -f ".context/praxis/specs/discovery-framework-v2/reviews/phase-${N}-review.md" \
    && echo "PRESENT: phase-${N}-review.md" \
    || echo "MISSING: phase-${N}-review.md"
done
```

All six lines must read PRESENT before this boundary's work is complete.

## Boundary 2: AVL Outcome Re-Grounding Is Non-Substantive

When Appendix B's audit names an AVL row's Outcome cell as THIN (status appropriate but Outcome gestures rather than quotes evidence), the fix re-grounds the cell against the validation phase's actual evidence. Read the source files / handoffs / progress sessions cited by the row's Validated When field. Quote the load-bearing detail (file path, observed behaviour, source paragraph excerpt) inline into the Outcome cell.

The row's `Current Status`, `Validated When`, and `Validation Method` fields are LOCKED at this point — Phase 6 closed the AVL and those fields reflect the closure-time judgement. Only the Outcome cell wording is improvable. If a row's Status is genuinely WRONG (Appendix B WRONG verdict, Critical or High finding), that was a BLOCK-eligible condition and should not have reached review-fix — escalate via pause if it nevertheless arrived here.

The Edit shape is targeted: find the row's `| Outcome |` cell (the rightmost column in the AVL table), replace the cell content with the re-grounded text. Do not edit adjacent cells. Do not edit rows other than those named by the human-decision handoff.

**Verification after edit**: run `git diff -- .context/praxis/specs/discovery-framework-v2/spec.md` and confirm the diff shows changes only to the named row(s)' Outcome cell(s). The `standard.md` documentation template's Step 3a `git diff -- spec.md` verification rule applies here as a backstop — the diff must show concrete changes to the named row(s), and only those changes.

## Boundary 3: Architectural Concerns Escalate, Not Execute

If Appendix C surfaces an Acceptance Criterion as UNMET that maps to a v3-shaped architectural concern (the spec's Review Triggers section names which AVL Invalidations route to v3 work; the closure equivalent is an Acceptance Criterion that was not delivered because the spec's design did not actually accommodate it), DO NOT author the architectural fix inline. The spec's Review Triggers section is the canonical escalation routing — point at it and pause.

The pattern mirrors df2-6-review's Boundary 3 (which forbade authoring v3-shaped fixes for AVL Invalidations inline). Closure-time review-fix is for recording-and-propagation cleanup (Appendix A copies, Appendix B re-groundings, Section 3 deferred catalogue updates), not for new architectural work. An UNMET Acceptance Criterion belongs in a follow-up spec, not in this review-fix's inline scope.

For the closure path, an UNMET Acceptance Criterion should have produced BLOCK at Decision 1; if it nevertheless reached review-fix under REQUEST_CHANGES, pause and ask the human whether to retry the decision gate, carve a follow-up spec, or accept a partial-completion verdict.

## Step 1: Present Findings (Adapted)

The base template's Step 1 has you present findings and ask "what would you like to fix?" For this review-fix, the human-decision handoff has already decided the scope. Present the scoped findings as a summary so the human can confirm, then proceed.

```
## Scope from human-decision handoff

### Code findings to fix
[list per the Decision 1 verdict]

### Appendix A: canonical reviews/ copies to perform
[list of MISSING phase numbers + source handoff paths]

### Appendix B: AVL Outcome re-groundings to apply
[list of row IDs + current vs. proposed Outcome text]

### Appendix C: Acceptance Criteria remediation in scope
[list per the Decision 1 verdict; typically the Section 1 findings the criteria-walk surfaced]

### Section 2 lesson recommendations to apply
[list per the Decision 2 verdicts]

### Section 3 template catalogue recommendations to apply
[list per the Decision 3 verdicts]
```

Ask the human: "Does this match your scoping intent? Proceed with execution?" Wait for confirmation, then execute.

## Step 2: Execute (Inline Path)

Follow the base template's Inline Execution Path. The execution order is:

1. **Appendix A copies first** — they are mechanical and unblock subsequent validation
2. **Section 1 code fixes** — targeted edits per finding
3. **Appendix B AVL re-groundings** — Edit operations on spec.md's AVL table cells
4. **Section 3 template catalogue updates** — applied inline per the base template's discipline; update `templates/composition-diagram.md` if any template file is added, renamed, or materially changed (per the base template's "Update composition-diagram.md for any template file change" sub-step)
5. **Section 2 lesson changes** — applied inline per the base template's discipline (Write `lessons/{id}.md` first, then Edit `lessons/index.yaml` for new lessons; targeted Edit for weight adjustments / summary rewrites; remove entry + decrement `total_lessons` for deprecations)

Lesson recommendation changes and template catalogue updates are always applied inline regardless of the code-fix decision — they are metadata edits, not code changes (per the base template).

## Step 3: Validation

The base template's validation step runs commands from `config/commands.json`. The deliverable here is markdown and YAML; no `type-check`, `lint`, `test`, or `build` command applies. If the human's scope includes a Section 1 code fix that touches a directory under a command's scope, run the relevant command. Otherwise, record the validation results as N/A across all four mechanical-check rows.

## Step 4: Progress Documentation

The base template prescribes a `type: review-fix` progress session entry written by review-fix itself. For this pipeline shape (review → human-decision → review-fix → documentation), the **documentation step** writes the progress session for this task — not review-fix. Skip the progress documentation here; the documentation step at the end of the pipeline owns that write.

## Output Format

Write the review-fix handoff to `handoffs/review-fix-result.md` following the base template's Inline Execution Output format:

```markdown
# Review Fix: Full-Spec Review (discovery-framework-v2)

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| (per Decision 1 scope) | ... | Fixed | what was changed |

## Closure-Phase Appendix Remediation

### Appendix A: Canonical reviews/ Copies
| Phase | Source Handoff | Destination | Status |
|-------|----------------|-------------|--------|
| 2 | tasks/df2-2-review/handoffs/review-result-2.md | reviews/phase-2-review.md | Copied |
| 4 | tasks/df2-4-review/handoffs/review-result-1.md | reviews/phase-4-review.md | Copied |
| 5 | tasks/df2-5-review/handoffs/review-result-2.md | reviews/phase-5-review.md | Copied |

(adjust per actual scope — list only the phases the human approved)

### Appendix B: AVL Outcome Re-Groundings
| Row | Current Status | Outcome Update | Status |
|-----|----------------|----------------|--------|
| A_ | Confirmed | (one-line summary of the re-grounding) | Applied |

### Appendix C: Acceptance Criteria Remediation
(per-criterion fixes if any were in scope; typically none — Appendix C UNMET findings BLOCK, not REQUEST_CHANGES)

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| (per the human's scoping) | ... | Human chose to skip |

## Lesson Changes Applied
- [list per Decision 2 verdicts]

## Template Catalogue Changes Applied
- [list per Decision 3 verdicts]
- Composition diagram sync: [describe how templates/composition-diagram.md was updated, or state "reviewed, no changes needed" with reasoning]

## Validation
- type-check: N/A (markdown-only deliverable)
- lint: N/A (markdown-only deliverable)
- test: N/A (markdown-only deliverable)
- build: N/A (markdown-only deliverable)

## Boundary Disposition
- Boundary 1 (canonical reviews/ copies): [Applied / Not triggered]
- Boundary 2 (AVL Outcome re-groundings): [Applied / Not triggered]
- Boundary 3 (architectural escalation): [Not triggered / Escalated to human]
```

## Process Reflection

After completing the review-fix, write a brief process reflection to `handoffs/process-reflection-review-fix.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction encountered during the copy / Edit operations — not on the remediation content itself.

## What You Do NOT Do

You do not run `git add`, `git commit`, or any state-changing git command. The orchestrator handles all commits after the documentation step returns.

You do not advance task status, update `current_phase`, write progress entries, or update `next_task` — the documentation step at the end of the pipeline owns those edits.

You do not rerun the review. Your job is targeted remediation per the human-decision scope; surfacing new findings during execution is out of scope. If you observe a new issue while executing, record it in the process reflection so a future review can pick it up; do not extend the scope inline.

You do not edit existing session artefacts under `.context/discovery/subjects/wp-component-editor/` — those are immutable historical record. The closure-time review-fix's edits are confined to `reviews/`, `spec.md`'s AVL table cells, `lessons/`, `templates/`, and any Section 1-named code surface.
