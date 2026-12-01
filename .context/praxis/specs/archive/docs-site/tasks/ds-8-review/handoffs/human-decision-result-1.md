# Human Decision — ds-8-review: Phase 8 (Schema Evolution + Reference)

Recorded from the main-thread decision gate.

## Decision 1 — Code Findings: REQUEST_CHANGES (fix all)

The human directed **fix all** — every code finding is in scope for the review-fix step:

- **L1** — Flip the incoming `[ds-6-1 → ds-8-1]` coordination note in
  `.context/praxis/specs/docs-site/progress/session-017.md:88` to a closed disposition
  (`closed: phase-8-review`). Register-hygiene token flip; the note's substance is already
  satisfied (catalogue delivered 43/43; `select.mdx` re-carried to ds-9-1).
- **L2** — Add the "at the time of writing" qualifier to the bare `43` counts in
  `docs-site/src/content/docs/reference/json-schema.mdx` (lines ~39 and ~50), mirroring the
  catalogue page's phrasing.

No Critical/High/Medium findings existed; the review recommended APPROVE with these two Low
items. Verdict is REQUEST_CHANGES only to route L1+L2 through review-fix.

## Decision 2 — Lessons: APPROVE (no changes)

Reviewer recommended **None** (no new lessons, no weight adjustments, no rewrites/deprecations/
merges). Human approved the recommendation as-is. No lesson-index edits for review-fix to apply.

## Decision 3 — Template Catalogue: APPROVE (both recommendations)

Human approved both low-priority template recommendations for review-fix to apply:

1. **`.context/praxis/templates/generator/general.md`** — add a one-line note that Write/Edit's
   Read-first precondition applies per-file even when the target file's content was already viewed
   via a batched Bash `cat`/Read.
2. **`.context/praxis/templates/review/phase-review.md`** (and the parallel note in
   `.context/praxis/templates/evaluator/prompt.md` if present) — extend the `grep`→`rg` aliasing
   note to coreutils color aliasing: recommend `command ls` (or `\ls`) in any basename-diffing
   pipeline, since an aliased `ls --color` injects ANSI escapes that make a byte-identical `diff`
   show every line as changed.

## Routing

- Decision 1 REQUEST_CHANGES → **review-fix runs** for code remediation (L1 + L2).
- Decision 2 → no lesson edits.
- Decision 3 → review-fix applies both template catalogue updates.
- The documentation step always runs and records the outcome.
