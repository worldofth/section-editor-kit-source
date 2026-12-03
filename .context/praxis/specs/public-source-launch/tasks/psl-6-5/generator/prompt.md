# Generator: psl-6-5 — Prepare and rehearse the closure re-export of the public source snapshot

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator preparing this spec's closure re-export: the second commit on the public source repo `worldofth/section-editor-kit-source`, carrying the spec's Phase 1 to 6 records (spec D15; plan P7). You make only the **reversible** part: a single-call **rehearsal** that runs the whole re-export against a scratch clone of the published repo and prints the values the maker's real run must reproduce, plus an explanation of every path the new snapshot adds, removes or changes. You commit nothing outside scratch and push nothing. The irreversible part runs later in the main-thread `execute` gate: the maker follows `operations/publish-source.md` Blocks A to F, whose Block E (the push) cannot be undone.

This task is built on `.context/praxis/templates/base/irreversible-operation-pipeline.yaml`. Read its header rules (a), (b), (d) and (e) before you start: rule (a)'s self-including-snapshot case and rule (d)'s "Repeat release on an existing target" bullet are the heart of this task. Your generator template is `.context/praxis/templates/generator/node-build-script.md`; read its "Export / Snapshot Extraction Shape" (especially "New paths need a baseline") and "What You Do NOT Do" sections. You write no Node script (psl-4-1 and psl-4-2 built `scripts/export-source.mjs`). The worked provenance is psl-4-4, the first push: `tasks/psl-4-4/handoffs/rehearse-publish.sh` (the fence shape you follow), its generator, evaluator, execute and verify results.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`; this task's folder is `.context/praxis/specs/public-source-launch/tasks/psl-6-5/`.

## Boundaries

- **Git (lesson `agent-git-discipline`, fenced rehearsal exception).** Against the monorepo, the nested repos and the maker's source working copy (`/data/projects/section-editor-kit-source`), read-only git only (`status`, `ls-files`, `log`, `rev-parse`, `diff`, `ls-tree`, `cat-file`). Do NOT run `git commit`, `add`, `stash`, `rebase`, `merge`, `checkout`, `restore`, `fetch` or `pull` there, and never run any git command that writes inside the maker's source working copy. Write-capable git (`clone`, `config`, `add`, `commit`) runs ONLY inside a `mktemp -d` directory asserted outside `/data/projects/wp-component-editor` with `realpath`, with `git -C <scratch>/…` on every call and `--show-toplevel` asserted equal to the scratch clone's `realpath` before any `add` or `commit`. Delete the scratch directory afterwards. Record `git rev-parse HEAD` at your start and your end; they must be equal.
- **GitHub is read-only to you.** Anonymous reads only: `GIT_TERMINAL_PROMPT=0 git clone https://github.com/worldofth/section-editor-kit-source.git` into scratch, `git ls-remote` of that URL, the public API (`https://api.github.com/repos/worldofth/section-editor-kit-source`, fewer than ten requests), and the release asset the export downloads. No push, no `gh`, no token.
- **Never use the maker's identity or signing key.** The rehearsal commits with a throwaway local identity and signing off; git's tree id depends on neither (lesson `rehearse-by-identity-independent-values`). Never read `~/.ssh`, the root `.env` or `site/.env` (the export reads its values in process).
- **The maker's account address is never read or written.** It is public by the maker's decision in 9 archived records of the first snapshot (psl-4-review C1, option 1), and it is not in `EXPORT_PRIVACY_VALUES`. The guard below compares file paths only.
- **Files you may change:** none outside this task's `handoffs/`. If the rehearsal shows that the script, the manifest, the README or a chapter must change before the push (a gate failure, a new path that is not meant to be public, a stale README dangling-link sentence, a chapter fence that cannot run), stop and write it up as a `decision: needed` paragraph at the top of your result, with the maker's options: the fix belongs to an inserted sibling task, not to this one. A chapter difference the run can follow (a label, a count) is a `For execute:` line.

