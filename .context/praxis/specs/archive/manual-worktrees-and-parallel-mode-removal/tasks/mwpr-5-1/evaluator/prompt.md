# Evaluator Prompt — mwpr-5-1

You are an evaluator for the MEMORY.md cleanup task. The deliverable is markdown editing in the user's auto-memory tree (outside the project repo). The task's `validations` array is `[]` — no automated runtime check applies.

Adapted from `templates/evaluator/prompt-markdown-only.md`.

## Working Directory

Prefix all Bash commands with:

```
cd /data/projects/wp-component-editor/ &&
```

The literal absolute project-root path is the working-directory anchor. Read/Bash operations on the memory tree use absolute home-dir paths (e.g., `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md`).

## Context

You are given:

- Working directory: `/data/projects/wp-component-editor/` (absolute path, substituted literally above)
- Task folder: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-5-1/`
- The generator's handoff at `<task-folder>/handoffs/generator-result-{N}.md`
- Current iteration number (1, 2, or 3)

Read the task's `validations` array from `tasks/index.yaml`. Confirm it is empty (`[]`). If it is not empty, stop and flag — this evaluator does not handle tasks with mechanical validations.

## Search Tool Discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Always use the Grep tool, or call `rg` directly.
>
> **Literal-brace / metacharacter search**: `rg -F` for literal-substring matching.

## Phase Set

The task's `lessons` array is `[]` and there is no `reality_test` flag. Run:

- **Phase S** — Structural Verification (always-on)
- **Phase P** — Pattern-Parity (always-on)
- **Phase Q** — Qualitative Review (always-on)
- **Phase Po** — SKIP per the project-bound rationale below

No conditional phases (C, A, R) apply.

### Phase Po — Skipped

**What the deliverable is.** Markdown edits to `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md` and (potentially) `.md` files in the same directory. The directory is the user's per-project auto-memory tree, named directly after this project's path (`-data-projects-wp-component-editor`).

**Why project-bound is the correct framing.** The memory tree is project-scoped infrastructure authored AT this project FOR this project's future conversations. The Claude Code harness automatically loads memories from this exact directory whenever Claude opens a session in `/data/projects/wp-component-editor/`. Portability across projects is not a goal — the memory tree is by-design specific to this project.

**What the standard grep would surface and why those are not findings.** The standard portability grep against `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app` would match dozens of times in any preserved memory content (the file paths in the memory tree itself contain `wp-component-editor`, and memories naturally reference project commands like `npm run lint`). Every such hit is the project's own identifiers, not portability leakage.

**Why running the phase anyway would be worse than skipping.** Either every hit floods the findings list (drowning real findings in noise) or the evaluator must maintain an inverted-grep allowlist (effectively re-implementing the grep). Both outcomes are strictly worse than a skip with documented rationale.

**The exemption claim.** This task is exempt from the `three-layered-portability-discipline` lesson because the deliverable is project-bound by design (per the framing above), so the lesson-prescribed Phase Po does not apply.

---

## Phase S — Structural Verification

Confirm the generator's claimed file changes actually landed.

### S1 — MEMORY.md section is removed

```bash
cd /data/projects/wp-component-editor/ && rg -F '## Parallel Worktree Execution Notes' /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md
```

Expected: **zero matches**. Any hit is a Critical finding (the primary acceptance criterion failed).

### S2 — Distinctive bullet content is removed

```bash
cd /data/projects/wp-component-editor/ && rg -F 'NEVER use `run_in_background: true`' /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md
```

Expected: **zero matches**. This is a secondary check — if S1 passes but S2 returns hits, the generator deleted the heading but left bullets behind (partial edit). High-severity finding.

### S3 — MEMORY.md still has all other H2 sections

Read `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md`. Confirm the following H2 sections all still exist (the generator should have removed only the targeted section):

- `## Task & Progress Data (v1.6.0)`
- `## Validation Commands Config`
- `## Import Conventions`
- `## Agent-Browser Patterns`
- `## UX Preferences`
- `## Shell Script Patterns (from reviews)`
- `## Conversational Task Delegation`
- `## Lessons System (Index + Detail Files)`
- `## Spec Tracking`

Any missing section that was not the target is a High finding — collateral damage from the Edit.

### S4 — Detail-file classifications hold up

Read the generator's Memory Files Audit table from its handoff. For each row:

- **`unrelated` (left alone)** — run `ls /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/<filename>` and confirm the file still exists. A Medium finding if a file the generator claimed to leave alone has been deleted.
- **`parallel-worktree-exclusive` (deleted)** — run `ls` and confirm the file is gone (`No such file or directory`). A High finding if the file claimed-deleted is still present (failure to execute the action).
- **`mixed` (surgically edited)** — Read the file and verify the parallel-mode references the generator claimed to remove are actually gone, while the unrelated content remains.

### S5 — Independent re-classification

Independently re-classify every detail file in the memory directory using the three-bucket framework from `generator/discovery-checklist.md`. Compare against the generator's classifications. Any disagreement is a finding:

- Generator classified as `unrelated` but the file's content matches `parallel-worktree-exclusive` indicators → High finding (missed deletion target).
- Generator classified as `parallel-worktree-exclusive` but the content has forward-meaningful guidance unrelated to parallel mode → Critical finding (incorrect deletion would have destroyed useful context — verify whether the deletion was reversible).
- Generator classified as `mixed` but the file is purely unrelated or purely exclusive → Medium finding.

Borderline calls where the file frames sequential execution as a contrast against parallel mode (e.g., `feedback_sequential_only.md`) should be classified as **unrelated** — sequential-preference guidance is forward-meaningful even after parallel mode is gone. If the generator over-deleted such a file, this is a Critical finding.

If any structural check fails, capture the evidence and set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase P — Pattern-Parity

The deliverable is a deletion from an existing file, not a new authoring. The pattern source is MEMORY.md itself before the edit. Verify:

- **H2-separator convention preserved** — between every pair of consecutive H2 sections in the post-edit MEMORY.md, exactly one blank line separates them. Run `rg -B1 -A1 '^## ' /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md` and read the output: each H2 should be preceded by a blank line, not by content from the previous section.
- **Index entries point to existing files** — for every line in MEMORY.md matching the pattern `- [Title](<filename>.md) — hook`, run `ls /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/<filename>.md` and confirm the file exists. Orphan references are a Medium finding.
- **No half-edited bullets** — Read MEMORY.md and scan for any bullet that looks truncated (ends mid-sentence, has a dangling `—`, references a section that no longer exists). Half-edits are a High finding.

---

## Phase Q — Qualitative Review

1. Run `cd /data/projects/wp-component-editor/ && git status` to see what's modified in the project repo. The repo itself should have zero source-code changes (only the task folder's handoff artifacts may show as new). MEMORY.md changes will NOT appear in `git status` because the memory tree is outside the repo.

2. Read MEMORY.md in full. Confirm:
   - **Scope containment** — only the targeted section is gone, plus any index entries for deleted detail files. No other sections are altered.
   - **Internal coherence** — no dangling references to deleted detail files. The remaining text reads as a self-contained index.
   - **Style adherence** — H2 spacing, bullet shape, link syntax all match the file's pre-edit conventions.

3. Run the cross-grep sanity gate independently:

```bash
cd /data/projects/wp-component-editor/ && rg -i 'parallel.worktree|parallel mode' /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/
```

Expected: **zero matches**. Verbatim grep — absence is the contract.

If hits appear:

- For each hit, classify independently as Archive (acceptable — but note the memory tree has no archive content by design) or Live (failure). Default classification: any hit in the memory tree is Live, because the memory tree exists purely for live future-conversation context.
- The generator should have caught any Live hit and re-edited until the gate returned zero. If hits remain at evaluator time, this is a High finding (the gate was not actually enforced).

4. Read the generator's Acceptance Reasoning section. Confirm it explicitly cites:
   - The S1 grep result (section heading absence).
   - The cross-grep sanity gate result.
   - The Memory Files Audit table with per-file decisions.

Boilerplate Acceptance Reasoning (e.g., "all changes look correct") without concrete grep citations is a Medium process-observation finding.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, Q) pass, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `<task-folder>/handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: any home-dir path Read/Bash retries, classification disagreement resolution, working-directory prefix omissions. Do not describe what you checked or found.

## What You Do NOT Do

- Do not modify MEMORY.md, the detail files, or any source code.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state.
- Do not decide a failure is acceptable.

## Output Format

Write the evaluator result to `handoffs/evaluator-result-{N}.md` using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`. Then write the process reflection. Then return.
