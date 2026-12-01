# Review Fix — lpl-1-review: Phase 1, Free-tier enablement

Remediate the findings the human approved at the human-decision gate for the Phase 1 review. This
step runs only when Decision 1 was REQUEST_CHANGES (APPROVE and BLOCK skip it).

## Scope is already decided — read the human-decision handoff first

The human-decision step has already recorded which code findings, lesson recommendations, and
template catalogue recommendations are in scope. **Read the human-decision handoff
(`handoffs/human-decision-result.md`) and follow its recorded decisions — do NOT re-ask the human to
scope the work.** (The base review-fix template was written assuming it scopes interactively; in this
pipeline the human-decision step owns scoping, so honour the recorded verdicts.) Also read the review
report (`{spec_path}/reviews/phase-1-review.md`) for each finding's full analysis,
`lessons/index.yaml`, and `config/commands.json`.

## Execute the approved scope

Phase 1 is a three-file surface (one YAML value, one test assertion, one new test case), so the
default path is **inline fix** — findings will be corrections within the existing design, not new
architecture. Use the task-creation path only if the human-decision handoff records a scope large
enough to warrant deferred tasks, which is unlikely for this phase.

For each approved code finding: read the affected file, make the targeted fix, and **replace** the
problematic code rather than adding a workaround alongside it. The likely Phase 1 findings and their
fix shapes:

- A vacuous rider test (asserting through the static imports, which are permanently on the 1000ms
  window) → rewrite it on the file's established pattern: stub `__FEATURE_LIVE_PREVIEW__` `true`,
  `vi.resetModules()`, dynamic `await import('./index')`, drive the debounce through the fresh
  module's exports, assert no-fetch just under 500ms and exactly one fetch past 500ms, restore the
  stub in cleanup.
- A missing stub restoration that leaks `true` into sibling tests → add the cleanup mirroring the
  feature-detection block's stub lifecycle.
- A stale `.toBe(false)` assertion or a touched premium assertion in
  `vite-plugins/feature-flags.test.ts` → restore the correct pair (free `true` at the free block,
  premium `true` untouched).
- Scope creep (edits to `feature-flags.d.ts`, `vite.config.ts`, `src/App.tsx`,
  `src/integrations/yoast/index.ts`, or a new consumer of the runtime `feature-flags.json` manifest)
  → revert the creep; the task's contract is a three-file surface and the manifest stays inert.
- A prematurely-advanced Assumption Validation Log row in `spec.md` → restore it to `Pending` (no
  A1–A9 row validates in Phase 1).
- Thin browser-smoke evidence → re-run the free-site agent-browser smoke (login per
  `config/commands.json` `wordpress.free.*`, open a `main` entry, capture the two-column layout and
  the `/sek-preview/{id}/full` iframe) and attach the screenshots to the handoff.

## Lesson and template-catalogue changes (always inline)

Apply approved Decision 2 lesson changes inline (weight via `lessons/index.yaml`; summary rewrites in
the index + detail file; new lessons via the write-detail-then-edit-index two-step, incrementing
`total_lessons`; deprecations remove the entry + file and decrement `total_lessons`). Apply approved
Decision 3 template changes inline — and if any template file under `templates/` is added, renamed,
removed, or materially changed, update `templates/composition-diagram.md` in the same pass
(subsection + Template Reference entry), or state in the handoff that the catalogue was reviewed and
left unchanged, with the reasoning.

## Validation

Run the gates from `config/commands.json` relevant to what you touched — for any code fix here that
means the task's full set: `npm run type-check`, `npm run lint`, `npm run test`,
`npm run build:free`, `npm run build:premium`, `make test` (Docker preflight first:
`make up SITE=free`, `make up SITE=premium`, `make isAccessible`), `npm run lint:config`. Fix every
validation error you encounter, including pre-existing ones (lessons `fix-all-errors`,
`test-failures-never-out-of-scope`). A red gate is not a done state.

## Boundaries

You do NOT run `git commit`/`git add` — the orchestrator owns commits. You do NOT write the progress
session or update task status — the documentation step does that. (You may run read-only git.)

## Output

Return per the review-fix inline-execution format: a Findings Addressed table (finding / severity /
status / notes), any Deferred Findings, Lesson Changes Applied, Template Catalogue Changes Applied
(including the composition-diagram sync note), and the validation result. Recommend a re-review to
verify the remediation. Write a brief process reflection to
`handoffs/process-reflection-review-fix.md`.
