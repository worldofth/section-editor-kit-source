# Review result 1: psl-4-review (Phase 4: Public source snapshot)

**Report:** `.context/praxis/specs/public-source-launch/reviews/phase-4-review.md`. This is the first review of Phase 4: no `phase-4-review.md` existed before.

**Recommendation: BLOCK (review-fix: 9 items, ~medium).** There are 1 Critical, 1 High, 1 Medium and 6 Low findings, and 18 observations. C1 is a human decision and is task-creating. This review did not edit `tasks/index.yaml`: marking psl-4-4 `failed` would make work-next re-run an irreversible publish from unredacted records. Carry the remedy as fractional Phase 4.5 instead.

## C1 first and alone: a personal value is public

The maker's account email address is in snapshot `b036539528e4ecc9933be7c71c31263fa5fa4be5` of `worldofth/section-editor-kit-source`. It is a personal webmail address, the account this session runs under. Neither the report nor this file contains the value.

**Where.** It appears in 9 included archived records, each on a "Decided by: human (…)" or "reviewer: human/…" line:

- `wpi-1-review` and `wpi-2-review` `human-decision-result-1.md`
- `bcf-2-review` `human-decision-result-1.md`
- `e2e-7-review` `human-decision-result-1.md`
- `df2-1-review` `human-decision-result-1.md`, and `discovery-framework-v2/progress/session-002.md:37`
- `ftc-8-review` `human-decision-result-1.md` and `review-fix-result-1.md`
- `cef-review-full` `human-decision-result-1.md`

All are under `.context/praxis/specs/archive/`. The exact paths and lines are in the report's C1.

**How it was found and confirmed.**

- A self-match-proof webmail shape sweep over an anonymous clone of the published repo, with a hidden control that hit.
- An in-process, counts-only classifier.
- The export's own `privacyScanDirectory()` with the address as a scratch source, held in a scratch env file that was deleted afterwards. The result was `#1=9` in the clone, and the same 9 files in today's stage.

**Why the gates passed.** The address was never a scan value. Export inventory §8 says "Your gmail address | Not found anywhere", and that is wrong. The verifier's shape sweep had no webmail pattern.

**The options, which the human decides at once:**

1. Accept the address as public.
2. Redact the 9 lines, have the maker add the address to `EXPORT_PRIVACY_VALUES`, and publish a second snapshot through `publish-source.md` A to F as Phase 4.5. The tip is then clean, but `b0365395` stays in the repo's history.
3. Remove the published commit through a separate decision outside the chapters.

## Other findings

- **H1.** The claim that a newly tracked path fails closed is false for paths under the directory-prefix include rules.
  - Where the claim is made: `operations/publish-source.md:316`, `scripts/export-source.manifest.yaml:21-22`, and `commands.json` `notes["export-source"]`.
  - Evidence: a planted `scripts/package-pro-v2.mjs` was classified `include` silently. A new top-level path does fail closed.
  - Fix: (A) correct the wording and have Block D step 2 list the added paths for the maker to read, or (B) a script-level baseline diff against the last snapshot.
- **M1.** A5's `Refined` Outcome ("the list was complete for the include set") is contradicted by C1. Flip it to `Invalidated`, or to `Refined` with the counterexample if the human accepts C1.
- **L1.** `publish-source.md:155` still says "No branch of this block has run yet". The first-run branch ran at psl-4-4.
- **L2.** Three edits to `accounts.md`:
  - `:8` still says "four-repo map" and the block list omits J2;
  - J2's Pass says the 404 is "expected result today";
  - add a sentence telling the reader to retry once after a minute on a fresh 404.
