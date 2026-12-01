# Review Fix — bsh-3-review: Phase 3, Admin error-classification (TS)

Remediate the findings the human approved at the human-decision gate for the Phase 3 review. This step
runs only when Decision 1 was REQUEST_CHANGES (APPROVE and BLOCK skip it).

## Scope is already decided — read the human-decision handoff first

The human-decision step has already recorded which code findings, lesson recommendations, and template
catalogue recommendations are in scope, plus the A2 resolution (signal/noise + the intended AVL target
state). **Read the human-decision handoff (`handoffs/human-decision-result.md`) and follow its recorded
decisions — do NOT re-ask the human to scope the work.** (The base review-fix template was written
assuming it scopes interactively; in this pipeline the human-decision step owns scoping, so honour the
recorded verdicts.) Also read the review report (`{spec_path}/reviews/phase-3-review.md`) for each
finding's full analysis, `lessons/index.yaml` and `config/commands.json`.

## Execute the approved scope

Phase 3 is a single small `.tsx` file plus its Vitest test, so the default path is **inline fix** — the
findings are corrections within the existing design, not new architecture. (Use the task-creation path
only if the human-decision handoff records a scope large enough to warrant deferred tasks, which is
unlikely for this phase.)

For each approved code finding: read the affected file, make the targeted fix, and **replace** the
problematic code rather than adding a workaround alongside it. The likely Phase 3 findings and their fix
shapes:

- The wrong catch was changed (badge or foreground catch touched) → revert that catch to its HEAD shape
  and apply the change to the **background re-fetch** catch (`[previewRefreshKey]` effect) only.
- The fix shape diverged from `(err: unknown) => { console.error('[WCE] …', err) }` (e.g. missing
  `[WCE]` prefix, an implicit-`any` parameter, an added user-facing surface) → re-align it to the
  reference shape; remove any toast/banner that over-corrects against the over-surfacing guardrail.
- The Vitest test does not exercise the real re-fetch path (asserts `console.error` directly, or never
  triggers the `[previewRefreshKey]` effect) → rewrite it to drive the per-row Accept flow with the
  re-fetch call mocked to reject, then assert the `[WCE]` log fired. Keep the mock discipline
  (module-level `mockApiFetch`, module-stable `console.error` spy, `vi.resetAllMocks()`).
- The A2 noise branch was taken but the test was not inverted, or the swallow left undocumented → invert
  the test (assert no `console.error`) and add the deliberate documented-type-c comment.
- The bundle was not rebuilt before the road-test, undermining the A2 verdict → rerun
  `build:free && build:premium` and (if the live site is reachable) re-perform the agent-browser
  road-test; do NOT author a Playwright spec for it.
- The A2 AVL row left at `Pending` → this is normally documentation's job, but if the finding routes
  here, advance the spec.md A2 row per the recorded resolution (Confirmed for signal / Refined for
  noise) with the road-test evidence.

Preserve the over-surfacing guardrail in every fix: the failure goes to `console.error` only, never a
new user-facing surface.

## Lesson and template-catalogue changes (always inline)

Apply approved Decision 2 lesson changes inline (weight via `lessons/index.yaml`; summary rewrites in the
index + detail file; new lessons via the write-detail-then-edit-index two-step; deprecations remove the
entry + file and decrement `total_lessons`). Apply approved Decision 3 template changes inline — and if
any template file under `templates/` is added, renamed, removed, or materially changed, update
`templates/composition-diagram.md` in the same pass (subsection + Template Reference entry), or state in
the handoff that the catalogue was reviewed and left unchanged, with the reasoning.

## Validation

Run the gate from `config/commands.json` — the full TS gate (`type-check`, `lint`,
`test -- src/admin/mass-migration/MassMigrationPage.test.tsx`, `build:free` + `build:premium`). Fix every
validation error you encounter, including any pre-existing ones (lessons `fix-all-errors`,
`test-failures-never-out-of-scope`). A red gate is not a done state.

## Boundaries

You do NOT run `git commit`/`git add` — the orchestrator owns commits. You do NOT write the progress
session or update task status — the documentation step does that. (You may run read-only git.)

## Output

Return per the review-fix inline-execution format: a Findings Addressed table (finding / severity /
status / notes), any Deferred Findings, Lesson Changes Applied, Template Catalogue Changes Applied
(including the composition-diagram sync note), and the validation result. Recommend a re-review to verify
the remediation. Write a brief process reflection to `handoffs/process-reflection-review-fix.md`.
