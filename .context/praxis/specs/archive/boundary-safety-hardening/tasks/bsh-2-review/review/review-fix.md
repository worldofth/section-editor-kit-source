# Review Fix — bsh-2-review: Phase 2, Free-plugin config-load surfacing

Remediate the findings the human approved at the human-decision gate for the Phase 2 review. This step
runs only when Decision 1 was REQUEST_CHANGES (APPROVE and BLOCK skip it).

## Scope is already decided — read the human-decision handoff first

The human-decision step has already recorded which code findings, lesson recommendations, and template
catalogue recommendations are in scope. **Read the human-decision handoff
(`handoffs/human-decision-result.md`) and follow its recorded decisions — do NOT re-ask the human to
scope the work.** (The base review-fix template was written assuming it scopes interactively; in this
pipeline the human-decision step owns scoping, so honour the recorded verdicts.) Also read the review
report (`{spec_path}/reviews/phase-2-review.md`) for each finding's full analysis, `lessons/index.yaml`
and `config/commands.json`.

## Execute the approved scope

Phase 2 is a single small free PHP file plus free tests, so the default path is **inline fix** — the
findings are corrections within the existing design, not new architecture. (Use the task-creation path
only if the human-decision handoff records a scope large enough to warrant deferred tasks, which is
unlikely for this phase.)

For each approved code finding: read the affected file, make the targeted fix, and **replace** the
problematic code rather than adding a workaround alongside it. The likely Phase 2 findings and their
fix shapes:

- A notice message carrying an absolute path → wrap the path in `basename()` so only the filename is
  disclosed. (High; Critical if the path is outside the web root.)
- A notice not `esc_html`'d → wrap the message in `esc_html()`, mirroring the `ConfigLoader` reference.
- A swallow site left silent (one of constructor / `listSections` / `listPostTypes` missed) → add the
  `addAdminNotice` call before the existing `return`/`continue`.
- An `addAdminNotice` that diverges from the reference mechanism → re-align it to the
  `ConfigLoader::addAdminNotice` closure-on-`admin_notices` shape.
- A test that asserts only the empty-result return (passes against the unfixed code) → add the
  `has_action('admin_notices')` registration assertion (optionally a `do_action` + output capture
  asserting the basename appears and the absolute path does not).
- A test mutating a committed fixture → redirect it to the isolated throwaway theme dir.

Preserve the over-surfacing guardrail in every fix: notices stay `basename`-scoped and `esc_html`'d.

## Lesson and template-catalogue changes (always inline)

Apply approved Decision 2 lesson changes inline (weight via `lessons/index.yaml`; summary rewrites in
the index + detail file; new lessons via the write-detail-then-edit-index two-step; deprecations remove
the entry + file and decrement `total_lessons`). Apply approved Decision 3 template changes inline —
and if any template file under `templates/` is added, renamed, removed, or materially changed, update
`templates/composition-diagram.md` in the same pass (subsection + Template Reference entry), or state in
the handoff that the catalogue was reviewed and left unchanged, with the reasoning.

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
