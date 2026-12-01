# Review: psl-3-review — Phase 3 (Channel builds, updater, free 1.0.1)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are conducting the single-phase code review of Phase 3 of the `public-source-launch` spec.

- Spec name: `public-source-launch`
- Spec path: `.context/praxis/specs/public-source-launch`
- Phase number: `3`
- Phase title: Channel builds, updater, free 1.0.1
- Task-ID prefix for commit sweeps: `psl`
- Report output path: `.context/praxis/specs/public-source-launch/reviews/phase-3-review.md` (or `phase-3-re-review.md` if a prior report exists).
- Working directory for all commands: `/data/projects/wp-component-editor/`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

The phase goal (`project-plan.md` § Phase 3): "One tree produces a `github` build (with `Update URI` and the updater) and a `wporg` build (with neither). The updater is tested, release tooling writes `update.json`, go-live W-4's two gates exist, and free 1.0.1 is published on the mirror." This phase made the first public artefact of the spec: an immutable GitHub release. Phase 4's reproducibility gate compares against it, and the source repo's README points at a self-updating plugin.

The tasks, as planned (verify each as found; do not assume it happened as planned):

- **psl-3-1** made `package:free` and `check:package` channel-aware (`--channel=github|wporg`, `build/<channel>/`), with `channelRules()`, an `updater` rule built from the installed Plugin Check patterns, per-channel source parity, and `plugin-check.sh` defaulting to the `wporg` build.
- **psl-3-2** added go-live W-4's `vendor-tree` and `inclusion` rules to the free gate.
- **psl-3-3** added the GitHub updater (`update_plugins_github.com`, `plugins_api`), `SEKEDITOR_PLUGIN_FILE`, the guarded loader, the shared `update.json` fixture, and the mirror README's Updates section.
- **psl-3-4** added `update.json` generation to `release:free`, turned on the `github` channel's required updater path, and edited `operations/release-free.md` (Blocks F, G, I, N, P) and the other chapters that named the old build path.
- **psl-3-4a** (inserted at task creation, maker-approved, for the Phase 2 review's Yoast note) fixed the Yoast bridge's bootstrap timing.
- **psl-3-5** moved free to 1.0.1 and Pro's minimum to 1.0.1, checked `Tested up to`, regenerated the `.pot` files, and added the docs-site changelog entry.
- **psl-3-6** rehearsed and published free 1.0.1 on the mirror with two assets (irreversible-operation pipeline), verified an installed GitHub-channel copy, and flipped A4 and A7.

## Methodology and output format: follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. Honour these verbatim:

- The **three-section spine**: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, in that order, each equally prominent.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding IDs (`C1`, `H1`, `M1`, `L1`), with items that need no change under `### Observations (no action)`.
- The sub-headers inside Sections 2 and 3.
- The Context Loading Procedure, including the out-of-pipeline-commit sweep with prefix `psl`, run per repo: the monorepo and `docs-site` (psl-3-5 commits the changelog there); the open coordination-note sweep; the AVL terminal-state checkpoint; and each task folder's task-creation-review files.
- The Lesson Alignment Verification, the AC Domain Rule, and the closing `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK (review-fix: N items, ~size)`.

Do not re-state the base template's output scaffold here. The sections below add Phase 3 focus areas on top of the spine.

Load each task's `handoffs/task-creation-result.md`, every `task-creation-review-<n>.md`, `manifest.yaml`, every generator, evaluator, execute, verify and documentation handoff and process reflection, and its progress session.

## Decided scope: judge these as decisions, not gaps

1. Spec D8 (channels), D9 (the updater mechanism), D10 (releases stay on the mirror), D7 (no migration), D2 (Pro unsold; its minimum moves to 1.0.1; its own version stays 1.0.0); plan P4 (the `build/<channel>/` layout).
2. Task-creation decisions (2026-11-26, in the manifests): the `github` channel's required updater path is a data entry turned on by psl-3-4, not psl-3-3; the free `vendor-tree` rule is free-owned and never imports the Pro checker (D12: the Pro checker is not exported); psl-3-3 owns the shared `update.json` fixture; psl-3-4's chapter sweep covers `release-pro.md`, `release-wporg-svn.md` and `operations/README.md`; `update.json` is deterministic per plugin tree; psl-3-4a was inserted for the Yoast bridge; `release-pro` was added to psl-3-1's validations and `docs-build`/`docs-test` to psl-3-5's.
3. `Tested up to` follows the WordPress release on the day psl-3-5 read it, with a hand-off to the successor spec when 7.2 was not yet out.
4. Plugin Check on the `github` build always reports `plugin_updater_detected`; only the `wporg` build is judged.

A decision implemented as decided is not a finding. A decision implemented wrongly or incompletely is.

**Out of scope:** the source export (Phase 4), docs-site pages describing the rename or the updater (psl-5-1), the deploys (psl-5-3), the launch (Phase 6).

**Shell facts for every command below:**

- Sweeps over `build/` or a `dist/` need `rg -uu` (the root `.gitignore`'s `dist` rule hides bundles), with a positive control that must hit; hidden trees need `--hidden`. One scratch dir from `mktemp -d`, printed, its literal path reused. Write every downloaded body and every growing command output to a file before reading it (no pipeline ending in `head`, `rg -q` or `grep -q` under `pipefail`).
- Never run two of `package:free`, `check:package`, `release:free`, `release:pro` or `plugin-check.sh` at once; never two Playwright processes at once.
- No host `php`; no `rg` inside containers. Use `echo '--- <name>'` separators.
- GitHub: anonymous reads only (60 API requests an hour); never `gh`, a token or a push.

## Phase 3 focus areas (fold into Section 1 findings and the appendix)

- **Every gate, re-run independently.** Docker preflight (`make up SITE=free && make up SITE=premium`, `make isAccessible SITE=free`, `make isAccessible SITE=premium`), then each with its exit read off the command: `npm run type-check`, `npm run lint`, `npm run test -- --run`, `make test` (both suites), `make check-pot`, `npm run release:free` (both channels, `update.json`), `npm run release:pro`, `bash scripts/plugin-check.sh`, `npm run check:prefix`, `cd docs-site && npm run build && npm test`. Compare each result with the evaluators' recorded values; an unexplained difference is a finding.
- **The release is the build** (lesson `rehearse-by-identity-independent-values`). At the release commit recorded in psl-3-6's `execute-result` (`release_commit:`), the current tree's `release:free` should reproduce the published asset unless a later commit changed a shipped input: `git log --oneline <release_commit>..HEAD -- <every path in operations/release-free.md Block F's inputs array> scripts/build-update-json.mjs` (copy the array from the chapter as it is then: at task creation it held the plugin, `packages`, `scripts/package-free.mjs`, `scripts/check-package.mjs`, `scripts/check-package.test.ts`, `src`, `public`, `build-profiles`, `vite-plugins`, `vite.config.ts`, the three `tsconfig*.json`, `package.json`, `package-lock.json`, `.gitignore` and `.ignore`, and psl-3-4 adds `scripts/build-update-json.mjs`, the `update.json` producer); if empty, the `github` ZIP sha256 you build equals the published `release_sha256`, and `update.json`'s too. Download both assets from `releases/latest/download/` (status chain recorded) and compare by sha256.
- **The channel contract, by content.** Unzip both channels: exactly one file differs (the main file), by exactly the `Update URI` line, plus `includes/Updater/` present only in `github`; the `wporg` classmap names no updater class; the `wporg` artifact matches none of the installed Plugin Check updater patterns (re-read `site/web/app/plugins/plugin-check/includes/Checker/Checks/Plugin_Repo/Plugin_Updater_Check.php` and compare with the checker's exported list, pattern by pattern, case flags included; lesson `verify-framework-specifics-against-installed-source`). Run your own planted control: an `Update URI` line in a scratch copy of the `wporg` build through `ARTIFACT=<scratch> bash scripts/plugin-check.sh` must yield `plugin_updater_detected` in `A_repo`; then a real run (the control overwrites `build/pcp-report.json`).
- **The gate's scope** (lesson `enumerate-then-reconcile-for-completeness-contracts`, gate-scope facet). For `updater`, `vendor-tree` and `inclusion`, list the artifact classes each does not read and check the header justifies each; run one unread-class probe per class and one mutation per assembled component on scratch copies, with the expected outcome written before each run (lesson `one-mutant-per-asserted-attribute`). In particular: a stray `vendor/acme/evil.php`, a loader `require` of a planted file, an untracked `includes/` PHP file, a missing `requiredPaths` file in a `github` copy.
- **The updater under core.** Read `FREE/includes/Updater/GitHubUpdater.php` against core's `site/web/wp/wp-includes/update.php` `Update URI` block and `plugins_api()`. Check the basename guard, the first-argument passthrough, the cache TTLs, the force-check path, the validation (exact host equality, path prefix, anchored semver), `wp_kses_post` on sections, and that no other hook is added. Read the psl-3-3 evaluator's sandbox scenarios and psl-3-6's verifier's live install (`no_update 1.0.1`, "View details" screenshots); re-run the live install yourself in the disposable sandbox if Docker and egress allow (`scripts/pro-sandbox.sh`, then teardown and a port probe; lesson `server-process-discovery-is-port-keyed`), or say why not.
- **`update.json`.** Its fields equal the readme and header of the shipped ZIP; its `package` chain ends `200` and serves the asset's bytes; it is deterministic (two builds, one sha256); the JS and PHP validators agree on every fixture case (lesson `cross-source-schema-parity`).
- **Two-artefact content parity.** The public mirror's `main` equals the unzipped release asset outside `.git` and `.github` (an anonymous clone into scratch, `diff -rq`); the mirror has exactly two commits, every email a noreply address; `ls-remote` shows the two annotated tags.
- **The release chapter.** `operations/release-free.md` as psl-3-6's documentation step left it: every chapter correction and `D{n}` in psl-3-6's `execute-result` is applied (lesson `runbook-corrections-follow-the-record`: compare the record's lines with the chapter's current text, not only with the documentation step's handoff); `unrun_blocks` lists only blocks whose current text has not been followed; no edited fence ends a pipeline in an early-exit reader (lesson `pipefail-early-exit-reader`); `release-pro.md`, `release-wporg-svn.md` and `operations/README.md` name channel paths. Sweep `rg -n -F 'build/section-editor-kit' operations/ scripts/ .context/praxis/config/commands.json` for any legacy reader.
- **The version gate held** (lesson `wp-cross-plugin-hook-contract`). `wp plugin list` on the premium site: Pro active; `SEKEDITOR_VERSION` `1.0.1`, `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION` `1.0.1`; Pro's own version `1.0.0`. The readme's `Tested up to` follows decision 3, and a hand-off note exists if it stayed `7.1`.
- **The Yoast bridge** (psl-3-4a). In the browser on the free site with Yoast active (activate it if inactive, restore afterwards): `WPComponentEditor` registers on a plain load with no manual trigger, and the render request fires. Rebuild first if the bundle is older than `src/integrations/yoast/` (lesson `bundle-rebuild-precondition-for-typescript-regressions`).
- **Pro unaffected.** `release:pro`'s ZIP sha256 equals the value psl-3-1 recorded as P0, unless a Pro input changed since (explain any change); Pro's suites green.
- **Records and diagrams.** `commands.json` notes for `package-free`, `check-package`, `release-free`, `plugin-check` and `build-update-json` are true against the scripts. `.context/praxis/diagrams/architecture/release-pipeline.md` shows the two channels, `update.json` and the two-asset release, or is flagged `outdated` with a reason; rest the parse check on the documentation step's `/mermaid-diagram` result and your read of the fence diff (`phase-review.md` § Running Validation; do not run `mermaid-cli`). `wordpress-integration-bridge.md`'s status reflects psl-3-4a.
- **AVL.** A4 is `Refined; closed-with-deferral (… → follow-up.md)` with a Validation Method whose every cited item exists and an Outcome naming the limit; A7 is `Confirmed` with its evidence; A3 is still `Refined` and Phase 3's `wporg` Plugin Check runs kept its watch points (A and A_repo with no first-party prefix item; V and V_repo with only the accepted "sekeditor/theme" WARNING); A2, A5 and A6 stay `Pending`. A non-terminal A4 or A7 is a Medium finding routed to review-fix (lesson `flip-avl-row-at-validating-phase-not-closure`).
- **Coordination notes.** When this review was authored (2026-11-26), the register's open notes were addressed to psl-4-1, psl-4-2, psl-5-1 and psl-6-4, plus `[psl-2-review → psl-3 task creation]` (the Yoast bridge, which psl-3-4a was created to close). Sweep `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` and record each note's disposition as found, without assuming a state. Phase 3 tasks were expected to emit notes to psl-3-4, psl-3-5, psl-3-6, psl-3-review, psl-4-2, psl-5-1 and psl-6-4; disposition whatever exists, and confirm every note addressed to a Phase 3 task is closed or explicitly re-carried. Notes addressed to this review (for example `[psl-3-1 → psl-3-review]` for template lines that tell a reader to run `npm run package:free` with no channel or name the legacy build path, `[psl-3-4 → psl-3-review]` for the stale `specs/go-live/` paths in chapters outside psl-3-4's scope, and psl-3-6's `For psl-3-review:` lines) are dispositioned here: a template line becomes a Section 3 Specific Recommendation, a chapter line becomes a Section 1 finding or an observation with its owner.
- **Deviation budget.** Reconcile `meta.deviation_tracking` in `tasks/index.yaml` against every Phase 3 task's `deviations` (the budget band is 6-13 for 32 implementation tasks since psl-3-4a). State whether the spec's review trigger "three or more tasks deviate from plan" fired in this phase.

## Phase 3-Specific Analyses (appendix: after Section 3, before the Recommendation)

Add this under a single `## Phase 3-Specific Analyses` header, per the base template's appendix pattern. The three-section spine stays dominant.

### Appendix A: Phase 3 closure under the AC Domain Rule

Give MET, UNMET or MET-PROVISIONALLY for each, enumerating the domain from the live tree, the artifacts or the served release, with the command and member count beside each verdict:

- **(a) The Phase 3 goal**, clause by clause.
- **(b) Spec § Requirements → "Channel builds and the updater"**, all five bullets.
- **(c) Spec acceptance criteria 3 and 4** in full: "The rename sweep returns zero hits outside the allowlist, and Plugin Check on the `wporg` build reports no prefix finding and no error other than `inlined_react_dom`" (Phase 2 left this MET-PROVISIONALLY until the `wporg` build existed; re-judge it now, with the docs-site clause still psl-5-1's), and "Free 1.0.1 is published on the mirror with `update.json`; an installed GitHub-channel copy reports no update and shows 'View details'; the `wporg` build contains no updater code and no foreign `Update URI`."
- **(d) Spec Testing Strategy items for Phase 3**: the PHPUnit updater tests, "channel packaging rules", "the packager and check gate per channel", Plugin Check on the `wporg` build, and "Live checks for the 1.0.1 release … reading served bytes". Name the handoffs that prove each.

### Appendix B: The published release, read from served bytes

A table of every public fact this phase created (the tag, the commit, the two assets and their digests, the stable URLs' chains, `update.json`'s fields, the mirror tree), each with the probe you ran today and its result, so Phase 4's reproducibility gate and the full-spec review have one place to read them.

## Recommendation

Close with the base template's `## Recommendation` and its rationale. Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low:

- a red gate, or a gate rule that passes a planted violation it claims to catch;
- an updater pattern, `Update URI` or `includes/Updater/` in the `wporg` build;
- a published asset whose bytes differ from the recorded build, or an `update.json` whose `package` does not serve the asset;
- an installed 1.0.1 that offers itself an update or whose "View details" fails;
- Pro deactivated on the dev site, or a Pro release artefact changed by a free-only change;
- a chapter correction from psl-3-6's run left unapplied;
- a non-terminal A4 or A7, or a status its evidence does not support.

A defect in the published 1.0.1 is never fixed by re-cutting it: the remedy is a 1.0.2 through the chapter, which is a task-creating answer.

Record these under a `### Sign-off points for the human-decision gate` sub-heading at the end of the Recommendation, as matters for the human rather than code findings:

- **A4's wording** (`Refined; closed-with-deferral`) and what `follow-up.md` should watch.
- **`Tested up to`**: confirm the hand-off, or ask for a 1.0.2 once WordPress 7.2 is out (task-creating).
- **The Yoast plugin handle** `'WPComponentEditor'` (out of D5's scope): keep, or route a rename to a later release.
- **Readiness for Phase 4.** psl-4-1 depends on this review. State whether anything must land first; a hold is a task-creating answer (a fractional phase 3.5 with its own review, which psl-4-1 then depends on).

## Section 2 and Section 3 considerations

Weigh these; recommend only those the phase's evidence supports, and add others you find:

- **Lesson candidates** (Section 2): whether "a gate requirement for a file a later task creates is a data entry turned on by the creator's successor, so every task ends green" is a reusable facet of `test-failures-never-out-of-scope` or of the paired-checker shape; whether a deterministic `last_updated` (no wall clock in a rehearsed release asset) belongs in `rehearse-by-identity-independent-values`; whether the inserted psl-3-4a (a coordination note addressed to "task creation") worked as a routing mechanism.
- **Template catalogue candidates** (Section 3): whether `generator/node-build-script.md` § Paired Release-Gate Checker Shape should name **channel-aware** gates (one exported `channelRules` read by the packager, the checker and later gates); whether `base/irreversible-operation-pipeline.yaml` needs a note for a **repeat** release on an existing target (clone the public state, compare its start tree, expect a non-zero `removed`); whether the verifier's live-install pattern (a throwaway admin with a run-time password, `wp_update_plugins()` read in-process) belongs in `evaluator/prompt.md`.

Save the report to the output path above.
