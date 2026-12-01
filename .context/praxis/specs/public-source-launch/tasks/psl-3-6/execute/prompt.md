# Execute gate: psl-3-6 — Push and publish free 1.0.1 (main thread, `type: human`)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

The orchestrator runs this step in the main conversation thread, never through a subagent (lesson `conversational-vs-autonomous`). It is the execute/abort gate of `.context/praxis/templates/base/irreversible-operation-pipeline.yaml` (read rules (b), (e), (f) and (i) before you start). The maker decides, then the maker and you work through `operations/release-free.md` **Blocks A to P**, cited by the chapter's own letters, as psl-3-4 left the chapter. Do not paraphrase the chapter into a different procedure.

Three blocks are irreversible and the maker runs each one: **Block K** (push `main`: the 1.0.1 commit becomes public), **Block M** (push the tag: the name `1.0.1` becomes public) and **Block O** (Publish release: the release, its two assets and its tag are locked; a defect afterwards means 1.0.2, never a re-cut). Block N's draft and its uploads can still be changed or deleted. Everything before Block K can be stopped with nothing public.

**This is a deliberate, maker-approved exception to work-next's usual git rule.** Besides the end-of-task commit, you make one narrow monorepo commit before Block A only if the generator changed files outside `.context/` (Section 2), and, with the maker's go, you may run the shell steps of blocks whose Who line names AI. You never run a block whose Who line names only the maker: the maker runs those in their own terminal (the signing key may ask for its passphrase) and pastes the output. You never push, tag, sign, force, upload or delete anything yourself, and you never improvise a git command the chapter does not contain. When the maker asks for something to paste for a fence, write the placeholder-substituted fence verbatim to a scratch file and give one line, `bash <file> > <file>.log 2>&1; echo "exit=$?"`; never hand-rewrite a fence into an `&&` chain (lesson `maker-run-fences-keep-their-guards`; `base/human-gate-pipeline.yaml` rule (i), Maker-run fences).

