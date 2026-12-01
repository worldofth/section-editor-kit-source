# Detail File Discovery and Classification Checklist

The user's auto-memory tree at `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/` contains `MEMORY.md` (the index) plus zero or more `.md` detail files referenced by the index. Phase 5 requires removing any detail file that exclusively describes parallel-mode worktree execution. This checklist operationalises the discovery and classification procedure.

## Step A — Enumerate the directory

Run from the project root:

```bash
cd /data/projects/wp-component-editor/ && ls -la /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/
```

Capture the full listing in your handoff's Memory Files Audit section. Note the files present at task-execution time may differ from what was present at task-creation time — the user could have added or removed memories in the interim. The `ls` is the runtime source of truth.

At task-creation time, the directory contained:

- `MEMORY.md` (the index — this is the file you Edit in Step 3 of the main prompt, not delete)
- `feedback_auto_mode_not_decision_bypass.md`
- `feedback_negative_instructions_need_positive_form.md`
- `feedback_no_dev_harness.md`
- `feedback_playwright_output_dirs.md`
- `feedback_sequential_only.md`
- `feedback_test_failures_never_out_of_scope.md`

From the filenames alone, none of these appear to be parallel-worktree-execution-specific — they all carry the `feedback_` prefix and describe UX/process preferences unrelated to parallel-mode orchestration. But filenames are not authoritative; classification requires Reading each file's content.

## Step B — Read each detail file

For every `.md` file in the directory other than `MEMORY.md`, use the Read tool with its absolute home-dir path. Capture the file's content mentally (or copy a brief content summary into the handoff's Memory Files Audit section).

## Step C — Classify each file into one of three buckets

For each detail file, decide one classification:

### Bucket 1: parallel-worktree-exclusive (action: delete)

The file's content exclusively describes parallel-mode worktree execution. Indicators:

- Title or first paragraph names parallel mode, parallel batches, parallel waves, parallel dispatch.
- Content references `worktree-setup.sh`, `worktree-merge.sh`, `worktree-cleanup-all.sh`, registry tracking, or any parallel-mode-specific orchestration shape.
- The file would lose its reason for existing once parallel mode is gone (its guidance is unactionable in a sequential-only world).

Action: delete the file via Bash. Use:

```bash
cd /data/projects/wp-component-editor/ && rm /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/<filename>.md
```

Confirm deletion with `ls` and capture the before/after listing in the audit.

If `MEMORY.md`'s index references the deleted file (a line like `- [Title](filename.md) — hook`), also remove that index line in your MEMORY.md Edit pass.

### Bucket 2: unrelated (action: leave alone)

The file's content has nothing to do with parallel-mode worktrees. Indicators:

- The file's topic is unambiguously something else (auto-mode behaviour, dev harness, playwright dirs, sequential-execution preferences contrasted only against the absent parallel mode by past convention, etc.).
- A `rg -i 'parallel|worktree'` against the file returns zero matches, OR returns only references that frame the parallel mode as already-historical (e.g., "sequential execution only" — describes user preference, does not depend on parallel mode existing).

Action: leave alone. Record the classification with a brief content-summary in the audit.

### Bucket 3: mixed (action: surgical Edit)

The file mixes parallel-worktree content with other content the user still relies on. Indicators:

- The file has a primary topic unrelated to parallel mode, AND contains one or more sentences/paragraphs that describe parallel-mode behaviour in a way that becomes stale once parallel mode is gone.
- A `rg -i 'parallel'` returns hits inside paragraphs whose other content is still relevant.

Action: surgical Edit. Use the Edit tool with the absolute home-dir path. Remove only the parallel-mode-specific sentences/paragraphs, preserving everything else. Capture the before/after diff (the `old_string` removed, the `new_string` left in place) in the audit.

## Step D — Borderline cases

If a file is borderline — for example, `feedback_sequential_only.md` might say "never enter Parallel Execution Mode even when batch is eligible" as a way of stating user preference for sequential execution — read carefully. The sentence describes user preference, not parallel mode mechanics. After parallel mode is gone, the sentence is still meaningful (it pins the preference as a historical guard). Classify as **unrelated** (leave alone) — the sentence is forward-meaningful even though it names parallel mode.

The distinguishing question for borderline cases:

> *Once parallel mode is fully removed from the framework, does this content still carry forward-meaningful guidance for future conversations?*

If yes, classify as unrelated (leave). If no, classify as parallel-worktree-exclusive (delete). If the file mixes both, classify as mixed (surgical edit) and remove only the no-longer-meaningful portions.

Capture your borderline-case reasoning explicitly in the audit so the evaluator can verify the classification.

## Step E — Record decisions in the handoff

In your generator handoff, include a Memory Files Audit table with these columns:

| File | Read-result summary | Classification | Action taken | Rationale |

One row per detail file. Be explicit about each classification decision — the evaluator will independently re-classify and verify your decisions hold up.

The audit table is the contract for the cross-grep sanity gate's verification: every hit returned by the post-edit grep should map to either an Archive classification (none expected here — the memory tree has no archive content) or a file you classified as `mixed` and surgically edited (where the remaining hits are by-design retained context).
