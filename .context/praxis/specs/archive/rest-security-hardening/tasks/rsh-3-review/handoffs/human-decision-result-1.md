# Human Decision Result — rsh-3-review: Phase 3

Recorded directly from the main-conversation transcript (this step runs main-thread, no subagent).

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES — fix all**

Scope: every finding at every severity. The review surfaced no Critical/High/Medium findings; the three Low findings are all in scope:

- **L1** — `value_override` type-union now triggers WP-core multi-type sanitize; add a test pinning a compound (array/object) override surviving unmutated end-to-end.
- **L2** — the shipped-but-inert client `offset`/`batch_size` contract uses OFFSET over a mutable set; prefer a keyset cursor if a future client activates it.
- **L3** — forward-pointer to document the new `sek_migrations_sweep_chunk_size` filter in Phase 5's rsh-5-1 DoS docs.

Route: → review-fix (code).

## Decision 2: Lessons

**Verdict: APPROVE**

Approve the new lesson candidate: *"inert-when-absent optional REST params preserve a wire contract while opening a future opt-in seam"* — omitting the JSON-schema `default` key makes an optional param truly inert (`get_param() === null` distinguishes absent from supplied), enabling resource-limit retrofit onto an endpoint whose caller cannot change (the A5 constraint). Author as a **weight-2 `architecture`** lesson, distinct from `three-outcome-diagnostic-framework`. No weight adjustments, deprecations, or merges.

Route: → review-fix (apply lesson-index + lesson detail file edits inline).

## Decision 3: Template Catalogue

**Verdict: APPROVE (both)**

- **Rec 1** — add a `## Composing with general.md` note to `templates/generator/three-outcome-categorisation-context.md` documenting the "three-outcome decision gates a normal implementation" shape (static three-outcome context + general.md backbone + evaluator arch-decision phase greps `## Outcome decision` heading by name), citing rsh-3-2 as the worked example.
- **Rec 2** — fold in the acceptance-criteria wording-reconciliation clause (record the reconciliation in documentation when the chosen outcome satisfies acceptance intent via a mechanism other than the literal spec verb).

Route: → review-fix (apply template-catalogue edits inline).

## Routing Summary

All three decisions feed one review-fix step: fix all code findings (L1–L3), apply the approved lesson, and apply both approved template recommendations. Then documentation records the phase pass and advances to Phase 4.
