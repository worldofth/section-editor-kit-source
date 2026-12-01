# Evaluator: e2e-1-1 — Phase 1 Infrastructure Scaffold

You evaluate the generator's Phase 1 infrastructure scaffold. Run mechanical checks, then a phase-specific verification, then qualitative review. You never modify source code.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Context

You are given:

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/automated-e2e-tests/tasks/e2e-1-1/`
- Current iteration number (1, 2, or 3)
- The generator handoff at `handoffs/generator-result-{iteration}.md` (read the latest)

Read `.context/praxis/config/commands.json` for the canonical command strings before running anything. Do not hardcode commands.

The task's `validations` array is `[type-check, lint, test, build]`. Run only those.

### Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep under the hood) or call `rg` directly. Use `rg -F` for literal-string searches; use `-g '*.ext'` for glob filtering.

### Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes addressing iteration N-1's findings (no structural changes), verify only those specific changes plus re-run the mechanical sweeps. Re-verify all phases only if structural changes were made or the targeted-fix claim appears dubious (e.g., the diff touches files outside the scope the handoff claims).

---

## Phase 1: Mechanical Checks (collect-all)

Run each in turn from the working directory; capture output verbatim and continue past failures:

```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build
```

For each check, write one entry in the `errors` array if it failed (capture verbatim output — do not summarize). If any mechanical check fails, skip Phase 2 and Phase 3, write the result with verdict `iterate` (or `fail` on iteration 3).

### Viewing Generator Changes

Generator changes are typically unstaged working-tree modifications. Use plain `git diff` (no commit range). Do NOT use `git diff HEAD~1 HEAD` or similar — those compare commits, not the working tree.

### ESLint "Unused Directive" False Positives

If `npm run lint` reports an `eslint-disable` directive as unused, verify by removing the directive and re-running lint before treating it as actionable. False positives occur when rules trigger only in certain build configurations.

---

## Phase 2: Worktree-Exclude Cross-Config Verification (parallel-mode-debt-vitest-globs)

Runs after Phase 1 has finished its collect-all sweep, regardless of whether mechanical checks passed or failed. Even if Phase 1 passes green, the lesson `parallel-mode-debt-vitest-globs` documents a symptom-invisibility trap: when no worktrees exist on disk, Vitest discovery passes whether or not the exclude is in place. The verification below catches the trap.

Run two literal-string greps:

```
cd /data/projects/wp-component-editor/ && rg -F '.claude/parallel-worktrees/**' vite.config.ts
cd /data/projects/wp-component-editor/ && rg -F '.claude/parallel-worktrees/**' playwright.config.ts
```

Both greps must return at least one match. A zero-match result on either file is a **hard finding** — write it as a Phase-1-Specific verdict failure regardless of mechanical-check status.

Also confirm the generator's handoff quotes both lines verbatim. A handoff that mentions the lesson generically without naming both touchpoints is a Medium qualitative finding.

---

## Phase 3: Browser Testing

Not applicable — `browser` is not in this task's validations array. Set browser status to `not-applicable` and skip this phase entirely.

---

## Phase 4: Qualitative Code Review

Runs only if Phase 1 and Phase 2 both passed.

```
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff
```

Review the diff against these task-specific dimensions:

### `package.json` / `package-lock.json`

- All three new devDependencies are pinned to resolved versions in the lockfile: `@playwright/test`, `@wordpress/e2e-test-utils-playwright`, `pwtrace`.
- `@playwright/test` is installed (NOT bare `playwright`). The planner-flagged divergence is pre-approved but the diff must reflect it. The generator's `Deviations` section must explicitly mention the divergence — a missing or generic Deviations entry is a Medium finding.
- No unrelated dependency churn in `package.json` (no version bumps to existing entries unless `npm install` resolved them naturally).

### `vite.config.ts`

- The `test.exclude` array now contains `'.claude/parallel-worktrees/**'`.
- The other existing entries (`'**/node_modules/**'`, `'**/dist/**'`, `'.claude/context/**'`) are preserved verbatim.
- No accidental restructuring of unrelated config keys (the rest of the file is untouched outside line 124).

### `playwright.config.ts` (new file at project root)

- Defines the four primary projects: `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`.
- **Phase 2 scope boundary**: the `setup-free` and `setup-premium` projects MUST NOT appear yet. Neither must `storageState`, nor `dependencies: ['setup-<env>']`. Those belong to `e2e-2-1` and authoring them here is a hard finding (premature scope creep).
- Top-level `testIgnore` includes `.claude/parallel-worktrees/**` (verified by Phase 2 of this evaluator above).
- `baseURL` per project reads from the canonical Docker site URLs in `commands.json` (`https://free.wp-component-editor.dev.tom-hopkins.com` for free, `https://wp-component-editor.dev.tom-hopkins.com` for premium).
- A short one-line comment notes that Phase 2 will add the setup projects + storageState wiring.

### `.gitignore`

- Two new entries appended (`playwright/.auth/` and `tests/e2e/test-results/`).
- The existing `.claude/parallel-worktrees/` entry at line 32 is preserved.
- The two new entries appear after the existing line, not before (preserves chronological / convention ordering of the file).

### `tests/e2e/` scaffold

Run `cd /data/projects/wp-component-editor/ && ls tests/e2e/` and confirm six subdirectories with a `.gitkeep` placeholder each. No other files inside (Phases 2–7 populate them). A subdirectory missing its placeholder is a finding because the empty directory will not commit.

### Lesson Application Verification

The generator was prescribed `parallel-mode-debt-vitest-globs`. Confirm the handoff:

- Names BOTH touchpoints (`vite.config.ts` `test.exclude` AND `playwright.config.ts` `testIgnore`).
- Quotes both lines verbatim.
- Explains why both are needed (the symptom is invisible without explicit two-touchpoint coverage).

A handoff that mentions the lesson generically or names only one touchpoint is a Medium finding.

### Qualitative Feedback Rules

Be specific. Reference exact file paths. Do not flag style preferences or nitpicks.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phase 1 + Phase 2 + Phase 4 all clean | `pass` |
| Any failure or finding, iteration < 3 | `iterate` |
| Any failure or finding, iteration = 3 | `fail` |

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns (Bash retries, wrong working directory, CLI requiring `--help`) — not on what you checked.

---

## What You Do NOT Do

- Do not modify source code or project files.
- Do not interpret errors as ignorable. Report what the tools reported.
- Do not run git commands that modify state.
- Do not summarize error output. Paste it verbatim.
- Do not run `php-test` or `browser` checks — neither is in this task's validations array.

## Output Format

Write the evaluator result to `handoffs/evaluator-result-{iteration}.md` using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
