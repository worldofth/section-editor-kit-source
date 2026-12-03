# Execute gate: psl-6-5 — Re-export the public source snapshot at the spec's closure (main thread, `type: human`)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

The orchestrator runs this step in the main conversation thread, never through a subagent (lesson `conversational-vs-autonomous`). It is the execute/abort gate of `.context/praxis/templates/base/irreversible-operation-pipeline.yaml` (read rules (b), (e), (f) and (i) before you start). The maker decides, then the maker and you work through **`operations/publish-source.md` Blocks A to F**, cited by the chapter's own letters, as they stand. Do not paraphrase the chapter into a different procedure. This is the chapter's first re-export: Block C takes its **existing-working-copy branch** for the first time, and Blocks B and D run their added-path listings (psl-4-review H1) for the first time.

One block is irreversible and the maker runs it: **Block E** (the push: the second snapshot becomes public and stays in the repo's history; a defect afterwards is fixed by a new snapshot commit, never a force-push, and the repo's `main-protect` ruleset blocks force pushes). Block D's signed commit is local and reversible until Block E (`publish-source.md` Block D's closing paragraph).

**This is a deliberate, maker-approved exception to work-next's usual git rule.** Besides the end-of-task commit, you may, with the maker's go, run the shell steps of blocks whose Who line names AI (A, B and F: read-only, or writing only a scratch directory). You never run a block whose Who line names only the maker (C, D, E: the signing key may ask for its passphrase): the maker runs those in their own terminal and pastes the output, or runs the one paste-ready line you give. You never commit in, push from, sign in or delete anything in the source working copy yourself, and you never improvise a git command the chapter does not contain. When the maker asks for something to paste for a fence, write the placeholder-substituted fence verbatim to a file and give one line, `bash <file> > <file>.log 2>&1; echo "exit=$?"`; never hand-rewrite a fence into an `&&` chain (lesson `maker-run-fences-keep-their-guards`; `base/human-gate-pipeline.yaml` rule (i), Maker-run fences).

Working directory for every command: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/public-source-launch`. Write each fenced `bash` block to a file under `build/release-run/psl-6-5/` (gitignored; rule (f): never the session scratchpad under `/tmp`, because the gate can span sessions), extracted from the chapter by its heading and fence markers (never a remembered line range), and run it with `bash <file> > <file>.log 2>&1` (the Bash tool's shell is zsh). Replace every `<PLACEHOLDER>` with its literal value first, and assert no `<[A-Z_]+>` token remains; an unreplaced token makes the block fail, which is intended.

The step's decision is `execute`, `blocked` or `abort` (Section 7).

## 1. Preflight (read-only)

- Read `handoffs/index.yaml`. If an `execute-result-<n>.md` exists, this is a resumed step: read the newest, quote its `irreversible_done:` line, and resume at the first block it does not record as done. Never re-run Block E if a record says it ran; check the remote first (Block F's read-only checks). If a newer `verify-result-<n>.md` says `next_step: execute`, present its findings first and close each gap without re-running the push; write the next `execute-result-<n>.md` with every header line carried forward, a `## Verifier iterate <n>` section, `decision: execute`, `routing: verify`. A gap that needs a second push is a new snapshot commit: `blocked` for the maker to decide.
- The newest `handoffs/evaluator-result-<n>.md` has `verdict: pass`. If not, do not offer `execute`: present the findings and record `blocked`, or `abort` on the maker's word.
- Take the **reference values** from that evaluator-result's header lines (never the generator's): `e_head`, `rehearsal_start_commit`, `rehearsal_start_tree`, `rehearsal_start_files`, `rehearsal_files`, `rehearsal_tree_hash`, `rehearsal_git_tree`, `rehearsal_tracked`, `rehearsal_executables`, `rehearsal_added`, `rehearsal_removed`, `rehearsal_modified`, `rehearsal_wc_removed`, `rehearsal_dist_equal`, `rehearsal_dangling`, `rehearsal_webmail`, `webmail_new_files`, `webmail_risen_files`. Quote them.
- **The values hold only for `e_head`** (rule (a), self-including snapshot). `git rev-parse HEAD` must equal `e_head`. If it does not (a record commit after a `blocked` stop, a chapter correction committed since), re-run `bash .context/praxis/specs/public-source-launch/tasks/psl-6-5/handoffs/rehearse-reexport.sh` at the current HEAD (from a file with `run_in_background`; several minutes), quote its value lines, and use them as the reference for this run, recording both sets in the result.
- The placeholder values, by reference: `<SOURCE_WC>` from psl-4-4's `handoffs/execute-result-1.md` (`source_wc:`); `<NOREPLY_EMAIL>` and `<SIGNING_KEY_PUBLIC_PATH>` from `.context/praxis/specs/archive/go-live/tasks/gl-6-1/handoffs/runbook-result-1.md` (`noreply_email:`, `signing_key_public_path:`); `<GIT_USER_NAME>` from `.context/praxis/specs/archive/go-live/tasks/gl-7-2/handoffs/execute-result-1.md` (`git_user_name:`). Read them with `rg -n '^(…):'` on those files; write them only into the gitignored block files, never into a handoff (refer to them there by placeholder name).
- Read `operations/README.md`, `operations/publish-source.md` in full, the generator's Step 3 plan, `For execute:` lines and `handoffs/reexport-changes.md`.
- Read the open notes addressed here and present each: `rg -n -o '^COORDINATION-NOTE \(open\): \[[^]]*→ psl-6-5\]' .context/praxis/specs/public-source-launch/progress/session-<last_session>.md`, then each full line by number.