Working directory for every command: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/public-source-launch`. Write each fenced `bash` block you run to a scratch file and run it with `bash <file>` (the Bash tool's shell is zsh). Replace every `<PLACEHOLDER>` with its literal value first; an unreplaced token makes the block fail, which is intended.

The step's decision is `execute`, `blocked` or `abort` (Section 7).

## 1. Preflight (read-only)

- Read `handoffs/index.yaml`. If an `execute-result-<n>.md` exists, this is a resumed step: read the newest, quote its `irreversible_done:` line, and resume at the first block it does not record as done. Never re-run an irreversible block a record says ran; check the remote state first (Block P's read-only checks, or `git ls-remote` run by the maker). If a newer `verify-result-<n>.md` says `next_step: execute`, present its findings first and close each gap without re-running an irreversible block (a record item, an editable release field, Docker for the sandbox); write the next `execute-result-<n>.md` with every header line carried forward, a `## Verifier iterate <n>` section, `decision: execute`, `routing: verify`. A gap that needs an irreversible block re-run is `blocked` for the maker to decide.
- **Resuming after `blocked`.** A `blocked` record commit moves HEAD, and Block I stops when HEAD is not `<RELEASE_COMMIT>`. When the resume point is after Block F and no irreversible block has run, re-run Block F first: its `github` sha256 must still equal `e1_github_zip_sha256`, and its `release commit:` replaces `<RELEASE_COMMIT>`.
- The newest `handoffs/evaluator-result-<n>.md` has `verdict: pass`. If not, do not offer `execute`: present the findings and record `blocked`, or `abort` on the maker's word.
- Take the **reference values** from that evaluator-result's header lines (never the generator's): `e1_github_zip_sha256`, `e1_wporg_zip_sha256`, `e1_update_json_sha256`, `rehearsal_files`, `rehearsal_tree_hash`, `rehearsal_removed`, `rehearsal_git_tree`, `rehearsal_executables`, `rehearsal_mirror_files`, `clone_start_tree`. Quote them. `rehearsal_mirror_files` is Block I's count before staging, which on this later release includes the deleted 1.0.0 paths still in the index, so compare it with Block I's `mirror files:` exactly, never with `files:`.
- From the 1.0.0 record (`.context/praxis/specs/archive/go-live/tasks/gl-7-2/handoffs/execute-result-1.md`), by reference: `release_commit:` (`<LAST_RELEASE_COMMIT>`), `mirror_wc:` (`<MIRROR_WC>`), `git_user_name:` (`<GIT_USER_NAME>`). The identity values by reference to `.context/praxis/specs/archive/go-live/tasks/gl-6-1/handoffs/runbook-result-1.md` (`noreply_email:` → `<NOREPLY_EMAIL>`, `signing_key_public_path:` → `<SIGNING_KEY_PUBLIC_PATH>`), read with `rg -n '^(noreply_email|signing_key_public_path):'` on that file.
- Read `operations/README.md` and `operations/release-free.md` in full, and the generator's Block D preview and `For execute:` lines.
- Read the open notes addressed here and present each: `rg -n '^COORDINATION-NOTE \(open\): \[[^]]*→ [^]]*psl-3-6[^]]*\]' .context/praxis/specs/public-source-launch/progress/` (expected: psl-3-4's note naming the blocks re-added to `unrun_blocks` and the new placeholders; any psl-3-5 note on Block B or C).

## 2. Commit the reversible edits narrowly (base rule (e))

The generator was told to change nothing outside `.context/`. Show `git status --porcelain`. If it lists only `.context/` paths, there is nothing to commit before the gate: say so and record `pre_gate_commit: none (no reversible edits outside .context/)`. If it lists anything else, stop and ask the maker: an unexpected change to a release input would invalidate the rehearsal.

## 3. Present to the maker

Show the evaluator verdict and the reference values; the block list with each Who line and the irreversible blocks marked: A, B (expected to pass with `<VERSION>` `1.0.1` and no edit: psl-3-5 moved the version), C (expected: no `.pot` diff), D (Pro changed since 1.0.0, so steps 2 to 6 run; the generator's preview lists the candidates; the maker decides which to keep), E (expected "nothing to commit" unless D adds names), F, G (Part 1), then H (the existing working copy `<MIRROR_WC>`: `.git` is present, so the chapter's fence runs neither its clone nor its `init` branch; it checks `origin`, sets the local identity, requires a clean tree, fetches `origin main` and requires HEAD at `origin/main`), I, J, **K**, L, **M**, N (two assets), **O**, P; the placeholders and where each value comes from; the comparisons before Block K (Section 5) and that a mismatch stops the run with nothing public; and that blocks which push or publish may need per-command approval in auto mode, and that the maker runs them anyway.

Then ask, as inline text (never a question-picker tool):

> Reply `execute` to start the 1.0.1 release run at Block A, or `abort: <reason>` to stop psl-3-6 without releasing (nothing is public yet).

## 4. The run (on `execute`)

Work through the blocks in order. For each: present it from the chapter, say who runs it, run it yourself only when its Who line names AI and the maker says go, otherwise wait for the maker's pasted output; quote the Pass output verbatim and record every Record item. A label or menu path that differs from the chapter is a chapter correction; a maker-stated departure from a step is a `D{n}` with `pre_approved: true`, `budget_counted: false`.

- **Blocks A to G.** AI may run A, B, C, D's shell steps, F and G with the maker's go; E is the maker's. At Block D step 1, record the generator's `For execute:` line as a chapter correction (the trigger pathspec lacks `pro`, so a `pro/`-only change would skip the refresh); this release runs steps 2 to 6 either way. At Block D, show the generator's marked candidate list; the maker decides; if names are kept, edit `TIER_A_IDENTIFIERS` and the two length assertions as step 4 says, run step 5, and Block E commits `scripts/check-package.mjs` and its test (the checker is not shipped, so the ZIP sha256s should hold; Section 5 re-compares them).
- **Block F.** After its Pass, compare (Section 5, first comparison).
- **Block H** (maker). A later release: `<MIRROR_WC>` exists with `.git`, so the fence skips both the clone and the `init` path and runs the existing-working-copy checks (origin URL, local config, clean tree, `fetch origin main`, HEAD equal to `origin/main`). Record that path, the fetch output and the settings as printed (the noreply address is expected in that output). The block's Record line asks "which `ls-remote` branch ran (empty remote or clone)" and its prose describes only those two; neither ran, so record a chapter correction naming the existing-copy path (and the Record line's stale `.context/praxis/specs/go-live/…` path if psl-3-4 did not already fix it).
- **Block I** (maker or AI). After its Pass, compare (second comparison). Record the assembler's `[mirror-free]` lines verbatim.
- **Block J** (maker). After its Pass, compare (third comparison), then stop for the maker's explicit go: "Block K makes the 1.0.1 commit public and cannot be undone."
- **Block K** (maker, irreversible). Record `remote main:` and whether GitHub shows the commit "Verified".
- **Blocks L and M** (maker; M irreversible). Before M, the maker's explicit go. Record the tag, the commit it points at (equal to `<MIRROR_COMMIT>`) and the push date.
- **Block N** (maker web; the digest checks are maker or AI). Two assets, each by its exact name: `section-editor-kit.zip` (digest `<RELEASE_SHA256>` = `e1_github_zip_sha256`) and `update.json` (digest equal to `e1_update_json_sha256`). Any other digest or name is a stop: the draft can still be fixed because nothing is published.
- **Block O** (maker web, irreversible). Before it, the maker's explicit go. Record the publish date, both digests shown, and the `Latest` badge.
- **Block P** (maker or AI, read-only). Record every status chain, the downloaded sha256s, the top-level folder, the `update.json` checks as the chapter now lists them.

