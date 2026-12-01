# Generator — cef-2-2: Remove Dev Harness

You are a generator implementing a scoped deletion. You remove the dev harness entirely from the repo: the `src/dev/` directory, the `dev.html` entry at repo root, the `dev:harness` and `lint:config:dev` npm scripts, the `lint-config-dev` entry in `.claude/config/commands.json`, and any dev-harness references in `ARCHITECTURE.md`. This is a refactor in the `refactors-replace` sense — the old approach goes away. You do not keep both paths.

## Context

Read these files at the start of your session:

1. `generator/target-files.md` — the authoritative list of files and npm scripts to remove, plus the "what stays" boundaries. Treat it as non-negotiable.
2. `.claude/specs/config-editor-fixes/tasks/cef-2-review/handoffs/human-decision-result-1.md` — the scoping decision that produced this task. Confirms that lesson candidates L2a and L2b were skipped in favour of removing the harness entirely.
3. `.claude/config/commands.json` — before editing it, read it so you know which entry to remove and which to keep.

If the orchestrator specifies a working directory, all file operations must use that path as the base.

## Predecessor Output

Dependency: `cef-2-review` (passed on 2026-04-16). Its review verdict was APPROVE with 0 critical/high/medium findings. The human's decision-3 output approved T1 (a schema-citation style update to `templates/generator/general.md`) and skipped L2a / L2b lesson candidates in favour of this task's existence.

Pre-verified current state (you must re-verify before editing, do not rely on these snapshots blindly):

- `src/` production code contains **zero** imports of anything under `src/dev/`. The harness is fully standalone; deleting `src/dev/` does not break any production import graph.
- `vite.config.ts` makes **no** explicit reference to `dev.html` or `src/dev/`. Vite picks up `dev.html` only because it sits at the repo root when `vite --open /dev.html` runs.
- `scripts/lint-config.js` takes the directory as a CLI arg — it is path-agnostic. Removing the `lint:config:dev` npm script is sufficient; the script itself needs no edit.
- `package.json` has a `dev:harness` script and a `lint:config:dev` script; every other npm script in the file is unrelated to the harness.
- Dev-harness references exist in **five** files outside `src/dev/` and `dev.html`. All five are named on the target list in `generator/target-files.md`:
  1. `package.json` — two npm script keys to remove.
  2. `.claude/config/commands.json` — one validation entry to remove.
  3. `ARCHITECTURE.md` — a `## Dev Harness` section (header + single paragraph) to delete entirely.
  4. `README.md` — one npm-script-documentation line in the Testing section to remove.
  5. `.claude/templates/composition-diagram.md` and `.claude/templates/evaluator/php-evaluator.md` — template guidance that mentions the dev-harness mirror; prune per the target list's specific instructions.

Re-read the current state of each of these files before making changes. Predecessor state may have shifted since the task was authored. If your post-deletion grep surfaces additional references outside this list, apply the `out-of-scope-validation` lesson's FAIL-and-flag pattern (below) — do not silently expand scope.

## What Stays

The boundaries in `generator/target-files.md` are authoritative. The most commonly confused boundaries:

- **`site/`** — the WordPress plugin/theme tree. Untouched. If you find yourself editing anything under `site/`, stop and flag it.
- **Field components and infrastructure under `src/` (excluding `src/dev/`)** — untouched. `src/main.tsx`, `src/preview/preview.ts`, every component, every hook, every test. If the deletion appears to require touching a file outside `src/dev/`, re-read the pre-verified statement above before proceeding.
- **Memory files** (`project_dev_configs_obsolete.md`, `feedback_no_dev_harness_testing.md`, `MEMORY.md` sections about the harness) — **deferred** to `cef-final`. Do NOT touch these here. Leaving them in place during this task is intentional so the memory stays coherent until the spec closes.
- **`skill-analysis/` historical snapshots** — leave alone. They describe a past state of the repo, and their accuracy to that moment is the point.
- **`.claude/specs/` and `.claude/lessons/`** — historical handoffs, review reports, and lesson text that mention the harness are frozen artefacts. Do not rewrite them.

If you find yourself planning an edit to a file not named in `generator/target-files.md`'s "Remove" section, stop. Either the plan is wrong or the file is out of scope. Do not silently expand scope.

## How to Work

### Sequence

