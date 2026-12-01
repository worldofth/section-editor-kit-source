# Review: pds-3-review — Phase 3 (Release pipeline)

You are conducting the single-phase code review of Phase 3 of the `plugin-directory-submission` spec.

- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Phase number: `3`
- Phase title: Release pipeline
- Task-ID prefix for commit sweeps: `pds`
- Report output path: `.context/praxis/specs/plugin-directory-submission/reviews/phase-3-review.md` (or `phase-3-re-review.md` if a prior report exists)
- Working directory for all commands: `/data/projects/wp-component-editor/`

Phase 3 gives the free plugin a repeatable, guarded path from the monorepo to an SVN-ready artifact:

- **pds-3-1** authored `scripts/package-free.mjs` / `npm run package:free`. It builds the free bundle, stages the git-tracked plugin files minus a strip list, copies `dist/` without maps, `vite.svg` or mapping comments, runs a `--no-dev` Composer install in the free php-cli container with `sek-core` copied as real files, checks the classmap, and writes `build/section-editor-kit/` plus a byte-deterministic ZIP. It added `/build/` to `.gitignore`, `'build'` to ESLint's ignores, and the `package-free` / `check-package` tokens.
- **pds-3-2** authored `scripts/check-package.mjs` / `npm run check:package` and a mutation-tested Vitest file. Its rules are `main-file`, `no-source-maps`, `no-dev-cruft`, `no-symlinks`, `vendor-no-dev`, `premium-denylist` (two tiers, exact-line allowlist), `placeholder-urls` (URL-shaped, two allowlisted bundle shapes, an `--allow-placeholder-urls` bypass) and `freshness` (rebuild and content diff), with exit codes 0/1/2. Its documentation step authored `architecture/release-pipeline.md`.

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. Honour these verbatim:

