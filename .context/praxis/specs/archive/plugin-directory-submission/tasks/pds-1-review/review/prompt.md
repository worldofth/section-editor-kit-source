# Review: pds-1-review — Phase 1 (Compliance cleanup)

You are conducting the single-phase code review of Phase 1 of the `plugin-directory-submission` spec.

- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Phase number: `1`
- Phase title: Compliance cleanup
- Task-ID prefix for commit sweeps: `pds`
- Report output path: `.context/praxis/specs/plugin-directory-submission/reviews/phase-1-review.md` (or `phase-1-re-review.md` if a prior report exists)

Phase 1 makes the free `section-editor-kit` plugin's source directory-compliant before any packaging exists:

- pds-1-1 installed Plugin Check (dev-only) and wrote the frozen, dispositioned baseline `pcp-baseline.md`.
- pds-1-2 gated the Global Sections upsell tab out of the free build so no Pro mention ships in the compiled JS.
- pds-1-3 self-hosted the brand fonts and removed the Google Fonts CDN from both plugins.
- pds-1-4 swept the free PHP and `sek-core` against the baseline: ABSPATH guards, `error_log`, sanitisation, escaping, `wp_json_encode`, and justified `phpcs:ignore` annotations.

The docs-domain swap was moved to pds-6-1 by maker decision D1. A placeholder `SEK_DOCS_BASE_URL` / `Plugin URI` is expected here and is not a finding.

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. In particular, honour these verbatim:

- The **three-section spine**: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, in that order, each equally prominent.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding IDs (`C1`, `H1`, `M1`, `L1`).
- The sub-headers required inside Sections 2 and 3, the Context Loading Procedure (including the out-of-pipeline-commit sweep with prefix `pds`, the open coordination-note sweep, and the AVL terminal-state checkpoint), the Lesson Alignment Verification, and the closing `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Do not re-state the base template's output scaffold here. The sections below ADD Phase-1 focus areas on top of the spine; they do not replace it.

## Phase 1 tasks under review

- **pds-1-1** (`standard` documentation; lessons `verify-framework-specifics-against-installed-source`, `test-failures-never-out-of-scope`). Task-creation corrections: composer runs via direct `docker compose exec` because `make composer` cannot pass flags, and the disposition set was extended with `strip:pds-3-1` and `readme:pds-4-2`.
- **pds-1-2** (`standard`; lessons `feature-flag-constants-live-in-two-places`, `bundle-rebuild-precondition-for-typescript-regressions`, `test-failures-never-out-of-scope`). Maker-approved scope at task creation: the hard gate is zero hits in the free compiled `*.js`/`*.css`; `.map` residue is a recorded inventory handed to pds-3-1, not a gate.
- **pds-1-3** (`standard`; lessons `negative-enqueue-assertion-discipline`, `verify-framework-specifics-against-installed-source`, `test-failures-never-out-of-scope`). Maker-approved scope: browser proof via `document.fonts` and resource timing on both sites, not `getComputedStyle`.
- **pds-1-4** (`deviation` documentation variant, session type `standard` if no deviations were reported; lessons `sweep-table-in-handoff`, `test-failures-never-out-of-scope`; `requires_human_review: true`; dependencies pds-1-1, pds-1-2, pds-1-3). Task-creation correction: guard completeness uses `rg --files-without-match` (the plan's `rg -L` means follow-symlinks).

Load each task's task-creation-result, handoffs (latest iterations), progress session and manifest per the base template.

## Phase-1-specific focus areas (fold into Section 1 findings and the appendix)

- **Zero Pro mention in the free build, independently proven.** Rebuild yourself (`npm run build:free && npm run build:premium`). Grep the free compiled output, excluding maps, for `GreyedOutTab`, `Install Section Editor Kit Pro`, `example.com/section-editor-kit-pro` and `section-editor-kit-pro`, with a self-signalling `echo "sweep-done"`. Any hit is High. Then go wider than the task's four tokens. Also sweep the free compiled JS for user-visible strings that advertise or lock a Pro feature using whole-word, case-insensitive matching (`rg -i -w -g '!*.map' 'pro|premium|upgrade|locked' site/web/app/plugins/section-editor-kit/dist`; a substring search returns thousands of irrelevant hits), and classify every hit as user-facing or code-only. A user-facing teaser anywhere in the free UI is a guideline-#5 finding even if pds-1-2's scope did not name it. Confirm the premium build still renders the tab (`GreyedOutTab` present in the pro dist). Confirm the `.map` residue inventory exists and is recorded as a coordination note owned by pds-3-1.
- **Fonts actually load locally.** Re-run at least the free `sek-config` and the premium `sek-pro-section-usage` rows of pds-1-3's browser matrix with agent-browser (`document.fonts` loaded faces plus resource timing; no `fonts.googleapis.com` / `fonts.gstatic.com` request), and the negative `edit.php` row. Check the `@font-face` family names against `src/styles/tokens.generated.css`. Check that the shipped licence text matches each Fontsource package's declared licence.
- **Baseline integrity.** Re-run `pcp-baseline.md`'s recorded static command and confirm it still reproduces, or explain the difference by Phase 1's own fixes (the header records which free `main-*.js` build the baseline saw; pds-1-2 rebuilt `dist/` after it). Check that every `plugin_repo` ERROR in the baseline is dispositioned to a task that will fix it or to `escalate:human`, and that none is `out-of-scope`. Check that the deferred rows (`strip:pds-3-1`, `readme:pds-4-2`, `defer:pds-6-1`, `escalate:human`) are carried as coordination notes so their owners will see them. Check that pds-1-2 and pds-1-3 each resolved the baseline rows assigned to them, using the baseline-rows tables in their handoffs.
- **Phase 3 inputs.** pds-1-2 recorded two inventories for `check:package` (pds-3-2): pro-only identifiers for the denylist, and the placeholder-host classification for the allowlist. Confirm both exist, that a spot-check of each holds, and that each is carried by a `[pds-1-2 → pds-3-2]` coordination note.
- **Sweep correctness, not just sweep completeness.** Sample at least ten of pds-1-4's changes across categories and judge each against `.context/praxis/templates/evaluator/php-evaluator.md`'s security dimensions:
  - `wp_unslash` comes before the sanitiser;
  - the sanitiser fits the value's shape;
  - escaping happens at the echo site, with no double-escaping;
  - no `urldecode` double decode remains unjustified;
  - each `wp_json_encode` caller handles a `false` return;
  - each `phpcs:ignore` names the reported sniff and gives a true safety reason. Open the downstream sanitiser it cites to check this.

  An annotation whose stated reason is false is High.
- **ABSPATH guards cannot break non-WP loading.** Guard completeness (`--files-without-match`), and placement after `namespace` with `declare(strict_types=1)` first in sek-core. Confirm nothing loads these classes before `ABSPATH` is defined: the PHPUnit bootstraps, any CLI or eval path, and the premium plugin's use of sek-core.
- **Prefixing decision.** Read the baseline's prefixing note and pds-1-4's decision. If bootstrap globals were renamed, re-sweep every reader across both plugins, the themes and the mu-plugins. If a theme-facing function prefix was flagged, confirm it was dispositioned `escalate:human`, carried as an `escalated` sweep-table row with a `[… → human decision]` coordination note, and not renamed, aliased or suppressed.
- **Regression surface.** `make test`, `make check-pot`, `npm run type-check`, `npm run lint`, `npm run test`, `npm run build:free`, `npm run build:premium` all green, with your own runs recorded in `## Validation Results` (`test-failures-never-out-of-scope`: red is never yellow). Plugin Check is active on the free site now, so note whether it changes anything the free Playwright project relies on (admin menus, notices) as an Observation for Phase 2's Playwright runs.