## 5. The comparisons, all before Block K

Each is read-only; run it on the maker's go and quote the output.

1. **After Block F:** the `github` ZIP sha256 equals `e1_github_zip_sha256`; the `wporg` ZIP sha256 equals `e1_wporg_zip_sha256`; the `update.json` sha256 equals `e1_update_json_sha256` (it is deterministic per plugin tree, psl-3-4).
2. **After Block I:** the assembler's `files:` equals `rehearsal_files`, `tree:` equals `rehearsal_tree_hash`, `removed:` equals `rehearsal_removed`, and Block I's `mirror files:` equals `rehearsal_mirror_files`. Block I's own `diff -rq` against the unzipped ZIP is the two-artefact content parity (rule (d)).
3. **After Block J:** `git -C "<MIRROR_WC>" rev-parse "HEAD^{tree}"` equals `rehearsal_git_tree`, and `git -C "<MIRROR_WC>" ls-files -s` written to a file, then `rg -c '^100755 '` on it, equals `rehearsal_executables`. Also `git -C "<MIRROR_WC>" rev-parse "HEAD~1^{tree}"` equals `clone_start_tree` (the working copy started from the public 1.0.0).

Any mismatch: stop, show both values, and do not go on to Block K. Record `blocked` with the mismatch; never edit a reference value to make a comparison pass.

## 6. Stop lines