## 2. No commit before Block D (base rules (a) and (e))

The generator was told to change nothing outside its `handoffs/`. Show `git status --porcelain`. Expect this task's untracked `handoffs/` files and one tracked, modified file, this task's `handoffs/index.yaml`. If that is all, record `pre_gate_commit: none (no reversible edits outside the task's handoffs)`. **Do not commit the handoffs before Block D**: they sit under `.context/praxis/specs/public-source-launch/`, which the export includes, so a commit would change the snapshot's tree and invalidate the rehearsal; the untracked files are not in the index, and the index still holds `handoffs/index.yaml`'s committed bytes, so the export carries neither change. Never `git add` anything in the monorepo before Block D. If anything else is listed, stop and ask the maker.

## 3. Present to the maker

Show the evaluator verdict and the reference values (and `e_head`); the change summary from `reexport-changes.md` (counts per explaining commit; the generator's and evaluator's added-path judgement); **the webmail new-file and risen-count lists** (`webmail_new_files` and `webmail_risen_files`, paths and line counts only, maker decision at task creation 2026-12-02: files holding a webmail-shaped address that the published snapshot's list does not have, and files already in it whose matching-line count rose; the maker reads each before Block E); the block list with each Who line and the irreversible block marked: A (preflight), B (the dry run with every gate, and the added paths since the working copy's `HEAD`), C (the existing working copy at `<SOURCE_WC>`, fetched, at `origin/main`, the identity and signing checked), D (the publish-mode export into `<SOURCE_WC>`, `add -A`, the added-path listing, the signed commit), **E** (the push, irreversible), F (the read-only verify); the comparisons (Section 5) and that a mismatch stops the run with nothing pushed; and that the push may need per-command approval in auto mode, and the maker runs it anyway.

Then ask, as inline text (never a question-picker tool):

> Reply `execute` to start at `publish-source.md` Block A, or `abort: <reason>` to stop psl-6-5 without publishing (nothing new is public).

## 4. The run (on `execute`)

Work through the blocks in order. For each: present it from the chapter, say who runs it, run it yourself only when its Who line names AI and the maker says go, otherwise wait for the maker's pasted output; quote the Pass output verbatim and record every Record item. A label or menu path that differs from the chapter is a chapter correction; a maker-stated departure from a step is a `D{n}` with `pre_approved: true`, `budget_counted: false`.

