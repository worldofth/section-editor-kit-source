# Task Creation Result: psl-4-2

## Task overview

psl-4-2 adds three gates to psl-4-1's `scripts/export-source.mjs`, plus a publish mode:

- an in-process privacy scan;
- ignore-rule parity;
- a reproducibility gate that rebuilds the free `dist/` from a fresh clone of the staged snapshot and byte-compares it with the published 1.0.1 asset's `dist/`;
- the publish mode, which syncs the gated stage into a source working copy for psl-4-4.

It also audits the licences of every bundled third-party or binary asset, writes `release-source/THIRD-PARTY.md`, and flips A2 and A6.

## Template catalogue patterns referenced

The generator adapts `generator/node-build-script.md`. It applies Enumerate the Real Input Set to the reproducibility claim and scope rule (a) of the Paired Release-Gate Checker Shape to each gate's domain and unread classes. Every value path follows `evaluator/prompt.md` § Bespoke Executable Phase "Secret checks" (lesson `secret-value-checks-run-in-process`).

The evaluator adapts `evaluator/prompt.md`, with the browser phase and Docker preflight stripped. It reproduces the `dist/` comparison independently: its own download, the same strip, `diff -rq` and a negative control. It runs independent ignore probes, a 13-row mutation table on stage copies with run-time scratch env files, a licence-table audit and a self-match-proof shape sweep.

Documentation is `documentation/standard.md` with the runtime switch, raised to sonnet for the AVL confirmation and the note closures.

## Validations rationale

- `type-check`, `lint`, `test` and `export-source` come from the plan. `export-source` is created by psl-4-1 and runs every gate after this task.
- `check-prefix` joins under Phase 3 Rec 4 (the task edits `scripts/`).
- All were confirmed in `commands.json` except `export-source`, which psl-4-1 adds before this task runs.

## Prompt design choices

The privacy scan follows the maker's task-creation correction: named `site/.env` keys, not every value in the file.

Its domain was widened from a fact probed at authoring. The include set holds three ZIPs, two of them Playwright trace fixtures, plus about 1,070 included PNGs. A byte scan cannot see inside deflated streams, so ZIP entries and compressed PNG text chunks are inflated. Text rendered into pixels is declared an unread class and carried to A5.

Values never leave the process. The tests plant run-time values and assert that the output does not contain them.

Ignore parity compares each probe's verdict with the monorepo's own verdict at run time, so no expectations are hard-coded. It adds negative controls and the `ls-files -ci` and `!!` checks, because a tracked file matching an exported ignore rule would otherwise be silently dropped by `git add -A`.

The reproducibility gate commits the stage in scratch with a throwaway identity and prints `git_tree`, `tracked` and `executables`. Those are psl-4-4's identity-independent rehearsal values. The gate compares `dist/` only, which closes four Phase 3 notes: the channel is validated through `channelRules`, `wporg` has no release, and no ZIP-level equality is claimed at HEAD. A difference is diagnosed and stops the run with `decision: needed`.

The publish mode keeps the maker's hands on git. The script never adds, commits or pushes in the working copy.

## Concerns and risks

- **Maker pre-requisite.** The root `.env` must hold `EXPORT_PRIVACY_VALUES` before the generator runs. The script reports its absence by key name, and the generator stops with `decision: needed`.
- **A real privacy hit** is a maker decision, never a generator edit.
- **Run time.** The dry run now runs `npm ci` and a build, several minutes per run, and the evaluator runs it twice.
- **Licence lookups.** Upstream licences (the `agent-browser` skill, the demo images) may need a web lookup; an undeterminable one is a maker decision.

## Revisions after review

Round 1 (`task-creation-review-1.md`; fix all until APPROVE): H1 `release-source` joins the prefix sweep's `DOMAIN_ROOTS` and free-only optional roots here; H3 the PNG count corrected (about 1,070 included of 1,187 tracked); H4 the note citation corrected to `session-006.md:111`; H8 the noreply `user.email` is not scanned but guarded; H10 the publish mode refuses staged bytes (`git diff --cached`) and untracked derived sources only and warns on working-tree changes, because work-next keeps the task's tracked `handoffs/index.yaml` modified; H11 the suites run in the kept clone; M1 the new `THIRD-PARTY.md` swept in process; M2 the stage is committed in place; M3 a read-only `--privacy-scan <dir>` mode; M6 an unlisted `site/.env` key stops with `decision: needed`; L4 two more probes; L5 global ignore files neutralised on both sides; L6 an absent `FREEMIUS_PRO_SECRET_KEY` fails closed; L7 inflation without a new dependency.

Round 2 (`task-creation-review-2.md`; fix all until APPROVE): R2-M1 the kept clone runs psl-4-1's committed sweep, so Step 5b and the evaluator now overlay this task's sweep edit into a copy of the clone; `check-prefix-sweep.test.ts` joins the boundaries with two scratch-repo cases for the `release-source` root. R2-L2 the evaluator's steps renumbered; R2-L4 `user.email` read from `REPO_ROOT` before the stage gets its throwaway identity; R2-L5 mutants for an absent or empty `FREEMIUS_PRO_SECRET_KEY`.

Round 3 (`task-creation-review-3.md`, delta): recommendation APPROVE. Lows R3-L2, R3-L3 and R3-L4 carried as reviewer notes in the generator prompt; the evaluator's `clone_suites` header line widened to match.

Review rounds: see `task-creation-review-<n>.md` in this folder.
