# Review: ms-8-review — Phase 8 (Repo extraction)

You are conducting the single-phase code review of Phase 8 of the `marketing-site` spec.

- Spec name: `marketing-site`
- Spec path: `.context/praxis/specs/marketing-site`
- Phase number: `8`
- Phase title: Repo extraction
- Report output path: `.context/praxis/specs/marketing-site/reviews/phase-8-review.md` (or `phase-8-re-review.md` if a prior report exists)

Phase 8 makes both sites standalone and then extracts them. ms-8-1 internalized docs-site's two out-of-tree reads: the token `@import` in `skin.css`, and the field-reference generator's `SCHEMA_PATH`. Both were replaced with byte-identical local copies. ms-8-2 prepared the extraction:

- committed the starter-kit ZIP in marketing-site;
- moved docs-site's Netlify config into `docs-site/netlify.toml`;
- gitignored both directories in the monorepo;
- rehearsed the extraction in scratch repos.

At an in-pipeline human gate, the orchestrator then executed it: `git rm -r --cached` in the monorepo, and `git init` plus one initial commit inside each site. The review centres on whether each nested repo genuinely stands alone, whether the extraction left the monorepo clean, and whether anything was lost or leaked on the way.

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. In particular, honour these verbatim:

- The **three-section spine**: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, in that order, each equally prominent, none subordinated.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding scheme (`C1`, `H1`, `M1`, `L1`).
- The sub-header requirements inside Sections 2 and 3, the Context Loading Procedure (including the open coordination-note sweep and the AVL terminal-state checkpoint), the Lesson Alignment Verification, and the final `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Do not re-state or re-derive the base template's output-format scaffold here; it is loaded via this reference. The sections below ADD Phase-8 focus areas on top of that spine. They do not replace it.

## Phase 8 tasks under review

- **ms-8-1** (docs-site self-containment): `deviation` documentation variant, `requires_human_review: false`, prescribed lesson `schema-generation-invariant`. Expected pre-approved deviation: the schema internalization, which goes beyond the plan's token-only wording.
- **ms-8-2** (extraction): `deviation` documentation variant, `requires_human_review: true`, prescribed lesson `agent-git-discipline`. Its pipeline is extended: generator, evaluator, a main-thread `extraction` gate, `post-extraction-verify`, documentation. Expected pre-approved deviations: the committed ZIP, the netlify move, `NODE_VERSION`, remotes on request only, the extended pipeline with the scratch rehearsal, root edits deferred to runbook block B, and any forced nested `.gitignore` additions. In addition to the standard handoffs, read `handoffs/rehearse-extraction.sh`, `handoffs/extraction-runbook.md`, and the latest `extraction-result-*.md` and `post-extraction-verify-result-*.md`.

Load each task's task-creation-result, handoffs, progress session and manifest per the base template's Context Loading Procedure.

**Where the code is now.** `docs-site/` and `marketing-site/` are nested git repos. Inspect them with read-only `git -C <site> ...` (`log`, `ls-files`, `show`, `status`). The site-side changes of this phase live in:

- ms-8-1's monorepo commit (`git log --oneline -- docs-site` up to the untrack commit);
- each nested repo's single initial commit;
- the monorepo's ms-8-2 commit (the untrack, the `.gitignore` edit, the root `netlify.toml` deletion).

Your only write-capable git command is `git clone` from a nested repo into a `mktemp -d` directory outside `/data/projects/wp-component-editor`.

## Phase-8-specific focus areas (fold into Section 1 findings and the appendix)

Prioritise these:

- **Self-containment is real, not asserted.** Both sites are now gitignored in the monorepo, so a plain `rg` from the monorepo root skips them, and its empty result would read as a false pass. Run every sweep from **inside** each site directory with `rg --no-ignore-parent`, or over `git -C <site> ls-files`. Pair each sweep with a positive control (a pattern you know must hit) so that an empty result is meaningful. Sweep each nested repo for any read outside its root: `rg` for `../../..` patterns, `repoRoot`/`resolve(..'..')` constructions, and absolute monorepo paths. Classify every hit. One expected exception is marketing-site's `build-kit-zip.mjs` `REPO_ROOT`. It is guarded: `isThemeSourceReachable` skips regeneration when the themes are absent. Confirm the guard's skip path is what a standalone build takes, and that the committed ZIP is what ships. An unguarded out-of-tree read in a build, test or check path is a High finding.
- **Copy fidelity** (`schema-generation-invariant`). `docs-site/src/styles/tokens.generated.css` and `docs-site/src/lib/field-reference/section.schema.json` are byte-identical to their monorepo sources (`diff`). `SCHEMA_LABEL` is unchanged, and the `_generated/` fragments regenerate with no diff. A hand-edited copy or a rewritten fragment set is a High finding. Also check that the refresh procedure is documented next to each repointed read.
- **Extraction hygiene.**
  - The monorepo tracks nothing under either site.
  - Both directories are ignored by an anchored root rule.
  - Each nested repo has exactly one commit, which records the monorepo SHA it came from.
  - Nothing was lost between the monorepo's last tracked tree and each initial commit. Compare `git ls-tree -r --name-only <pre-untrack SHA> -- <site>` with `git -C <site> ls-files`, and explain every difference.
  - Nothing that should not be tracked was committed: no `node_modules`, `dist`, `.astro`, `.env` or `phc_` key.
  - The marketing repo carries the og-source fonts, the OG PNGs and the ZIP.
  - Git discipline held: no agent-authored monorepo or nested commits other than the orchestrator's, and the generator/evaluator scratch rehearsals left nothing behind in the tree.
- **Deploy configs.**
  - `docs-site/netlify.toml` and `marketing-site/netlify.toml` both sit at their repo roots with no `base`, `publish = "dist"`, and `NODE_VERSION = "24.9.0"`, with no secrets, IDs or adapters.
  - The root `netlify.toml` is gone.
  - Nothing claims live Netlify wiring.
  - The live-deploy repoint is recorded as an open note owned by the follow-up spec.
- **ZIP model.**
  - marketing-site's `.gitignore` no longer ignores `public/downloads/`.
  - The comments describe the commit-in-nested-repo model and the regeneration procedure.
  - An in-place build in the monorepo working tree does not dirty the nested repo when the themes are unchanged.
  - A fresh clone serves the same ZIP bytes.
- **Monorepo still works.** The root `docs:build`/`docs:test` scripts and the `commands.json` `docs-*`/`marketing-*` tokens still run in the working tree. No root config, script or test still references a removed path (the root `netlify.toml`).
- **Tooling visibility.** Measure whether ripgrep run from the monorepo root (`rg -l '<a token unique to each site>'`), with no path argument and with an explicit `docs-site` path argument, still finds files inside the sites now that they are gitignored and nested. If future agents searching from the root would silently miss the sites, route it to Section 2 (a lesson) or Section 3 (a template or config recommendation) with a concrete mitigation, rather than a code finding.
- **Open coordination notes.** Sweep `rg -n 'COORDINATION-NOTE' .context/praxis/specs/marketing-site/progress/`. For each note this phase touched or carried, including `[ms-6-1 → ms-8-2]` (ZIP), `[ms-8-1 → ms-8-2]` (root netlify), `[ms-8-2 → live-wiring follow-up spec]`, `[ms-7-1]`, `[ms-7-2]` and `[ms-6-2, re-carried]`, confirm it is dispositioned with a greppable `COORDINATION-NOTE (open|closed: ...)` token, then assess whether that disposition is right given what actually landed. Do not assume which state any note should be in. A note documented as resolved but still reading `(open)`, or a note silently dropped from the register, is a finding. Check in particular that the `[ms-6-2]` kit-README note names an owner that can actually act on it (the `plugin-directory-submission` spec, not Phase 8).

## Phase 8-Specific Analyses (appendix: after Section 3, before the Recommendation)

Add this appendix under a single `## Phase 8-Specific Analyses` header, per the base template's appendix pattern. The three-section spine stays dominant.

