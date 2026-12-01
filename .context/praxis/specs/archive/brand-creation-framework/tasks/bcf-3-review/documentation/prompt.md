# Documentation Prompt — bcf-3-review: Phase 3 review

You are the documentation step in the bcf-3-review pipeline. The review step produced a report, the human-decision step recorded scoping decisions, and (if Decision 1 was `REQUEST_CHANGES`) the review-fix step applied remediation. Your job is to record the review session, update the task index to close Phase 3, advance `current_phase`, set `next_task`, craft a commit message, and write a process reflection.

You adapt `.context/praxis/templates/documentation/review.md`. The deliverable is the closure record for Phase 3 of brand-creation-framework.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, or any other state-changing git command. The orchestrator owns commits. You craft the message string and return it via the `commit_message` field; the orchestrator executes the commit after you return.

Read-only git commands are allowed: `git status`, `git diff`, `git log`, `git show`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/brand-creation-framework`
- `task_id`: `bcf-3-review`
- `task_title`: "Phase 3 review — Visual frameworks + corpus"
- `task_complexity`: `1hr`
- `review_handoff`: path to the review step's handoff
- `human_decision_handoff`: path to the human-decision step's handoff
- `review_fix_handoff`: path to the review-fix step's handoff (may be absent if Decision 1 was APPROVE)
- `task_status_intent`: the orchestrator's intended status for `bcf-3-review`:
  - `status: passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `status: failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: the current last session number
- `review_type`: `phase-review`
- `phase_number`: `3`
- `lessons_applied`: any lessons the review-fix step applied

## How to Work

### Step 1 — Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). You need:

- **From the review handoff**: overall verdict (APPROVE / REQUEST_CHANGES / BLOCK recommendation); finding counts by severity; lesson and template catalogue recommendations; the Phase 3-Specific Analyses appendices' outcomes (Visual Framework Definition Structural Conformance; Coverage-Lens Cross-Source Parity; Init-Registry Reverse-Reference Check; Acceptance Criteria Closure for AC9 / AC10 / AC11).
- **From the human-decision handoff**: which findings the human approved for remediation (and which were skipped/deferred); the verdicts on Decisions 2 and 3.
- **From the review-fix handoff (if present)**: which findings were actually applied; deviations from the planned scope; the no-applicable-validations note for markdown-only work; any follow-on tasks suggested.

Do not paraphrase these documents lossily. Capture the concrete decisions and outcomes.

### Step 2 — Write the Progress Session

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `.context/praxis/specs/brand-creation-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use `.context/praxis/templates/session.md` as the structural starting point and populate it with review-specific content:

- **Summary**: One or two sentences capturing the outcome — the review verdict, whether remediation was applied, whether Phase 3 is now clean.
- **Review findings**: Findings organised by severity as they appeared in the review report. For each, state whether it was fixed, deferred, or skipped (and why for deferrals/skips).
- **Human decisions**: What the human approved/modified/skipped for Decision 1 (code findings), Decision 2 (lessons), Decision 3 (template catalogue).
- **Remediation applied**: What the review-fix step changed, grouped by deliverable (Visual framework definitions in `.frameworks/brand/templates/frameworks/`; Visual corpora in `.frameworks/brand/templates/questions/{visual-slug}/`; lessons index; composition diagram; template catalogue files). Cite file paths and line ranges.
- **Cross-source parity outcome**: Phase 3's load-bearing audit was the cross-source coverage-lens parity across the nine Visual framework-definition ↔ corpus pairings (third application of the discipline's three-layer defence in this spec). Capture the final state — whether all nine pairings held cleanly, or which (if any) needed remediation. This is the lesson-load-bearing surface and warrants explicit narrative.
- **Four canonical Gotcha framings outcome**: capture whether the four canonical Facilitator-notes Gotcha framings (semiotic-positioning four-corner square A / not-A / B / not-B; sensorial-coherence digital-only motion + sonic-deferred; inclusive-inputs as-constraint-not-QA; reference-gathering volume-via-references + assets path + smaller question-corpus) landed cleanly or required remediation.
- **Deferrals**: Any findings deferred to future phases or follow-on tasks. State clearly where the deferral is recorded.
- **Follow-on tasks suggested**: Any follow-on work the review-fix step flagged but did not execute.
- **Lessons applied**: Any lessons the review-fix step cited as influencing its approach (typically `cross-source-schema-parity` if any remediation touched the parity surface).
- **Validation**: For Phase 3's markdown-only deliverables, type-check / lint / test / build are recorded as "N/A — markdown-only deliverables". This is the correct shape; the absence of mechanical validation is by design, not a gap.
- **Assumption Log audit**: Walk the spec's Assumption Validation Log. For rows A1 (24 framework count — Verbal + Visual slots now fully populated; 18/24 demonstrated), A5 (Visual + System workshops can embed mermaid / HTML / SVG / image-refs — Visual framework definitions name the affordances per framework), A8 (question-corpus seed for 24 frameworks authorable — 18 of 24 demonstrated), A10 (lazy context loading at 24-framework scale — structural support visible in the per-framework corpus shape), confirm the disposition and any status advances. If the review-fix step touched the spec's Assumption Validation Log table directly (e.g., to advance A5 to "Confirmed structurally for Visual at Phase 3" or A8 to "Confirmed for Verbal + Visual slice"), reflect that in this section. The load-bearing validations for A1 / A5 / A10 remain Phase 7 (behavioural validation); A8's full closure is Phase 4 (all 24 corpora authored).

Write the session as clear flowing prose with complete sentences. Use markdown lists only for genuinely enumerable surfaces (the findings table; the human-decision verdicts; the validation results table; the per-framework coverage-lens parity outcomes).

