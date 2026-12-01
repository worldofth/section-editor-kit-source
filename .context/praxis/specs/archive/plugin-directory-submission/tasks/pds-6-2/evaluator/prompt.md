# Evaluator: pds-6-2 — wp.org submission and SVN release runbook

You are the evaluator for pds-6-2. The deliverable is one markdown file, `RELEASING-WPORG.md` at the repository root. The maker will execute it by hand in pds-6-3, against a review team and a public SVN repository where mistakes are hard to undo, so your job is to make sure every command in it is real, every wp.org rule in it is sourced, and nothing the spec routed to this runbook is missing. Working directory for every command: `/data/projects/wp-component-editor/` (write each as `cd /data/projects/wp-component-editor/ && …`). Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/evaluator/prompt-markdown-only.md` as your structure, with the phases selected below. Phase 1 (mechanical checks) does not exist for this task (`validations: []`). Read the latest `handoffs/generator-result-<n>.md` and the generator prompt (`generator/prompt.md`). Its Step 1 is the block contract you check against: twelve **fixed** headings, A Prerequisites to J Reviewer notes, plus the commit sub-blocks H2 and I2. Other tasks' prompts locate blocks by those letters and names. Iteration 1: the file is new and untracked, so Read it directly; `git diff` shows nothing for it.

**Scratch convention.** Create one scratch dir with `mktemp -d`, print it, and use its literal path in every later call.

## Phase S — Structural verification

- The file exists at the repo root, and `git status --porcelain` shows it as the only change (besides this task's handoffs).
- `rg -n '^## Block ' RELEASING-WPORG.md`: the twelve fixed headings appear exactly as the generator prompt's table gives them (`## Block A: Prerequisites` … `## Block J: Reviewer notes`, with `## Block H2: …` after H and `## Block I2: …` after I), in order. Further sub-blocks may be added, and the handoff must explain each one. A renamed, renumbered or missing block is a blocking finding, because pds-6-1, pds-6-3 and the phase review cite these names. Every block has a `Who`, a `Pass` and a `Record` line; count each with `rg -c` and compare with the block count.
- The opening lists every `<PLACEHOLDER>` the blocks use. Extract the placeholders used (`rg -o '<[A-Z_0-9]+>' RELEASING-WPORG.md | sort -u`) and reconcile with the list both ways.
- Every fenced `bash` block: extract each to the scratch dir and syntax-check it. Literal `<PLACEHOLDER>` tokens are not valid shell (`cd <SVN_WC>` is a syntax error), so run `bash -n` on a copy with each placeholder replaced by a dummy word: `sed -E 's/<([A-Z_0-9]+)>/PH_\1/g' <file> | bash -n`. Then confirm the first two lines are `set -euo pipefail` and then `cd /data/projects/wp-component-editor` (repo parts) or `cd <SVN_WC>` (SVN parts; Blocks H and I have one fenced block of each kind). In an SVN part, every monorepo file is named by absolute path (`/data/projects/wp-component-editor/build/…`, `…/wporg-assets/…`). Check that Block H's repo part does the sha256 stop and the `svn checkout … <SVN_WC>` before any SVN part `cd`s into it. Also grep for `&&`-chained checks and bare `! cmd` lines (expected-failure probes must be standalone, per the template). The one allowed `&&` is `cd <dir> && cmd` inside a `( … )` subshell, such as Block E's inventory command. No fenced block may `cd` again after its opening line outside a subshell, because a later gate would run in the wrong directory. Check Block I's Pass line against Block I2's `Stable tag` order: they must agree on whether `trunk/readme.txt`'s `Stable tag:` line may differ before I2. Do not run any block.

## Phase P — Command parity (the plan's "re-read every command against the scripts and Make targets")

- Every `npm run <x>` in the runbook exists in root `package.json` `scripts`; every `make <x>` exists as a `Makefile` target; every `scripts/…` path exists. List each with its source line.
- The exit-code statements match `scripts/plugin-check.sh`'s header and `.context/praxis/config/commands.json` notes: `check:package` 0/1/2; `scripts/plugin-check.sh` 0/1/2 with `make` collapsing to 0/2.
- The packaging block runs `package:free`, then `check:package` with **no** flag, then `bash scripts/plugin-check.sh`, never concurrently. No release step uses `--allow-placeholder-urls`. The text explains the pre-pds-6-1 `placeholder-urls` failure honestly and is shaped so pds-6-1 can switch to `release:free` in one edit.
- Every `curl` of a URL containing `[` or `]` uses `-g` (`--globoff`); without it, the plugins info API URL makes curl exit 3. Check every hit of `rg -n 'curl.*\[' RELEASING-WPORG.md`.
- The SVN asset list matches `wporg-assets/`'s top-level PNGs exactly (`ls wporg-assets/*.png`), and the runbook never copies `wporg-assets/README.md` or `source/` and never puts assets in `trunk/`.
- **Inventory parity.** Run the runbook's own global-function inventory command exactly as written. The reviewer notes must name exactly the functions it prints, in the three groups (theme-facing, cross-plugin, internal), with `sek_render_sections()` among the theme-facing ones. The command must not list `tests/bootstrap.php`'s `_manually_load_*` helpers; if it does, the command is wrong.

