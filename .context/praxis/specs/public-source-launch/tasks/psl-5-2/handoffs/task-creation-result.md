# Task Creation Result: psl-5-2

## Task overview

psl-5-2 adds a "Source on GitHub" link to the footer of every page on both sites, pointing at `https://github.com/worldofth/section-editor-kit-source`, the repo psl-4-4 published. It also lands go-live follow-up L-1, the precondition `operations/launch.md` Block B sets before noindex can come off. L-1 has two parts: a `public/_redirects` file in each site repo that sends its `*.netlify.app` host to the custom domain with a 301, and `actions/checkout` and `actions/setup-node` moved to `@v5` in the marketing purge workflow. The changes become live at psl-5-3's deploy. The spec's "README links back" is already true (`release-source/README.md` line 3 links both sites), so the generator only confirms it.

## Template catalogue patterns referenced

The generator follows `generator/general.md` and its `self-contained-astro-subpackage` sub-profile, including the rebuild-first built-output test rules, applied to two nested repos. The evaluator adapts `evaluator/prompt.md`'s Isolated Sub-Package Phase Profile over both sites, plus the committed-artefact freshness check for the kit ZIP. It re-runs its own mutants under lesson `one-mutant-per-asserted-attribute`. Documentation uses `documentation/standard.md`, with three commits, in the shape psl-3-5 used for two.

## Validations rationale

The validations are `[marketing-type-check, marketing-test, marketing-build, docs-type-check, docs-test, docs-build, check-prefix]`, and every token exists in `config/commands.json`. Both sites' test tokens include the voice gate, and marketing's includes the purge-workflow test. `check-prefix` (run as `npm run check:prefix -- --include-docs`) was added under Phase 3 Rec 4, because the task edits docs-site text. There is no `*-lint` token.

## Prompt design choices

Facts read at authoring shaped the prompt:

- **The marketing footer's `links` slot is filled page by page.** The link therefore goes in the component's own bottom row, which every page renders. All ten pages import the Footer.
- **The existing docs test checks the whole page.** It asserts `FOOTER_HREFS` with a whole-page `includes`, so the prompt narrows it to the nav.
- **No redirects file exists yet.** Neither repo has `_redirects`, and both platform hosts answered 200 with noindex at authoring.
- **The workflow is on v4.** It is at `@v4`, and its only `with:` input is `node-version-file`.
- **Source-link clicks count as download clicks.** The analytics listener counts any `github.com` click as `outbound_plugin_click`. The maker chose at task creation to leave the analytics and privacy copy unchanged and to route the wording to psl-5-review.

The prompt treats the 301 as host behaviour: proven in `dist/` by `cmp` here, and on the live host only after psl-5-3. It links the repo URL, not the snapshot commit, so the link survives psl-6-5's closure re-export.

## Concerns and risks

The `Source on GitHub` label is the plan's text, and no copy gate reviews it; the voice rulebook check and the phase review are its checks. The analytics breadth is accepted, not fixed, so source-link clicks will inflate the plugin-click count. That is recorded for the review. Each site repo's local `main` already holds unpushed commits (psl-2-6's kit ZIP and others), so this task's commits stack on them and psl-5-3 deploys the whole stack. The prompt records the stack before any edit.

## Revisions after review

Round 1 (`task-creation-review-1.md`; the maker said keep fixing until APPROVE):

- **H5.** The existing marketing test "points every plugin download link at the GitHub release asset" collects every github.com href and would fail on the new link on every page.
  - The prompt now names it and has the generator exclude exactly the source URL, by whole-href equality.
  - A mutant that sets the footer href to the plugin repo proves the guard still trips.
- **H6.** `gh` is not installed, so the v5 `action.yml` files are read with `curl` from raw.githubusercontent.com (both answered 200).
- **M3.** The tests hold the source URL as a literal, the suite's convention. Mutants hit both the component and the constant.
- **M4.** If psl-5-1 created `docs-site/public/_redirects` for a changed slug, this task inserts the host rule above psl-5-1's lines and keeps them, and the evaluator allows them.
- **M7.** `mkt_head_before` and `docs_head_before` are recorded and handed to psl-5-3.
- **Lows.**
  - L2: rules (e) and (h) are cited.
  - L3: moot after the H6 fix.
  - L10: the `_headers` sentence now says the existing assertions stay as they are.
- **Gate 3.** It is now named as the first full-gate run of the docs stratum after psl-5-1's commit.

Round 2 (`task-creation-review-2.md`, delta; keep fixing until APPROVE): every round-1 finding was RESOLVED.

- **R2-M1.** The round-1 report's copies spelled two exposure-sweep shapes literally (its finding L5, line 308). That line is redacted to split form in all four copies, and the six-pattern sweep over the four task folders now exits 1. The redaction is the only edit to a saved round file.
- **Lows.**
  - R2-L1: psl-5-1's documentation records the pre-commit exit 2 and the in-process `docs hits 0`.
  - R2-L2: the exact exit-2 line, `[check-prefix] could not run: cannot read …: ENOENT…`, with npm's header lines allowed.
  - R2-L3: the marketing test and describe names are quoted in full.
  - R2-L4: psl-5-2's `$tmp` is defined.
  - R2-L5: the host rule is inserted above psl-5-1's slug lines, not appended.
  - R2-L6: psl-5-1's evaluator requires a `301` `_redirects` line for any changed route.

Round 3 (`task-creation-review-3.md`, delta): all seven round-2 findings RESOLVED; 26 of 26 changed-hunk facts TRUE; 0 High, 0 Medium, 0 Low open; recommendation APPROVE.
