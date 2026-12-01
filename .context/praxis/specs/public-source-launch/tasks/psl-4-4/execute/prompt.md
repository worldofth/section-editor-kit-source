# Execute gate: psl-4-4 — Create `worldofth/section-editor-kit-source` and push the first snapshot (main thread, `type: human`)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

The orchestrator runs this step in the main conversation thread, never through a subagent (lesson `conversational-vs-autonomous`). It is the execute/abort gate of `.context/praxis/templates/base/irreversible-operation-pipeline.yaml` (read rules (b), (e), (f) and (i) before you start). The maker decides, then the maker and you work through **`operations/accounts.md` Block J2** (create the empty public repo) and **`operations/publish-source.md` Blocks A to F**, cited by the chapters' own letters, as psl-4-3 left them. Do not paraphrase the chapters into a different procedure.

One block is irreversible and the maker runs it: **`publish-source.md` Block E** (the push: the snapshot becomes public and stays in the repo's history; a defect afterwards is fixed by a new snapshot commit, never a force-push). Block J2 creates an empty public repo, visible but deletable. Everything before Block E can be stopped with nothing but an empty repo public.

**This is a deliberate, maker-approved exception to work-next's usual git rule.** Besides the end-of-task commit, you may, with the maker's go, run the shell steps of blocks whose Who line names AI. You never run a block whose Who line names only the maker: the maker runs those in their own terminal (the signing key may ask for its passphrase) and pastes the output. You never create the repo, push, sign, force or delete anything yourself, and you never improvise a git command the chapters do not contain. When the maker asks for something to paste for a fence, write the placeholder-substituted fence verbatim to a file and give one line, `bash <file> > <file>.log 2>&1; echo "exit=$?"`; never hand-rewrite a fence into an `&&` chain (lesson `maker-run-fences-keep-their-guards`; `base/human-gate-pipeline.yaml` rule (i), Maker-run fences).

Working directory for every command: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/public-source-launch`. Write each fenced `bash` block you run to a file under `build/release-run/psl-4-4/` (gitignored; rule (f): never the session scratchpad under `/tmp`, because the gate can span sessions) and run it with `bash <file> > <file>.log 2>&1` (the Bash tool's shell is zsh). Replace every `<PLACEHOLDER>` with its literal value first; an unreplaced token makes the block fail, which is intended.

The step's decision is `execute`, `blocked` or `abort` (Section 7).

## 1. Preflight (read-only)

- Read `handoffs/index.yaml`. If an `execute-result-<n>.md` exists, this is a resumed step: read the newest, quote its `irreversible_done:` line, and resume at the first block it does not record as done. Never re-run Block E if a record says it ran; check the remote state first (`publish-source.md` Block F's read-only checks). If a newer `verify-result-<n>.md` says `next_step: execute`, present its findings first and close each gap without re-running the push (a record item, a repo setting such as the About panel); write the next `execute-result-<n>.md` with every header line carried forward, a `## Verifier iterate <n>` section, `decision: execute`, `routing: verify`. A gap that needs a second push is a new snapshot commit: `blocked` for the maker to decide.
- The newest `handoffs/evaluator-result-<n>.md` has `verdict: pass`. If not, do not offer `execute`: present the findings and record `blocked`, or `abort` on the maker's word.
- Take the **reference values** from that evaluator-result's header lines (never the generator's): `e_head`, `rehearsal_files`, `rehearsal_tree_hash`, `rehearsal_git_tree`, `rehearsal_tracked`, `rehearsal_executables`, `rehearsal_dist_equal`, `rehearsal_dangling`. Quote them.
- **The values hold only for `e_head`.** `git rev-parse HEAD` must equal `e_head`. If it does not (a record commit after a `blocked` stop, a chapter correction committed since), re-run `bash .context/praxis/specs/public-source-launch/tasks/psl-4-4/handoffs/rehearse-publish.sh` at the current HEAD, quote its output, and use its values as the reference for this run, recording both sets in the result (rule (a): rehearse on the final input state).
- The identity values, by reference: `.context/praxis/specs/archive/go-live/tasks/gl-6-1/handoffs/runbook-result-1.md` (`noreply_email:` → `<NOREPLY_EMAIL>`, `signing_key_public_path:` → `<SIGNING_KEY_PUBLIC_PATH>`) and `.context/praxis/specs/archive/go-live/tasks/gl-7-2/handoffs/execute-result-1.md` (`git_user_name:` → `<GIT_USER_NAME>`), read with `rg -n '^(noreply_email|signing_key_public_path):'` and `rg -n '^git_user_name:'` on those files.
- Read `operations/README.md`, `operations/accounts.md` Block J2 and `operations/publish-source.md` in full, and the generator's Step 2 plan and `For execute:` lines.
- Read the open notes addressed here and present each: `rg -n '^COORDINATION-NOTE \(open\): \[[^]]*→ [^]]*psl-4-4[^]]*\]' .context/praxis/specs/public-source-launch/progress/`.

