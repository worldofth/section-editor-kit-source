# Review Fix — bsh-1-review: Phase 1, Pro-plugin REST boundary hardening

Remediate the findings the human approved at the human-decision gate for the Phase 1 review. This
step runs only when Decision 1 was REQUEST_CHANGES (APPROVE and BLOCK skip it).

## Scope is already decided — read the human-decision handoff first

The human-decision step has already recorded which code findings, lesson recommendations, and
template catalogue recommendations are in scope. **Read the human-decision handoff
(`handoffs/human-decision-result.md`) and follow its recorded decisions — do NOT re-ask the human to
scope the work.** (The base review-fix template was written assuming it scopes interactively; in this
pipeline the human-decision step owns scoping, so honour the recorded verdicts.) Also read the review
report (`{spec_path}/reviews/phase-1-review.md`) for each finding's full analysis, `lessons/index.yaml`
and `config/commands.json`.

## Execute the approved scope

Phase 1 is a single small PHP file plus premium tests, so the default path is **inline fix** — the
findings are corrections within the existing design, not new architecture. (Use the task-creation
path only if the human-decision handoff records a scope large enough to warrant deferred tasks, which
is unlikely for this phase.)

For each approved code finding: read the affected file, make the targeted fix, and **replace** the
problematic code rather than adding a workaround alongside it. The likely Phase 1 findings and their
fix shapes:

- A wire-message leak (`$e->getMessage()` / `$wpdb->last_error` / SQL on the `WP_Error`) → strip it
  to the generic message; diagnostic detail stays in `error_log` only. (Critical if present.)
- A missing or incorrect `error_log('[WCE] …')` on an H1 handler → add/correct it, mirroring the
  in-repo idiom.
- An unrestored non-capturing delete catch → restore `catch (\RuntimeException $e)`.
- `minimum` without `validate_callback => 'rest_validate_request_arg'` (H2 silently clamps) → add the
  validate_callback.
- A `section_path` shape-check that rejects the absent case (H5) → make the absent path valid.
- A weakened/removed runtime XOR guard → restore it as authoritative.
- An A1 AVL row left `Pending` in `spec.md` after confirmation → advance it
  (`Confirmed`, `Validated When: Phase 1 (bsh-1-1)`, method + outcome).

Preserve the over-surfacing guardrail in every fix: full detail to `error_log`, wire/response stays
generic.

## Lesson and template-catalogue changes (always inline)

Apply approved Decision 2 lesson changes inline (weight via `lessons/index.yaml`; summary rewrites in
the index + detail file; new lessons via the write-detail-then-edit-index two-step; deprecations
remove the entry + file and decrement `total_lessons`). Apply approved Decision 3 template changes
inline — and if any template file under `templates/` is added, renamed, removed, or materially
changed, update `templates/composition-diagram.md` in the same pass (subsection + Template Reference
entry), or state in the handoff that the catalogue was reviewed and left unchanged, with the reasoning.

## Validation

Run the gate from `config/commands.json` — `make test` (both PHP suites). Fix every validation error
you encounter, including any pre-existing ones (lessons `fix-all-errors`,
`test-failures-never-out-of-scope`). A red gate is not a done state.

## Boundaries

You do NOT run `git commit`/`git add` — the orchestrator owns commits. You do NOT write the progress
session or update task status — the documentation step does that. (You may run read-only git.)

## Output

Return per the review-fix inline-execution format: a Findings Addressed table (finding / severity /
status / notes), any Deferred Findings, Lesson Changes Applied, Template Catalogue Changes Applied
(including the composition-diagram sync note), and the validation result. Recommend a re-review to
verify the remediation. Write a brief process reflection to `handoffs/process-reflection-review-fix.md`.