- **L3.** The manifest's `site_env.key_source` and its comment at `:378-379` are stale: the code reads key names from `site/.env`.
- **L4.** `session-031.md:28` says the free-stack logs are "staged with the handoffs". They are untracked (`*.log` is ignored, and the export's hard-exclude guard would refuse a tracked `.log`).
- **L5.** In `release-pipeline.md`, the `SRC_PRIVACY` label says "from the environment"; it should say "from the root .env". The fence has never been rendered; the render belongs to the main thread or the maker.
- **L6.** The peer-dependency canonical example in `generator/general.md:308-319` and `composition-diagram.md:862` is stale since psl-4-1a's `overrides` entry.

## Gates re-run sequentially (HEAD `c5afd82d`, clean tree)

| Gate | Result |
|---|---|
| type-check | exit 0 |
| lint | exit 0 |
| Vitest | exit 0; 137 files, 3611/3611 (equals psl-4-2's record) |
| `check:prefix` | exit 0; 1040 files. 1038 → 1039 → 1040, each +1 explained by a commit. |
| `export:source --dry-run --keep-stage` | exit 0: `files: 18453`, `git_tree: 78a0c5b7…`, `unclassified: 0`, privacy 10 sources `=0`, `ignore_parity: probes 26; all as expected`, `dist_equal: yes` 36/36, dangling 37 / 2031 |

Today's +11 files and +42 dangling refs, compared with psl-4-4's 18442 and 1989, all come from `c5afd82d`.

## The published repo, read today (anonymously)

- **Repo and commit.** Public. One commit, `b0365395`, with no parent, an SSH `gpgsig`, GitHub `verified=true reason=valid`, and noreply-only author and committer. Tags 0, releases 0.
- **Tree.** `a1efd763…`, equal to the rehearsal and to `d_values`. 18442 files, 10 executables.
- **Settings.** J2's settings and About panel are as recorded. The `main-protect` ruleset is active.
- **Against today's stage.** `diff -rq` finds 18 differing paths (7 changed, 11 added), all in `c5afd82d`'s diff.
- **Classification.** Every D12 exclusion is absent from the clone. The 3096 excluded paths reconcile with D12 classes.
- **Transforms.** Correct by content: `completed.yaml` 56 → 53 entries with 0 added lines, the `.gitignore` loses only lines 52-57, the jobs text is gone, and `LICENSE`, `README.md` and `THIRD-PARTY.md` are byte-equal to their sources.
- **Reproducibility.** My own download (sha `5c5346f7…`), strip and `diff -rq` give 36/36 equal, and a one-byte negative control is reported.
- **Mutants.** All matched the expectations written first:
  - privacy: 13 + 2;
  - classification and transform: 6 + 2;
  - ignore parity: 3, plus 29 probes in the clone and the monorepo;
  - dist compare: 3.

  One exception: C3, a new Pro-named script under `scripts/` shipping silently, is the H1 failure.
- **README.** 23/23 relative links resolve, 4/4 absolute links answer 200, 0 em dashes, 0 of 19 banned terms, and the commands trace to the Makefile, `package.json` and `playwright.config.ts`.

## Records

- **Coordination notes.** 27 notes are addressed to this review, all in `session-032.md`:
  - 6 routed to findings: L2 ×2, L3, L5, L6, and the `:62` script-drift note, which is re-carried to the next publish task;
  - 1 resolved by the README;
  - 1 re-addressed to `psl-6-4 (follow-up.md)`: the kit ZIP and starter themes ship no MIT text;
  - 5 dispositioned to sign-off points;
  - the rest closed with no change.

  No note addressed to a Phase 4 task is open in its newest copy. The 14 old `[psl-1-6 → psl-4-1]` copies are superseded. Notes to psl-5-1 (5), psl-5-2 (1), psl-6-5 (1) and psl-6-4 (4) are re-carried.
- **Deviation budget.** `current_count` stays 12 and `sanctioned_count` is now 9 (+2 pre-approved this phase). The trigger "three or more tasks deviate" fired by the literal count (4 tasks, plus 4 inserted). No re-plan follows from the deviations; the plan change comes from C1 and H1.
- **AVL.** A2 (Confirmed) and A6 (Refined) hold. A5 needs M1. A1, A3, A4, A7 and A8 are unchanged.

## Sign-off points

1. **C1.**
2. **A5's wording.** Also decide whether to order a manual screenshot review, which is task-creating.
3. **The dangling-link volume.** 37 targets and 2,031 references; the README explains it.
4. **The Docker proof's env-file limit.**
5. **Phase 5 readiness: hold.**
   - Create a fractional Phase 4.5 that psl-5-1 depends on: the C1 remedy, plus H1's fix so the second snapshot has the new-path check.
   - If C1 is accepted as public, Phase 5 can start after review-fix.

**Section 2.**

- Sharpen `secret-value-checks-run-in-process` (raise its weight from 3 to 4) with two facets: archive inflation, and the value list as a completeness contract.
- Sharpen `rehearse-by-identity-independent-values` (raise its weight from 3 to 4) with the self-including-snapshot facet.
- Add a new lesson, `new-path-fail-closed-needs-a-baseline`.

**Section 3.** Six recommendations:

- the evaluator's Secret checks: webmail and known addresses, and inventory claims re-verified;
- an export/snapshot shape in `node-build-script.md`;
- irreversible-pipeline rule (a) for a self-including snapshot;
- create-next-tasks R1 fact rows for clean-clone `npm ci` and for inventory "not found" claims;
- documentation Step 3d register guidance;
- a shell-hazard covering background runs, literal-path cleanup and `NO_COLOR`.

**Housekeeping.** The anonymous clone, the kept stage `/tmp/export-source-mjHpjx` and the clone `/tmp/export-source-clone-mHrH6z` are deleted after this step. The scratch files that held the address were deleted. `handoffs/index.yaml` is left for the orchestrator to register. The `release-pipeline.md` render was not run: the template forbids it in this step.