### Appendix A — Self-Containment & Extraction Audit

Independently verify and record:

- **Fresh-clone gates.** For each nested repo, `git clone` into a scratch directory outside the monorepo, run `npm ci` (or `cp -a` the real `node_modules` into the clone, never a symlink, recording which), then run the gates:
  - docs-site: `type-check`, `build`, `test` and `check:field-reference` green;
  - marketing-site: `type-check`, `build` and `test` green, the themes-unreachable skip logged, and `dist/downloads/starterkit-kit.zip` present with a hash matching the committed ZIP.
- **In-place gates.** The seven `commands.json` site tokens (including `docs-check-field-reference`) are green in the working tree, and both nested repos are still clean afterwards.
- **Monorepo state.** `git ls-files docs-site marketing-site` is empty, `git check-ignore` matches both, and `git status` is clean apart from this review's own `.context/` artefacts.
- **Nested repo state.** One commit each, recording the monorepo SHA. The lost-file comparison is explained. No secrets or build output are tracked.
- **Copy fidelity.** Both `diff`s are empty, and the fragments are unchanged.
- **Deploy configs.** Both tomls are correct, and the root toml is absent.

Verdict: MET / UNMET for the acceptance criterion "`docs-site` and `marketing-site` are self-contained nested git repos gitignored by the monorepo, each building in isolation", and for "marketing-site builds standalone with no reference outside its own tree".

## Recommendation

Close with the base template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and its rationale.

An UNMET on the appendix is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low. That covers:

- a red fresh-clone gate;
- an unguarded out-of-tree read;
- a non-identical copy;
- a rewritten fragment set;
- a file lost in extraction;
- a tracked secret or build output;
- a monorepo that still tracks a site;
- a wrong netlify config.

This is the last phase before the full-spec review.

Record these separately, as matters for the human-decision gate rather than code findings, under a `### Sign-off points for the human-decision gate` sub-heading at the end of the `## Recommendation` section:

- your proposed terminal state for **A4** (copy-by-copy internalization: Confirmed with drift accepted, or Pending with a reason);
- the tooling-visibility outcome and its mitigation;
- whether the optional nested-repo topology diagram from the plan's Diagram Impact section should be authored now or dropped.

Save the report to the output path above.
