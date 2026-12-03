# Documentation: psl-6-5 — The closure re-export of the public source snapshot; publish-source.md marked proven

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-6-5` in spec `public-source-launch`, the closure re-export (the second publish of the public source snapshot). Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md` **and** every `handoffs/execute-result-*.md`, and if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead (two ranges, `offset 1 limit 301`, then `offset 302`). `.context/praxis/templates/base/irreversible-operation-pipeline.yaml` rule (h) applies: you apply every chapter correction and `D{n}` the execute record holds to the chapter it names (`standard.md` Step 3f).

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run builds, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it. Never read the root `.env` or `site/.env`; records carry key names and counts only. Write the identity values only as their placeholder names (`<NOREPLY_EMAIL>`).

## Which path you are on

Read the newest `execute-result-<n>.md` and `verify-result-<n>.md`:

- **Verified re-export** (`decision: execute`, verify `verdict: pass`): the normal path below; `psl-6-5` → `passed`.
- **Abort** (`decision: abort`): record the maker's reason and whether Block E ran; `psl-6-5` → `failed`, `failure_count: 3`, with the orchestrator's `task_status_intent`. The chapter stays `unproven`.
- **Published defect** (verify `next_step: documentation` with a failed `task_status_intent`): record the defect and the forward fix (a new snapshot commit and a spec review); `psl-6-5` → `failed`, `failure_count: 3`. The chapter stays `unproven`.

## Task specifics (verified re-export)

- **Session.** The next number is `last_session + 1` from `progress/index.yaml`. Write the `.md` first, then register it.
- **What to record.** The rehearsal values and the three pre-push comparisons (after Blocks B and D, and the webmail-file guard); every block's outcome (A to F), quoting the record's header lines; the change summary by explaining commit (from `reexport-changes.md`); the published repo (the new commit, its parent `b0365395…`, its tree, verified or not); the verifier's results (API, clone tree equal to the rehearsal's, parent tree equal to the first snapshot's, change counts, the records table, the README links, the privacy re-scan, the webmail-file guard, the shape sweep). State that the records written after this export (this task's own results, psl-6-review, psl-review-full, psl-final) reach the public repo with the successor spec's re-export (D15, P7).
- **Lessons.** The task's `lessons` array is `[rehearse-by-identity-independent-values, agent-git-discipline, runbook-corrections-follow-the-record, live-checks-read-served-bytes]`. Set `lessons_applied` with a one-line evidence pointer each.
- **Status and index.** Set `psl-6-5` to `passed`. `next_task` becomes `psl-6-review`. `current_phase` stays `6`. Read both back and quote them.
- **AVL (Step 3a).** Run the existence test and quote it. No row was planned to flip here: A2 (byte-reproducible) is `Confirmed`, A5 `Refined` with the C1 counterexample. Walk A1 to A8 and confirm each is terminal (closure readiness for psl-6-review); add this re-export's `dist_equal: yes` to A2's Validation Method only if the row's text says the evidence is a single run (quote the diff if you edit). Record the C1 guard's outcome in the session (the maker's task-creation decision of 2026-12-02 and the guard's counts); edit A5 only if the guard found an unread new file, which the verifier would have failed.

## Runbook chapter corrections and the proven status (Step 3f)

Apply every `## Chapter corrections` line and every `D{n}` in the execute record to the chapter each line names (expected `/data/projects/wp-component-editor/operations/publish-source.md`; lesson `runbook-corrections-follow-the-record`). Then set the frontmatter by the rule in `/data/projects/wp-component-editor/operations/README.md` § Chapters ("a block that ran and then had a command in its text changed counts as unrun until the changed text is followed"):