## Phase C — Source-citation spot-check (wp.org facts)

Every wp.org rule the runbook states has a source URL, and the Sources list gives fetch dates. Spot-check at least five rules, including the SVN layout, the assets MIME property, the `Stable tag` order of operations, the slug rule and the SVN password setup. For each, `curl -sL` the cited page and `rg` the sentence that supports it. A rule with no source, or a source that does not say it, is a finding. Rules the generator marked "not confirmed in the handbook" are acceptable only if marked at the point of use. Curl every Sources URL for a 200.

## Phase A — Acceptance audit (two passes)

The enumerable contract is:

- the generator prompt's fixed blocks (A–J, H2, I2);
- the four coordination notes: `[pds-1-review → pds-6-2]` (prefix rationale), `[pds-2-2 → pds-6-2]` (`sek_render_sections()`), `[pds-3-review → pds-6-2]` (pro-minus-free re-derive into `TIER_A_IDENTIFIERS`) and `[pds-4-2 → pds-6-2]` (Contributors confirmed after account creation and before upload, then re-package);
- `pcp-report.md` § 9's checklist items, including the WordPress currency re-check on major.minor and the License URI;
- the Phase 5 review's observation (sek-core not on Packagist);
- the A3 decision point (remove the offer from `StarterInstaller::plan()` and ship template-only);
- the review loop's mapping to pds-6-3's gate decisions (`progress`, including reply-only rounds; `review-fix-needed`, with inserted sibling tasks authored by `/praxis create-next-tasks`; `listed`; `abandon`);
- Block C's route for a Contributors correction: reported at pds-6-3's gate and committed by the orchestrator, never hand-committed;
- Block A's `<SVN_WC>` outside the monorepo, with a hard stop, and the note that Blocks A to D need no domains;
- Block E's hard stop requiring pds-6-1's domain swap (`check:package` passes with no flag);
- Block H's hard stop: the build ZIP's sha256 equals `<SUBMITTED_SHA256>` (the approved 1.2.0 ZIP) before `trunk/` is touched. Block I has the same kind of stop, but against `<RELEASE_SHA256>`, the sha256 that its own Block E run recorded, never the 1.2.0 value;
- the irreversible commits isolated: Blocks H and I end by printing `svn status` and the `diff -r` result; `svn commit` and `svn cp` appear only in Blocks H2 and I2 (`rg -n 'svn (commit|ci|cp)' RELEASING-WPORG.md`);
- `<SLUG>` used for every post-submission URL, and a different assigned slug routed as a `review-fix-needed` round (text domain);
- every pds-6-1-dependent sentence (the pre-swap `placeholder-urls` failure, the bypass, the two packaging lines) inside Block E only, because pds-6-1 may edit only Block E: `rg -n -i -e 'pds-6-1' -e 'placeholder-urls' -e 'allow-placeholder' -e 'placeholder bypass' RELEASING-WPORG.md`, and every hit must lie within Block E's line range. The generic word "placeholder" (the placeholder list, "the slug is a placeholder") is not a hit;
- Block E's gates use the `rc=0; cmd > <LOGDIR>/x.log 2>&1 || rc=$?` shape, so a failing gate still prints its exit code under `set -e`, and `<LOGDIR>` is created first;
- Block A refuses a `<SVN_WC>` inside the monorepo and creates its parent directory.

**Pass 1:** the handoff's Acceptance Reasoning maps each item to a block and lines. **Pass 2:** re-read the runbook and confirm every mapping holds. A missing item, or a claim the file does not bear out, is a finding.

## Phase Po — Credential sweep (replaces the portability grep; this file is repo-specific by design)

`rg -n -i -e 'password' -e 'passwd' -e 'token' -e 'secret' RELEASING-WPORG.md; echo "SWEEP_DONE exit=$?"`. Every hit must be prose, such as "svn prompts for it". No command may carry `--password`, a credential value or an environment variable holding one. No personal email address or username appears except the readme's existing `Contributors` value, quoted as the thing to check. A wp.org address that the runbook cites from a handbook page (for example the plugins team's review address) is allowed, if its source is cited.

## Phase Q — Qualitative review

Read the whole runbook as the maker will, on a day weeks from now. Check that:

- each block can be run on its own, and its `Pass` line tells the maker unambiguously whether it worked;
- irreversible steps (the submission, the first SVN commit, a tag) are flagged as such, with a check immediately before them: the sha256 stop, `svn status` reviewed, and the working copy diffed against `build/section-editor-kit/`;
- the order is right: account, then Contributors, then packaging, then upload. Contributors must not be confirmed after the ZIP was built;
- block cross-references inside the runbook use letter plus name ("Block E (Pre-submission checklist)"), never a bare number;
- the review-loop block does not promise timings the handbook does not state;
- the reviewer notes are short, true and paste-ready;
- the prose follows the house style (plain sentences, bullets only for discrete items).

## Verdict

`pass` only when Phases S, P, C, A and Po have no blocking finding and Phase Q has no finding that would mislead the maker during an irreversible step. Otherwise `iterate` with each finding stated against a block and line. Write the evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md`, and write your process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