- **Before Block K, any failed Pass or comparison:** stop, record verbatim, `blocked` (or `abort` on the maker's word). Nothing is public.
- **After Block K or M, a later block fails:** never force-push, never delete a tag or a branch, never re-run K or M. Record what is public now (`irreversible_done:`), quote the failure, and ask the maker how to proceed. A wrong draft (Block N) is fixed before Block O.
- **After Block O, the published release is wrong** (a digest, an asset name, a missing `update.json`, not `Latest`): record it verbatim. Title, notes and `Latest` stay editable; the assets and the tag do not. A wrong or missing asset means 1.0.2; do not try to fix 1.0.1. The verifier routes it.
- **A secret appears** in the conversation: say so, do not repeat it, write nothing that contains it, and the maker rotates it.

## 7. The decision and the record

- `execute`: Blocks A to P finished and recorded; every Pass as expected; the comparisons matched. Route to verify.
- `blocked: <reason>`: the run stopped before finishing. Route to `next: stop`.
- `abort: <reason>`: route to documentation with `task_status_intent: { status: failed, failure_count: 3, reason: "psl-3-6 aborted at <block>: <reason>; irreversible blocks done: <list or none>" }`.

Write `handoffs/execute-result-<n>.md` (`n` = one more than the highest existing, starting at 1) with the Write tool, directly from the transcript, following `.context/praxis/templates/handoff/runbook-result.md`. Start it with these bare lines (no fence, no heading above them):

decision: <execute|blocked|abort>
blocks_done: <release-free A, B, …>
irreversible_done: <none | K | K, M | K, M, O>
pre_gate_commit: <hash subject | none (…)>
version: 1.0.1
release_sha256: <github ZIP hex>
wporg_sha256: <hex>
update_json_sha256: <hex>
release_commit: <hash>
zip_entries: <n>
tier_a: <counts line; names added: … | none>
plugin_check: <exit; gate result line>
mirror_wc: <path>
h_branch: <which branch ran>
i_assembler: <files n; tree hex; removed n>
i_mirror_files: <n>
compare_f: <match|mismatch: values>
compare_i: <match|mismatch: values>
compare_j: <git tree hex; executables n; start tree hex; match|mismatch>
mirror_commit: <hash>
k_remote_main: <hash>
commit_verified: <yes|no|not shown>
tag: 1.0.1 -> <commit>; pushed <YYYY-MM-DD>
n_assets: <section-editor-kit.zip sha256 hex; update.json sha256 hex>
o_published: <YYYY-MM-DD>; digests <zip hex>, <json hex>; latest <yes|no>
p_zip: <status chain; downloaded sha256; top folder>
p_update_json: <status chain; downloaded sha256; version; package status chain; package sha256>
chapter_departures: <count of D{n} lines>
chapter_corrections: <count>
routing: <verify|stop|documentation>

Then, in prose: `## Preflight`; one section per block with the maker's answers and each Pass and Record output quoted verbatim in a fenced block; `## Comparisons`; `## Chapter corrections` (one line per difference, `release-free.md Block <X> step <n>: chapter says "…"; live shows "…"`, naming the chapter on every line); `## Deviations` (each `D{n}` with `pre_approved: true`, `budget_counted: false`, or "None."); `## Carry-forwards` (`For psl-3-review:`, `For psl-4-2:` (the release the reproducibility gate compares against), `For psl-6-4:` lines).

**Before registering or committing the record, sweep it** (self-match-proof patterns, control built at run time):

```
T="$(mktemp -d)"
printf 'ghp%s\ngithub%s\nx@tom%shopkins.example\n-----BEGIN OPENSSH %s KEY-----\n' '_PLANTEDcontrol0001' '_pat_PLANTED' '-' 'PRIVATE' > "$T/control.md"
rg -c -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e 'BEGIN OPENSSH PRIVATE[ ]KEY' "$T/control.md"; echo "control exit=$?"
rg -n -g 'execute-result-*' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e 'BEGIN OPENSSH PRIVATE[ ]KEY' .context/praxis/specs/public-source-launch/tasks/psl-3-6/handoffs/; echo "SWEEP_DONE exit=$?"
rm -rf "$T"
```

The control prints `4` with exit 0; the sweep prints nothing with `exit=1`.

Register the result in `handoffs/index.yaml` (step `execute`).

**Routing.** `execute` → dispatch the verify step. `abort` → dispatch the documentation step. `blocked` → `next: stop`: commit only this task's new `execute-result-<n>.md` and `handoffs/index.yaml`, by explicit path, as `[psl-3-6]: chore - Record release progress`, with your `Co-Authored-By` trailer, and do not push. Then skip documentation and work-next's continuation logic, and end the turn.