## Phase 1-Specific Analyses (appendix: after Section 3, before the Recommendation)

Add this appendix under a single `## Phase 1-Specific Analyses` header, per the base template's appendix pattern. The three-section spine stays dominant.

### Appendix A — Plugin Check Before/After Reconciliation

Run the baseline's command lines yourself and produce a table: per pass and per category, the baseline count, the count after Phase 1, and the delta. Below it, list every baseline row by disposition class with its current state (`resolved`, `annotated`, `still present → owner`). Close with MET / UNMET verdicts for the Phase-1 slice of these spec acceptance criteria:

- "The free build (`build:free`) contains no upsell UI, no `GreyedOutTab`, no 'Install Section Editor Kit Pro' string, and no `example.com` link". Scope: compiled JS/CSS; maps are Phase 3's. For the `example.com` clause, enumerate every `example.com` / `example.invalid` / `localhost` hit in the free compiled output and classify each. Only a **link** (a URL a user can follow) violates the criterion. An input placeholder (for example the link field's placeholder text) or a URL-parsing base inside a library (`new URL(x, "http://example.com")`) is not a link and does not make the criterion UNMET. Compare your classification against pds-1-2's "Placeholder-host inventory", and confirm the `[pds-1-2 → pds-3-2]` coordination note carries those legitimate hits to the checker's allowlist.
- "No remote-CDN font load remains; fonts are served from bundled plugin assets".
- "No `error_log` in a production path".

Apply the base template's AC Domain Rule: each of these is universally quantified, so enumerate the domain from the live tree or built output and record the enumeration command and member count beside the verdict.

## Recommendation

Close with the base template's `## Recommendation` and its rationale. An UNMET in Appendix A is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low. That covers a user-facing Pro teaser in the free compiled JS, a CDN font request on any SEK screen, a production `error_log`, a `plugin_repo` ERROR left without an owning task, or a false `phpcs:ignore` justification.

Record these under a `### Sign-off points for the human-decision gate` sub-heading at the end of the Recommendation, as matters for the human rather than code findings:

- **AVL**: Phase 1 is no assumption's validating phase. Confirm no row was flipped prematurely, and note the dev-tree evidence now available for A6 (validated at pds-5-2).
- **Prefixing**: the reported severity of the short `sek` prefix and any theme-facing function finding, with your recommendation (accept for now / plan a rename task / ask the review team).
- **Escalated findings**: list every `escalate:human` / `escalated` row (for example theme-facing function prefixing as a `plugin_repo` ERROR) with your recommendation (plan a rename task / defer to the wp.org review with a note / accept the risk). Say "None" if there are none.
- **Map residue**: the maker approved enforcing map cleanliness at packaging (pds-3-1/pds-3-2) when this phase's tasks were created. Record it as approved, and raise it only if the evidence has changed (for example, a premium token found in a non-map shipped file, or the inventory showing something unexpected).

Save the report to the output path above.