### Step 3 — Update the Progress Index

Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry with `task_id: bcf-3-review`, `task_title: "Phase 3 review — Visual frameworks + corpus"`, `status` matching `task_status_intent.status`, `type: review` (clean APPROVE) or `type: review-fix` (REQUEST_CHANGES path with remediation), the `file:` pointer, and `lessons_applied:` matching what the review-fix step cited (or `[]`).

Two-step order matters: write the `.md` file first, then edit the index.

### Step 4 — Update Task Status and Index Fields

Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Update the `bcf-3-review` entry:

1. `status`: `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved REQUEST_CHANGES (honour `task_status_intent.status`).
2. `failure_count`: increment if failed; leave unchanged if passed.
3. `last_failure_reason`: brief description if failed; empty if passed.
4. `lessons` (on the task entry): append any lesson IDs the review-fix step cited as applied.

Update the top-level fields:

5. `current_phase`: if `bcf-3-review` passed and Phase 3 is the highest completed phase, update `current_phase` from 3 to 4 (Phase 4 — System frameworks + question corpus). If the review failed (BLOCK), leave `current_phase` at 3.
6. `next_task`: recompute using the priority order (retry candidates → next pending whose dependencies are satisfied). For a clean Phase 3 close, the next task is `bcf-4-1` (Author 6 System framework definition files), whose only dependency is `bcf-3-review`. For BLOCK, the next task is whichever implementation task was set to `failed` by the review-fix step's intent (typically `bcf-3-2` if the cross-source coverage-lens parity is structurally broken, or `bcf-3-1` if a framework definition is structurally broken).

### Step 4a — Assumption Validation Log Audit (Conditional Edits)

If the review-fix step's handoff records any AVL row advances, those edits land in the review-fix commit (review-fix owns the AVL edit). Do not re-edit the AVL in this step — just reflect the outcome in the session narrative.

If the review-fix step did NOT touch the AVL and your audit narrative (Step 2) identifies an evidence-supported advance (e.g., A5 advanced to "Confirmed structurally for Visual at Phase 3" with bcf-3-1's per-framework embedding-affordance Facilitator notes as evidence; A8 advanced to "Confirmed for Verbal + Visual slice" with bcf-2-1 + bcf-2-2 + bcf-3-1 + bcf-3-2 as evidence; A1 advanced to "Pending (structurally realised for Verbal + Visual)" with the same evidence), do not edit the AVL yourself either — flag the candidate advance in your handoff's notes section for the human's awareness on next pass. Documentation step is not the AVL editor.

### Step 5 — Evaluate Diagrams (Conditional)

Skip this step if the review-fix step did not touch any code that would affect diagrams. Phase 3's deliverables are framework-definition and question-corpus reference content; diagrams associated with the brand framework's architecture (if any have been authored) are unlikely to be affected by this phase's remediation. If the review-fix step explicitly noted a diagram impact, follow the diagram-evaluation flow in `.context/praxis/templates/documentation/review.md` (read each diagram, assess impact, invoke `/mermaid-diagram update` or `update-status` as appropriate).

### Step 6 — Craft the Commit Message

**Important**: In most review task flows, the review-fix step will have already committed its changes as one or more wave commits before the documentation step runs. In that case, your commit covers only the documentation artifacts: the new session file, the updated progress index, the updated task index, the handoff artefacts, and (if still uncommitted) the review report. Do not re-commit code changes that are already in the history.

Use the format `[bcf-3-review]: chore - Mark Phase 3 review {passed|failed}, record session-NNN`:

For APPROVE outcomes where no review-fix ran:

```
[bcf-3-review]: chore - Mark Phase 3 review passed (clean), record session-NNN

Close out the bcf-3-review task. Phase 3's two implementation tasks
(bcf-3-1 nine Visual framework definitions, bcf-3-2 nine Visual
question corpora) both passed evaluator and review at clean APPROVE.
Cross-source coverage-lens parity held byte-for-byte across all
nine framework-definition ↔ corpus pairings (third application of
the cross-source-schema-parity lesson's three-layer defence in
this spec). The four canonical Gotcha framings landed in
Facilitator notes verbatim. Advance current_phase to 4 and
next_task to bcf-4-1 (Author 6 System framework definition
files). Register a session-NNN progress entry covering the review
verdict, human decisions, and the four Phase 3-Specific Analyses
appendices outcomes.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For REQUEST_CHANGES outcomes with successful remediation:

```
[bcf-3-review]: chore - Mark Phase 3 review passed, record session-NNN

Close out the bcf-3-review task now that the review-fix wave has landed.
Update the task index to status=passed with the applied lessons,
advance current_phase to 4 and next_task to bcf-4-1, and register a
session-NNN progress entry covering the review verdict, human decisions,
and remediation scope (including any cross-source coverage-lens parity
fixes applied).

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For BLOCK outcomes:

```
[bcf-3-review]: chore - Mark Phase 3 review failed (blocked), record session-NNN

Mark the blocking implementation task as failed. The blocking finding
was {summary}. The brand framework cannot proceed to Phase 4 until the
finding is resolved manually.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters.

### Step 7 — Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-3-review/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns encountered while reading the prior handoffs and updating the indexes — not on the review content itself.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status
- Any top-level index fields updated (`current_phase` advanced to 4; `next_task` set to `bcf-4-1` for clean closure)
- The commit message
- Any follow-on tasks carried forward to later phases
- Whether a re-review is recommended (usually yes for REQUEST_CHANGES outcomes with non-trivial remediation; no for clean APPROVE)
- AVL advance candidates flagged for human awareness (if any — see Step 4a)

`audit_summary` is `null` for this task (the deliverable is the Phase 3 review session, not an audit findings document).