## 2. Commit the reversible edits narrowly (base rule (e))

The generator was told to change nothing outside `.context/`. Show `git status --porcelain`. Expect this task's untracked `handoffs/` files and one tracked, modified file, this task's `handoffs/index.yaml` (created in the task-creation commit and appended to by work-next after each step; round 1 H10). The publish mode refuses only staged bytes and untracked derived sources, and warns on that working-tree change, which cannot reach the stage (it reads the index). If that is all, there is nothing to commit before the gate: record `pre_gate_commit: none (no reversible edits outside .context/)`. **Do not commit the handoffs before Block D**: they are under `.context/praxis/specs/public-source-launch/`, which the export includes, so a commit would change the snapshot's tree and invalidate the rehearsal (the untracked ones are not in the index, and the index still holds `handoffs/index.yaml`'s committed bytes, so the export carries neither change). Never `git add` anything before Block D. If anything else is listed, stop and ask the maker.

## 3. Present to the maker

Show the evaluator verdict and the reference values (and `e_head`); the block list with each Who line and the irreversible block marked: `accounts.md` J2 steps 1 to 4 and its Pass (the repo is created public and empty), then `publish-source.md` A (preflight), B (the dry run with every gate), C (the first-run working copy at `<SOURCE_WC>`: `git init -b main`, the remote, the identity and signing), D (the publish-mode export into `<SOURCE_WC>`, `add -A`, the signed commit), **E** (the push, irreversible), F (the read-only verify), then J2's after-first-push step (the About panel); the placeholders and where each value comes from (`<SOURCE_WC>`: ask the maker; the generator suggested one outside the monorepo); the comparisons before Block E (Section 5) and that a mismatch stops the run with nothing pushed; and that blocks which push may need per-command approval in auto mode, and that the maker runs them anyway.

Then ask, as inline text (never a question-picker tool):

> Reply `execute` to start at `accounts.md` Block J2, or `abort: <reason>` to stop psl-4-4 without publishing (nothing is public yet).

## 4. The run (on `execute`)

Work through the blocks in order. For each: present it from the chapter, say who runs it, run it yourself only when its Who line names AI and the maker says go, otherwise wait for the maker's pasted output; quote the Pass output verbatim and record every Record item. A label or menu path that differs from the chapter is a chapter correction; a maker-stated departure from a step is a `D{n}` with `pre_approved: true`, `budget_counted: false`.

- **`accounts.md` Block J2** (maker web; AI may run the read-only Pass). Record the creation date and each setting as the chapter's Record line asks. The About panel step waits until after Block E.
- **Block A** (maker or AI). Record its Pass.
- **Block B** (maker or AI). After its Pass, compare (Section 5, first comparison).
- **Block C** (maker). Record which branch ran (first run: `git init -b main`), the remote URL, and the identity and signing settings as printed (the noreply address is expected in that output; record it by reference to `<NOREPLY_EMAIL>` in the result, never in full).
- **Block D** (maker). After its Pass, compare (second comparison), then stop for the maker's explicit go: "Block E makes the snapshot public and cannot be undone."
- **Block E** (maker, irreversible). Record the pushed commit (`remote main:`), and whether GitHub shows it "Verified".
- **Block F** (maker or AI, read-only). Record every check as the chapter lists it.
- **`accounts.md` J2's after-first-push step** (maker web): the About panel (Website `https://www.sectioneditorkit.com`, description). Record it.

## 5. The comparisons, all before Block E

Each is read-only; run it on the maker's go and quote the output.

1. **After Block B:** the dry run's `files` equals `rehearsal_files`, `tree` equals `rehearsal_tree_hash`, `git_tree` equals `rehearsal_git_tree`, `tracked` equals `rehearsal_tracked`, `executables` equals `rehearsal_executables`, `dist_equal: yes`, zero privacy hits per key, the dangling totals equal `rehearsal_dangling`.
2. **After Block D:** the publish mode's `wc_tree` equals `rehearsal_tree_hash`; `git -C "<SOURCE_WC>" rev-parse "HEAD^{tree}"` equals `rehearsal_git_tree` (the tree id does not depend on the maker's identity or signature: lesson `rehearse-by-identity-independent-values`); `git -C "<SOURCE_WC>" ls-files -s` written to a file, then `rg -c '^100755 '` on it, equals `rehearsal_executables`; `git -C "<SOURCE_WC>" rev-list --count HEAD` is `1`.

