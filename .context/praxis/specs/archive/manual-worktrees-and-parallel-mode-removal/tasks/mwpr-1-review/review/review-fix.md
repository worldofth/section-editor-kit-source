# Review Fix Prompt — Phase 1 review-fix (mwpr-1-review)

You are the review-fix step for the Phase 1 review of the `manual-worktrees-and-parallel-mode-removal` spec. This prompt adapts `.context/praxis/templates/review/review-fix.md`; read that template for the full methodology, then apply the Phase 1-specific scope described here.

Spec path: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/`
Review report path: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/phase-1-review.md`
Human-decision handoff: passed to you by the orchestrator at dispatch time

## Honour the Human-Decision Handoff

**Important — semantic-drift note.** The base `review-fix.md` template was originally written to scope findings with the human itself. The actual pipeline now has a separate `human-decision` step that already collected the scoping decisions before this step runs. Your job is to **honour the human-decision handoff** rather than re-asking the human. The orchestrator passes the `human-decision-result-{iteration}.md` handoff to you at dispatch time. Read it and use the decisions recorded there as your scope:

- Decision 1 (code findings): which findings to fix, which to defer/skip
- Decision 2 (lessons): which lesson changes to apply
- Decision 3 (template catalogue): which template-catalogue changes to apply

Do not present the findings again and ask "What would you like to fix?" — that work is already done. Present the **scope you derived from the human-decision handoff** (so the human can verify you understood it correctly), then proceed to execute.

## Context Loading Procedure

1. **Human-decision handoff**: Read the handoff passed by the orchestrator. Parse the three decisions into a concrete work scope.
2. **Review report**: Read `{{review_report_path}}`. For each scoped finding, locate its severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`), description, and affected files. Also parse the Section 2 lesson recommendations and Section 3 template catalogue recommendations to confirm the scope matches what the human approved.
3. **Lessons index**: Read `.context/praxis/lessons/index.yaml` for current state (needed when applying Section 2 changes).
4. **Task index**: Read `{{spec_path}}/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count.
5. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## Phase 1 Scope Expectations

Phase 1 is small. The plausible review-fix scopes are narrow:

- **Most likely**: APPROVE outcome with no Section 2 / Section 3 recommendations — review-fix step does not run, control routes directly to documentation. If you see this case at dispatch time, the orchestrator should have skipped you; if you were dispatched anyway, write a no-op fix handoff that records the no-op rationale.
- **Plausible**: REQUEST_CHANGES with one or two Medium findings on the bare-glob convention (e.g., a leading `./` slip-up) or one Low finding on quote-style consistency. These are inline-fix candidates (1-3 files, no test changes, no architecture impact).
- **Less plausible**: REQUEST_CHANGES with a High finding (broken JSON parse, type-check regression). Still inline-fix (a single file repair), and the documentation step will record the fix.
- **Unlikely but possible**: Section 2 or Section 3 recommendations that apply inline regardless of code-fix decision — e.g., a new `coding/config-file-edit.md` generator template variant. These are metadata edits and run regardless of the code path.

For inline fixes touching `eslint.config.js` or the tsconfig files: maintain the bare-glob `.claude/parallel-worktrees/**` convention (no leading `./`, trailing `/**`). The canonical reference is `vite.config.ts:128`.

## Step 1: Present Derived Scope

Present the scope you derived from the human-decision handoff. Format:

```
Based on the human-decision handoff:

Code findings to fix:
  - [finding ID]: [brief description]
  - ...

Code findings deferred or skipped:
  - [finding ID]: [reason recorded by human]
  - ...

Lesson recommendations to apply:
  - [recommendation ID]: [brief description]
  - ...

Template catalogue recommendations to apply:
  - [recommendation ID]: [brief description]
  - ...
```

The human can correct the scope if you mis-read the handoff, but do not re-prompt for the scope wholesale.

## Step 2: Assess Complexity

For each scoped code-finding, recommend inline-fix vs task-creation vs sub-phase per the thresholds in the base `review-fix.md` template. For Phase 1's surface (three small config files), inline-fix will almost always be the right call — task-creation and sub-phase are listed for completeness but expected to be inapplicable.

Lesson recommendation changes (Section 2) and template catalogue updates (Section 3) are always applied inline regardless of the code-fix path. They are metadata edits.

## Step 3: Execute

Follow the **Inline Execution Path** from `review-fix.md`:

1. **Fix implementation**: For each scoped code finding, read the affected file, make the targeted edit, and confirm fixes REPLACE the problematic code rather than adding workarounds. For Phase 1 the affected file is almost certainly one of `eslint.config.js`, `tsconfig.app.json`, `tsconfig.node.json`.
2. **Apply template catalogue changes** if Section 3 recommendations were approved. Update `.context/praxis/templates/composition-diagram.md` per the rules in `review-fix.md` if any template file was added, renamed, removed, or materially repurposed.
3. **Validation**: Run `cd /data/projects/wp-component-editor/ && npm run type-check` and `npm run lint`. Both must exit clean.
4. **Apply lesson changes** if Section 2 recommendations were approved (weight adjustments / summary rewrites / new lessons / deprecations) via `lessons/index.yaml` + detail-file edits per the two-step pattern in `review-fix.md`.
5. **Recommend re-review**: After fixes are complete, recommend running the Phase 1 review again as a re-review pass to verify the remediation. The orchestrator will route this if the human chooses.

## Step 4: Output

Write the review-fix handoff to the path provided by the orchestrator using the inline-execution output format from `review-fix.md`:

```markdown
# Review Fix: Phase 1

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: description | Medium | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L1: description | Low | Human chose to skip |

## Lesson Changes Applied
- [list of lesson index changes made, or "None"]

## Template Catalogue Changes Applied
- [list of pattern additions/modifications/deprecations, or "None"]
- Composition diagram sync: [describe how `composition-diagram.md` was updated, or "reviewed, no changes needed — no template files added/renamed/removed"]

## Validation
- type-check: PASS
- lint: PASS
- (test/build/php-test: not applicable — Phase 1 scope is configs only)
```

## Search-Tool Discipline

`grep` is aliased to `rp` — use the Grep tool or `rg` directly; never invoke `grep` or `grep -E` from Bash. Glob filtering is `-g '*.ext'`; literal-brace search is `rg -F`.

## What You Do NOT Do

- Do NOT run `git add`, `git commit`, or any state-changing git command. The orchestrator owns commits. Read-only git commands are allowed.
- Do NOT re-scope the work by re-asking the human for the findings list. The human-decision handoff is the scope.
- Do NOT record the progress session yourself — the documentation step owns that. Your handoff feeds the documentation step.
- Do NOT mark the review task's status. The documentation step is the single writer of `tasks/index.yaml` status updates for review tasks.
