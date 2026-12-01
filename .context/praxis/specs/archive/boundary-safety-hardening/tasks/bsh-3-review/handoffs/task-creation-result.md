# Task Creation Result — bsh-3-review

## Task overview

`bsh-3-review` is the Phase 3 review task. Phase 3 is a single implementation task, `bsh-3-1`, which
upgrades the background preview re-fetch `.catch` in `src/admin/mass-migration/MassMigrationPage.tsx`
from a silent swallow to a logged `console.error` (H4), adds a Vitest regression test, and road-tests
the log on the live admin via agent-browser to resolve assumption A2. The review task validates that
implementation against the spec's Requirements, Acceptance Criteria, and over-surfacing guardrail,
resolves the A2 reality-test, then routes through the human-decision and (conditional) review-fix steps
before documentation closes the phase.

## Template catalogue patterns referenced

The review pipeline is built from `templates/base/review-pipeline.yaml`. The four step prompts adapt:
`templates/review/phase-review.md` (review), `templates/review/human-decision.md` (human-decision),
`templates/review/review-fix.md` (review-fix), and `templates/documentation/review.md` (documentation).
Structurally the four prompts are cloned from the clean-passing `bsh-2-review`, with the Phase-2-specific
content swapped for Phase-3-specific content.

The three-section spine (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`,
`## Section 3: Template Catalogue Recommendations`) and the pre-spine headers (`## Summary`,
`## Changes Overview`, `## Validation Results`, `## What's Good`) are preserved verbatim from the base
template. The Phase 3 focus areas — the A2 reality-test, the correct-catch-targeted audit (three `.catch`
sites, only one changed), the over-surfacing guardrail, the Vitest-exercises-real-path check, and the
bundle-rebuild + agent-browser-not-Playwright road-test verification — layer on top of the spine as
Section 1 subsections or as the `## Phase 3-Specific Analyses` appendix after Section 3, never as
top-level peers of the three sections.

## The key reversal from bsh-2-review: the assumption machinery returns

`bsh-2-review` deliberately dropped the assumption-resolution machinery that `bsh-1-review` carried,
because Phase 2 reality-tested no spec assumption. **Phase 3 reality-tests A2** — *the H4 background-refetch
failure is useful to log, not noise* — so this review **reintroduces** that machinery, mirroring
`bsh-1-review`'s A1 shape:

- The review prompt carries an A2 reality-test verdict appendix (Confirmed if the log is signal / Refined
  if it is noise and the deliverable re-affirmed a documented type-c swallow / Challenged if the road-test
  was inconclusive or not credibly performed), and flags an A2 AVL row left at `Pending` as a Medium
  finding.
- The human-decision prompt adds an A2-resolution note before the Decision 1 gate (signal → advance AVL
  to `Confirmed`; noise → `Refined`, confirm the inverted test and the pre-approved deviation).
- The documentation prompt's Step 4a does not say "no row applies" (as bsh-2-review's did); it instead
  **verifies** that the `bsh-3-1` documentation step advanced the A2 row to match the review's final
  verdict, and corrects it if the review changed the verdict.

This reversal is the single substantive structural difference from the predecessor and is recorded here
and in the manifest so the phase review and any future reader understand the re-addition is a considered
verdict (A2 is in scope), not drift back toward bsh-1-review.

## Validations rationale

The validations array is `[]` (empty), correct for a review task: the review step runs the project's TS
gate (`type-check`, `lint`, `test -- src/admin/mass-migration/MassMigrationPage.test.tsx`, `build:free` +
`build:premium`) as part of its methodology and records the result in the Validation Results table, but
the review task itself produces a markdown review report plus index/progress bookkeeping, which has no
automated test coverage of its own. This matches `bsh-1-review` / `bsh-2-review`.

## Prompt design choices

The review prompt is optimised to catch the specific failure modes of a single-catch React error-handling
upgrade with a live road-test attached: the wrong catch changed (the file has three `.catch` sites — the
badge type-c and the foreground `fetch_error` catch must stay untouched); an over-correction that adds a
user-facing surface where the spec wants `console.error` only; a hollow Vitest test that calls
`console.error` directly instead of driving the real re-fetch rejection path; a road-test run against a
stale bundle (the build profiles must be green and rebuilt first); and a Playwright spec authored where
agent-browser was required. It directs the reviewer to read all three catch sites and the test harness
directly, and to read the generator's `## A2 outcome decision` heading for the road-test evidence.

The review-fix prompt carries the human-decision-handoff-first scoping directive (compensating for the
known semantic drift in the base `review-fix.md`, which assumes it scopes interactively) and defaults to
the inline-fix path given Phase 3's single-file scope. It lists the likely Phase 3 fix shapes (wrong
catch targeted, fix-shape divergence, hollow test, un-inverted noise-branch test, missing bundle rebuild,
a Playwright spec authored where agent-browser was required) so the remediation agent has concrete
targets, and reminds it not to author a Playwright spec when re-running the road-test.

## Concerns and risks

The review task is low-risk: it is a clone of a clean-passing predecessor assessing a well-bounded
single-task phase. The main authoring risk — drift in the three-section spine when adapting the
phase-review template — was mitigated by preserving the spine and pre-spine headers verbatim and layering
Phase 3 focus as subsections/appendix, exactly as `bsh-1-review` and `bsh-2-review` did. The deliberate
re-addition of the A2/AVL machinery (reversing bsh-2-review's removal) is the one substantive structural
change from the immediate predecessor; the secondary watch-item is that the A2 verdict is genuinely
evidence-grounded — the review prompt instructs the reviewer to distinguish a credible live road-test
from an honest code-grounded fallback, and to treat a fabricated road-test presented as a confirmed A2 as
a Critical (BLOCK-eligible) finding.

## Post-review revisions (Phase 3 review, REQUEST_CHANGES)

The phase review flagged the Phase 3 Focus routing meta-language in `review/prompt.md` as ambiguous (it
left the reviewer to infer which focus items were Section 1 subsections versus the appendix). The routing
is now explicit: the four code-level focus items (correct-catch-targeted, over-surfacing guardrail,
test-exercises-real-path, bundle-rebuild + agent-browser road-test) are labelled Section 1 subsections on
each header, and the A2 reality-test is rendered as a single named appendix
(`## Phase 3-Specific Analyses — A2 Verdict`) after Section 3 and before the Recommendation. This is a
clarity sharpening of the layering the task-creation already described, not a structural change — the
three-section spine and the A2 machinery reintroduction are unchanged.
