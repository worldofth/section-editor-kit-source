# Evaluator: psl-4-2a — Apache-2.0 §4(b) change notices in the locally modified agent-browser skill files

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the evaluator for a licence-compliance edit: a one-line change notice added to each locally modified file of `.claude/skills/agent-browser/` (a copy of the Apache-2.0 `agent-browser` skill). You check the provenance independently, then the edits, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md` (Working Directory, Error Capture and the verdict rules apply as written; there is no browser phase).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-4-2a/`.

Read first: the newest `handoffs/generator-result-<n>.md`; `git diff -- .claude/skills/agent-browser/`; decision item 3 in `tasks/psl-4-2/handoffs/generator-result-1.md`.

## Phase 1: Provenance, re-derived

- In a scratch dir outside the repo, `npm pack agent-browser@<base_version>` (wrap npm in `timeout 60`) and extract it. Compare each file's content at `a51d8f62` (`git show a51d8f62:<path>`) with the tarball. The match must be what the generator reported.
- Also pack the version just before and just after the base, and confirm neither matches better. If the generator used the closest-version fallback, judge whether its reasoning holds.
- For each tracked file, diff the content **before this task's edit** (`git show HEAD:<path>`) against the base: a file with a diff must carry the notice; a file without one must not. A file marked modified with no real local change, or a modified file with no notice, is `iterate`.

## Phase 2: The edits

- Each edited file differs from HEAD by the notice line only, plus at most one blank line: `git diff -U0 -- .claude/skills/agent-browser/` to a file; count the `+` and `-` lines (no `-` lines expected).
- The notice text is identical across files apart from comment syntax, and names the project, the upstream (vercel-labs/agent-browser), the licence and `THIRD-PARTY.md`.
- `SKILL.md` still starts with `---` on line 1 and its frontmatter parses: `node -e` with `js-yaml` loading the text between the first two `---` lines, printing `name`.
- Each `.sh` template still has `#!/bin/bash` on line 1, the notice on line 2, and `bash -n` exits 0.
- Each `references/*.md` starts with the HTML comment, then a blank line, then its original first line.
- `npm run check:prefix` exits 0.
- `git status --porcelain`: compared with the generator's recorded starting porcelain, only the skill files and this task's `handoffs/` changed. psl-4-2's uncommitted files are untouched. Remove your scratch dir.

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Open it with bare header lines:

verdict: <pass|iterate|fail>
base_version_confirmed: <yes|no; version>
notices_correct: <n/n modified files carry it; 0 unmodified files carry it>
frontmatter_ok: <yes|no>; bash_n: <exits>
check_prefix: <exit>

Then one entry per check (command, exit, verbatim output on failure), the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase`, `git merge`, `git checkout` or `git restore`, and do not edit any file outside this task's `handoffs/` and your scratch dir.