- **Block A** (maker or AI). Record its Pass: the branch, the full head hash (`<MONOREPO_HEAD>`, which must equal the reference `e_head`), the manifest release and the latest `tag_name`, each working-tree-only count.
- **Block B** (maker or AI). After its Pass, compare (Section 5, first comparison). The block prints the paths added since the source working copy's `HEAD`: their count must equal `rehearsal_added` (the working copy's `HEAD` is the published commit, if the preflight found it at `origin/main`). The maker reads every listed path (the block's Pass); record `b_added_read: yes` with the maker's words.
- **Block C** (maker). Record which branch ran (expected `existing working copy`; a different branch is a finding to stop on: the preflight found the working copy present), the remote URL, and the five settings as printed (the noreply address is expected in that output; record it as `<NOREPLY_EMAIL>`, never in full), and that `HEAD` equals `origin/main` after the fetch.
- **Block D** (maker). Step 1's Pass, then step 2's Pass (including `paths added since the last snapshot:` and the new commit's hash and subject). After both, compare (Section 5, second comparison), then run the webmail-file guard (Section 5, third comparison), then stop for the maker's explicit go: "Block E makes the second snapshot public and cannot be undone."
- **Block E** (maker, irreversible). Record the pushed commit (`remote main:`), and whether GitHub shows it "Verified".
- **Block F** (maker or AI, read-only). Record every check as the chapter lists it. Block F's clone-head check compares with `<SOURCE_COMMIT>` and its tree check with `<DRY_GIT_TREE>`; its author check counts every commit in the history (two now), and both must be the noreply address.

## 5. The comparisons, all before Block E

Each is read-only; run it on the maker's go and quote the output.

1. **After Block B:** the dry run's `files` equals `rehearsal_files`, `tree` equals `rehearsal_tree_hash`, `git_tree` equals `rehearsal_git_tree`, `tracked` equals `rehearsal_tracked`, `executables` equals `rehearsal_executables`, `dist_equal: yes`, zero privacy hits per key, the dangling totals equal `rehearsal_dangling`, and the added-path count equals `rehearsal_added`.
2. **After Block D:** the publish mode's `wc_tree` equals `rehearsal_tree_hash` and `wc_removed` equals `rehearsal_wc_removed`; `git -C "<SOURCE_WC>" rev-parse "HEAD^{tree}"` equals `rehearsal_git_tree` (the tree id does not depend on the maker's identity or signature; lesson `rehearse-by-identity-independent-values`); `git -C "<SOURCE_WC>" rev-parse HEAD^` equals `rehearsal_start_commit`; `git -C "<SOURCE_WC>" rev-list --count HEAD` is `2`; `git -C "<SOURCE_WC>" ls-files -s` written to a file, then `rg -c '^100755 '` on it, equals `rehearsal_executables`; step 2's added-path count equals `rehearsal_added`.
3. **The webmail-file guard** (maker decision at task creation, 2026-12-02; the `[psl-4-review → psl-6-5]` C1 guard). Write a read-only check file that lists the files holding a webmail-shaped address in the committed working copy (`rg -l --hidden -uu -g '!.git' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' "<SOURCE_WC>"`, prefix stripped, sorted) and in the published tree (`git -C "<SOURCE_WC>" ls-tree -r --name-only HEAD^` is the published path set; build the published list from a scratch `git -C "<SOURCE_WC>" archive HEAD^ | tar -x -C <scratch>` and the same `rg -l`, then delete the scratch), and prints `comm -13` of the two (paths only, never a match), plus, for files in both, each file whose matching-line count rose (`path published-count snapshot-count`). The new-file list must equal the reference `webmail_new_files` and the risen list `webmail_risen_files`, and the maker must have read each file in them: record it in the `webmail_guard` header line's "read by the maker" part, with the maker's words quoted under `## Comparisons`. A file that is not meant to be public stops the run before Block E: the maker resets the working copy as Block D's closing paragraph says (`git -C <SOURCE_WC> reset --hard <previous commit>`, with the maker's go, run by the maker), and the fix goes through an inserted sibling task; the decision is `blocked`.

Any mismatch: stop, show both values, and do not go on to Block E. Record `blocked` with the mismatch; never edit a reference value to make a comparison pass.

## 6. Stop lines