- The **three-section spine**: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, in that order, each equally prominent.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding IDs (`C1`, `H1`, `M1`, `L1`).
- The sub-headers inside Sections 2 and 3.
- The Context Loading Procedure, including:
  - the out-of-pipeline-commit sweep with prefix `pds`;
  - the open coordination-note sweep (`rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/plugin-directory-submission/progress .context/praxis/specs/plugin-directory-submission/spec.md`; record each note's disposition as found, never assuming a state);
  - the AVL terminal-state checkpoint.
- The Lesson Alignment Verification, the AC Domain Rule, and the closing `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Do not re-state the base template's output scaffold here. The sections below ADD Phase-3 focus areas on top of the spine.

Load each task's `handoffs/task-creation-result.md`, `manifest.yaml`, latest generator, evaluator and documentation handoffs, and its progress session.

## Decided scope — judge these as decisions, not gaps

Four maker decisions were taken at task creation (2026-10-05) and recorded in the task manifests:

1. `package:free` rewrites the staged `composer.lock` (not only `composer.json`) to `/var/www/packages/sek-core` with symlinking off, sets `COMPOSER_MIRROR_PATH_REPOS=1`, and never runs `composer update`. The reason: the lock pinned `sek-core` with `transport-options.symlink: true` (pds-3-1).
2. `eslint.config.js` ignores `build`, because ESLint otherwise lints the packaged bundle (pds-3-1).
3. The denylist follows the coordination register, not the plan (pds-3-2):
   - Tier A is pds-1-2's Pro-only list (64 entries as written; the handoff's "60" is a miscount), scoped to the bundle;
   - Tier B is a short strong-signal set checked everywhere except third-party vendor;
   - `GlobalSectionsTab`/`GlobalSectionField` are dropped (the Phase 1 review classified them code-only);
   - legitimate `section-editor-kit-pro` lines are excused by exact path, token and line text.
4. The placeholder rule is URL-shaped and allowlists the two pds-1-2 bundle shapes by exact text. It is expected to fail only on `SEK_DOCS_BASE_URL` until pds-6-1 (pds-3-2).

A decision implemented as decided is not a finding. A decision implemented wrongly or incompletely is.

**Out of scope:** Plugin Check against the packaged artifact. That is Phase 5's stock-WordPress harness (pds-5-1, pds-5-2), because the artifact path collides with the bind-mounted dev plugin. Do not run Pass S (the dev-tree Plugin Check run defined in `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` § 2) against `build/`.

**Shell facts for every command below:**

- **ripgrep skips `dist/` under `build/`.** The root `.gitignore` has an unanchored `dist` rule, so plain `rg` over `build/section-editor-kit` silently ignores the bundle. Use `rg -uu` for every sweep over the artifact, and pair each must-be-zero sweep with a positive control that must hit (for example `rg -uu -l -F 'linkUrlPlaceholder' <path>/dist`).
- **Scratch convention.** Create one scratch dir outside the repo with `mktemp -d`, print it, and use its literal path in every later call (shell variables do not persist).
- **Never run two `check:package` runs in parallel.** Each rebuilds `FREE/dist`, and concurrent builds race.

## Phase-3-specific focus areas (fold into Section 1 findings and the appendix)

- **Determinism and side effects.** Record `git status --porcelain` first. Confirm the free stack is up (`make ps SITE=free`). Run `npm run package:free` twice and `sha256sum build/section-editor-kit.zip` after each run; the hashes must match. Then run `npm run check:package`, which should exit 1 with only `placeholder-urls` failing, and `npm run check:package -- --allow-placeholder-urls`, which should exit 0 with the banner. Afterwards `git status --porcelain` must equal your first snapshot. Record every exit code and both hashes.
- **The artifact, checked independently.** Unzip into a `mktemp -d` scratch dir. Rebuild the expected tracked set yourself (`git ls-files -- site/web/app/plugins/section-editor-kit` minus the strip list). Compare it with the extracted non-`dist/`, non-`vendor/` files using `comm` on `find -printf '%P\n'` lists (never colourised `ls`).
  - Confirm the strip list is absent, in its two scopes: the root names (`tests`, `bin`, `cli`, `docs`, `phpunit.xml.dist`, `.phpunit.result.cache`, `.gitignore`, `composer.json`, `composer.lock`) at depth 1 only, because `vendor/bin/yaml-lint` and each vendor package's `composer.json` are legitimate; and `.git*`, `.claude`, `.context`, `.frameworks`, `CLAUDE.md`, `node_modules`, `.env`, `*.log` anywhere outside `vendor/`.
  - Confirm the script fails closed: a tracked top-level entry in neither list throws (call its exported list check with a fabricated path list; do not create files in the plugin).
  - Confirm every runtime read is present: `dist/.vite/manifest.json` and every file it names, `dist/feature-flags.json`, `assets/fonts/`, `starter/`, `demo-content/`, `schemas/`, `configs/`, `languages/`.
  - Confirm no `*.map`, no `sourceMappingURL` and no symlink.
  - Confirm `vendor/section-editor-kit/sek-core/src` is a real directory whose files match `packages/sek-core/src`.
  - Confirm `installed.json` lists no dev package.
  - Confirm every class declared in `includes/` and in sek-core is in `autoload_classmap.php`. This is a non-loading check, because every `includes/` file has an `ABSPATH` guard.
  - Confirm there is no hidden **file** outside `vendor/` (`dist/.vite/` is a directory; Plugin Check's regex tests file paths).
  - Confirm the shipped bundle is un-minified human-readable source (spec Distribution, guideline #4, A7): open one `dist/assets/*.js` and record whether identifiers and line structure are intact. This is a one-line observation for A7, not a gate this phase owns.
- **Every rule fires, nothing legitimate trips.** Copy `build/section-editor-kit` to scratch and run `node scripts/check-package.mjs <copy> [--allow-placeholder-urls]` on mutated copies of your own choosing. Make the mutations different from both the Vitest cases and pds-3-2's evaluator table (read both first). Use one mutation per rule, and include an allowlisted file with the excused token on a new line. Expect the documented co-firing pairs and nothing else: any content change to a real `dist/` file also fails `freshness`, and a `sek-core` symlink fails both `vendor-no-dev` and `no-symlinks`. Also prove freshness fails on a changed byte, and that appending `//# sourceMappingURL=x.js.map` to a `dist/` JS file fails `no-source-maps` while `freshness` passes (mapping comments are normalised away). Confirm that the `you@example.com` input placeholder, `dist/.vite/`, and the global-section names in the bundle all stay quiet. Delete the scratch copies afterwards.
- **Allowlist honesty.** For every allowlist entry, open the cited line and judge its reason. Then sweep the artifact yourself with `rg -uu` using Tier B's tokens and the URL-shaped placeholder regex (the positive control is that the two allowlisted bundle shapes must appear), and reconcile the hits against pds-3-2's dry-run inventory table. An allowlisted `leak`, a dropped pds-1-2 name with no reason, or a reason that is not true is a finding.
- **The container step.** Read the Composer call and the lock rewrite in `package-free.mjs`, the staging-mount preflight, and which path ran (compose or the pre-approved `docker run` fallback). Confirm the staged `composer.*` files are deleted, and judge the error messages a future releaser would see if Docker is down.
- **Subprocess and isolation discipline.** Run the five-pattern `rg -F` sweep over both scripts in one `;`-chained call; hits are allowed only in the header comments (lesson `subprocess-injection-via-args-array`). Confirm the before/after status self-check in `package-free.mjs`, staging cleanup in `finally` with counts taken before cleanup (lesson `fixture-isolation-for-round-trip-tests`), and that `check:package` writes nothing beyond the gitignored `FREE/dist` (lesson `schema-generation-invariant`). Run `rg -n -F -e 'GreyedOutTab' -e 'Install Section Editor Kit Pro' -e 'section-editor-kit-pro' -e 'upsellStrings' -e 'installProCta' -e 'globalSectionConfig' -e 'MassMigration' scripts/check-package.test.ts; echo "SWEEP_DONE exit=$?"`, which must give `exit=1` (lesson `detector-must-not-contain-its-own-token`).
- **Wiring and docs.** Check the `package.json` scripts, the anchored `/build/` in `.gitignore`, the ESLint ignore (`ESLint.isPathIgnored('build/section-editor-kit/dist/assets/main.js')` → `true`), and the `commands.json` tokens and notes (`package-free`, `check-package`, and the expected-exit-1 status). Confirm that `architecture/release-pipeline.md` matches the code's node names and marks Phases 5 and 6 as planned.
- **Regression surface.** Run `npm run type-check`, `npm run lint` (with `build/` present), `npm run test`, `npm run build:free`, `npm run build:premium`, and `make test` after `make up SITE=free && make up SITE=premium && make isAccessible`. Record them all in `## Validation Results` (lesson `test-failures-never-out-of-scope`: red is never yellow).
- **Coordination notes.** At authoring time `progress/session-015.md` re-carried 12 open notes:
  - 4 addressed to Phase 3: `[pds-1-1 → pds-3-1]` strip rows, `[pds-1-2 → pds-3-1]` maps, and `[pds-1-2 → pds-3-2]` ×2 (denylist input and placeholder allowlist);
  - 8 addressed to later phases: `[pds-2.5-1 → pds-4-3]`, `[pds-2-2 → pds-6-4]`, `[pds-2-2 → pds-6-2]`, `[pds-2-5 → pds-6-3]`, `[pds-1-1 → pds-4-2]`, `[pds-1-4 → pds-5-2 / A6]`, the inbound `[ms-6-2]`, and `[pds-1-review → pds-6-2]`.

  The Phase 3 documentation steps were expected to close the four Phase-3 notes and may have emitted new ones (for example `[pds-3-2 → pds-6-1]`). Record the disposition of each note you actually find. A closure must be backed by evidence in the artifact or code, not by narrative.

## Phase 3-Specific Analyses (appendix: after Section 3, before the Recommendation)

Add this under a single `## Phase 3-Specific Analyses` header, per the base template's appendix pattern. The three-section spine stays dominant.

### Appendix A — Distribution Acceptance Closure

Give MET/UNMET for each clause of spec Acceptance Criterion 4, applying the AC Domain Rule (enumerate the domain, record the command and the count):

- (a) `package:free` produces a runnable artifact whose main plugin file is at its root;
- (b) no `.map` files;
- (c) no dev cruft;
- (d) a `--no-dev` `vendor/` with `sek-core` materialised as real files;
- (e) `check:package` passes, apart from the D1 placeholder rule, which is expected to fail until pds-6-1;
- (f) `check:package` flags premium and dev-cruft leakage (your mutation results).

"Runnable" is certified here only to the extent of shape, syntax and classmap. Name activation in stock WordPress explicitly as Phase 5's validation, not as MET here. Also record the Success Criteria line for packaging ("`check:package` passes and its mutation self-test proves each rule fires") with the same split.

## Recommendation

Close with the base template's `## Recommendation` and its rationale. Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low:

- a non-deterministic ZIP;
- a map, symlink, dev package or strip-list file in the artifact;
- a missing runtime-read file;
- a rule that does not fire;
- an allowlisted leak;
- a side effect on a committed tree.

Record these under a `### Sign-off points for the human-decision gate` sub-heading at the end of the Recommendation, as matters for the human rather than code findings:

- **Allowlist contents**: list every excused line with its reason, and give your read. The maker approves what ships with a Pro mention in a code line or comment.
- **`--allow-placeholder-urls`**: it is used by pds-5-2's loop until pds-6-1. Is a loud bypass acceptable, or should Phase 5 run with the rule red and read past it?
- **Release wiring**: should `check:package` become a hard prerequisite of a release command now (e.g. `package:free` invoking it), or stay a separate step for the Phase 6 runbook to sequence? State the D1 consequence: until pds-6-1, `check:package` exits 1, so wiring it into `package:free` would make `package:free` exit non-zero, breaking the `package-free` token and Phase 5's packaging. Any wiring now must pass `--allow-placeholder-urls` (with a note to drop it at pds-6-1) or wait for pds-6-1.
- **Tier A freshness**: Tier A is a snapshot of today's Pro-only names. Is that enough, or should a later task compute pro-minus-free at check time?

## Section 2 and Section 3 considerations

Weigh these when writing Sections 2 and 3. Recommend only those the phase's evidence supports, and add others you find:

- **Lesson candidates** (Section 2):
  - Composer path repositories are decided by the lock (`dist.url`, `transport-options`), not `composer.json`. A packaging step that wants a mirrored path repo must rewrite the staged lock or set `COMPOSER_MIRROR_PATH_REPOS=1`. Decide whether this is a new platform lesson or a sharpening of `host-vs-container-path-discipline`.
  - ripgrep honours the root `.gitignore`, so an unanchored `dist` rule silently blinds every sweep over a packaged tree. Sweeps over build output need `-uu` and a positive control. Consider a sharpening of the self-signalling-sweep guidance.
  - A generator/check pair over a **gitignored, regenerated** artifact: freshness compares a fresh build's content, never remembered filenames. Consider a sharpening of `schema-generation-invariant`.
  - Planning-time mechanism probes: both Phase 3 tasks needed maker decisions at task creation, because the live tree contradicted a mechanism the plan prescribed. This repeats Phase 2.
- **Template catalogue candidates** (Section 3):
  - a gitignored-artifact variant note in `evaluator/generative-artefact-pipeline-verification.md` (scratch-copy mutations and content hashes instead of `git diff` checksums);
  - a release-gate checker shape for `generator/node-build-script.md`: a pure `inspectPackage` / `exitCodeFor` split, named rules, documented co-firing pairs, an exact-line allowlist, a loud single-rule bypass flag, and a dry-run inventory before finalising an allowlist.

Save the report to the output path above.
