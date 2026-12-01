# Task Creation Result — pds-4-review

## Task overview

pds-4-review is the single-phase review closing Phase 4 (readme + directory assets). It reviews three tasks:

- pds-4-1's WordPress bump and test-library alignment;
- pds-4-2's wp.org `readme.txt`, header metadata and 1.2.0 version bump;
- pds-4-3's icon, banner and screenshot set with its rasteriser, plus the docs-site confirmation-screen addendum.

It checks them against spec Acceptance Criterion 5 and the matching Success Criterion. On pass it advances the spec to Phase 5. pds-5-1's Plugin Check harness depends on this review, because Plugin Check on the artifact reads the readme and metadata this phase wrote.

## Template catalogue patterns referenced

This uses the standard review pipeline. `review/prompt.md` is adapted from `templates/review/phase-review.md` as a spine-preserving overlay, mirroring pds-3-review. The three-section spine and output scaffold are deferred to the base template, Phase-4 focus areas sit on top, and one appendix after Section 3 (Readme and Assets Acceptance Closure under the AC Domain Rule) sits in the canonical appendix position. `review/human-decision.md` keeps the three gates and adds six sign-off points, with the routing rule pds-3-review settled on. `review/review-fix.md` keeps the scope-honouring clause and adds replace-not-workaround notes per finding class. `documentation/prompt.md` uses `documentation/review.md`.

## Validations rationale

Empty (`[]`), per the review-task convention. As review activities, the reviewer independently runs:

- the full regression set, including both Playwright projects in sequence and the four docs gates;
- `make check-pot`;
- `npm run check:wporg-assets`;
- the Plugin Check readme check and Pass S;
- `package:free` with `check:package`;
- its own gate-firing proofs for the asset pipeline.

## Prompt design choices

The phase carried a dozen task-creation decisions across its three tasks. They are one test-library finding (pds-4-1), five readme decisions plus the version-test scope (pds-4-2), and the existing wordmark, no `icon.svg`, `--check`, the gate after the evaluator and the kept alternative icon (pds-4-3). One readme decision corrects the plan, because the DoS FAQ's filter turned out to be pro-only. The review prompt lists all of them as decided scope, so the reviewer judges their implementation. Artwork taste is out of scope, because the maker approved it at pds-4-3's gate; the brand's hard rules stay in scope and are checkable.

The focus areas target what a passing evaluator could still miss:

- the reviewer builds its own readme claim list rather than auditing the generator's table;
- gate proofs use cases that differ from both the generator's and the evaluator's;
- the free site's state is checked independently;
- the out-of-pipeline-commit sweep covers the nested docs-site repo.

The sign-off points surface what only the maker can decide:

- the tags;
- the unconfirmed Contributors username;
- whether the pro plugin needs its own documentation for the filter dropped from the free readme;
- whether a WordPress release that appeared after pds-4-1 should trigger a re-bump before Phase 5;
- whether the custom visual-approval gate earns a catalogue note;
- whether to keep or delete the alternative icon files kept for the maker gate.

Coordination notes were listed from the register at authoring time: 13 open in `session-018.md`, with the two Phase-4 notes phrased as record-as-found. The documentation step is raised to sonnet under the register-work rule.

## Concerns and risks

The review is heavy. It needs both Docker stacks, a full PHPUnit run, two sequential Playwright projects, the docs build and a `package:free` run, which is proportionate for a phase that changed the WordPress core under every test. If pds-4-3's documentation step did not update `release-pipeline.md` (its diagram may not have an SVN-assets node to name), the diagram stays as Phase 3 left it, and the documentation prompt here only re-evaluates it if review-fix touches the pipeline. If the Phase-4 tasks emitted notes this prompt does not name, the record-as-found phrasing covers them.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

The review prompt now checks the PHPUnit test library through pds-4-1's version marker and install logs, rather than a version the library does not carry (H2). Its decided scope gains the items the implementation prompts added:

- the two `SEK_VERSION` test assertions moving to `1.2.0` (H1);
- the WordPress feature-name exemption from the banned-term list (M4);
- the gate after the evaluator, and the kept alternative icon (M6, L4).

The lockfile check accepts the expected sharp re-nesting (M5), and colours are extracted by attribute (L13). In `review-fix.md`, a screenshot re-capture falls back to a main-thread runbook when `agent-browser` is denied in the subagent. Changed artwork is listed under a `## For the maker` heading for the orchestrator to show before documentation (M7). Both sites are named in `isAccessible` (L15).

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The documentation step now records the maker's answer on changed artwork from review-fix's `## For the maker` block, and handles a rejection. It also verifies a `review-fix-capture-runbook.md` re-capture from its main-thread output (N7). review-fix probes `agent-browser` before touching the site, and puts the whole bracket into its runbook.

Other changes:

- A sign-off point covers keeping or deleting the alternative icon files (N9).
- The review records two stale pro `1.1.0` strings as observations (N16).
- The prompt says `Tested up to` and `Stable tag` are readme-only by wp.org convention, so the Success Criteria line's "agree" is not misread (N17).
- Stale counts, the full diagram path and the `browser`-token claim in the task records are corrected (N19).

## Third post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The fixes in this pass:

- The lockfile check reuses pds-4-3's `lockdiff.cjs` packages-map comparison against the pre-phase commit (P1).
- The `composer.lock` diff names its range (P13).
- The independent state check includes the `sek_starter_install` option (P7).
- References point to the numbered `capture-runbook-<n>.md` files (P4).
- `review-fix.md` covers deleting the alternative icon files, including the README edit (P10).
- The sign-off count reads six (P11).
