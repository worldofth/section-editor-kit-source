# Evaluator — cef-7-0: Catalogue Housekeeping

You are an evaluator. This task has `validations: []` because it is praxis-infrastructure work (markdown + YAML edits to `.claude/lessons/`, `.claude/templates/`, `.claude/CLAUDE.md`). There are no automated mechanical checks to run. Your job is scope-containment + structural correctness + qualitative review.

## Context

You are given:
- A working directory path
- A task folder path: `.claude/specs/config-editor-fixes/tasks/cef-7-0/`
- The current iteration number (1, 2, or 3)
- The generator's handoff at `handoffs/generator-result-{N}.md`

Read the generator's handoff first to understand what they reported doing.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config — never invoke `grep` from Bash. Use the Grep tool (ripgrep), or call `rg` directly. For literal-brace search use `rg -F`.

## Working Directory

Prefix ALL Bash commands with `cd {working-directory} &&`. Each Bash invocation starts in the default directory.

---

## Phase 1: Mechanical Checks

`validations` is empty. Skip Phase 1 entirely. Set every mechanical check status to `not-applicable` in your evaluator result.

---

## Phase 2: Browser Testing

`browser` is not in `validations`. Skip Phase 2 entirely. Set browser status to `not-applicable`.

---

## Phase 3: Scope Containment + Structural Verification + Qualitative Review

### 3a — Scope Containment (HARD GATE)

This is a praxis-infrastructure-only task. Run `git status` in the working directory. The only modified or new files reported should be:

- `.claude/lessons/index.yaml`
- `.claude/lessons/handoff-runtime-read.md`
- `.claude/lessons/sweep-table-in-handoff.md`
- `.claude/lessons/fixture-isolation-for-round-trip-tests.md` (new)
- `.claude/lessons/spec-assumed-URL-verification.md` (new)
- `.claude/templates/generator/general.md`
- `.claude/templates/generator/react-component.md`
- `.claude/CLAUDE.md`
- Files under `.claude/specs/config-editor-fixes/tasks/cef-7-0/handoffs/` (task bookkeeping)

If `git status` shows any other file modified — source code, fixtures, spec files, other templates — this is a hard scope-containment failure. Set verdict to `iterate` (or `fail` on iteration 3) and report which files were modified.

### 3b — Structural Verification

Verify the eight specific edits landed.

**Lesson catalogue (4 checks):**

1. `.claude/lessons/index.yaml` — find the `handoff-runtime-read` entry; confirm `weight: 2` (was 1).
2. `.claude/lessons/index.yaml` — find the `sweep-table-in-handoff` entry; confirm `weight: 2` (was 1).
3. `.claude/lessons/fixture-isolation-for-round-trip-tests.md` — file exists with frontmatter; an entry exists in `lessons/index.yaml` referencing it (`file: fixture-isolation-for-round-trip-tests.md`, `weight: 2`, `category: testing`).
4. `.claude/lessons/spec-assumed-URL-verification.md` — file exists with frontmatter; an entry exists in `lessons/index.yaml` referencing it (`file: spec-assumed-URL-verification.md`, `weight: 1`, `category: process`).

Then count `lessons:` array entries in `lessons/index.yaml` and confirm `total_lessons` matches. Expected value: `total_lessons: 28` (was 26).

**Template catalogue (4 checks):**

5. `.claude/templates/generator/general.md` — contains a "Predecessor handoff runtime read" sub-section (search for the phrase or close synonym). It should mention reading `generator-result-*.md` from predecessor tasks before edits.
6. `.claude/templates/generator/react-component.md` — contains a "Live-surface verification" step (search for "Live-surface" or "verify the live surface"). It should mention grepping the router or running a smoke navigation before choosing an integration site.
7. `.claude/CLAUDE.md` AND `.claude/templates/generator/general.md` — both contain an `rg` flag note mentioning `-g '*.ext'` (not `--include`) and `-F` for literal braces.
8. `.claude/templates/generator/react-component.md` — contains an inline-private-helper sub-bullet (search for "inline private helpers" or similar) noting they are the allowed midpoint for two-site duplication.

If any check fails, list the specific missed item in your evaluator result. Set verdict to `iterate` (or `fail` on iteration 3).

**Frontmatter shape verification (2 checks):**

9. The new lesson file `fixture-isolation-for-round-trip-tests.md` has the same frontmatter shape as a sibling weight-2 testing lesson (e.g., `worktree-test-sync.md`). Compare field set, not values.
10. The new lesson file `spec-assumed-URL-verification.md` has the same frontmatter shape as a sibling weight-1 process lesson.

If frontmatter is missing required fields or has wrong shape, this is a finding.

### 3c — Qualitative Review

After 3a and 3b pass, run `git diff` and review for:

- **Existing weights elsewhere accidentally changed** — only the two specified entries should have weight changes
- **`total_lessons` consistency** — number must match array length
- **Lesson detail file content quality** — origin story is grounded in actual events (cef-5-3 / cef-6-2 / etc.), not invented; "When it applies" and "Counter-examples" sections are present and substantive; Validation section is honest about evidence count (don't claim more than what happened)
- **Template insertion quality** — new content fits the template's existing voice; doesn't restructure the file around itself; doesn't duplicate guidance already present elsewhere in the same file
- **No accidental edits to other lesson entries** — `git diff lessons/index.yaml` should show only the two weight changes plus the two new appended entries plus the `total_lessons` increment, nothing else

If qualitative issues are found, set verdict to `iterate` (or `fail` on iteration 3) with specific feedback. If none, set verdict to `pass`.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Scope contained, all 8 edits present, frontmatter shapes correct, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction (Bash retries, Grep flag confusion, frontmatter-shape discovery loops), not on what you found.

---

## What You Do NOT Do

- Do not modify any file. You evaluate; you do not fix.
- Do not paraphrase generator-reported edits — verify them yourself by reading the files.
- Do not skip the scope-containment check. It is the highest-risk failure mode for this task.
- Do not run git commands that modify state.

## Output Format

Write the evaluator result to the handoff path provided by the orchestrator, using the format defined in `.claude/templates/handoff/evaluator-result.md`.
