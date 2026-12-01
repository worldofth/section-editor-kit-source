# Generator: psl-4-2a — Apache-2.0 §4(b) change notices in the locally modified agent-browser skill files

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator adding licence change notices to vendored files. `.claude/skills/agent-browser/` is a copy of the skill shipped in the Apache-2.0 package `agent-browser` (vercel-labs). The copy has local additions, and Apache-2.0 §4(b) requires modified files to "carry prominent notices stating that You changed the files". Follow `.context/praxis/templates/generator/general.md`: § How to Work (including § Verifying framework specifics: provenance comes from published package contents, never memory), § Boundaries and § Output Format. The evaluator re-runs everything.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`.

## Why this task exists

psl-4-2's licence audit (A6) found the folder (`tasks/psl-4-2/handoffs/generator-result-1.md`, decision item 3 and the Licence audit table). On 2026-12-01 the maker chose option (b): a one-line change notice in each modified file. The folder ships in the public source export, so the notices must be in place before psl-4-4 pushes.

## Read first

- `tasks/psl-4-2/handoffs/generator-result-1.md` decision item 3 (the provenance evidence).
- `git ls-files .claude/skills/agent-browser/` (10 files at task creation: `SKILL.md`, six `references/*.md`, three `templates/*.sh`).
- `git log --follow --format='%h %ad %s' --date=short -- <file>` for each file. The folder was added at `a51d8f62` (2026-02-06, "update praxis"); later commits may have edited it.
- The installed global copy: `$(npm root -g)/agent-browser/` (version 0.9.1 at task creation). **All 10 files differ from it byte for byte, but that is not proof of a local change**: the copy was taken from an earlier upstream version.

## What to do

### 1. Find the upstream version the copy came from

- `timeout 60 npm view agent-browser versions --json` and `time --json` (npm can hang after printing; always use a timeout) and list versions published before 2026-02-06.
- In a scratch dir outside the repo (`mktemp -d`), `npm pack agent-browser@<v>` for candidate versions (newest before 2026-02-06 first, then step back) and extract each. Compare each file's content at `a51d8f62` (`git show a51d8f62:<path>`) with the tarball's `skills/agent-browser/<rel>` (or wherever the tarball keeps the skill; record the path).
- The **base version** is the one whose files match the `a51d8f62` content (all, or the most). Record the comparison table: version × file → same/different.
- If no version matches any file exactly, pick the closest by total diff lines, record why, and say so plainly in the handoff.

### 2. Decide which files are modified

For each tracked file, `diff` the current repo content against the base version's file. A file is **modified** if there is a diff. Quote a short excerpt of each file's diff (the first hunk or two) in the handoff. Files that are identical to the base get no notice. A file that does not exist upstream at all is a local addition: it gets the notice too, worded as an addition (see below).

### 3. Add the notice to each modified file

The notice text (one line; keep the wording identical across files apart from the comment syntax):

`Modified by Section Editor Kit: local changes to the agent-browser skill (vercel-labs/agent-browser, Apache-2.0). See THIRD-PARTY.md.`

Placement, so each file keeps working:

- `SKILL.md`: the YAML frontmatter must stay the first thing in the file (Claude Code parses it). Put `<!-- <notice> -->` on its own line directly after the closing `---`, followed by a blank line.
- `references/*.md`: `<!-- <notice> -->` as the first line, then a blank line, then the existing `# Heading`.
- `templates/*.sh`: `# <notice>` on the line directly after `#!/bin/bash`. The shebang stays line 1.

Use the Edit tool. Change nothing else in any file (no whitespace or line-ending changes; `git diff --stat` shows exactly +1 or +2 lines per edited file).

## Gates you run yourself

1. `head -5` of each edited file: frontmatter or shebang still first.
2. `bash -n` on each `.sh` template: exit 0.
3. `npm run check:prefix` (exit 0). The notice's plain words "Section Editor Kit" are not a prefix identifier, but confirm.
4. `git diff --stat -- .claude/skills/agent-browser/` and `git status --porcelain`: only the edited skill files and this task's `handoffs/` are new changes. psl-4-2's uncommitted work is already in the tree (`scripts/export-source*`, `scripts/check-package-pro*`, `scripts/check-prefix-sweep*`, `.context/praxis/config/commands.json`, `release-source/THIRD-PARTY.md`, psl-4-2's handoffs). Do not touch it. Record the porcelain before you start so the comparison is exact.
5. Remove the scratch dir.

## Boundaries

- Files you may change: the tracked files under `.claude/skills/agent-browser/` (the notice line only), and this task's `handoffs/`.
- Do not edit `release-source/THIRD-PARTY.md`. It belongs to psl-4-2, which will update its wording from your result. Put the proposed sentence in your `For psl-4-2:` line.
- Do NOT run `git commit`, `git add`, `git stash`, `git rebase`, `git merge`, `git checkout` or `git restore`. The orchestrator owns all git operations. No sub-agents.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`. Open it with bare header lines:

base_version: <version; how matched (n/10 files identical at a51d8f62)>
modified_files: <count>; <list>
unmodified_files: <count>; <list>
notice: <the exact text>
bash_n: <exit per .sh>
check_prefix: <exit>

Then the evidence per step: the version table, the per-file diff excerpts, the edits, `## Gates`, and these lines:

- `For psl-4-2:` a sentence for `THIRD-PARTY.md` saying which files carry the change notice and the base upstream version.
- `For psl-4-review:` anything surprising about the provenance.

Add a Deviations section per `handoff/generator-result.md` § Deviations, and a process reflection at `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
