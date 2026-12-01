# Detail File Discovery and Classification Checklist

A reusable static-context checklist for generator tasks whose deliverable is a **discovery + classification sweep** over a tree of markdown (or other text) files — typically the user's auto-memory tree, a system-level config tree, or any directory where files must be read, classified into action buckets, and then deleted, surgically edited, or left alone.

This checklist is the static-context counterpart to the task's generator prompt. The task prompt names the target directory, the target keyword set (the content the sweep is excising), and the three action buckets. This checklist operationalises the per-file procedure.

## When to load this checklist

Reference this file from a generator prompt when the task involves:

- A directory of `.md` files where each file must be classified independently, and the classification dictates per-file action (delete / edit / leave).
- A "do not over-delete" failure mode where a file's content is borderline-meaningful and incorrectly classifying it as exclusive-to-the-excised-topic would be unrecoverable (e.g., the file is outside the project repo and not git-tracked).
- A cross-grep sanity gate at the end of the sweep where the residue count must be zero (or fully classified into Archive vs Live).

If the task is a single-file edit, or a sweep over files whose classification is mechanical (e.g., "delete every file whose name starts with `parallel_`"), this checklist is over-engineered. Use a simpler inline instruction in the generator prompt.

## Step A — Enumerate the directory

Run from the project root:

```bash
cd /data/projects/wp-component-editor/ && ls -la <target-directory>
```

Capture the full listing in your handoff's audit section (the task prompt typically names this section "Memory Files Audit", "Sweep Files Audit", or similar). Note the files present at task-execution time may differ from what was present at task-creation time — the user or a prior task could have added or removed files in the interim. The runtime `ls` is the source of truth.

## Step B — Read each file in full

For every file in the directory that the task prompt names as in-scope, use the Read tool with its **absolute path**. Capture the file's full content mentally (or copy a brief content summary into the audit section).

**Frontmatter scan is mandatory.** When a file has YAML frontmatter (a `---`-delimited block at the top of the file with key-value entries like `name:`, `description:`, custom keys), scan the frontmatter fields for the target keyword set alongside the file's prose body. Frontmatter content is part of the file's classification surface even though it is structurally distinct from the prose — a keyword hit in `description:` is a real hit and must be addressed in the same Edit pass as any body hit, not discovered later via the cross-grep sanity gate.

This applies to all frontmatter fields the file declares, not just the canonical ones. Custom keys are common in domain-specific files; treat the entire frontmatter block as in-scope for the keyword scan.

## Step C — Classify each file into one of three buckets

For each file, decide one classification. The task prompt names the target keyword set and the three buckets; the canonical shape is:

### Bucket 1: target-topic-exclusive (action: delete)

The file's content exclusively describes the topic being excised. Indicators:

- Title or first paragraph names the topic by its canonical name.
- Content references the topic's mechanics, code paths, or distinguishing artefacts.
- The file would lose its reason for existing once the topic is gone (its guidance is unactionable in the post-excision world).

Action: delete the file via Bash. Use:

```bash
cd /data/projects/wp-component-editor/ && rm <absolute-path-to-file>
```

Confirm deletion with `ls` and capture the before/after listing in the audit.

If an index file (e.g., `MEMORY.md`'s UX Preferences list, a `lessons/index.yaml`, a `tasks/index.yaml` `dependencies` field) references the deleted file, also remove that index entry in the same task — orphan references are a finding.

### Bucket 2: unrelated (action: leave alone)

The file's content has nothing to do with the target topic. Indicators:

- The file's topic is unambiguously something else.
- A `rg -i '<keyword-set>'` against the file returns zero matches, OR returns only references that frame the target topic as already-historical / contrasted-as-rejected-alternative (the file's content is still meaningful after the excision lands).

Action: leave alone. Record the classification with a brief content-summary in the audit.

### Bucket 3: mixed (action: surgical Edit)

The file mixes target-topic content with other content the user still relies on. Indicators:

- The file has a primary topic unrelated to the target, AND contains one or more sentences/paragraphs that describe the target topic in a way that becomes stale once the topic is excised.
- A `rg -i '<keyword>'` returns hits inside paragraphs whose other content is still relevant.
- A frontmatter field contains a target-keyword hit (the Step B mandate ensures these surface before the cross-grep gate runs, not after).

Action: surgical Edit. Use the Edit tool with the absolute path. Remove only the target-topic-specific sentences/paragraphs/frontmatter-field-fragments, preserving everything else. Capture the before/after diff (the `old_string` removed, the `new_string` left in place) in the audit.

When a file requires Edits in both the frontmatter AND the body, apply both Edits in the same task pass — do not rely on the cross-grep sanity gate to surface the second site. The gate is a backstop, not a discovery tool.

## Step D — Borderline cases

The canonical borderline pattern is: *a file whose content names the target topic only to frame the user's preference for the alternative.* For example, a `feedback_sequential_only.md` that says "never enter Parallel Execution Mode even when batch is eligible" — the sentence describes user preference, not the mechanics of the target topic. After the target topic is excised, the sentence is still meaningful (it pins the preference as a historical guard).

The distinguishing question for borderline cases:

> *Once the target topic is fully removed from the framework, does this content still carry forward-meaningful guidance for future conversations or future tasks?*

If yes, classify as **unrelated** (leave alone). If no, classify as **target-topic-exclusive** (delete). If the file mixes both — for example, the preference-framing sentence is forward-meaningful but the surrounding paragraph cites mechanics or code paths that no longer exist — classify as **mixed** (surgical edit) and remove only the no-longer-meaningful portions.

When the choice between `unrelated` and `mixed` is genuinely ambiguous, **prefer `mixed` with a surgical edit** if doing so removes references to code or mechanics that the excision arc has already deleted. The surgical edit produces a cleaner forward-meaningful state. When in doubt, document the reasoning explicitly in the audit so the evaluator can verify the classification.

Capture borderline-case reasoning explicitly in the audit — the evaluator will independently re-classify and verify the decisions hold up. For tasks operating on a **not-git-tracked tree**, the evaluator's independent re-classification is the unrecoverability backstop; reviewer-overrides-generator is the safety net that prevents over-deletion from leaking to the user's environment with no `git revert` available.

## Step E — Record decisions in the handoff

In the generator handoff, include an audit table with these columns:

| File | Read-result summary | Classification | Action taken | Rationale |

One row per file. Be explicit about each classification decision — the evaluator will independently re-classify and verify your decisions hold up.

The audit table is the contract for the cross-grep sanity gate's verification: every hit returned by the post-edit grep should map to either an Archive classification (historical-narrative substring matches in retained files) or a file you classified as `mixed` and surgically edited (where the remaining hits are by-design retained context).

## Step F — Run the cross-grep sanity gate

After all Edits and deletions land, run the gate command named by the task prompt (typically `rg -i '<keyword-set>' <target-directory>`). The expected result is zero matches, OR a small set of hits that map exclusively to Archive-classified content (historical-narrative substrings).

Cite the gate's final result in the handoff's Acceptance Reasoning section. If hits appear that do not map to a documented Archive or mixed-file-retention rationale, investigate each one, apply a corrective Edit, and re-run the gate until it returns the expected result.