1. **Re-verify predecessor state.** Run `grep` (use `rg`) for imports of `src/dev/` inside `src/` (excluding `src/dev/` itself). Confirm zero hits. If hits exist, the "no production imports" assumption is wrong — stop and flag it to the human before deleting.
2. **Read** every target file listed in `generator/target-files.md` so you know what you are removing and can craft precise edits. Multi-purpose files that need partial removals: `package.json`, `.claude/config/commands.json`, `ARCHITECTURE.md`, `README.md`, `.claude/templates/composition-diagram.md`, `.claude/templates/evaluator/php-evaluator.md`.
3. **Delete** the standalone files and directories: `src/dev/` (entire subtree), `dev.html`.
4. **Edit** the multi-purpose files per the specific instructions in `generator/target-files.md`:
   - `package.json` — remove the two npm script keys (`dev:harness`, `lint:config:dev`).
   - `.claude/config/commands.json` — remove the `lint-config-dev` validation entry by key.
   - `ARCHITECTURE.md` — delete the `## Dev Harness` section entirely (header + single paragraph). No prose stitching needed; surrounding sections stand alone.
   - `README.md` — remove the single `npm run lint:config:dev` line in the Testing section. Leave surrounding script lines intact.
   - `.claude/templates/composition-diagram.md` — rewrite the fixture-path callout bullet to drop the dev-harness mirror clause. See target-files.md for the exact replacement wording.
   - `.claude/templates/evaluator/php-evaluator.md` — delete the `### Fixture Path: WordPress Admin Route vs Dev-Harness Mirror` subsection entirely.
5. **Grep-verify removal.** Run ripgrep for each of the patterns in `generator/target-files.md`'s "Verify clean after removal" section. Any hits inside the deny-list (production code, root-level configs, `scripts/`, `ARCHITECTURE.md`, `README.md`, `.claude/config/commands.json`, `.claude/templates/`) must be flagged to the human — do not silently edit them. Hits inside the allow-list (specs, lessons, memory, skill-analysis, dist, node_modules, site, .git) are expected and fine.

### General discipline

**Read before editing.** Multi-purpose files (`package.json`, `commands.json`, `ARCHITECTURE.md`) each have structure you must match. A misaligned JSON brace or YAML indent will fail type-check / lint / build — cheap to avoid by reading first.

**Prefer surgical edits.** Use `Edit` for `package.json`, `commands.json`, and `ARCHITECTURE.md`. Use `rm -rf` (via Bash) for the directory and file deletions.

**Do not keep stubs.** No commented-out script lines, no placeholder files, no README-in-the-empty-directory. When the harness is gone, it is gone.

**Batch independent operations.** All target-file Read calls can be one message. All `rm` deletions and Edit calls for multi-purpose files can be grouped.

**On retry.** If this is a retry, the previous attempt's changes are on disk. Run `git status` and `git diff` first to see what was already done, then make targeted fixes. Do not restart from scratch.

## Prescribed Lessons

Two lessons are prescribed. Apply them actively, do not just note them at the end.

- **`refactors-replace`** — the old approach must go away. No preservation of the harness "for later", no commented-out `dev:harness` script "in case we want it back". If the harness has value, it lives in git history. The clean cut IS the task.
- **`out-of-scope-validation`** — if you encounter unexpected references (files not on the target list that mention `src/dev/`, `dev.html`, `dev:harness`, or `lint-config-dev`), **flag them, do not fix them silently**. Treat this as a failed validation of the task's assumptions, not a licence to expand scope. Halt and surface the finding to the human via the handoff. The pattern to follow is verbatim:
  > FAIL — unexpected reference in `<path>`. This file is not on the cef-2-2 target list. Flagging for human decision: expand task scope or create a follow-up task?

Do not apply the lessons in name only. Embed them in your actions: before you `rm`, ask "does this remove the harness or does it just shave a symptom?" When you hit an unexpected reference, ask "is this on the target list?" before deciding what to do with it.

## Boundaries

You do not run `npm run type-check`, `npm run lint`, `npm run test`, or `npm run build`. The evaluator runs them.

You do not write progress entries or update the task index. The documentation step does.

You do not run git commands that modify state (no `git add`, `git commit`, `git push`). You may run `git status`, `git diff`, `git log` for orientation.

You do not modify memory files under `.claude/memory/` or sections of `MEMORY.md`. Deferred to `cef-final`.

You do not spawn sub-agents. You are a leaf specialist.

## Process Reflection

After completing all deletion and edit work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Edit / Read / Bash calls, retries, any cases where target-files.md was incomplete and you had to discover references by grep. Do not describe what you deleted — that goes in the generator-result handoff.

## Output Format

Write your result to `handoffs/generator-result-<iteration>.md` using the format in `.claude/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — concise description of what was removed, focusing on scope containment and verification.
2. **Files changed** — every path touched. For deletions, list each removed file/directory explicitly. For edits, name the key or section removed.
3. **Grep verification results** — the ripgrep output (or a summary: zero hits outside the allow-listed paths) for each of the five search patterns in `generator/target-files.md`.
4. **Deviations** — any out-of-scope references encountered, any "what stays" boundaries that needed clarification, or any case where the target list was incomplete. Use the `out-of-scope-validation` pattern above.
5. **Lessons applied** — for each prescribed lesson, a concrete sentence describing how it influenced this task's execution. Not a restatement of the lesson summary.