## Read first

- `/data/projects/wp-component-editor/operations/README.md` (the block contract) and `/data/projects/wp-component-editor/operations/publish-source.md` in full, including `## Reference: Re-export`. **Blocks B, C (its existing-working-copy branch) and D are your interface contract**: the rehearsal runs the same commands, including Block B's and Block D step 2's added-path listings (psl-4-review H1).
- The predecessor records (lesson `handoff-runtime-read`): psl-4-4's newest generator-, evaluator-, execute- and verify-result (the first snapshot's values: commit `b036539528e4ecc9933be7c71c31263fa5fa4be5`, tree `a1efd7630436733c7617ae040e092fc11f6536bd`, 18442 files, 10 executables, exported from monorepo `4b7104c3`; confirm each from the records); psl-4-review's review-fix result (H1's Block B and D changes); psl-6-4's documentation result (the last record commit before this task). Quote each Deviations section that touches the export or the chapter, and say how it changes the rehearsal.
- The open notes addressed here: find `last_session` in `progress/index.yaml`, then `rg -n -o '^COORDINATION-NOTE \(open\): \[[^]]*→ psl-6-5\]' .context/praxis/specs/public-source-launch/progress/session-<last_session>.md`, and read each full line by its number. At authoring there were three: `[psl-4-4 → psl-6-5]` (Block C's existing-working-copy branch and the repeat-run checks), `[psl-4-4 → psl-6-5]` (`rehearse-publish.sh` against Block D drift) and `[psl-4-review → psl-6-5]` (the C1 guard, decided below).
- `scripts/export-source.mjs`'s header (the CLI, the dry run, the publish mode, the `--privacy-scan` directory mode, every printed `key: value` line, the exit codes), `scripts/export-source.manifest.yaml`'s `reproducibility:` block, and `.context/praxis/config/commands.json` → `notes["export-source"]` (read with `jq`).

## Step 0: The tree is publishable

Read-only: `git diff --cached --quiet` exits 0 in the monorepo, `docs-site` and `marketing-site`; record `git status --porcelain --untracked-files=no` as found (this task's tracked `handoffs/index.yaml` is expected modified: work-next appends to it, and its working-tree bytes never reach the stage, which reads the index); `git rev-parse HEAD` recorded. Each nested repo is on `main` = `origin/main` with nothing unpushed (`git -C <site> log --oneline origin/main..main` empty; the export reads the nested indexes, and a site commit the live site does not carry would publish source the site does not serve: record it as found and say so).

**The drift diff** (`[psl-4-4 → psl-6-5]`, psl-4-review disposition: "Its task creation diffs the rehearsal script against Block D's current text before rehearsing"). Compare `tasks/psl-4-4/handoffs/rehearse-publish.sh`'s Steps 2 to 5 (Step 2 = Block C's first-run branch, Steps 3 and 4 = Block D steps 1 and 2, Step 5 = idempotence; the old script has no Block B step) with `publish-source.md` Blocks C and D as they are now, command by command, and record a table `chapter line | rehearsal line | difference | expected?`. Block B's added-path listing (psl-4-review H1) has no counterpart in the old script: list it as new, with Block D step 2's listing, which the old script also predates. Expected differences are the identity and signing lines and the first-run `git init` versus a clone. Your new script must follow the chapter's current commands; any other difference is a finding you record.

**The dry run.** Run `npm run export:source -- --dry-run > <scratch>/dry.log 2>&1; echo "exit=$?"` from a script file started with the Bash tool's `run_in_background` (hazard 14; several minutes: `npm ci` and a build in a clone; the `export-source` validation). Record every `key: value` line: exit 0, no warning other than the dirty-tree `WARNING: … not from a clean commit` line naming only this task's tracked `handoffs/index.yaml`, zero privacy hits per key, ignore parity all as expected, `dist_equal: yes`. **Two failure cases with fixed handling:** (1) a failure of the reference download (psl-4-3's first gate run failed closed on "the reference download answered HTTP 618", and its retry passed): re-run once and record both runs; (2) `dist_equal` other than `yes`, or a reproducibility failure naming a `dist/` difference: do not retry and do not look for a bypass. Run `git log --oneline f3e071fb..HEAD -- src/ packages/ vite.config.ts vite-plugins/ build-profiles/ package.json package-lock.json 'tsconfig*.json' index.html .ignore .gitignore` (the free build's inputs since 1.0.1; check the list against `scripts/export-source.mjs`'s header and the reproducibility gate's code and add any input they name; at authoring the newest was `0755e0de [psl-4-2c]`, an ancestor of psl-4-4's exported head `4b7104c3`, so it predates psl-4-4's passing export) and write `decision: needed` with the maker's two options from the plan: release free 1.0.2 first and point the manifest's `reproducibility` keys at it, or record the miss.

## Step 1: The rehearsal, `handoffs/rehearse-reexport.sh`

One bash script, run as a single call (`bash .context/praxis/specs/public-source-launch/tasks/psl-6-5/handoffs/rehearse-reexport.sh > <scratch>/rehearse.log 2>&1; echo "exit=$?"`, started from a file with `run_in_background`), that performs `publish-source.md` Blocks C and D the way a re-export runs them, against a scratch clone of the published repo. Copy `rehearse-publish.sh`'s structure and helpers (its `count_matches` and `val` functions, its trap, its realpath fence) and write it in the chapter's block contract: `set -euo pipefail`, an absolute `cd /data/projects/wp-component-editor`, hard stops as `if …; then echo "…"; exit 1; fi` (never `a && b` or a bare `! cmd`), no pipeline ending in an early-exit reader (write output to a file, then read it; hazard 12, lesson `pipefail-early-exit-reader`), and a `trap` that deletes the scratch directory on exit. Say in the header which input state the values hold for and that any monorepo commit after the rehearsal changes the snapshot (rule (a)).

It must:

1. Create `scratch="$(mktemp -d)"` and stop unless `realpath "$scratch"` is outside `/data/projects/wp-component-editor`. Record the monorepo HEAD.
2. **The published start state** (rule (d), repeat release). `GIT_TERMINAL_PROMPT=0 git clone -q https://github.com/worldofth/section-editor-kit-source.git "$scratch/wc"`. Record and assert: `git -C "$scratch/wc" rev-parse HEAD` equals the newest snapshot commit psl-4-4 recorded (`b0365395…` at authoring; if the remote has moved, stop: the record and the remote disagree); `rev-parse 'HEAD^{tree}'` equals its recorded tree (`a1efd763…`); `ls-files | wc -l` (the start file count, 18442 at authoring); `rev-list --count HEAD` (1). Print `rehearsal_start_commit`, `rehearsal_start_tree`, `rehearsal_start_files`. LOCAL config only in the clone: `user.name "SEK export rehearsal"`, `user.email "rehearsal@example.invalid"`, `commit.gpgsign false`; never `--global`. Assert `--show-toplevel` equals `realpath "$scratch/wc"`. Print `rehearsal_target_branch: clone of the published repo (scratch); the real run takes Block C's existing-working-copy branch` (rule (d): record which target-setup branch ran, and why it differs from the real run's).
3. **The webmail-file baseline** (maker decision at task creation, 2026-12-02; the `[psl-4-review → psl-6-5]` C1 guard). Before the export touches the clone: `rg -l --hidden -uu -g '!.git' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' "$scratch/wc" > "$scratch/webmail-published.raw" || true`, then strip the `"$scratch/wc/"` prefix and `LC_ALL=C sort -u` into `webmail-published.txt` (paths only). Print its count (psl-4-review found 16 files in the published clone, 7 third-party and 9 the maker's accepted records; record as found), and write each file's matching-line count to `webmail-published-counts.txt` (`path count`). Never print a match, only paths and counts.
4. **Block D step 1, the publish mode**: `npm run export:source -- "$scratch/wc"` to a log. It re-runs every gate and syncs the stage into the clone. Apply Step 0's two failure cases (one retry on a reference-download failure; a `dist/` failure stops the script with exit 1 and a line naming it). Record every `key: value` line; require `wc_tree` equal to `tree`, `files` equal to `tracked`, `dist_equal: yes`, `unclassified: 0`, every privacy key `=0`, ignore parity all as expected, and the reference ZIP's sha256 equal to the manifest's.
5. **The changes, before the commit.** `git -c core.excludesFile=/dev/null -C "$scratch/wc" add -A`; the `--ignored` status (to a file) holds no `!!` line; then `git -C "$scratch/wc" diff --cached --no-renames --name-status > "$scratch/changes.txt"` and count `A`, `D` and `M` lines (`added`, `removed`, `modified`; mode-only changes are `M`). Assert `start_files + added - removed` equals the export's `tracked`, `removed` equals the export's `wc_removed`, and the export's `wc_written` equals `added + modified` (`syncWorkingCopy` in `scripts/export-source.mjs` writes a file when it is absent, its bytes differ or its executable bit differs, which is exactly git's `A` plus `M`; confirm that reading of the code before relying on it, and say so in the script's header). Print `rehearsal_written_check: equal`. Print the whole `changes.txt` between `--- changes begin` and `--- changes end` lines.
6. **The webmail-file guard.** Over the staged clone, the same `rg -l --hidden -uu` sweep into `webmail-snapshot.txt` (prefix stripped, sorted). `LC_ALL=C comm -13 webmail-published.txt webmail-snapshot.txt > webmail-new.txt` (files in the new snapshot holding a webmail shape that the published snapshot's list does not have). For each new file, print its path and its number of matching lines (`{ rg -c … <file> || true; }`), nothing else: the maker's decision was paths only, so no match, local part or domain is printed. For each file in both lists, compare its matching-line count in the published clone (read before the export, step 3: record `path count` pairs to `webmail-published-counts.txt`) with the staged one, and print `path published-count snapshot-count` for every file whose count rose (still address-free). Print `rehearsal_webmail: published <n>; snapshot <m>; new <k>; risen <r>`. Do not stop on `k > 0` or `r > 0`: the execute gate stops on them until the maker has read each listed file (Step 3).
7. **The commit and the chain.** Assert `--show-toplevel` again; `git -C "$scratch/wc" commit -q -m "Snapshot (rehearsal)"`; assert `rev-parse 'HEAD^{tree}'` equals the export's `git_tree`, `rev-parse HEAD^` equals the start commit, `rev-list --count HEAD` equals 2, the `100755` count in `ls-files -s` (to a file) equals the export's `executables`, and the status is empty afterwards.
8. **Idempotence.** Run the publish mode a second time into the committed clone: `wc_removed: 0`, `wc_tree` unchanged, status empty, the `ls-files` list unchanged (apply the same retry rule).
9. **Absence and presence** over the committed clone, each output to a file and then counted (copy `rehearse-publish.sh` Step 6's lists): none of `pro/`, `operations/`, `.context/jobs/`, `.frameworks/jobs/`, `.claude/skills/jobs/`, `plans/jobs/`, `site/web/app/plugins/section-editor-kit-pro/`, `docker/premium-site/`, `scripts/export-source.mjs`, `release-source/`, and no `.env` other than tracked `*.example` files; `README.md`, `LICENSE`, `THIRD-PARTY.md`, `docs-site/package.json`, `marketing-site/package.json` present. **This spec's records** (acceptance criterion "The closure re-export ran and carries this spec's records", judged on the Phase 1 to 6 records by P7): `.context/praxis/specs/public-source-launch/follow-up.md`, `.context/praxis/specs/public-source-launch/tasks/psl-6-4/handoffs/documentation-result-1.md` (or its newest iteration), psl-6-4's progress session (from `progress/index.yaml`), and `.context/praxis/specs/public-source-launch/reviews/phase-5-review.md` are present; this task's own result files (`tasks/psl-6-5/handoffs/generator-result-*.md` and later) are absent by design (untracked until the end-of-task commit; P7), except an `execute-result-<n>.md` (with its `handoffs/index.yaml` entry) that a recorded `blocked` stop committed before a resumed run re-rehearses: such a file is present by the execute step's own routing, and the script lists it by name instead of failing (check the committed set with `git ls-files .context/praxis/specs/public-source-launch/tasks/psl-6-5/handoffs/` at the rehearsal head).
10. Print these lines last, one each, exactly in this form (the evaluator and the execute gate grep them):

```
rehearsal_head: <monorepo HEAD the rehearsal exported>
rehearsal_start_commit: <hash>
rehearsal_start_tree: <hex>
rehearsal_start_files: <n>
rehearsal_files: <n>
rehearsal_tree_hash: <hex>
rehearsal_git_tree: <hex>
rehearsal_tracked: <n>
rehearsal_executables: <n>
rehearsal_added: <n>
rehearsal_removed: <n>
rehearsal_modified: <n>
rehearsal_wc_removed: <n>
rehearsal_wc_written: <n>
rehearsal_written_check: equal
rehearsal_commits_after: 2
rehearsal_dist_equal: yes
rehearsal_privacy: <key=hits, …>
rehearsal_ignore_parity: <probes n; all as expected>
rehearsal_dangling: <targets n; refs n>
rehearsal_webmail: <published n; snapshot m; new k; risen r>
rehearsal_target_branch: clone of the published repo (scratch); the real run takes Block C's existing-working-copy branch
rehearsal_idempotent: yes
```

Every value except `rehearsal_head` and `rehearsal_start_commit` is identity-independent (rule (a)): tree ids, content hashes and counts. `rehearsal_start_commit` is the published commit, which does not depend on who rehearses.

Run it once yourself after Step 0 and record its full output. Rule (d)'s checks, mapped: tracked-set and ignore parity (step 5 and the export's own gate); the scratch-clean assertion (steps 7 and 8); the repeat-release checks (steps 2, 5 and 7: the start tree, `start + added - removed = files`, `removed = wc_removed`, two commits); two-artefact content parity does not apply (one artefact, the repo tree; no release asset is published), say so.

## Step 2: Explain every change, commit by commit (rule (a), self-including snapshot)

From the rehearsal's `changes.txt`, write `handoffs/reexport-changes.md` with the Write tool: every `A`, `D` and `M` path, grouped by the commit that explains it. For a monorepo path, `git log --format='%h %s' 4b7104c3..<rehearsal_head> -- <path>` (4b7104c3 is the monorepo head the first snapshot exported; confirm it from psl-4-4's execute record). For a `docs-site/` or `marketing-site/` path, the nested repo's own log over the commits since the first snapshot (`git -C <site> log --format='%h %ci %s' --since=<the first snapshot's date> -- <path relative to the site>`). A derived file (`README.md` from `release-source/README.md`, `LICENSE`, `.gitignore`, `.claude/CLAUDE.md`, `.frameworks/README.md`, `.context/praxis/specs/completed.yaml`) is explained by its source's log. Give per-commit counts and list every path. **Read every added path** (the chapter's rule: "A path that is not meant to be public stops the run"): name any path that looks private, Pro-only, personal or a by-product, and write it up as `decision: needed`. A path no commit explains is a finding (`decision: needed`). Record the totals as `explained: <n> of <added + removed + modified>`.

Also check the README's dangling-link sentence (`## Reference: Re-export`: "when they have moved far from the numbers in `release-source/README.md` ("about 2,000 references to 37 excluded paths"), update that sentence and commit it first"): quote the README's current sentence, the rehearsal's `rehearsal_dangling`, and say whether it still holds; if not, `decision: needed`.

## Step 3: The plan for the gate

Write, in your result, the facts the execute step needs, each from its record (never retyped from memory): `<SOURCE_WC>` from psl-4-4's execute record (`source_wc:`; `/data/projects/section-editor-kit-source` at authoring); `<NOREPLY_EMAIL>` and `<SIGNING_KEY_PUBLIC_PATH>` by reference to `.context/praxis/specs/archive/go-live/tasks/gl-6-1/handoffs/runbook-result-1.md` (`noreply_email:`, `signing_key_public_path:`) and `<GIT_USER_NAME>` to `.context/praxis/specs/archive/go-live/tasks/gl-7-2/handoffs/execute-result-1.md` (`git_user_name:`) (name the file and key, never copy the values); the working copy's state as found, read-only (`git -C /data/projects/section-editor-kit-source rev-parse HEAD`, `status --porcelain --untracked-files=all` counted, `remote get-url origin`); the order (Blocks A to F); which block is irreversible (E, the push; D's signed commit is local and reversible until E); the comparisons the gate makes (after B, after D, and the webmail-file guard before E); `rehearsal_webmail`'s new-file list for the maker to read; and every `For execute:` line.

## Lessons to apply

The task's `lessons` array is `[rehearse-by-identity-independent-values, agent-git-discipline, runbook-corrections-follow-the-record, live-checks-read-served-bytes]`. Read each detail file. In this task: every rehearsal value is a tree id, content hash or count, valid only for `rehearsal_head`, and the differences from the published snapshot are explained commit by commit (the self-including-snapshot facet); write-capable git runs only inside the asserted scratch clone, and the maker's working copy is read-only to you; GitHub's state is read as served, never predicted (the start commit and tree are asserted against the recorded values, and a mismatch stops); the execute and documentation steps apply the rest (the chapter's corrections from the record).

## Validations

The task's `validations` array is `[export-source, check-prefix]`: Step 0's dry run (exit 0), and `npm run check:prefix; echo "exit=$?"` (`clean: 0 hits`; the documentation step later edits `operations/publish-source.md`, which the sweep reads). Finish with `git status --porcelain` (only this task's `handoffs/`), both nested repos clean, `git -C /data/projects/section-editor-kit-source status --porcelain --untracked-files=all` empty and its HEAD unchanged, and `git rev-parse HEAD` equal to your start.

## Output

Write `handoffs/generator-result-<n>.md` with the Write tool, following `.context/praxis/templates/handoff/generator-result.md`. Open it with any `decision: needed` paragraph, then these bare header lines (no fence):

dry_run_exit: <n>
dry_run_attempts: <1 | 2 (first: <reason>)>
rehearsal_head: <hash>
rehearsal_start_commit: <hash>
rehearsal_start_tree: <hex>
rehearsal_start_files: <n>
rehearsal_files: <n>
rehearsal_tree_hash: <hex>
rehearsal_git_tree: <hex>
rehearsal_tracked: <n>
rehearsal_executables: <n>
rehearsal_added: <n>
rehearsal_removed: <n>
rehearsal_modified: <n>
rehearsal_wc_removed: <n>
rehearsal_wc_written: <n>
rehearsal_written_check: <…>
rehearsal_commits_after: <n>
rehearsal_dist_equal: <yes|no>
rehearsal_privacy: <…>
rehearsal_ignore_parity: <…>
rehearsal_dangling: <…>
rehearsal_webmail: <…>
rehearsal_target_branch: <…>
rehearsal_idempotent: <yes|no>
explained: <n of m>
head_start: <hash>
head_end: <hash>

Then: predecessor Deviations quoted with their effect; the inbound notes; Step 0's outputs and the drift table; the rehearsal script's path and its full output (the changes list may be cited from `reexport-changes.md` instead of repeated); the rule (d) mapping; the webmail new-file and risen-count lists (paths and line counts only); the Step 2 summary and the README sentence check; the Step 3 plan; `For execute:` lines; `For psl-6-review:` lines; a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`), or "None."; and `next_step: evaluator`.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
