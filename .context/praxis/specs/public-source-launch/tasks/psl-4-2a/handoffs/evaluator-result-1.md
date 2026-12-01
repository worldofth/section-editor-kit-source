verdict: pass
base_version_confirmed: yes; agent-browser 0.9.1
notices_correct: 4/4 modified files carry it; 0 unmodified files carry it
frontmatter_ok: yes; bash_n: 0 (authenticated-session, capture-workflow, form-automation)
check_prefix: 0

# Evaluator Result: psl-4-2a (iteration 1)

## Phase 1: Provenance, re-derived

- `timeout 60 npm pack agent-browser@{0.9.0,0.9.1,0.9.2}` in a mktemp scratch dir outside the repo: exit 0 each. Compared `git show a51d8f62:<path>` (plus a final newline, the known EOF artefact) with each tarball's `package/skills/agent-browser/<path>`. The number is the count of differing diff lines.
  - 0.9.1: 0 differences in all 10 files.
  - 0.9.0: SKILL.md differs (10 lines); the other 9 match.
  - 0.9.2: 0 differences in all 10 files, the same as 0.9.1. It was published 2026-02-10, after `a51d8f62` (2026-02-06T12:45:44Z), so it cannot be the vendored source. 0.9.1 (published 2026-02-05) is the newest version that existed at vendoring time and is the only one that fits. The generator's conclusion holds and no closest-version fallback was needed.
- `git show HEAD:<path>` (the state before this task) against `a51d8f62`:
  - Differ: SKILL.md (59 lines), references/session-management.md (8), templates/authenticated-session.sh (2), templates/form-automation.sh (4). These are the four files that were edited.
  - No diff: authentication.md, commands.md, proxy-support.md, snapshot-refs.md, video-recording.md, capture-workflow.sh. None carries a notice (`rg -c` over the six: no match, exit 1).
  - So every modified file has a notice, no unmodified file has one, and the modified set matches the generator's list.

## Phase 2: The edits

- `git diff -U0 -- .claude/skills/agent-browser/`: 4 files; the only `-` lines are the diff headers (`---`); added lines are SKILL.md +1, session-management.md +2 (notice and a blank line), authenticated-session.sh +1, form-automation.sh +1. Within the limit.
- Notice text: identical in all four files apart from comment syntax. It names Section Editor Kit, vercel-labs/agent-browser, Apache-2.0 and `THIRD-PARTY.md`.
- SKILL.md: line 1 is `---`; `js-yaml` loads the frontmatter and prints `name` = `agent-browser`.
- Both edited `.sh` files: `#!/bin/bash` on line 1, notice on line 2. `bash -n` exits 0 for all three templates.
- session-management.md: HTML comment on line 1, blank line 2, `# Session Management` on line 3.
- `npm run check:prefix`: exit 0, `clean: 0 hits (1038 files scanned, 31 binary skipped)`.
- `git status --porcelain`: the four skill files are modified. The other entries match the dispatch snapshot, plus `tasks/index.yaml` and `tasks/psl-4-2b/`, which the orchestrator said are its own bookkeeping. psl-4-2's files are untouched. The scratch dir is removed and confirmed gone.

## Findings

None. The edits are minimal and correct, and the provenance holds up independently.

Observation, not blocking: the six unmodified files lack the final newline relative to upstream. This has no bearing on §4(b), and the generator already flagged it.

## Verdict

pass (iteration 1)
