# Documentation Prompt: disc-2-review

You are the documentation step for the Phase 2 review of the discovery-framework spec. The review step produced a review report; the human-decision step recorded the human's four-part verdict; the review-fix step (if it ran) applied remediation covering both code findings and the framework-count decision. Your job is to record the review outcome, update task and progress indexes, craft a commit message, write a process reflection, and report your results.

Follow the canonical review documentation template at `.context/praxis/templates/documentation/review.md` for the full procedure. The items below are Phase-2-specific values and callouts.

## Context values

The orchestrator provides:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-2-review`
- `task_title`: Phase 2 review
- `task_complexity`: 1hr
- `review_handoff`: path to the review step's handoff artifact (review-result.md)
- `human_decision_handoff`: path to the human-decision step's handoff artifact (human-decision-result.md); this handoff is four-part for Phase 2 (standard three gates plus the framework-count gate)
- `review_fix_handoff`: path to the review-fix handoff if that step ran; null or absent if the pipeline skipped review-fix (APPROVE + OPTION_A)
- `task_status_intent`: `passed` for APPROVE + OPTION_A + successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number
- `review_type`: `phase-review`
- `phase_number`: `2`
- `lessons_applied`: lessons the review-fix step cited as influencing remediation (if any)

## Phase 2 specifics for the progress session

Keep the session entry grounded in the review-report, human-decision, and review-fix handoffs. Do not paraphrase findings into lossy summary — state severity counts, which findings were fixed / deferred / skipped with reasons.

Phase 2 is the largest single phase in the spec and carries both quality-discipline signal (source-citation, portability, schema parity) and a structural decision (framework count). The session entry should explicitly call out:

### Phase 2 corpus summary

- Total frameworks authored across four categories (13 before review-fix; 12 or 13 after depending on Decision 4)
- Total question files authored (range depends on per-framework counts)
- Per-framework under-delivery flagged by any implementation task (particularly three-word-brief and three-word-brief-voice, which the plan flagged as thin-source-base risks)

### Portability discipline signal

- Whether the Phase 2 review's layer-3 grep found any hits across the whole corpus
- If hits: categories (project domain, tooling, WordPress terms), how they were remediated, and whether layer-1 (prompt directive) or layer-2 (canonical source) needs strengthening
- If no hits: Phase 2 provides a Phase-1-plus-Phase-2 track record for `three-layered-portability-discipline` — note whether this warrants further weight signal beyond the weight 2→3 promotion that happened after Phase 1. The lesson is at weight 3 (established) now; weight 4 (core) requires a different kind of validation than "applied at scale in a second phase", so no further promotion is expected from Phase 2 alone.

### Source-citation discipline signal

- Whether the review's spot-check sweep surfaced fabrication, generic attribution, or implausible citations across categories
- Whether the four implementation tasks produced substantive Acceptance Reasoning sections (two-pass-audit lesson's prescription) or boilerplate
- Whether `spec-assumption-verification` earned weight signal (currently weight 3); consistent multi-source discipline across 12-13 frameworks is evidence for weight 4 (`core`)

### Framework-Count decision record

- Which option the human chose (A / B / C)
- The remediation branch that ran in review-fix (if any)
- Current framework count in the spec (12 or 13) after review-fix
- Brief summary of the evidence that informed the decision (cite disc-2-4's Framework-Count Recommendation and the review report's second-opinion)

### Assumption Validation Log update

- Whether A5 ("Web-researched seed questions usable with light adaptation") was updated (Confirmed / Challenged / Refined / Invalidated)
- If updated, the Validated When date, Validation Method, and Outcome values
- Whether any other assumptions (A1-A6) were implicitly touched by Phase 2's work

## Task status and next_task

Update `.context/praxis/specs/discovery-framework/tasks/index.yaml`:

- Set `disc-2-review.status` to `passed` on APPROVE + OPTION_A or successful REQUEST_CHANGES; `failed` on BLOCK or unresolved REQUEST_CHANGES
- Update `failure_count` per the template's rules
- Set `deviations` array if review-fix made substantial changes to corpus that qualify as deviation (e.g., Option B migration is a deviation from the plan's "13 frameworks" intent; Option C retire is a deviation from the plan's "three-word-brief-voice exists" intent)
- Update top-level `current_phase` — if all Phase 2 tasks are now complete, the orchestrator may advance on the next iteration
- Compute `next_task`: for Phase 2 completion, the next task is `disc-3-1` (Phase 3 init route authoring), depending on dependency chain

If review-fix deleted three-word-brief-voice (Option B or C), the `tasks/index.yaml`'s deviation_tracking may need an update reflecting the framework-count change — though the count decision is not itself a task-level deviation, it is a spec-level decision. Record accordingly per the template.

## Commit message

Follow the template's review commit format:

```
[disc-2-review]: review - Phase 2 review ({outcome}) for discovery-framework

{2-3 sentence summary of the review findings and disposition. Include:
- Severity counts (N critical, N high, N medium, N low)
- Whether REQUEST_CHANGES ran and what was remediated
- The framework-count decision (Option A / B / C) and its corpus impact
- Notable signals on portability discipline and source-citation discipline}

{If review-fix ran, add a paragraph naming the remediation branches that
executed — Category A code fixes, Category B framework-count branch
chosen, Category C lessons updates, Category D template updates.}

Co-Authored-By: {model name} <noreply@anthropic.com>
```

First line under 72 characters. `{outcome}` is one of: APPROVE, REQUEST_CHANGES_FIXED, BLOCK, BLOCKED. Adapt the body to reflect what actually happened per the review-fix handoff and `git diff`.

## Process Reflection

Write to `{spec_path}/tasks/disc-2-review/handoffs/process-reflection-documentation.md` using the canonical format. Focus on tool-call friction — particularly around reading the four-part human-decision handoff and coordinating documentation across the review / human-decision / review-fix chain.

## Output Format

Return via `.context/praxis/templates/handoff/documentation-result.md`. Include the session number, final task status, commit message, which decisions ran, and which lessons/template updates (if any) were applied.
