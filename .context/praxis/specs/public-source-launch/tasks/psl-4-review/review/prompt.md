# Review: psl-4-review — Phase 4 (Public source snapshot)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are conducting the single-phase code review of Phase 4 of the `public-source-launch` spec.

- Spec name: `public-source-launch`
- Spec path: `.context/praxis/specs/public-source-launch`
- Phase number: `4`
- Phase title: Public source snapshot
- Task-ID prefix for commit sweeps: `psl`
- Report output path: `.context/praxis/specs/public-source-launch/reviews/phase-4-review.md` (or `phase-4-re-review.md` if a prior report exists).
- Working directory for all commands: `/data/projects/wp-component-editor/`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

The phase goal (`project-plan.md` § Phase 4): "`worldofth/section-editor-kit-source` is public and holds a snapshot that passed the privacy scan, ignore-rule parity and the reproducibility gate, with a story-led README and a documented re-export procedure." This phase made the spec's second irreversible public artefact. Phase 5 links to it from both sites; psl-6-5 re-exports it at closure.

The tasks, as planned (verify each as found; do not assume it happened as planned):

- **psl-4-1** built `scripts/export-source.manifest.yaml` (every tracked path of the monorepo and both nested repos classified include or exclude with a reason, exactly one rule per path) and `scripts/export-source.mjs` (fail-closed classification, index-only staging outside the repo, D12's derived-file transforms, the dangling-link report), `npm run export:source`, the `export-source` validation token, and `release-source` in `check:prefix`'s domain.
- **psl-4-2** added the in-process privacy scan (inflating ZIP entries and compressed PNG text chunks), ignore-rule parity, the reproducibility gate (a fresh clone, `npm ci`, `build:free`, `dist/` compared with the published 1.0.1 asset), the publish-mode working-copy sync, the asset-licence audit and `THIRD-PARTY.md`, and flipped A2 and A6.
- **psl-4-3** wrote `release-source/README.md`, `operations/publish-source.md` and `operations/accounts.md` Block J2, proved the README's instructions in an export clone, and ran the free-only Docker proof (PHPUnit and `spot-check-free`) at a maker gate.
- **psl-4-4** rehearsed and ran the first publish (irreversible-operation pipeline): J2, then `publish-source.md` A to F, a read-only verifier over a fresh public clone, and flipped A5.

## Methodology and output format: follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. Honour these verbatim:

- The **three-section spine**: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, in that order, each equally prominent.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding IDs (`C1`, `H1`, `M1`, `L1`), with items that need no change under `### Observations (no action)`.
- The sub-headers inside Sections 2 and 3.
- The Context Loading Procedure, including the out-of-pipeline-commit sweep with prefix `psl` (the monorepo; the nested repos only if a Phase 4 task committed there); the open coordination-note sweep; the AVL terminal-state checkpoint; and each task folder's task-creation-review files.
- The Lesson Alignment Verification, the AC Domain Rule, and the closing `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK (review-fix: N items, ~size)`.

Do not re-state the base template's output scaffold here. The sections below add Phase 4 focus areas on top of the spine.

Load each task's `handoffs/task-creation-result.md`, every `task-creation-review-<n>.md`, `manifest.yaml`, every generator, evaluator, gate (`maker-review`), execute, verify and documentation handoff and process reflection, and its progress session.

## Decided scope: judge these as decisions, not gaps

1. Spec D11 (a snapshot, no git history), D12 (the include and exclude rulings, including dev hostnames accepted), D13 (GPL-2.0-or-later, one root `LICENSE`), D14 (the README), D15 (re-export); plan P5 (the export tooling and `release-source/` private), P6 (privacy values from the root `.env`), P7 (the closure re-export is psl-6-5).
2. Task-creation decisions (maker, 2026-11-27, in the manifests): the privacy scan names the `site/.env` keys to scan and those not scanned with reasons (correcting the plan's "every value"); `check-prefix` joined psl-4-1, psl-4-2 and psl-4-3 (Phase 3 Rec 4) and `release-source` joined its domain; Block J2 moved from psl-4-4 to psl-4-3; the free-only `spot-check-free` run moved to psl-4-3's maker gate (copying the two untracked env files into the clone, with the env-file instructions judged against keys, not run from scratch); `THIRD-PARTY.md` and the licence audit stayed in psl-4-2; the exported `.gitignore` keeps the jobs ignore lines (the spec requirement over the plan's transform line, a pre-approved deviation); `publish-source.md` stays `unproven` until psl-6-5; `git config user.email` (the GitHub noreply address, public by D11) is not scanned but guarded to be a noreply address; `scripts/check-prefix-sweep.mjs` and its test skip the absent Pro and operations roots (and `release-source`) with one logged line in a free-only checkout, so both suites pass in an export clone (round 1 H8 and H11, maker-decided).
3. The reproducibility gate compares `dist/` only: at HEAD the github ZIP differs from the 1.0.1 asset by the unreleased psl-3-review M1 updater fix, and `update.json` is comparable only at `f3e071fb`; `wporg` has no published release.
4. Dangling links into excluded material are left as written and explained by the README (spec What We're Assuming).

A decision implemented as decided is not a finding. A decision implemented wrongly or incompletely is.

**Out of scope:** the sites' "Source on GitHub" links (psl-5-2), the docs-site pages (psl-5-1), the launch (Phase 6), the closure re-export (psl-6-5).

**Shell facts for every command below:**

- **Secrets:** never read or print the root `.env` or `site/.env`, never put a `.env`-touching command in a Bash call with another check, and never write a value anywhere (lesson `secret-value-checks-run-in-process`). Privacy checks run through the export script's in-process scan; your own sweeps use self-match-proof patterns with a run-time positive control (`evaluator/prompt.md` § Bespoke Executable Phase "Secret checks").
- Hidden trees need `rg --hidden`; the nested repos need an explicit path; sweeps over `build/` need `rg -uu`. One scratch dir from `mktemp -d`, printed, its literal path reused. Write every downloaded body and every growing output to a file before reading it.
- `npm run export:source -- --dry-run` runs `npm ci` and a build in a clone (several minutes; Bash timeout at least 1200000 ms). Never run it at the same time as `package:free`, `check:package`, `release:free` or another export.
- GitHub: anonymous reads only (60 API requests an hour); never `gh`, a token or a push. No host `php`.

## Phase 4 focus areas (fold into Section 1 findings and the appendix)

- **Every gate, re-run independently.** `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run check:prefix`, and `npm run export:source -- --dry-run --keep-stage` (exit 0; record every printed line). Compare with the evaluators' recorded values; an unexplained difference is a finding. Note that the snapshot includes this spec's tracked records, so today's `tree` and `git_tree` differ from psl-4-4's by every record commit since: explain the difference by commit, never by assumption.
- **The published snapshot is the rehearsal** (lesson `rehearse-by-identity-independent-values`). Clone `worldofth/section-editor-kit-source` anonymously into scratch; its `HEAD^{tree}` equals psl-4-4's recorded `rehearsal_git_tree` and the execute record's `d_values`; one commit, noreply-only, verified as recorded; the API shows it public with J2's settings. Then account for today's differences: compare the published clone with today's kept stage (`diff -rq -x .git <clone> <stage_dir>`, to a file), and explain every differing path by a commit since psl-4-4's recorded `head` (`git diff --name-only <recorded head>..HEAD` over the included paths, plus `git -C docs-site` and `git -C marketing-site` for the sites); an unexplained path is a finding. Do not use `git worktree`: a worktree lacks the gitignored nested repos, so the export exits 2 there by design (round 1 M5).
- **The classification under the AC Domain Rule** (lesson `enumerate-then-reconcile-for-completeness-contracts`). Enumerate the tracked sets yourself, classify each top-level entry and second-level directory from D12 and `.context/praxis/research/public-source-export-inventory.md` before reading the manifest, and reconcile with the published clone. Every D12 exclusion is absent from the clone (name each: the jobs spec, framework, skill, research and `plans/jobs/`; the go-live spec, research and two diagrams; the `premium-architecture-and-section-tools` spec and research; `operations/`; the Pro plugin, `pro/`, Pro scripts, Pro e2e tests and fixtures, the premium Docker sites; the two discovery files; the five audit baselines; the inventory; the export tooling and `release-source/`; the monorepo `README.md`). Every included class is present. The four flagged e2e fixtures are classified on recorded evidence.
- **The gates' scope** (Paired Release-Gate Checker Shape scope rule (a)). For the privacy scan: list the file classes in the published clone (per extension) and confirm each is scanned, inflated (ZIP entries, compressed PNG text chunks) or named as unread with a reason (text in pixels); re-run it over the published clone with `npm run export:source -- --privacy-scan <clone>` (values in process). For ignore parity: re-run the probes in a scratch clone and compare with the monorepo's verdicts; add two probes of your own from the root `.gitignore`. For reproducibility: re-derive the `dist/` comparison yourself (download the 1.0.1 asset, sha256 `5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842`, strip as `package-free.mjs` does, `diff -rq` against the kept clone's fresh build) and run one negative control (one byte changed in a scratch copy is reported). One mutant per gate attribute on scratch copies, the expected outcome written first (lesson `one-mutant-per-asserted-attribute`).
- **The transforms, by content.** In the published clone: `completed.yaml` lacks exactly the three excluded specs' entries and is otherwise byte-equal to the monorepo's at the published `head`; `.gitignore` drops only the nested-site rules; `.claude/CLAUDE.md` and `.frameworks/README.md` lose only the jobs text; `LICENSE` equals `FREE/LICENSE`; `README.md` and `THIRD-PARTY.md` equal their `release-source/` sources at that `head`.
- **The README** (D14, spec Requirements): each clause met, traced against the file (lesson `two-pass-acceptance-audit`); no excluded path, private repo name, wp.org submission detail or personal value; every relative link resolves in the published clone; the tour's stops open; the build and test instructions match the Makefile, `package.json` and `playwright.config.ts`; psl-4-3's clean-clone run and its gate's Docker proof (PHPUnit, `spot-check-free`) recorded green, with the env-file limit stated. Voice: no em dash (`rg -n '\x{2014}'`), the rulebook's banned stems absent.
- **The chapters** (lesson `runbook-corrections-follow-the-record`). `operations/publish-source.md` and `accounts.md` Block J2 as psl-4-4's documentation step left them: every chapter correction and `D{n}` in psl-4-4's `execute-result` is applied (compare the record's lines with the chapters' current text, not only with the documentation handoff); `unrun_blocks` lists only blocks whose current text has not been followed; `publish-source.md` is still `unproven` (decided scope 2); the block contract holds (`evaluator/prompt-markdown-only.md` § Phase Rb over both: extraction, `bash -n`, the irreversible-verb sweep, no early-exit reader). The `operations/README.md` table equals the frontmatter.
- **Licences** (A6). The published clone's third-party and binary classes each appear in `THIRD-PARTY.md` with a licence and a source; spot-check three citations; any reclassification is in the manifest and absent from the clone.
- **Nothing private reached the public repo.** The in-process re-scan above, plus a self-match-proof shape sweep over the clone (file names only on a hit, never content; a hit is a Critical finding routed to the human at once, because the value is public).
- **Records and diagrams.** `commands.json` → `notes["export-source"]` and the `export-source` token are true against the script; `release-pipeline.md` shows the source-export branch (parse check: rest on the documentation step's `/mermaid-diagram` result and your read of the fence diff; do not run `mermaid-cli`).
- **AVL** (lesson `flip-avl-row-at-validating-phase-not-closure`). A2, A5 and A6 are terminal, each with a Validation Method whose every cited item exists and an Outcome naming its limit: A2 (`dist/` only; the ZIP at HEAD differs by the unreleased M1 fix), A5 (the scan knows only listed values; text in pixels is unread), A6 (any reclassification). A non-terminal row, or a status its evidence does not support, is a Medium finding routed to review-fix. A1, A3, A4, A7 and A8 unchanged.
- **Coordination notes.** When this review was authored (2026-11-27) the newest register (`progress/session-024.md`) held open notes addressed to psl-4-1 (`[psl-1-6, re-carried → psl-4-1]`), psl-4-2 (`[psl-3-6 → psl-4-2]`, `[psl-3-review → psl-4-2]`, `[psl-3-4 → psl-4-2]`, `[psl-3-1, re-carried → psl-4-2]`, `[psl-1-6, re-carried → psl-4-2]`, the last re-addressed to psl-4-3 by the maker's task-creation decision), psl-5-1 (five) and psl-6-4 (three, follow-up.md). Sweep `rg -n 'COORDINATION-NOTE \((open|closed)' <the newest session file> .context/praxis/specs/public-source-launch/spec.md` (find the newest in `progress/index.yaml`; sweep older sessions only to resolve a citation) and record each note's disposition as found, without assuming a state. Confirm every note addressed to a Phase 4 task is closed or explicitly re-carried, and disposition any note addressed to this review.
- **Deviation budget.** Reconcile `meta.deviation_tracking` in `tasks/index.yaml` against every Phase 4 task's `deviations` (pre-approved ones with `budget_counted: false`). State whether the review trigger "three or more tasks deviate from plan" fired in this phase.

## Phase 4-Specific Analyses (appendix: after Section 3, before the Recommendation)

Add this under a single `## Phase 4-Specific Analyses` header, per the base template's appendix pattern. The three-section spine stays dominant.

### Appendix A: Phase 4 closure under the AC Domain Rule

Give MET, UNMET or MET-PROVISIONALLY for each, enumerating the domain from the live tree, the published clone or the served API, with the command and member count beside each verdict:

- **(a) The Phase 4 goal**, clause by clause.
- **(b) Spec § Requirements → "Public source snapshot"**, all six bullets.
- **(c) Spec acceptance criterion 5** in full: "`worldofth/section-editor-kit-source` is public, its export passed all three gates, and its README meets the requirements above."
- **(d) Spec Testing Strategy items for Phase 4**: "the export script (an unclassified path fails closed, a seeded secret is caught in a binary file, transforms apply, ignore parity holds)", "the export's reproducibility gate", and "Live checks for … the first push … reading served bytes". Name the handoffs that prove each.
- **(e) The review trigger** "After the first export run, to settle A2, A5 and A6": each row's status and whether its evidence holds.

### Appendix B: The published repo, read from served bytes

A table of every public fact this phase created (the repo, its settings, the commit, its tree, its signature status, the file count, the presence and absence checks), each with the probe you ran today and its result, so Phase 5, psl-6-5's re-export and the full-spec review have one place to read them.

## Recommendation

Close with the base template's `## Recommendation` and its rationale. Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low:

- a secret or personal value in the published repo (Critical; the remedy is a new snapshot commit plus rotation, and the human decides at once);
- a D12-excluded path in the published repo;
- a published tree that differs from the rehearsal without an explanation by commit;
- a gate that passes a planted violation it claims to catch;
- a chapter correction from psl-4-4's run left unapplied;
- a non-terminal A2, A5 or A6, or a status its evidence does not support.

A defect in the published snapshot is never fixed by rewriting history: the remedy is a new snapshot commit through `publish-source.md`, which is a task-creating answer.

Record these under a `### Sign-off points for the human-decision gate` sub-heading at the end of the Recommendation, as matters for the human rather than code findings:

- **A5's wording** and the scan's two limits (unlisted values; text in pixels): agree, or ask for a manual screenshot review (task-creating).
- **The dangling-link volume**: accept as explained by the README, or route a redaction pass (task-creating).
- **The env-file limit of the Docker proof**: accept, or route a from-scratch env-file proof (task-creating).
- **Readiness for Phase 5.** psl-5-1 depends on this review. State whether anything must land first; a hold is a task-creating answer (a fractional phase 4.5 with its own review, which psl-5-1 then depends on).

## Section 2 and Section 3 considerations

Weigh these; recommend only those the phase's evidence supports, and add others you find:

- **Lesson candidates** (Section 2): whether "a byte scan cannot see inside compressed containers" is a facet of `secret-value-checks-run-in-process`; whether "a snapshot that includes its own task's records changes with every record commit" (psl-4-4's `e_head` rule) is a facet of `rehearse-by-identity-independent-values`; whether moving a Docker proof that needs untracked env files to a maker-run gate is a reusable pattern.
- **Template catalogue candidates** (Section 3): whether `generator/node-build-script.md` should name an **export / snapshot extraction** shape (manifest with exactly-one-rule classification, index-only staging, derived-file transforms, three gates, a publish-mode sync that never commits); whether `base/irreversible-operation-pipeline.yaml` rule (a) should name the self-including-snapshot case; whether `evaluator/prompt.md` § Secret checks should name archive inflation.

Save the report to the output path above.
