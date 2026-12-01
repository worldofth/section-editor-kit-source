# Review Fix — bsh-review-full: Full-spec review, boundary-safety-hardening

Remediate the findings the human approved at the human-decision gate for the full-spec review. This step
runs only when Decision 1 was REQUEST_CHANGES (APPROVE and BLOCK skip it).

## Scope is already decided — read the human-decision handoff first

The human-decision step has already recorded which code findings, lesson recommendations, and template
catalogue recommendations are in scope, plus the AVL closure state (A1/A2/A3). **Read the human-decision
handoff (`handoffs/human-decision-result.md`) and follow its recorded decisions — do NOT re-ask the human
to scope the work.** (The base review-fix template was written assuming it scopes interactively; in this
pipeline the human-decision step owns scoping, so honour the recorded verdicts.) Also read the review
report (`.context/praxis/specs/boundary-safety-hardening/reviews/full-spec-review.md`) for each finding's
full analysis, `.context/praxis/lessons/index.yaml`, and `.context/praxis/config/commands.json`.

## Execute the approved scope

The spec's production changes already landed and passed three phase reviews; a full-spec REQUEST_CHANGES is
most likely a closure-hygiene or cross-phase-consistency fix rather than new architecture, so the default
path is **inline fix**. (Use the task-creation path only if the human-decision handoff records a scope
large enough to warrant deferred tasks, which is unlikely at closure.)

For each approved code finding, read the affected file, make the targeted fix, and **replace** the
problematic code rather than adding a workaround alongside it. The likely full-spec finding shapes and
their fixes:

- A canonical phase-review copy is missing under the dual-write sweep → copy the per-task
  `tasks/{phase-review-task-id}/handoffs/review-result-1.md` to the canonical
  `reviews/phase-{N}-review.md`. (All three canonical files exist at authoring time, so this is unlikely.)
- An AVL row left at `Pending`/`Assumed` or carrying an unsupported `Outcome` → advance the spec.md row
  per the recorded closure state (A1/A2/A3 each `Confirmed`) with the road-test/code evidence; run
  `git diff -- spec.md` to confirm the cell actually changed.
- A guardrail leak (a wire message, admin notice, or DOM surface carrying `$wpdb->last_error`, SQL, or an
  absolute path) → re-scope the leak so full diagnostic detail goes only to `error_log`/`console.error`
  and the user-facing surface stays generic/`basename`-scoped. This re-opens a safety concern; fix it,
  re-run the affected suite, and recommend a re-review.
- A carve-out cross-reference is stale (e.g. the `audit-remediation` summary in `active.yaml` no longer
  names the carried `sectionPath`/`PreviewFailure` cluster) → re-align the cross-reference. Do NOT modify
  the carved-out channels themselves (that is `audit-remediation` spec scope).
- A cross-phase inconsistency in how the principle was applied (one idiom diverged from its sibling
  reference) → re-align to the named sibling idiom.

Preserve the over-surfacing guardrail in every fix: full diagnostic detail goes to `error_log` /
`console.error` only, never a new user-facing surface.

## Lesson and template-catalogue changes (always inline)

Apply approved Decision 2 lesson changes inline (weight via `lessons/index.yaml`; summary rewrites in the
index + detail file; new lessons via the write-detail-then-edit-index two-step; deprecations remove the
entry + file and decrement `total_lessons`). Apply approved Decision 3 template changes inline — and if any
template file under `templates/` is added, renamed, removed, or materially changed, update
`templates/composition-diagram.md` in the same pass (subsection + Template Reference entry), or state in
the handoff that the catalogue was reviewed and left unchanged, with the reasoning.

## Validation

Run the gates from `config/commands.json` for whichever surface a code fix touched: `make test` (both PHP
suites) if a PHP file changed; the full TS gate (`type-check`, `lint`, `test`, `build:free` +
`build:premium`) if `MassMigrationPage.tsx` or another `.ts/.tsx` file changed. A markdown/YAML-only fix
(canonical phase-review copy, AVL row, cross-reference) needs no mechanical gate but should be re-read for
correctness. Fix every validation error you encounter, including any pre-existing ones (lessons
`fix-all-errors`, `test-failures-never-out-of-scope`). A red gate is not a done state.

## Boundaries

You do NOT run `git commit`/`git add` — the orchestrator owns commits. You do NOT write the progress
session or update task status — the documentation step does that. (You may run read-only git.)

## Output

Return per the review-fix inline-execution format: a Findings Addressed table (finding / severity / status
/ notes), any Deferred Findings, Lesson Changes Applied, Template Catalogue Changes Applied (including the
composition-diagram sync note), and the validation result. Recommend a re-review to verify the remediation.
Write a brief process reflection to `handoffs/process-reflection-review-fix.md`.
