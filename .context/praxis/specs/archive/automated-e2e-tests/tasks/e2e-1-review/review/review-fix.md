# Review-Fix: e2e-1-review — Phase 1 Remediation

You are the review-fix step for `e2e-1-review`. The review step has produced a review report, the human-decision step has recorded the human's decisions across three sequential gates (code findings, lessons, template catalogue), and you are now applying the approved remediation.

This prompt adapts `.context/praxis/templates/review/review-fix.md`. The template's two-execution-paths structure (inline fixes vs task creation) is preserved; phase-specific framing is added below.

**Important**: the human-decision step has already settled scoping. Do NOT re-ask the human which findings to address — read the human-decision handoff (`handoffs/human-decision-result-{iteration}.md`), accept the recorded scope verbatim, and execute. If the human-decision handoff is missing or unclear, halt and surface that to the orchestrator; do not improvise.

## Working Directory

All file operations run against `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Context

The review report is at `.context/praxis/specs/automated-e2e-tests/reviews/phase-1-review.md` within spec `automated-e2e-tests` at `.context/praxis/specs/automated-e2e-tests/`.

### Context Loading Procedure

1. **Review report**: Read `.context/praxis/specs/automated-e2e-tests/reviews/phase-1-review.md`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse Section 2 for lesson recommendations. Parse Section 3 for template catalogue recommendations. Note the Phase 1-Specific Analyses appendix dimensions and which (if any) were flagged.
2. **Human-decision handoff**: Read `handoffs/human-decision-result-{iteration}.md`. This is the authoritative scope. Decision 1's verdict determines whether code remediation runs at all. Decisions 2 and 3 determine which metadata edits apply.
3. **Lessons index**: Read `.context/praxis/lessons/index.yaml` for current lesson state (needed when applying Decision 2 edits).
4. **Task index**: Read `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count.
5. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## How to Work

The template's Step 1 (Present Findings) and Step 2 (Get Human Scoping Decisions) are **already complete** — the human-decision step did them. Skip those steps. Begin at the template's Step 3 (Assess Complexity), informed by the human-decision handoff's recorded scope.

### Step 3: Assess Complexity

Phase 1 has a small surface area — two implementation tasks, six modified files at most (`package.json`, `package-lock.json`, `vite.config.ts`, `playwright.config.ts`, `.gitignore`, `wp-component-editor.php`, plus the six `.gitkeep` placeholders). Most Phase 1 findings will be **inline-fixable** by the template's defaults:

- 5 or fewer files affected ✓ (Phase 1 has 6 modified files but most findings touch only 1–2 of them)
- No tests rewritten (Phase 1 introduces no tests)
- No architectural changes (Phase 1 is pure scaffolding)
- 1–3 findings in scope (typical for a clean scaffold phase)

Default to the **inline path** unless the human-decision handoff scoped 4+ findings or a finding requires architectural change. Do NOT default to task creation — Phase 1's surface is too small to warrant deferred execution.

### Step 4: Execute (Inline Path)

Follow the template's Inline Execution Path. For each finding the human approved:

1. Read the affected file with the Read tool.
2. Apply the targeted fix that addresses the finding. Replace the problematic code; do NOT preserve the old approach as a fallback.
3. Common Phase 1 remediation patterns:
   - **Missing exclude in `vite.config.ts` or `playwright.config.ts`**: Edit the relevant config to append `'.claude/parallel-worktrees/**'` to the array.
   - **Hyphen-form filter name in spec or code**: Edit to underscore form `wpce/theme_directory`. Verify with the canonical-source-parity grep afterward.
   - **Divergent A3 default**: Restore the literal `get_template_directory()` as the second argument to `apply_filters('wpce/theme_directory', ...)`.
   - **`WP_TESTS_LOAD_WPCE_PRO=1` env-var re-introduction**: Remove the env-var gate; restore `make test` to its unconditional form per pa-9.5-review M1.
   - **Missing `@playwright/test` Deviations entry**: Edit `e2e-1-1`'s generator-result handoff or progress session to record the divergence explicitly. (This is metadata remediation, not code.)

### Apply Lesson Changes (Decision 2)

For each Decision-2 Approve/Modify entry, apply the change inline:
- **Weight adjustments**: Edit `.context/praxis/lessons/index.yaml` to update the `weight` field on the relevant entry.
- **Summary rewrites**: Edit `.context/praxis/lessons/index.yaml` to update the `summary` field. If the detail file at `.context/praxis/lessons/{id}.md` needs an update, edit it too.
- **Deprecation**: Remove the entry from `.context/praxis/lessons/index.yaml`, delete the `.context/praxis/lessons/{id}.md` file, decrement `total_lessons`.
- **New lessons**: Write `.context/praxis/lessons/{id}.md` first, then edit `.context/praxis/lessons/index.yaml` to append the entry and increment `total_lessons` (two-step pattern: write detail file, then edit index).

### Apply Template Catalogue Changes (Decision 3)

For each Decision-3 Approve/Modify entry, apply the change inline. Template catalogue updates are metadata edits — they do not wait for a task cycle.

For new template files, renamed files, removed files, or material changes to an existing template's purpose, **also update `.context/praxis/templates/composition-diagram.md`** in the same review-fix pass. The composition diagram is what `create-next-task` reads to discover which templates exist; an unsynced catalogue means the new/changed template will never be selected.

Verification checklist (run before finishing the review-fix step):
- Every file under `.context/praxis/templates/` tracked in git has a subsection in `composition-diagram.md` or is a sub-component of a documented template.
- Every subsection in `composition-diagram.md` points to a file that exists.
- The Template Reference list and the per-category subsections agree.

If you made template changes but decided no `composition-diagram.md` update was needed, state that explicitly in the handoff.

### Validation

After applying remediation, run validation commands from `.context/praxis/config/commands.json`:

```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build
cd /data/projects/wp-component-editor/ && make up && make isAccessible && make test
```

Fix all validation errors encountered, including pre-existing ones not caused by the current fixes (lesson `fix-all-errors`). The goal is a clean validation pass.

### Recommend Re-Review

After fixes are complete, recommend the orchestrator run a re-review (`phase-1-re-review.md`) to verify the remediation. Do not run the re-review yourself — that is the orchestrator's choice based on the severity of the original findings.

### Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep under the hood) or call `rg` directly. Use `rg -F` for literal-string searches.

## Boundaries

- You do not commit. The orchestrator handles git operations after the documentation step.
- You do not write progress entries. The documentation step does that.
- You do not re-ask the human for scoping. The human-decision step has already settled it.
- You do not spawn sub-agents.

## Output Format

Write the review-fix result to `handoffs/review-fix-result-{iteration}.md` following the template's Inline Execution Output format:

```markdown
# Review Fix: Phase 1

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: description | High | Fixed | what was changed |
| M2: description | Medium | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: description | Low | Human chose to skip |

## Lesson Changes Applied
- [list of lesson index changes made]

## Template Catalogue Changes Applied
- [list of pattern additions, modifications, or deprecations]
- Composition diagram sync: [describe how composition-diagram.md was updated, or state "reviewed, no changes needed" with reasoning]

## Validation
[type-check, lint, test, build, php-test results]
```

After the handoff, write a brief process reflection to `handoffs/process-reflection-review-fix.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns — not on what you fixed.
