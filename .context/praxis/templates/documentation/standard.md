# Standard Documentation Step Template

This is the documentation template every implementation task's manifest names; the choice between the standard and the deviation format is made **at runtime, by you**, not at task creation. Before Step 1, read the Deviations section of **every** generator handoff for this task (`handoffs/generator-result-*.md`, every iteration, not only the newest): a later iteration is often a delta (a one-sentence fix, or a revise round) with no Deviations section of its own, and it inherits the earlier iterations' `D{n}` lines unless it explicitly withdraws one. A `D{n}` that a later iteration withdraws is still recorded, as an entry with `budget_counted: false` and a `notes` line naming the iteration that withdrew it and why, so the audit trail keeps it and the step does not have to decide (origin: public-source-launch psl-4-1 D2, withdrawn at generator iteration 2; psl-4-review Section 3 Rec 5). Take the union, de-duplicated by `D{n}` number (the newest wording wins where an item was restated). Origin of the every-iteration rule: go-live phase-4-review Section 3 Rec 4 (gl-4-1's iteration 2 was a one-sentence delta with no Deviations section, so a newest-only reading would have dropped D1 and D2). The switch is mechanical, with no judgement call: if that union contains any `D{n}` line (`D1:`, `D2:` …), whatever its wording and whatever text precedes it, switch: read `.context/praxis/templates/documentation/deviation.md` and follow it in full instead of this file (it exceeds one Read: read it in two ranges, `offset 1 limit 301`, then `offset 302`, the Step 3b / Step 4 boundary its own section map shows (moved at psl-2-review, when the old 386/387 split grew to about 58 KB, close to the Read cap); origin: public-source-launch phase-1-review Section 3 Rec 3, where four of four deviation-format steps paid a second Read. Start with these two ranged Reads, never an unbounded Read: an unbounded first Read of the whole file truncates near line 370 and costs a third call. Re-measured at psl-4-review, the two ranges are about 45 KB and 33 KB, each well under the cap, so the split still fits; psl-4-1's and psl-4-3's documentation steps had started with an unbounded Read, psl-4-review Section 3 Rec 5) (it is this template plus the deviation recording steps; take `deviation_details` from that union of handoff sections). Do not decide that a listed `D{n}` "is not really a deviation"; record it, and leave any doubt about its weight to its `pre_approved`/`budget_counted` flags and a `notes` line. Only when every iteration's section contains no `D{n}` line (each reads `None.`, or a delta iteration has none) continue here. State which format you followed, and why, in the documentation-result handoff. Origin of the mechanical rule: go-live phase-3-review Section 3 Rec 3 (gl-3-2's generator wrote "None of substance" and then a flagged D1; the documentation step chose this file by its own reading, and D1 never reached `tasks[gl-3-2].deviations`, phase-3-review L3). Origin: plugin-directory-submission pds-review-full Section 3 Rec 7 (pre-selected templates were wrong in both directions: `deviation.md` with no deviations at pds-3-1, 3-2 and 4-2; `standard.md` where deviations occurred at pds-4.5-2, 4.5-3 and 5-1).

## Your Task

You are the documentation step in a task pipeline. The generator step has completed and evaluator results are available. Your job is to:

1. Write a progress session recording what happened
2. Update the task status in the task index
3. Evaluate and update any diagrams associated with the task
4. Craft a commit message
5. Write a process reflection
6. Report your results

You do not modify source code. You do not run tests. You do not make implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. This is a hard constraint, not a guideline. The orchestrator (the `/work-next` route) owns the commit step; running git here corrupts the audit trail and can drop deliverables your generator produced because you do not have a reliable view of every file the orchestrator may still need to add (handoff index updates, generator output, evaluator output, deliverable files in directories outside what you wrote).

The commit you "would" make goes back to the orchestrator as the `commit_message` field of your documentation-result handoff. The orchestrator runs `git add -A && git commit -m <your-message>` after you return. Your job ends with writing files and returning the handoff.

Read-only git commands ARE allowed and encouraged: `git status`, `git diff`, `git diff --stat`, `git log`, `git show` (without flags that modify state). Use these to ground your progress entry in reality. Just never run a command that changes git state.

If you find yourself reaching for `git add` or `git commit`, stop and re-read this section. The orchestrator is one tool-call away from picking up where you left off — your only deliverable is the handoff.

## Context

You receive the following from the orchestrator:

- `spec_path`: Absolute path to the spec directory (e.g., `.context/praxis/specs/my-feature`)
- `task_id`: The task identifier (e.g., `mf-2-3`)
- `task_title`: Human-readable task title
- `task_complexity`: The complexity estimate
- `generator_summary`: What the generator reported (changes, files, deviations)
- `evaluator_results`: Pass/fail per check type, error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt, and the attempt count
- `lessons_applied`: Which prescribed lessons the generator reported applying (and how)
- `prescribed_lessons`: The task's prescribed lessons list
- `diagrams`: Array of diagram paths associated with this task (may be empty)

## How to Work

**`cat`/`sed`/`grep` do not satisfy the Edit/Write read-before-write precondition.** Several steps below edit files — `spec.md` for the Assumption Validation Log audit, `tasks/index.yaml` for status fields, `progress/index.yaml` for the session registration. The Edit and Write tools require that you opened the target file with the **Read tool** earlier in the same session; inspecting it with `cat` / `head` / `sed` / `rg` in a Bash call does **not** register that read, and the Edit/Write call will fail with a "must read the file first" error. Read each file with the Read tool before editing it, even if you have already `cat`-ed or `rg`-ed it to inspect its contents.

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.** It is the one canonical list (zsh `=====` separators, word-splitting of a command held in a variable, coloured `ls`, `rg` on the host versus `grep` in containers, `make` collapsing exit codes 1 and 2, `curl -g`, git `:!` pathspec ordering, `rg` flags before `--`, `rg --hidden` for dot-paths, the `**/` glob form for excludes, zsh special parameters such as `path` and `status`, state-robust tooling preconditions, the Write or Edit tool for result files). Origin: plugin-directory-submission pds-review-full Section 3 Rec 2, which replaced the separator-only rule added at pds-4.5-re-review-2 Section 3 Rec 3.

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to the spec's progress directory:

```
{spec_path}/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits (e.g., `session-016.md`).

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the session template from `.context/praxis/templates/session.md`. Choose the appropriate variant:

- **Standard session**: Normal completion, no deviation
- **Retry session**: This was a retry of a previously failed task (`is_retry` is true)

**Header shape and a real timestamp.** Open the file with exactly the template's two header lines: `## Session N - <ts>` (H2, plain hyphen, `N` unpadded), then `### Task: <id> - <title>` (H3). Never an H1 `# Session …` line, an em dash, or an `## Task:` line. Take `<ts>` from `date -u +%Y-%m-%dT%H:%M:%SZ`, run when you write the file, never an invented or rounded value (`T00:00:00Z`, a guessed hour); keep the output and reuse it as the `timestamp` in Step 2, because the progress index is the timeline later reviews read. Origin: go-live phase-4-review Section 3 Rec 5 (sessions 19 and 20 were stamped after the review itself ran, sessions 21-24 read `T00:00:00Z`, and session-022 opened `# Session 22 — 2026-10-15` / `## Task:`, phase-4-review L5b).

Ground your progress entry in reality by running `git status` and `git diff --stat` to see the actual file changes. The generator's report tells you what it intended; the filesystem tells you what actually happened.

**Record a nested-repo edit by its commit, not as "uncommitted".** When the task edits a file in a nested repo (`docs-site/`, `marketing-site/`), write it as "(nested repo, committed by the orchestrator as `[<task-id>]: docs - <subject>`)", using the subject of the commit message this step crafts for that repo. The orchestrator commits right after this step, so "uncommitted" is false as soon as the pipeline finishes, and a later sweep reading the session looks for a change that does not exist. Origin: plugin-directory-submission session-024 (pds-4.5-review L3) and session-026 (pds-4.5-re-review L2) both recorded a docs-site edit as uncommitted; both were committed right after the step (pds-4.5-re-review Section 3 Rec 2).

When the generator's output includes lessons applied, include a `### Lessons Applied` section in the session file. For each prescribed lesson, record whether it was applied and the generator's description of how it influenced implementation. If no lessons were prescribed (empty or absent), omit this section.

Write progress entries as clear flowing prose with complete sentences. Use markdown for inline code references, code blocks, and simple headings. Incorporate details naturally into sentences rather than fragmenting them into bullet lists.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}   # the Step 1 `date -u +%Y-%m-%dT%H:%M:%SZ` value, identical to the session header
    task_id: {task-id}
    task_title: {task title}
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

The two-step order matters: Write the `.md` file first, then Edit the index. This ensures the index never references a file that does not exist.

Include `lessons_applied` with lesson IDs the generator reported as genuinely applied (not those reported as "not applicable"). Use an empty array `[]` if none were applied or none were prescribed.

Choose `type` based on what happened: `standard` for normal completions, `retry` when `is_retry` is true.

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. You own the following fields and must update each explicitly:

**Task-level fields** (find the entry matching `task_id`):

1. **status**: Set to `passed` or `failed` based on `overall_status`. If the orchestrator passed a `task_status_intent` (used in failure cases to distinguish retry-eligible from blocked), honour that intent over the raw `overall_status` value.

2. **failure_count**: If status is `failed`, increment `failure_count` by 1. If status is `passed`, leave `failure_count` unchanged (do not reset it — the history is retained for diagnostics), with one exception. A counted in-pipeline iterate (an evaluator or verifier `iterate` the pipeline counts) on a task that ends `passed` is recorded: set `failure_count` to the orchestrator's `task_status_intent` value and name the iterate in a YAML comment on the line (for example `failure_count: 1   # one counted evaluator iterate (iteration 1)`). "Unchanged on pass" applies only when no counted iterate occurred. A maker gate's `revise` round is not a counted iterate. Origin: go-live phase-7.5-review Section 3 Rec 1 (the gl-7.5-1 and gl-7.5-2 documentation steps both met this conflict and both set 1 with a comment).

3. **last_failure_reason**: If status is `failed`, write a brief description of what failed (e.g., "type-check failed: missing return type on updateField"). If status is `passed`, clear it to an empty value.

**Top-level index fields** (at the root of the index, not inside any task entry):

4. **current_phase**: Compare the current task's `phase` number with the existing `current_phase` value at the top of the index. If the task's phase is higher than `current_phase`, update `current_phase` to match. Otherwise, leave it unchanged.

5. **next_task**: After updating the current task's status, compute the next task to execute. Use this priority order:
   - **(a) Retry candidates**: Any task with `status: failed` and `failure_count < 3`, ordered by phase then by position in the tasks list.
   - **(b) Next pending task**: The first task with `status: pending` where all entries in its `dependencies` array have `status: passed` or `status: superseded`, ordered by phase then position.
   - **If no tasks remain** (all are `passed`, `superseded`, or `failed` with `failure_count >= 3`): set `next_task` to `null`.
   
   Write the selected task ID (e.g., `mf-2-4`) or `null` to the `next_task` field at the top level of the index.

After updating all fields, check if all tasks in the current phase now have `status: passed` or `status: superseded`. If so, note this as phase completion in your output.

**Mandatory read-back before you return.** After the edits, run both of these and read the output, not your memory of the edit:

```
rg -n -A16 'id: <task-id>$' {spec_path}/tasks/index.yaml
rg -n '^next_task:' {spec_path}/tasks/index.yaml
```

Quote both outputs in the documentation-result handoff, and confirm there that `status` and `next_task` show the new values (and `failure_count`/`last_failure_reason` where they changed). If either still shows the old value, the edit did not land: make it and re-run the read-back. Listing `tasks/index.yaml` among the staged files is not evidence that it changed. If the orchestrator returned this step to you to finish the index update, record that in the process reflection as a friction point; never report "no friction" for a returned step. Origin: go-live phase-3-review Section 3 Rec 2. The gl-3-3 documentation step left `tasks/index.yaml` (status and `next_task`) unedited while listing it as staged, the orchestrator sent the step back, and its reflection still read "No friction patterns observed" (phase-3-review L4). The window is `-A16` so the read-back reaches `failure_count` and `last_failure_reason`; the earlier `-A8` stopped short, and the gl-7-2 and gl-7-3 documentation steps each needed a second read (go-live phase-7-review Section 3 Rec 5).

### Step 3a: Assumption Validation Log Audit (Conditional)

Decide whether this step applies with a mechanical existence test, not a judgement call: run `rg -n 'Assumption Validation Log' {spec_path}/spec.md` (the heading may be `##` or `###`). Skip this step only on zero matches, and quote the command and its result in the handoff either way. Reference: plugin-directory-submission pds-1.5-1, whose documentation handoff stated "the spec does not have an Assumption Validation Log section" although `spec.md:52` is `### Assumption Validation Log`; in a phase that validates a row, that misread would skip the flip (lesson `flip-avl-row-at-validating-phase-not-closure`).

When the spec has an Assumption Validation Log, walk it as an explicit checklist — do not treat it as a contemplative pass. For each row in the log:

1. Read the row's `Assumption` text and `Current Status`.
2. Check whether this task's evidence (the generator's handoff, the evaluator's results, the deliverable on disk) supports a status change. The lifecycle states are: **Assumed (low/medium/high confidence)** -> **Confirmed** | **Challenged** | **Invalidated** | **Refined**.
3. If the evidence supports a change, perform the Edit on `spec.md`:
   - Update `Current Status` to the new state.
   - Set `Validated When` to a phase or task identifier (e.g., `Phase 2 (e2e-2-1)`).
   - Set `Validation Method` to a concrete description of the evidence (e.g., file paths, byte sizes, exit codes, structural artefacts produced).
   - Set `Outcome` to a one-sentence confirmation that incorporates load-bearing facts from the evidence.
4. If the evidence does NOT support a change, or if the row is out-of-scope for this task, note the override decision in the documentation result handoff under a brief "Assumption Log audit" notes block: which rows were considered, which were updated, which were left as-is, and why.

The checklist makes the audit a mechanical pass rather than a contemplative one. Reviewers have repeatedly observed assumption rows drifting at "Pending" even after the phase the row was scoped to has produced clean evidence; the checklist is the structural correction.

**Post-audit `git diff -- spec.md` verification (mandatory after any narrated row update).** The Edit on `spec.md` is part of this step's file writes. After the checklist pass, if the audit narrative claims one or more rows were updated, run `git diff -- {spec_path}/spec.md` (or `git diff HEAD -- {spec_path}/spec.md` if the file was already staged) **before writing the handoff narrative and before declaring Step 3a complete**. The diff MUST show concrete changes to the row(s) named in the narrative — non-empty hunks against the Assumption Validation Log table — and you MUST quote the changed row(s) in the handoff. If `git diff` returns no output for `spec.md`, the documentation step has not actually performed the Edit and must do so before moving on to Step 4.

**A disposition narrative claiming a row was updated MUST be accompanied by the corresponding `spec.md` diff; do not describe an AVL update you have not written to the file.** This verification step exists because reviewers have repeatedly observed documentation handoffs that narrate an A-row update in prose ("A3: Confirmed in Phase 4 (ftc-4-1) ...") without performing the corresponding `Edit` on `spec.md`. The narrative is auditable; the missing edit is not, and only surfaces at phase-review time when the reviewer reads the current `spec.md` and finds the row still marked `Pending`. The `git diff` audit is mechanical and catches the gap deterministically. References: ftc-4-review M2 (field-type-coverage-audit Phase 4) — the ftc-4-1 documentation step's narrative described an A3 update but the table cell stayed at `Pending`; and in-plugin-docs ipd-3-review M1 / ipd-1-review M1 — the same narrated-but-not-landed A5/A3 drift recurred twice in one spec.

### Step 3b: Deviation Meta-Counter Update (Conditional)

Skip this step if `tasks/index.yaml` does not have a `meta.deviation_tracking` block, or if this task's `deviations` array is empty.

When the task has one or more deviation entries (`documentation/deviation.md` Step 4 is the full rule):

1. Count the entries in this task's `deviations` array where `budget_counted: true`. Call this `n`.
2. Read `meta.deviation_tracking.current_count` and increment it by `n` (not by 1 — the meta-counter tracks individual budget-counted deviations, not tasks-with-deviations). With `n = 0` it stays as it is.
3. Count the entries where `pre_approved: true` (call this `p`) and increment `meta.deviation_tracking.sanctioned_count` by `p`.
4. Recompute `meta.deviation_tracking.tasks_with_deviations` from the entries rather than appending by hand: every task whose `deviations` array holds any entry, pre-approved or not, in task order (`documentation/deviation.md` Step 4 gives the command). Write the derived list into the field with the Edit tool (go-live phase-7-review Section 3 Rec 6; gl-review-full Section 3 Rec 2, where the hand-appended list had dropped four tasks).

Pre-approved planner divergences (entries with `pre_approved: true` and `budget_counted: false`) and orchestrator-level out-of-task-scope deviations (entries with `budget_counted: false` and a `notes` field explaining the out-of-scope rationale) do NOT increment `current_count` — they are descriptive audit trail, not budget-counted runtime divergences. They still add the task to `tasks_with_deviations`.

The `expected_per_10_tasks` field is a reflection signal — descriptive, not constraining. Going over the expected count does not block progress or trigger any automated action; it is a measurement instrument surfaced during `/pause` or end-of-spec retrospective. Keep the meta-counter and `tasks_with_deviations` accurate so that retrospective is reading from a faithful audit trail; do not let "the count is fine" justify skipping the update.

### Step 3c: Not-Git-Tracked Deliverable Addendum (Conditional)

Skip this step unless the task's primary deliverable is OUTSIDE the project repo — for example, the user's auto-memory tree at `/home/tom/.claude/projects/.../memory/`, a system-level config tree, an external generated artefact, or any path that `git status` cannot see. The generator handoff or task-creation handoff typically flags this with a `NO_GIT_ROLLBACK` notice, an absolute-path deliverable target, or explicit working-directory-vs-edit-path asymmetry.

When the deliverable is not git-tracked, three additional audit-trail disciplines apply to the progress session and commit message:

1. **Split the session's "Files Changed" / "Implementation audit" subsection into two groups.** Use two subsections — "In-repo changes (git-tracked)" and "In <target-tree-name> (not git-tracked)" — and list each file under the appropriate group. The in-repo group typically contains task-folder handoffs, the spec progress and tasks indexes, and the new session file. The not-git-tracked group contains the actual deliverable files. Future readers of `git log` see only the in-repo group; the session's prose is where the full scope of the work lives.

2. **Copy any audit table from the generator handoff verbatim into the session prose.** When the generator produced a Memory Files Audit, Sweep Files Audit, or similar per-file classification table (typically driven by `generator/discovery-checklist.md`), reproduce the table inside the session — byte-identically for the load-bearing columns (File, Classification, Action taken). A slimmer column subset is acceptable if the full rationale column is verbose; the classification + action columns are non-negotiable. The session is the canonical audit trail for the not-git-tracked work; the generator handoff alone is not enough because handoff index entries are easier to lose track of than progress sessions over time.

3. **State the not-git-tracked nature explicitly in the commit message body.** The commit message you craft for the orchestrator must include a sentence in the body that names the not-git-tracked scope. The canonical phrasing is: "Memory-tree changes are not git-tracked; this commit covers only the task-folder handoff artefacts and the spec index updates." (Adapt the tree name as needed.) Without this sentence, future readers of `git log` will see a small in-repo diff and may not realise the work's full scope.

These three disciplines together form the audit-trail contract for not-git-tracked work. The contract is reusable for any future task in a memory tree, settings tree, or other system-level path where the deliverable lives outside the repo. The discipline is OPTIONAL by default — git-tracked tasks do not need it — but MANDATORY when the deliverable is not git-tracked.

### Step 3d: Coordination-Note Carry-Forward Register (Conditional)

Skip this step unless the generator or evaluator handoff records a finding **deferred as out-of-scope** — a cross-file drift (a schema mismatch, an ordinal/count contradiction, a stale cross-reference) that this task correctly did NOT fix because the affected file lies outside its edit boundaries. This is distinct from a deviation: a deviation records something this task *did* differently; a coordination note records something a downstream task or review *must still do*.

The failure mode this guards: a legitimately-deferred out-of-scope finding survives only as free prose buried in a generator or evaluator handoff, then evaporates because no downstream reader happens to re-read that handoff — the drift ships uncorrected. Origin: marketing-framework `mf-3-1` iteration-1 correctly deferred the `measurement.md` ordinal contradiction as out-of-scope (category files were outside `mf-3-1`'s edit boundary); it survived to the Phase-3 review only because the reviewer read the evaluator handoffs in full. This register makes the carry-forward **mechanical** (a greppable marker) rather than prose-dependent.

**The register is the newest session, named by `last_session` in `{spec_path}/progress/index.yaml`.** Read `last_session` and open `progress/session-<last_session>.md` as the register; never take "the previous task's session", or a session file a prompt names, as the register, because an inserted sibling task may have written a newer session that re-carried the whole register. **The bounded form is the only prescribed sweep.** Every read, flip and re-carry in this step prints tokens, line numbers or counts, never a sweep of whole note lines:

- **Read the register's tokens.** `rg -n -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*\]' {spec_path}/progress/session-<last_session>.md` prints each note's line number, state and tag, which fits one tool output. Read a full note line only by its number (`sed -n '<n>p' <that file>`), and only for the notes you act on.
- **Find copies across `progress/` with `-o`.** Item 1's anchored per-owner patterns below run with `rg -n -o`, so each copy prints as `file:line:` plus its token, not its body. Run a sweep over all of `progress/` only to resolve a citation or to find every copy of a note you flip.
- **Flip inbound copies with one anchored `sed` per owner**, then count. For each owner, one `sed -i -E 's/^COORDINATION-NOTE \(open\): (\[[^]]*→ <owner>\])/COORDINATION-NOTE (closed: <this-task-id>, <item 2's closure clause>): \1/'` over the files item 1 listed (the body after the tag is unchanged), followed by the open count (item 1's sweep, expecting 0 open) and the closed count (item 3's state-prefix form, expecting the number flipped).
- **Re-carry verbatim from the newest session.** Copy the open lines you carry with `sed -n '<a>,<b>p' {spec_path}/progress/session-<last_session>.md` into the new session, and rewrite only each line's trailing `(newest token at session-NNN.md:L)` citation to point at the line you copied. Never retype a note body.

Origin: public-source-launch psl-4-review Section 3 Rec 5. Six of eight Phase 4 documentation steps (psl-4-1a, psl-4-1, psl-4-2a, psl-4-2b, psl-4-2c, psl-4-2) took the register from a session the prompt named after an inserted sibling had superseded it, or overflowed the tool output with an unfiltered sweep (68 to 268 KB). The bounded-only rule and the `sed` flip and verbatim re-carry are from psl-5-review Section 3 Rec 5: psl-5-1's documentation flipped 104 copies of five notes with one anchored `sed`, psl-5-2's lost a call to an unbounded sweep of about 140 KB that its prompt prescribed, and psl-5-3's wrote a scratch script to re-carry 12 notes verbatim.

For each deferred out-of-scope finding, record a **named, greppable line** in the progress session — not only free prose — under a `### Coordination Notes` heading, using this fixed marker format:

```
COORDINATION-NOTE (open): [<deferring-task-id> → <owner>] <target-file-or-surface> — <one-line drift description> (deferred: <why it is out of this task's edit scope>)
```

**Token shape and owner self-check** (same rule as `documentation/deviation.md` Step 3b): always write `[<origin-task-id> → <owner>]`, where `<owner>` is a not-yet-run task id, a phase review, or a named nested repo (`docs-site`, `marketing-site`), never an owner placed in the body after a bare `[<origin>]` tag. Before writing the line, look the owner up in `{spec_path}/tasks/index.yaml`; if it has already `passed`, is `superseded`, or runs before anything could act on the note, re-address it to an owner that can still act. Origin: plugin-directory-submission pds-2-review L9 / Section 3 Rec 7.

**A supersession re-addresses the register in the same change.** When this task's change supersedes a phase or a task (sets its `status: superseded`, or records a supersession in `spec.md`), the same change re-addresses everything that names the superseded owner, so no note or deferral is left with an owner that will never run:

1. Find the open notes: `rg -n -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*→ <superseded-task-id>\]' {spec_path}/progress {spec_path}/spec.md` for each superseded task (and the phase review's id when a whole phase is superseded).
2. Find the AVL rows whose `Validated When` or deferral text names a superseded task or phase.
3. Re-address each one to the absorbing task id named in the supersession record, or to a named `follow-up.md` item when nothing in the spec absorbs it. For a note, emit a fresh `COORDINATION-NOTE (open): [<origin>, re-addressed → <new owner>] …` line-start token and flip the old copies to `(closed: superseded by session-NNN)`, per the flip rules below. For an AVL row, edit the deferral target in `spec.md` and quote the diff in the handoff.
4. Re-run both sweeps and record the counts (zero notes or rows still naming a superseded owner) in the documentation-result handoff.

Origin: plugin-directory-submission pds-review-full Section 3 Rec 5. Commit `31a93f9d` recorded the Phase 6 supersession durably but left 11 notes and 4 AVL rows pointing at superseded owners, so the closure review had to reconstruct the re-addressing (lesson `enumerate-then-reconcile-for-completeness-contracts`, supersession facet).

Emit one `COORDINATION-NOTE (open):` line per deferred finding, and surface the same line(s) in the documentation-result handoff so the orchestrator sees them. The `(open)` token is the greppable open-state marker: a downstream phase review greps `COORDINATION-NOTE \(open\)` across the spec's progress sessions and dispositions each one to closure (see the phase-review template's Context Loading Procedure). Do NOT invent a closure yourself — the note stays `(open)` until a review, or a later task with edit authority over the target file, resolves the drift and flips the token to `(closed: <resolving-task-or-review-id>)`.

**Notes addressed to a review are register tokens too.** A generator or evaluator handoff may address a note to a *review* rather than to a later implementation task, for example "`[pds-1-4 → pds-1-review]` a follow-up could pass `''` instead of `null`" or "flag for the phase review". Emit it in the session as a `COORDINATION-NOTE (open): [<task-id> → <phase>-review] …` token like any other deferred item, so the review's mandatory open-note sweep (`phase-review.md` Context Loading step 9) finds it *structurally*, not only if the reviewer happens to read every handoff. If such a note really needs no tracking (pure commentary with nothing for the review to decide or do), say so explicitly in the session with the line `review-addressed, no token: <one-line note>`. Do not let it survive only in the frozen handoff. Origin: plugin-directory-submission pds-1-4. Its generator addressed three notes to pds-1-review (the `add_submenu_page(null)` deprecation, the PostMeta scalar caveat, and the B015/B046 baseline-reason inaccuracy), but `session-004.md` carried only the A6 note. The deprecation surfaced as finding M1 only because the review read the handoff (pds-1-review Section 3 Rec 6).

**Every note — open OR closed, freshly-emitted OR re-carried — MUST be a literal per-item token that begins its own line**: `COORDINATION-NOTE (open): [<task-id> → <owner>] …` or `COORDINATION-NOTE (closed: <resolving-id>): [<task-id>] …`. It is NOT enough to enumerate the notes as a bulleted paraphrase under a `### Coordination Notes` / "Opened (carried forward)" section header, or to describe them in flowing prose with the marker mentioned inside a sentence. A section header, a bullet whose text paraphrases the note, or a prose narrative is invisible to the downstream closure sweep — the sweep greps for the literal `COORDINATION-NOTE (open):` token, and a re-carry that exists only as narrative silently vanishes from the ledger even though the session "mentions" it. Write the token first on the line; put any surrounding explanation in a separate sentence before or after, never in place of the token. This is the durable-greppable-artefact half of the `enumerate-then-reconcile-for-completeness-contracts` contract: reconciling the notes in prose while the greppable ledger stays empty satisfies neither the sweep nor the contract. Origin: docs-site ds-9-review M1 — ds-9-1's four re-carried notes were written as bulleted narrative under an "Opened" header, `rg 'COORDINATION-NOTE (open)' session-023.md` returned exit 1, and the `[ds-9-1 → domain-binding]` re-carry had no backing token anywhere.

**Closing a note a prior task/review opened — flip the token in its SOURCE location, not only the session file.** When this task *resolves* an out-of-scope drift that an earlier task or review recorded as `COORDINATION-NOTE (open)`, emitting a fresh `COORDINATION-NOTE (closed: <this-task-id>)` line in the current session is NOT enough on its own: the *origin* token — wherever it was first written (a prior `progress/session-NNN.md`, `project-plan.md`, a review report) — still reads `(open)` and will re-surface in the next phase's open-note sweep as a spurious finding. You MUST also flip the origin token in place. Checklist:

1. Find every copy addressed to this task with the anchored per-owner sweep: `rg -n -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*→ <this-task-id>\]' {spec_path}/progress`. For a note named by its origin, use the origin-anywhere form, `rg -n -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*<origin>[^]]*→ <owner>\]' {spec_path}/progress`, which also matches re-carried tags such as `[<origin>, re-carried → <owner>]`. Both forms list every copy, open or closed, so you see each carry-forward copy, and the `^` anchor keeps prose mentions out of the count. When the origin token lives outside `progress/` (`project-plan.md`, a review report), run the same pattern over that file too. The count includes inbound notes that earlier tasks of the same phase emitted to this task after the task prompt was written, so expect it to exceed a count the prompt states; reconcile the difference by listing each extra copy with its origin, rather than treating the mismatch as an error. Flip every copy this task closes.
2. Flip `(open...)` → `(closed: <this-task-id>, from <origin-tag>)` **in place at the source location**, preserving the origin task tag and the note body verbatim — change only the state token and append a one-clause closure note (what landed that resolved it).
3. Count the closures with the state-prefix form, `rg -c '^COORDINATION-NOTE \(closed: <this-task-id>' {spec_path}/progress`, and confirm the count equals the number of copies you flipped, with zero still `(open)` in the anchored per-owner sweep of item 1. Do not count closures with the anchored `\([^)]*\)` form: a closure clause that holds a parenthesis (a code token such as `minmax(0,1fr)`) ends `[^)]*` early, so the line drops out and the count runs short. Keep the anchored form for the open-note sweep, where the `(open)` token never holds a parenthesis. Write a closure clause without parentheses where you can (prose, or a code span without them); where you cannot, rely on the state-prefix count. Origin: go-live gl-7.55-1's documentation step, whose anchored count found 2 of the 3 notes it had flipped because the M1 clause held `minmax(0,1fr)` (phase-7.55-review Section 3 Rec 3).
4. **A partly carried note closes for what landed and re-opens narrowly for the rest.** When the landed change carries some of a note's items but not all, flip the note to `(closed: …)` in every copy for the carried items (naming them in the closure clause, with the per-item evidence below), and emit each uncarried item as one narrow new line-start token, `COORDINATION-NOTE (open): [<origin>, re-carried → <next owner>] <target> — <the one uncarried item> (deferred: …)`, addressed to an owner that can still act. Do not keep the whole note open for one item, and do not close it on a summary that covers the uncarried item.
5. **The inbound sweep is always run, and its result is a required handoff line.** Run item 1's anchored per-owner sweep for this task even when the rest of Step 3d is skipped (no deferred finding of your own). Record it in the documentation-result handoff as one line: the exact command, the hit count, and each hit's disposition (`closed: <file>:<line>`, `re-carried → <owner>: <file>:<line>`). A task's documentation overlay may add notes or targets to this sweep, but it never replaces the inbound command: an overlay that says "flip the note addressed to this task" still runs the full sweep, because notes emitted after the prompt was written are exactly the ones an overlay cannot name.
6. **A note whose owner has already passed never stays "as found".** When any sweep this step runs (the inbound sweep, or a carry-forward read of the register) finds an open note addressed to a task whose `status` in `{spec_path}/tasks/index.yaml` is already `passed`, nobody is left to close it. Do one of two things in this session: verify the surface the note names and, if its condition holds, flip every copy to `(closed: <this-task-id>, owner passed)` with the evidence in the closure clause; or, if it still needs work or a decision, emit a fresh `COORDINATION-NOTE (open): [<origin>, re-addressed → <phase>-review] …` token to the next phase review and flip the older copies to `(closed: superseded by session-NNN)`. Never write "left as found".

Origin of items 5 and 6: public-source-launch phase-2-review Section 3 Rec 5. `[psl-2-2 → psl-2-3]` and `[psl-2-2 → psl-2-4]` (`session-009.md:70,72`) were never flipped by their addressees: both documentation overlays said "flip a note addressed to psl-2-3 / psl-2-4", neither result recorded an inbound sweep, and psl-2-5, psl-2-6 and psl-2-7 then each wrote "left as found" until the phase review closed both as resolved in phase.

Origin of items 1 and 4: go-live gl-5-review Section 3 Rec 3 (the gl-5-1, gl-5-2 and gl-5-3 documentation prompts each restated the anchored sweep by hand; gl-5-2 counted 29 copies against an expected 28 and gl-5-3 counted 22 against 19, both from inbound notes of earlier gl-5-x tasks; gl-5-2's partial `vendor-tree` closure was a judgement call, settled by re-carrying the one item as its own token). The unanchored `rg -n 'COORDINATION-NOTE \(open\)' {spec_path}` form this replaces matched prose mentions and missed already-flipped copies.

Origin: rest-security-hardening rsh-5-1 recorded `COORDINATION-NOTE (closed: rsh-5-1)` in its session but left `project-plan.md`'s source token reading `(open)`; the phase-5 review had to perform the flip (L2). The docs-site phase-10→11 precedent is the same miss re-surfacing a resolved note as a spurious finding.

**Re-read every named row before you close a note.** Before flipping any note to `(closed: …)`, re-read each file, sentence or row the note names against the landed diff (this task's `git diff`, and the committed state of any nested repo it names), and quote the evidence per named item in the closure clause and in the documentation-result handoff: one line per row, with its `file:line` and whether the landed change keeps it true. A note that names rows ("rows 8, 9 and 15") is not closed by a summary of the deliverable ("the docs module ships"); if one named row is no longer true, the note stays `(open)` for that row, or a new note opens for it, addressed to a task with edit authority over that file. Take particular care when this task ports a behaviour to another host or entry point: a claim the note names that is scoped to the original host ("on the marketing site, …") is re-traced on the new host too (lesson `trace-docs-claims-per-execution-path`, ported-behaviour facet). Origin: go-live phase-4-review Section 3 Rec 3 (gl-4-3 closed `[gl-4-2 → gl-4-3]` rows 8, 9 and 15 as "docs module ships", session-020:81; row 15 still said only the marketing site records plugin-link clicks, after gl-4-3 had shipped the listener to docs, H1).

**Mandatory self-grep verification after writing the session.** Once the session file is written, run against it:

```
rg -n '^COORDINATION-NOTE \(open\)' {spec_path}/progress/session-{NNN}.md
```

The `^` anchor keeps a prose mention of the token out of the count; a real note always begins its line (Step 3e item 1). Origin: go-live gl-1-1, whose first draft quoted the literal token in a "no notes" sentence, so the unanchored self-grep returned 1 for 0 notes (gl-1-review Section 3 Rec 5).

Confirm the count of matched lines equals the number of open notes you carried forward (freshly-emitted + re-carried). A mismatch — especially exit 1 / zero hits when you carried at least one note forward — means the notes landed as prose or bullets, not as canonical tokens; re-emit them as literal per-item tokens and re-run until the count matches. Record the grep output (count == carried set) in the documentation-result handoff.

### Step 3e: Per-Item Ledger Discipline (General)

The Coordination-Note Carry-Forward Register above is the most common instance of a broader discipline that governs **any per-item ledger a documentation session writes** that a downstream reader must sweep mechanically — a completeness reconciliation, a deferral register, a carry-forward list, a rename/coverage ledger, a deviation set. Whenever the session emits such a ledger, apply the same two-part shape the coordination-note register uses:

1. **Emit one greppable line-start token per item.** Each item is a literal token that *begins its own line* — `COORDINATION-NOTE (open): …`, or the ledger's own fixed marker — never a bulleted paraphrase under a section header, never a mention buried mid-sentence in flowing prose. A section header, a paraphrasing bullet, or a narrative sentence is invisible to a downstream `rg` sweep: the sweep greps for the literal token, and an item that exists only as narrative silently vanishes from the ledger even though the session "mentions" it. Put any surrounding explanation in a separate sentence before or after the token, never in place of it.

2. **Self-grep before close.** Once the session file is written, run the ledger's grep against it, anchored to line start (`rg -n '^<literal-marker>' {spec_path}/progress/session-{NNN}.md`, so a prose sentence that quotes the marker is not counted), confirm the matched-line count equals the number of items you intended to record, and record the grep output (count == expected set) in the documentation-result handoff. A mismatch — especially exit 1 / zero hits when you recorded at least one item — means the items landed as prose or bullets, not as tokens; re-emit as literal per-item tokens and re-run until the count matches.

This is the durable-greppable-artefact half of the `enumerate-then-reconcile-for-completeness-contracts` contract, generalised past coordination notes: reconciling items in prose while the greppable ledger stays empty satisfies neither the downstream sweep nor the completeness claim. Any ledger whose value depends on a later reader grepping it — not only the coordination-note register — must be a self-grepped, one-token-per-line surface. Origin: docs-site ds-9-review M1 (coordination-note re-carries written as narrative under an "Opened" header; the closure sweep found none), promoted to the general ledger discipline at ds-review-full Section 3 T2 (human-approved).

### Step 3f: Runbook Chapter Corrections (Conditional)

Skip this step unless the task's inputs include a runbook-result (`handoffs/runbook-result-*.md`, shape in `templates/handoff/runbook-result.md`; the gate-only runbook variant, `base/human-gate-pipeline.yaml` rule (i)) whose `## Chapter corrections` or `## Deviations` section holds at least one item. Read every iteration's runbook-result and take the union. For these tasks the runtime switch at the top of this file reads the runbook-result's `## Deviations` section in place of a generator handoff's, so a `D{n}` there sends you to `deviation.md`, which points back to this step.

1. **Apply every item, in this session.** Apply every `## Chapter corrections` line and every `D{n}` to the chapter the line names: the corrected label, menu path, value or Pass block replaces the chapter's old text (it does not sit beside it), and a `D{n}` the maker accepted becomes the chapter's step. Keep the chapter's block contract (`operations/README.md` in this project): never rename or reletter a block.
2. **The edit boundary follows the record.** This step's edit boundary for `operations/` is the set of chapters those lines and `D{n}` entries name, not a list fixed at task creation. When the task prompt names fewer chapters, or gives an exact edit list, the record still wins: a chapter a correction names is in scope.
3. **A chapter this step truly must not edit gets one owned token.** Only when a named chapter is owned by an in-flight task (one whose uncommitted edits to it this step would collide with) emit one `COORDINATION-NOTE (open):` token per item, in Step 3d's shape, addressed to **the next task that edits that chapter**, and name that task in the token. Never address it to a later documentation step whose prompt fixes the same boundary: that step will carry it forward again rather than apply it.
4. **Ledger and self-check.** Record one line per item in the documentation-result handoff, `<chapter> Block <X> step <n>: applied at <file>:<line>`, `<chapter> Block <X> step <n>: applied: no edit needed (<why>)` for a listed correction the chapter already satisfies (quote the chapter text that already says it), or `<chapter> Block <X> step <n>: token → <task-id>` (Step 3e), and confirm the count equals the runbook-result's corrections plus its `D{n}` entries. A "no edit needed" item keeps its ledger line, so the count still reconciles; it is never dropped. Origin of the "no edit needed" line: go-live gl-7-1, whose documentation step met a listed correction (correction 4) the chapter already satisfied and had to invent a ledger line to keep the count (phase-7-review Section 3 Rec 6).
5. **Run the tests that read the edited files, then hand back.** After applying the corrections, run the tests that read the files you edited, and record the command and its exit in the documentation-result handoff. In this project that is at least `npx vitest run scripts/check-prefix-sweep.test.ts`, whose allowlist examples point into `operations/`; when unsure which tests read a file, run the full `npm run test -- --run`. A red result is fixed in this step, never handed back: this step is the last writer before the commit. Origin: public-source-launch psl-3-review H1 and Section 3 Rec 3. psl-3-6's documentation step applied seven corrections to `operations/release-free.md`, ran no test, and commit `c2cec3c5` left HEAD's Vitest run red (an allowlist `example:` pointer moved two lines; lesson `line-number-anchors-couple-every-edit-above-them`).

**Task-creation wording rule.** A task-creation prompt for a runbook task must not say "make exactly these edits, then nothing else" without adding "and every `D{n}` and correction the runbook-result records" (the same rule sits in `create-next-tasks` Step 3c).

Origin: go-live phase-6-review Section 3 Rec 2. gl-6-1's exact edit list excluded D2, which was handed to gl-8-4 as prose (M3); gl-6-2's `accounts.md`-only boundary left its `site-deploys.md` corrections unapplied (M1); gl-6-4's reflection says the carried credit note "had no obvious closer"; gl-6-5's two-chapter boundary left the `data-retention.md` half of a correction and the credit note re-carried again (M1, M4). The spec's Review Trigger ("correct the chapter in the same session") is only as strong as the step's permission to edit.

### Step 4: Evaluate Diagrams (Conditional)

Skip this step if the task's `diagrams` array is empty or absent.

When diagrams are specified, the `diagrams` array contains paths to diagram files (as provided by the orchestrator from the task folder index). Evaluate whether the completed work affects each listed diagram:

1. Read each diagram file at its path (e.g., `.context/praxis/diagrams/feature/flow.md`)
2. Assess the impact level:
   - **No impact**: The change does not affect what the diagram shows (e.g., internal refactoring that does not change the flow). No action needed.
   - **Minor update needed**: The change requires a straightforward update (e.g., renaming a participant, adding a step, updating a status). Invoke `/mermaid-diagram update {path} "{description-of-changes}"` to make the update directly.
   - **Major update needed**: The change significantly alters what the diagram shows (e.g., new actors, different flow structure, removed components). Invoke `/mermaid-diagram update-status {path} outdated "Code changed in task {task-id}: {brief reason}"` to flag for human review.
   - **Uncertain**: You cannot confidently determine the impact. Invoke `/mermaid-diagram update-status {path} outdated "Code changed in task {task-id}: {brief reason}"` to flag for review.
3. Sweep each listed diagram for every identifier this task deleted or renamed (`rg -n -F '<identifier>' <diagram>`, taking the identifiers from the generator's deletion table and refactor sweeps). Any hit is at least a minor update, made here, not deferred to a later task. Record each diagram's `/mermaid-diagram update` result. Origin: public-source-launch phase-1-review Section 3 Rec 5 (psl-1-3 deleted `isPremiumActive` and `FeatureFlagsProvider`, its documentation step saw both in `overall-architecture.md` and deferred them, and psl-1-5 left them, L2).
4. **When the Skill tool does not list `mermaid-diagram`** (a dispatched step often cannot invoke it), read `.frameworks/praxis/routes/mermaid-diagram/SKILL.md` and apply the operation's front-matter steps by hand: its `### update` or `### update-status` section (the `status`, `updated` and `changelog` fields), plus the fence edit for an update. Record in the session that the route was applied by hand.
5. **Every fence edit gets a render owner.** In a dispatched step the Mermaid render is denied, so for every diagram whose fence this step or its generator changed, record 'render left to the main thread' and emit a line-start `COORDINATION-NOTE (open): [<task-id> → <phase>-review] <diagram path> — fence edited, render not run (deferred: mermaid-cli is denied to dispatched steps; the main thread runs npx --yes @mermaid-js/mermaid-cli -i <path> -o <scratch>/<name>.svg)`. One token per diagram per phase review: if an open render note for the same diagram addressed to the same review already exists, cite it in your session instead of emitting a second. A front-matter-only edit (status, changelog) needs no render note. Origin: public-source-launch phase-2-review Section 3 Rec 6 (psl-2-5's documentation step hand-applied the route to five diagrams in about 17 tool calls; four fence-edited diagrams reached the phase review un-rendered with no token, L7; phase-1-review L1 was the same gap, and its overlapping notes, psl-1-4 and psl-1-5, are why the token is per diagram, not per task).

Decision guidelines for direct updates vs flagging:
- Make direct updates when the change is mechanical (renaming, reordering), the diagram structure stays the same, you can see exactly what needs to change, or the update is additive (new step in existing flow)
- Flag for review when the change fundamentally alters the flow or structure, multiple parts need coordinated changes, you are uncertain whether the diagram still applies, or the diagram's purpose or scope might have changed

When in doubt, flag for review. A false positive is better than silently letting a diagram become inaccurate.

### Step 5: Craft the Commit Message

**Reminder: you do NOT run `git commit`.** You craft the message string and return it in your handoff's `commit_message` field. The orchestrator executes the commit after you return. See the "DO NOT COMMIT — Hard Constraint" section above for the rationale.

Create a commit message following the `[task-id]: type - message` format, where type is one of: feat, fix, refactor, review, chore, test, docs.

#### Commit type selector — map deliverable shape to type

Commit-type semantics impact downstream changelog and release-note tooling. Pick the type that matches the task's PRIMARY deliverable shape, not the convenient default:

- **`feat`** — new production capability ships. The user-visible surface gains a feature, a new field type, a new REST endpoint, a new admin page. The task introduces something that wasn't possible before.
- **`fix`** — a bug is repaired in production code. The user-visible surface stops misbehaving. Use `fix` even if the task ALSO adds tests pinning the fix — the production-code repair is the load-bearing deliverable; the regression net is supporting evidence. Mid-phase regression-fix tasks (e.g., ifm-7.6-6's mass-migration preview popup layout repair) are canonical `fix`.
- **`refactor`** — production code is restructured WITHOUT changing user-visible behaviour. Tests should still pass against both pre- and post-refactor code without modification. Use `refactor` for extract-to-helper, rename, move-file, change-abstraction-layer tasks.
- **`review`** — a code review's findings are addressed in a review-fix step. The deliverable is remediation of named findings from a prior review handoff. Use `review` for review-fix tasks regardless of whether the underlying remediation is production code (`fix`-shaped) or test additions (`test`-shaped).
- **`chore`** — internal-only tooling, build-script, or housekeeping changes. The deliverable touches CI, dependencies, lint configuration, or build pipelines without changing production code or tests.
- **`test`** — pure test additions or test-only changes. The deliverable adds Vitest, PHPUnit, or Playwright tests without modifying production code. Use `test` for coverage-gap tasks (e.g., ifm-7.6-1 through ifm-7.6-5 in their non-deviation outcomes — pure test additions for the Phase 7.6 coverage matrix).
- **`docs`** — markdown / YAML / reference-doc updates without code changes. The deliverable updates `.context/praxis/` lessons, templates, or spec documents.

**Common selector errors**:

- A task that adds tests AND fixes a bug is `fix`, not `test`. The fix is the load-bearing deliverable; the regression net is evidence of the fix.
- A task that refactors production code AND updates tests to match is `refactor`, not `test`. The user-visible behaviour is unchanged; the refactor is the load-bearing deliverable.
- A task that adds a new feature AND tests it is `feat`, not `test`. The new capability is the load-bearing deliverable.

**Phase 7.6 worked example**: ifm-7.6-6's documentation prompt overrode the standard `test` default to `fix` because the task's deliverable was a regression repair (mass-migration preview popup layout) plus the regression net (Playwright + agent-browser tests). The orchestrator's authoring rationale documented this override. Codified at template level via ifm-7.6-review template-recommendation T-rec-4.

```
[task-id]: type - brief summary

Detailed description of what changed and why, written as flowing prose.
Reference specific components or patterns when they aid understanding.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}` — do NOT fill in your own model identity. The orchestrator's commit step substitutes the committing model's name at commit time; if you fill in your documentation-step model name, the commit-time substitution will overwrite your value and the handoff's recorded co-author will no longer match the committed audit trail. Keeping the placeholder lets the orchestrator's substitution be the canonical source. Keep the first line under 72 characters. If the task failed, note the failure reason.

#### Multi-repo tasks: one message and one complete staging list per repo

A task that edits files in more than one repo (the monorepo plus a nested repo such as `docs-site/` or `marketing-site/`) gets one commit message per repo touched, each with the same `[task-id]: type - message` subject form and its own complete staging list, so the orchestrator stages each repo from the list rather than repairing it. Return them as separate, labelled messages (monorepo, `docs-site`, `marketing-site`) in the handoff, each followed by its staging list. Build every list mechanically:

- **Monorepo list:** always the task's whole `handoffs/` directory (`{spec_path}/tasks/{task_id}/handoffs/`, which holds the generator, evaluator and documentation results, every process reflection, `index.yaml` and any `screenshots/`), the session file this step wrote, and both indexes (`{spec_path}/progress/index.yaml` and `{spec_path}/tasks/index.yaml`), plus every other monorepo file the task changed (source, `spec.md`, diagrams, `README.md`, `commands.json`). Derive the changed-file part from `git status --porcelain` at the monorepo root, not from memory.
- **Nested-repo list:** every file the task changed in that repo, from `git -C <nested-repo> status --porcelain`, staged with `git -C <nested-repo> add …`.
- **Never stage a nested repo's files from the monorepo.** The monorepo gitignores each nested repo, so a monorepo `git add marketing-site/…` either fails or forces an ignored path into the wrong history; nested-repo files belong only in that repo's list and commit.

A single-repo task keeps one message, and its list still follows the monorepo rule above. Origin: go-live phase-3-review Section 3 Rec 1. gl-3-1 and gl-3-4 listed every repo correctly only because their prompts spelled this out; gl-3-2's documentation step listed 4 monorepo files and gl-3-3's listed 5, while the orchestrator committed 13 (`df5e6b91`) and 14 (`78b7141c`), the difference being the handoff files and screenshots.

### Step 6: Write Process Reflection

Write a brief process reflection to `{spec_path}/tasks/{task_id}/handoffs/process-reflection-documentation.md` using the format defined in `handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Read/Edit/Bash calls, retries, files that were hard to locate, repeated search attempts. Do not describe what you documented — that belongs in the documentation result handoff.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`.

When the task is an audit-style task whose deliverable is a categorised findings document (round-trip audits, integration audits, end-to-end validation passes), populate the optional `audit_summary` block in the documentation result handoff. Read the audit deliverable, extract its headline counts (per-unit verdict counts), its standing high/medium findings, its named out-of-scope observations, and the list of routes/units audited. Omit the block (`null`) for non-audit tasks. The block lets downstream readers (full-spec reviews, retrospective documentation) parse audit outcomes structurally without re-reading every audit file.
