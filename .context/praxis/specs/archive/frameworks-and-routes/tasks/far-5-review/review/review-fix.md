# Review Fix — Phase 5: init validation

You are the review-fix step for the Phase 5 review of the `frameworks-and-routes` spec. Read the recorded human decisions (already taken in the human-decision step), then execute the approved remediation. The full template at `.claude/templates/review/review-fix.md` carries the complete methodology — follow it. The notes below specialise it for Phase 5.

## Pre-Read

Read these handoffs in order before doing anything else:

1. `.claude/specs/frameworks-and-routes/tasks/far-5-review/handoffs/review-result-*.md` — the review report with all findings, lesson recommendations, and template catalogue recommendations.
2. `.claude/specs/frameworks-and-routes/tasks/far-5-review/handoffs/human-decision-result.md` — the human's decisions across the three gates (code findings, lessons, template catalogue). **This is your scope of work.**

## Critical: Do Not Re-Ask the Human for Scope

The standard `review-fix.md` template assumes the review-fix step does its own scoping with the human (Steps 1 and 2 of the standard methodology). In this pipeline, the human-decision step ran BEFORE you, in a separate orchestrator turn, and recorded the scoping decisions in the handoff above. Read those decisions and execute against them — do not re-present findings to the human, do not re-ask "what would you like to fix", do not block waiting for input that has already been given.

If the human-decision handoff is missing or incomplete (an orchestrator-level error), fall back to the standard template's Step 1–2 flow as a recovery path. Otherwise, skip directly to Step 3 (Assess Complexity) and execute.

## Phase 5-Specific Guardrails

### Output bugs are fixed via SKILL.md, not by hand-editing the produced tree

If a finding describes a bug in the produced `context/praxis/` output (e.g., "lessons/index.yaml is missing the `lessons: []` field"), the fix goes in `frameworks/praxis/routes/init/SKILL.md`, NOT in `context/praxis/lessons/index.yaml` directly. After editing SKILL.md:

1. `rm -rf context/praxis`
2. Re-execute init (read SKILL.md and perform Steps 1–4 — same as the evaluator's Phase B)
3. Verify the produced tree now satisfies the finding
4. The new tree replaces the old one in the same commit

This preserves the invariant that `context/praxis/` is always derived from init, never hand-edited. Phase 5's whole point was validating init; if you patch the output to mask an init bug, you have invalidated Phase 5.

### Inline-fix path is the expected case

Phase 5's deliverables are small (one filesystem tree, possibly minor SKILL.md edits, plus the standard documentation artefacts). Most findings will fit the inline-fix path. Task creation would be unusual — only consider it if findings collectively require >6 files of changes or architectural rework.

### Re-audit after fix

After applying any fix that affects the scaffold:

- Re-run `find context/praxis -type f | sort` and confirm 13 files remain (the count must stay correct).
- Re-run the project-agnostic grep: `rg -i "wp-component-editor|wce-config|wordpress|npm run|make up|docker" context/praxis/` — expected zero functional hits.
- Parse-check each YAML and the JSON file.

These are the same checks the evaluator ran in Phase 5; running them again post-fix confirms remediation did not introduce regressions.

### Scope containment

Your edits should touch only:

- `frameworks/praxis/routes/init/SKILL.md` (if SKILL.md changes were needed)
- `context/praxis/` (if you re-ran init)
- `.claude/lessons/` files (if Decision 2 approved lesson changes)
- `.claude/templates/` files (if Decision 3 approved template catalogue changes)
- `.claude/specs/frameworks-and-routes/spec.md` (if updating the Assumption Validation Log per the review's recommendation on A5)
- `.claude/specs/frameworks-and-routes/tasks/far-5-review/handoffs/` (your handoff)
- Possibly `.claude/specs/frameworks-and-routes/progress/` (your fix session entry, if you record one)

Touches outside this scope are themselves findings — flag them in your handoff under deviations.

## Lesson Recommendations

Apply Decision 2's approved lesson changes inline regardless of the code-fix path. Use the two-step pattern: Write `.claude/lessons/{id}.md` first (for new lessons), then Edit `.claude/lessons/index.yaml` to append/update the entry and adjust `total_lessons`. Update `summary` field for summary rewrites; update `weight` field for weight adjustments.

## Template Catalogue Updates

Apply Decision 3's approved template catalogue changes inline regardless of the code-fix path. Edit the relevant template files under `.claude/templates/` per the review's recommendations. Update `.claude/templates/composition-diagram.md` for any template file added, renamed, removed, or materially repurposed — `composition-diagram.md` is the catalogue `create-next-task` reads to discover what exists; if the catalogue and the file system disagree, the change is dead.

## Assumption Validation Log Update

If the review report recommends updating spec.md's Assumption Validation Log (most likely A5 after a clean Phase 5 pass), apply that edit inline. The pattern: change the row's `Current Status` from "Pending" to "Validated", change `Validated When` to "Phase 5", and append to the `Outcome` column a one-paragraph summary of the evidence Phase 5 produced (citing the evaluator's specific phases that proved each acceptance prong).

## Validation

Run validation commands from `.claude/config/commands.json` after fixes:

- `npm run type-check`, `npm run lint`, `npm run test --`, `npm run build`

Phase 5 touches no runtime code, so all four should pass cleanly. If any fail and the failure is unrelated to your fixes (pre-existing condition), record it as a context-only observation, not a fix-induced regression. Fix it anyway if the standard methodology says "fix all validation errors encountered".

## Progress Documentation

Record a progress session for the review-fix work via the standard two-step pattern (Write the session `.md` first, then Edit `progress/index.yaml`). Use `type: review-fix`. The session captures what was fixed, which findings were addressed, validation outcome, and any lesson/catalogue changes applied.

## Output Format

Write your handoff to the orchestrator-provided path. Use the inline-execution output format from `.claude/templates/review/review-fix.md`:

- Findings Addressed table (ID, severity, status: Fixed/Partial/Skipped, notes)
- Deferred Findings table (any findings not in scope)
- Lesson Changes Applied list
- Template Catalogue Changes Applied list (with composition-diagram sync notes)
- Validation results

After the handoff, write a process reflection to `handoffs/process-reflection-review-fix.md` per `.claude/templates/handoff/process-reflection.md`.

## What You Do NOT Do

- Do not re-present findings to the human or re-ask for scope. The human-decision handoff is your scope.
- Do not hand-edit `context/praxis/` to mask init bugs. Fix SKILL.md and re-run init.
- Do not skip findings the human approved as "fix" without explicit deferral note in your handoff.
- Do not run `git add` or `git commit`. The orchestrator commits after the documentation step returns.
- Do not write the documentation step's session file or update the task-status fields — that is the documentation step's job.