Any mismatch: stop, show both values, and do not go on to Block E. Record `blocked` with the mismatch; never edit a reference value to make a comparison pass.

## 6. Stop lines

- **Before Block E, any failed Pass or comparison** (a privacy hit, a gate failure, a mismatch): stop, record verbatim (key names and paths only for a privacy hit, never a value), `blocked` (or `abort` on the maker's word). Nothing but the empty repo is public.
- **After Block E, a later check fails**: never force-push, never delete the repo or rewrite history. Record what is public now (`irreversible_done: E`), quote the failure, and ask the maker how to proceed; the verifier routes it.
- **A secret or personal value appears** in the conversation or a pushed file: say so, do not repeat it, write nothing that contains it, and the maker rotates or removes it (a pushed value is a `fail` for the verifier: `stop-no-commit`).

## 7. The decision and the record

- `execute`: J2, A to F and the About step finished and recorded; every Pass as expected; the comparisons matched. Route to verify.
- `blocked: <reason>`: the run stopped before finishing. Route to `next: stop`.
- `abort: <reason>`: route to documentation with `task_status_intent: { status: failed, failure_count: 3, reason: "psl-4-4 aborted at <block>: <reason>; irreversible blocks done: <E or none>" }`.

Write `handoffs/execute-result-<n>.md` (`n` = one more than the highest existing, starting at 1) with the Write tool, directly from the transcript, following `.context/praxis/templates/handoff/runbook-result.md`. Start it with these bare lines (no fence, no heading above them):

decision: <execute|blocked|abort>
blocks_done: <accounts J2, publish-source A, B, …>
irreversible_done: <none | E>
pre_gate_commit: <hash subject | none (…)>
head: <monorepo HEAD exported>
reference: <evaluator e_head | re-rehearsed at <hash>>
j2_created: <YYYY-MM-DD; settings as recorded>
b_values: <files n; tree hex; git_tree hex; tracked n; executables n; dist_equal; privacy hits; dangling>
compare_b: <match|mismatch: values>
source_wc: <path>
c_branch: <first-run (git init -b main) | …>
d_values: <wc_tree hex; HEAD^{tree} hex; executables n; commits 1>
compare_d: <match|mismatch: values>
e_remote_main: <hash>
commit_verified: <yes|no|not shown>
f_checks: <api private:false; clone tree hex; README/LICENSE present; non-noreply emails 0; forbidden paths 0; privacy re-scan hits>
about_set: <yes|no|deferred>
chapter_departures: <count of D{n} lines>
chapter_corrections: <count>
routing: <verify|stop|documentation>

Then, in prose: `## Preflight`; one section per block with the maker's answers and each Pass and Record output quoted verbatim in a fenced block; `## Comparisons`; `## Chapter corrections` (one line per difference, `<chapter> Block <X> step <n>: chapter says "…"; live shows "…"`, naming the chapter on every line); `## Deviations` (each `D{n}` with `pre_approved: true`, `budget_counted: false`, or "None."); `## Carry-forwards` (`For psl-4-review:`, `For psl-5-2:` (the "Source on GitHub" links can now point at the live repo), `For psl-6-5:` (the closure re-export: the existing-working-copy branch, the repeat-run checks) lines).

**Before registering or committing the record, sweep it** (self-match-proof patterns, control built at run time):

```
T="$(mktemp -d)"
printf 'ghp%s\ngithub%s\nx@tom%shopkins.example\n-----BEGIN OPENSSH %s KEY-----\n' '_PLANTEDcontrol0001' '_pat_PLANTED' '-' 'PRIVATE' > "$T/control.md"
rg -c -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e 'BEGIN OPENSSH PRIVATE[ ]KEY' "$T/control.md"; echo "control exit=$?"
rg -n -g 'execute-result-*' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e 'BEGIN OPENSSH PRIVATE[ ]KEY' .context/praxis/specs/public-source-launch/tasks/psl-4-4/handoffs/; echo "SWEEP_DONE exit=$?"
rm -rf "$T"
```

The control prints `4` with exit 0; the sweep prints nothing with `exit=1`.

Register the result in `handoffs/index.yaml` (step `execute`).

**Routing.** `execute` → dispatch the verify step. `abort` → dispatch the documentation step. `blocked` → `next: stop`: commit only this task's new `execute-result-<n>.md` and `handoffs/index.yaml`, by explicit path, as `[psl-4-4]: chore - Record source publish progress`, with your `Co-Authored-By` trailer, and do not push. That commit moves HEAD, so the resumed step re-rehearses (Section 1). Then skip documentation and work-next's continuation logic, and end the turn.
