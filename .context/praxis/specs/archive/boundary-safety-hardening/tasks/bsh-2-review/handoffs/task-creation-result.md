# Task Creation Result — bsh-2-review

## Task overview

`bsh-2-review` is the Phase 2 review task. Phase 2 is a single implementation task, `bsh-2-1`, which
mirrors `ConfigLoader::addAdminNotice` into `ConfigFileManager` and surfaces three silent
`ParseException` swallows (constructor, `listSections()`, `listPostTypes()`) in the free plugin, plus
free PHPUnit regression coverage. The review task validates that implementation against the spec's
Requirements, Acceptance Criteria, and over-surfacing guardrail, then routes through the
human-decision and (conditional) review-fix steps before documentation closes the phase.

## Template catalogue patterns referenced

The review pipeline is built from `templates/base/review-pipeline.yaml`. The four step prompts adapt:
`templates/review/phase-review.md` (review), `templates/review/human-decision.md` (human-decision),
`templates/review/review-fix.md` (review-fix), and `templates/documentation/review.md` (documentation).
Structurally the four prompts are cloned from the clean-passing `bsh-1-review` (Phase 1's review),
which is itself a faithful adaptation of the same templates, with the Phase-1-specific content swapped
for Phase-2-specific content.

The three-section spine (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`,
`## Section 3: Template Catalogue Recommendations`) and the pre-spine headers (`## Summary`,
`## Changes Overview`, `## Validation Results`, `## What's Good`) are preserved verbatim from the base
template. The Phase 2 focus areas — addAdminNotice mirror-fidelity audit, the basename/esc_html
over-surfacing guardrail, three-site completeness, free-suite coverage confirmation, and fixture
isolation — layer on top of the spine as Section 1 subsections or as the `## Phase 2-Specific Analyses`
appendix after Section 3, never as top-level peers of the three sections.

## The key departure from bsh-1-review: no assumption to reality-test

`bsh-1-review` carried significant machinery around assumption A1 (the `error_log`/`[WCE]` diagnostic
sink): an A1-verdict appendix in the review prompt, an A1-resolution note before the Decision 1 gate in
human-decision, an A1 AVL-advance step in review-fix, and an A1-scoped AVL audit in documentation.
**Phase 2 reality-tests no spec assumption** — A1 is Phase 1's (already Confirmed), A2 is Phase 3's H4
log signal/noise question, and A3 is the carved-out `sectionPath`/`PreviewFailure` cluster (Confirmed
from spec authoring). Accordingly, all four bsh-2-review prompts drop the assumption machinery: the
review prompt explicitly instructs the reviewer not to add an AVL-advance step, the human-decision
prompt notes there is no assumption-resolution note to clear, and the documentation prompt's AVL audit
records only that no row applies to Phase 2.

## Validations rationale

The validations array is `[]` (empty), correct for a review task: the review step runs the project's
`make test` gate as part of its methodology and records the result in the Validation Results table, but
the review task itself produces a markdown review report plus index/progress bookkeeping, which has no
automated test coverage of its own. This matches `bsh-1-review`.

## Prompt design choices

The review prompt is optimised to catch the specific failure modes of an admin-notice mirror: an
absolute-path leak (defeating the over-surfacing guardrail), a missing `esc_html` (markup injection of
the parse-error text), a missed third swallow site (the "close two of three" failure mode), a test that
asserts only the pre-fix empty-result return (and therefore passes against unfixed code), and a fixture
that mutates a committed config rather than the isolated throwaway dir. It directs the reviewer to read
the `ConfigLoader` reference side by side with the new method, and to confirm `make test` ran both
suites since Phase 2's coverage lands in the free suite while Phase 1's lands in the premium suite.

The review-fix prompt carries the human-decision-handoff-first scoping directive (compensating for the
known semantic drift in the base `review-fix.md`, which assumes it scopes interactively) and defaults
to the inline-fix path given Phase 2's single-file free-plugin scope. It lists the likely Phase 2 fix
shapes so the remediation agent has concrete targets.

## Concerns and risks

The review task is low-risk: it is a clone of a clean-passing predecessor with a well-bounded
single-task phase to assess. The main authoring risk — drift in the three-section spine when adapting
the phase-review template — was mitigated by preserving the spine and pre-spine headers verbatim and
layering Phase 2 focus as subsections/appendix, exactly as `bsh-1-review` did. The deliberate removal
of the A1/AVL machinery is the one substantive structural change from the predecessor; it is recorded
here and in the manifest so the phase review and any future reader understand the omission is a
considered verdict (no assumption in scope), not a drift-induced gap.