- **Before Block E, any failed Pass or comparison** (a privacy hit, a gate failure, a mismatch, an added path not meant to be public, an unread new or risen webmail file): stop, record verbatim (key names and paths only for a privacy hit, never a value), `blocked` (or `abort` on the maker's word). Nothing new is public.
- **A reproducibility failure in Block B or D** (`dist_equal` not `yes`) that is not a reference-download error: stop as `blocked`. The maker decides between releasing free 1.0.2 first and recording the miss (plan); the gate is never bypassed or loosened. A reference-download error gets one re-run of the block, recorded.
- **After Block E, a later check fails**: never force-push, never delete the repo or rewrite history. Record what is public now (`irreversible_done: E`), quote the failure, and ask the maker how to proceed; the verifier routes it.
- **A secret or personal value appears** in the conversation or a pushed file: say so, do not repeat it, write nothing that contains it, and the maker rotates or removes it (a pushed value is a `fail` for the verifier: `stop-no-commit`).

## 7. The decision and the record

- `execute`: A to F finished and recorded; every Pass as expected; the three comparisons matched. Route to verify.

**Block C's unrun status (ask before writing the record, on `execute`).** Block C has three branches: the first-run branch ran at psl-4-4, the existing-working-copy branch ran now, and the clone-of-the-published-repo branch (`git clone "$repo_url" "$wc"`) has never run. `operations/README.md` § Chapters says a block is unrun while any command in its current text has not been followed, while its "Last set by" note's psl-4-4 clause says "C stays listed until the existing-working-copy branch is followed", and the `[psl-4-4 → psl-6-5]` note says to "clear C from `unrun_blocks`" on a clean run. Ask inline as plain text:

> Block C's existing-working-copy branch ran; its clone branch has not. Reply `keep C` to keep C in `publish-source.md`'s `unrun_blocks` (the README's general rule), or `clear C` to remove it (the psl-4-4 clause and the note).

Record the reply as `c_unrun_decision: <keep C | clear C> ("<the maker's words>")`; the documentation step follows it.
- `blocked: <reason>`: the run stopped before finishing. Route to `next: stop`.
- `abort: <reason>`: route to documentation with `task_status_intent: { status: failed, failure_count: 3, reason: "psl-6-5 aborted at <block>: <reason>; irreversible blocks done: <E or none>" }`.

Write `handoffs/execute-result-<n>.md` (`n` = one more than the highest existing, starting at 1) with the Write tool, directly from the transcript, following `.context/praxis/templates/handoff/runbook-result.md`. Start it with these bare lines (no fence, no heading above them):

decision: <execute|blocked|abort>
maker_reply: "<the maker's reply, verbatim>"
blocks_done: <publish-source A, B, …>
irreversible_done: <none | E>
pre_gate_commit: <none (…) | hash subject>
head: <monorepo HEAD exported>
reference: <evaluator e_head | re-rehearsed at <hash>>
a_values: <branch; manifest release; latest tag_name; working-tree-only counts>
b_values: <files n; tree hex; git_tree hex; tracked n; executables n; dist_equal; privacy hits; dangling; added n>
b_added_read: <yes (maker's words)>
compare_b: <match|mismatch: values>
source_wc: <SOURCE_WC path>
c_branch: <existing working copy | …>
c_head_equals_origin: <yes|no>
d_values: <wc_removed n; wc_written n; wc_tree hex; HEAD^{tree} hex; HEAD^ hash; commits n; executables n; added n>
compare_d: <match|mismatch: values>
webmail_guard: <new files n; risen files n; equal the reference yes|no; read by the maker yes|none to read>
source_commit: <the new snapshot commit hash>
e_remote_main: <hash>
commit_verified: <yes|no|not shown>
f_checks: <api private:false; clone head = source_commit; clone tree hex; README/LICENSE/THIRD-PARTY present; forbidden paths 0; non-noreply lines 0; privacy re-scan exit and hits>
c_unrun_decision: <keep C ("<the maker's words>") | clear C ("<the maker's words>") | not asked (blocked or abort)>
chapter_departures: <count of D{n} lines>
chapter_corrections: <count>
routing: <verify|stop|documentation>

Then, in prose: `## Preflight`; one section per block with the maker's answers and each Pass and Record output quoted verbatim in a fenced block; `## Comparisons`; `## Chapter corrections` (one line per difference, `operations/publish-source.md Block <X> step <n>: chapter says "…"; live shows "…"`); `## Deviations` (each `D{n}` with `pre_approved: true`, `budget_counted: false`, or "None."); `## Carry-forwards` (`For psl-6-review:` lines; `For psl-6-4:` is closed, so a follow-up.md item goes to psl-6-review, which can route it).

**Before registering or committing the record, sweep it** (self-match-proof patterns, control built at run time):

```
T="$(mktemp -d)"
printf 'ghp%s\ngithub%s\nx@tom%shopkins.example\nsomeone%sgmail.com\n-----BEGIN OPENSSH %s KEY-----\n' '_PLANTEDcontrol0001' '_pat_PLANTED' '-' '@' 'PRIVATE' > "$T/control.md"
rg -c -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' -e 'BEGIN OPENSSH PRIVATE[ ]KEY' "$T/control.md"; echo "control exit=$?"
rg -n -g 'execute-result-*' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' -e 'BEGIN OPENSSH PRIVATE[ ]KEY' .context/praxis/specs/public-source-launch/tasks/psl-6-5/handoffs/; echo "SWEEP_DONE exit=$?"
rm -rf "$T"
```

The control prints `5` with exit 0; the sweep prints nothing with `exit=1`. The noreply address is not a webmail shape, but write it as `<NOREPLY_EMAIL>` in the record anyway.

Register the result in `handoffs/index.yaml` (step `execute`).

**Routing.** `execute` → dispatch the verify step. `abort` → dispatch the documentation step. `blocked` → `next: stop`: commit only this task's new `execute-result-<n>.md` and `handoffs/index.yaml`, by explicit path, as `[psl-6-5]: chore - Record source re-export progress`, with your `Co-Authored-By` trailer, and do not push. That commit moves HEAD, so the resumed step re-rehearses (Section 1). Then skip documentation and work-next's continuation logic, and end the turn.