- remove from `unrun_blocks` each of B and D whose current text this run followed as written (their H1 added-path listings ran for the first time here);
- Block C has three branches: the first-run branch ran at psl-4-4 and the existing-working-copy branch ran here; its clone-of-the-published-repo branch (`git clone "$repo_url" "$wc"`) has still not been followed. The README's general rule and its psl-4-4 clause point different ways, so the maker decided at the execute gate: follow the execute record's `c_unrun_decision` line. On `keep C`, keep `C` listed and say in the README's note and in Block C's prose (the sentence after the fence that names which branches have run) that only the clone branch remains unrun. On `clear C`, remove `C` and say in the same two places that the clone branch has not run and that the maker cleared C on <date> (quote the record). If the line is missing, keep `C` and emit a `COORDINATION-NOTE (open): [psl-6-5 → psl-6-review]` asking the review to settle it;
- a block whose command text you change from the record becomes unrun again;
- set `status: proven` when every block other than those still listed has been followed for real (the plan: "Flip the chapter to `status: proven` with its corrections"; a `proven` chapter is proven for the blocks it does not list);
- copy the frontmatter into `operations/README.md`'s table row and prepend a "Last set by psl-6-5 (<date>: …)" clause to its note.

Update `## Reference: Re-export`'s first paragraph to say that the closure run happened (date, commit) and only the post-successor run remains of D15's three. After any edit, quote `rg -n '^## (Block [A-Z][0-9]?|Reference):' /data/projects/wp-component-editor/operations/publish-source.md`, `bash -n` each fence you touched (placeholders swapped with `sed -E 's/<([A-Z_0-9]+)>/PH_\1/g'`), then run `NO_COLOR=1 npx vitest run scripts/check-prefix-sweep.test.ts` and `npm run check:prefix` from the repo root and record both exits (the task's `check-prefix` validation; Phase 3 Rec 3). A red result is fixed in this step. Record each applied correction as `publish-source.md Block <X>: before → after`.

## Coordination notes (Step 3d, bounded form only)

The register is `progress/session-<last_session>.md`. Run the inbound sweep `rg -n -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*→ psl-6-5\]' .context/praxis/specs/public-source-launch/progress` and record it. At authoring three notes were addressed here; re-read each against the record before flipping, and flip every copy with one anchored `sed` per Step 3d:

- `[psl-4-4 → psl-6-5]` Block C's existing-working-copy branch and the repeat-run checks: close it, citing `c_branch`, `compare_d` (one new signed commit on `b0365395`, `wc_removed` equal to the rehearsal's), `c_unrun_decision` and the chapter's new status. If C stays listed for its clone branch by the maker's `keep C`, say so in the closure clause; that remainder is the handbook's ordinary unrun-block state, not a new note.
- `[psl-4-4 → psl-6-5]` `rehearse-publish.sh` against Block D drift: close it, citing the generator's drift table and the evaluator's agreement.
- `[psl-4-review → psl-6-5]` the C1 guard: close it, citing the maker's task-creation decision (2026-12-02: an address-free webmail-shape file-set comparison, never the address) and the guard's counts (`webmail_guard`: new and risen files, read by the maker).

For each `For psl-6-review:` line in the generator, evaluator, execute or verify record, emit one line-start token to `psl-6-review`. Re-carry every other open note in the register verbatim (at authoring, `[psl-4-4 → maker (render owed)]` for `release-pipeline.md`), rewriting only the trailing citation. Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count.

## Diagrams (Step 4)

The task's `diagrams` array is `[architecture/release-pipeline.md]` under `.context/praxis/diagrams/`. Its source-export subgraph (psl-4-4) shows the export, its gates, the publish-mode sync and the maker's signed commit and push. Judge whether a re-export changes what it shows (it should not: the same branch runs again, now on an existing working copy); record "no impact" with the reason, or apply the template's Step 4 if the run showed a difference, with a render note to `psl-6-review` for any fence edit (one per diagram per review; cite the existing `[psl-4-4 → maker (render owed)]` note rather than duplicating it).

## Commit message

`[psl-6-5]: chore - Re-export the source snapshot at closure, mark publish-source proven`. The body names the new commit and its parent, the change counts by explaining commit, the three comparisons, the webmail-file guard's counts, the verifier's pass, the chapter's new status and `unrun_blocks`, and the notes closed. Stage `operations/publish-source.md` and `operations/README.md`, `spec.md` only if you edited an AVL row, the diagram only if edited, the spec's `tasks/index.yaml` and `progress/` files, and the whole task `handoffs/` directory; confirm against `git status --porcelain` (excluding `build/` and `test-results/`). Leave `Co-Authored-By` as the literal `{orchestrator will substitute}`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`; your handoff carries the commit message and staging list, and the orchestrator commits.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
