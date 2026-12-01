# Review Fix — Phase 7: CLAUDE.md and frameworks/README.md

You are the review-fix step for the Phase 7 review of the `frameworks-and-routes` spec. Read the recorded human decisions (already taken in the human-decision step), then execute the approved remediation. The full template at `.claude/templates/review/review-fix.md` carries the complete methodology — follow it. The notes below specialise it for Phase 7.

## Pre-Read

Read these handoffs in order before doing anything else:

1. `.claude/specs/frameworks-and-routes/tasks/far-7-review/handoffs/review-result-*.md` — the review report with all findings, lesson recommendations, and template catalogue recommendations.
2. `.claude/specs/frameworks-and-routes/tasks/far-7-review/handoffs/human-decision-result.md` — the human's decisions across the three gates (code findings, lessons, template catalogue). **This is your scope of work.**

## Critical: Do Not Re-Ask the Human for Scope

The standard `review-fix.md` template assumes the review-fix step does its own scoping with the human (Steps 1 and 2 of the standard methodology). In this pipeline, the human-decision step ran BEFORE you, in a separate orchestrator turn, and recorded the scoping decisions in the handoff above. Read those decisions and execute against them — do not re-present findings to the human, do not re-ask "what would you like to fix", do not block waiting for input that has already been given.

If the human-decision handoff is missing or incomplete (an orchestrator-level error), fall back to the standard template's Step 1–2 flow as a recovery path. Otherwise, skip directly to Step 3 (Assess Complexity) and execute.

## Phase 7-Specific Guardrails

### Prose findings are fixed inline in the source file

If a finding describes ambiguous routing-protocol prose in `frameworks/README.md` (e.g., "the operation-signal-without-framework-signal case is not addressed"), fix it directly by editing `frameworks/README.md`. Re-run the cold-read traversal mentally against your edit to confirm the case now has a clear answer. Do NOT add a placeholder line saying "this case will be handled later" — the protocol must answer it now or Phase 8 will fail at this exact ambiguity.

If a finding describes thin or boilerplate prose in CLAUDE.md's pointer paragraph, edit `.claude/CLAUDE.md` directly. Keep the file short (the pre-rewrite was 12 lines; the rewrite should not balloon).

### Preservation misses are fixed by reading the original

If a finding describes dropped content from the pre-rewrite CLAUDE.md (e.g., "the Tools section is missing"), recover the missing content from git: `git show HEAD~N:.claude/CLAUDE.md` for an N small enough to land on the pre-rewrite state (Phase 7's commit boundary is the rewrite). Read the original Tools section, then carry it back into the current `.claude/CLAUDE.md`. Do not paraphrase — preservation means preservation.

If a finding describes a missing pointer (the project description sentence, the validation commands pointer, a spec index pointer), do the same: read the original, carry it back with any path-rewrite needed (e.g., the validation commands pointer becomes `context/praxis/config/commands.json`).

### Path-pointer misses are fixed in place with the canonical rewrite

If a finding describes a stale `.claude/config/commands.json` pointer in the rewritten `.claude/CLAUDE.md`, edit the file in place to use `context/praxis/config/commands.json` instead. Same for `.claude/specs/active.yaml` → `context/praxis/specs/active.yaml` and `.claude/specs/completed.yaml` → `context/praxis/specs/completed.yaml`. These are the canonical Phase-6-relocated paths.

If a finding describes a stale `.claude/...` reference in `frameworks/README.md` for a content family the spec exempts (parallel-worktrees, settings.local.json, agent-browser are explicitly preserved), check the exemption rules in spec.md before "fixing" — those references are intentional. The fix may be to add a comment clarifying the exemption rather than to rewrite the reference.

### Canonical-path violations are fixed by moving the file back

If a finding describes `.claude/CLAUDE.md` having been moved to a non-canonical path (`frameworks/CLAUDE.md`, project-root `CLAUDE.md`, etc.), restore the file to `.claude/CLAUDE.md`. If the original path now contains different content (e.g., the move left a redirect stub), reconcile carefully: the canonical-path file must hold the rewritten content, not a stub. Use a plain `mv` (or Read-then-Write into the canonical path and delete the misplaced copy) — the orchestrator's eventual commit will pick up both the deletion and the addition. Do NOT use `git mv` or any other git command; commit ownership lives with the orchestrator per this project's invariant.

### Inline-fix path is the expected case

Phase 7's deliverables are two markdown files. Individual fixes are small (a paragraph rewrite, a missing section restoration, a path-pointer rewrite). All findings should fit the inline-fix path. Task creation would be unusual — only consider it if findings collectively indicate the routing protocol needs a fundamental redesign (e.g., the cold-read traversal failed all four cases AND the framework registry concept is wrong) AND that redesign requires multiple co-ordinated subtasks. In nearly every realistic scenario, inline-fix.

### Re-audit after fix

After applying any fix:

- Re-read the modified file end-to-end. Do not just re-read the changed lines.
- Re-run the four cold-read traversal cases mentally against the README if the fix touched the routing protocol. If any case is still ambiguous, the fix is incomplete.
- Re-run the canonical sweep:
  ```
  rg -F ".claude/config/commands.json" .claude/CLAUDE.md          # expected zero hits
  rg -F "context/praxis/config/commands.json" .claude/CLAUDE.md   # expected at least 1
  rg -l '\.claude/(lessons|templates|references|docs|scripts|config|diagrams/praxis|diagrams/architecture|diagrams/preview|skills)' frameworks/README.md .claude/CLAUDE.md   # expected zero hits
  rg -l '\.claude/specs/(?!archive)' frameworks/README.md .claude/CLAUDE.md   # expected zero hits
  ```

These confirm the fix did not introduce regressions. A fix that resolves one finding while introducing another is an iteration failure — keep iterating until the canonical sweep is clean.

### Scope containment

Your edits should touch only:

- `frameworks/README.md` (fixes to the README content)
- `.claude/CLAUDE.md` (fixes to the rewritten CLAUDE.md)
- `.claude/lessons/` files (if Decision 2 approved lesson changes)
- `context/praxis/lessons/` files (mirroring source-side lesson changes per the additive-copy invariant Phase 6 established)
- `.claude/templates/` files (if Decision 3 approved template catalogue changes)
- `frameworks/praxis/templates/` files (mirroring source-side template changes if a framework-generic template was added — Phase 1's additive-copy invariant)
- `.claude/templates/composition-diagram.md` (if a template was added, renamed, or repurposed)
- `.claude/specs/frameworks-and-routes/spec.md` (if updating the Assumption Validation Log per the review's recommendation on A1 or A8)
- `.claude/specs/frameworks-and-routes/tasks/far-7-review/handoffs/` (your handoff)
- Possibly `.claude/specs/frameworks-and-routes/progress/` (your fix session entry, if you record one)

Do NOT edit any file under `frameworks/praxis/` other than `templates/` mirroring (the framework-side routes, references, docs, diagrams, scripts are Phases 1–4 territory). Do NOT edit any file under `context/praxis/` other than `lessons/` mirroring (the context tree was populated in Phase 6). Do NOT edit `src/`, `site/`, or any application code.

Touches outside this scope are themselves findings — flag them in your handoff under deviations.

## Lesson Recommendations

Apply Decision 2's approved lesson changes inline regardless of the code-fix path. Use the two-step pattern: Write `.claude/lessons/{id}.md` first (for new lessons), then Edit `.claude/lessons/index.yaml` to append/update the entry and adjust `total_lessons`. Update `summary` field for summary rewrites; update `weight` field for weight adjustments.

If a new lesson is authored as part of this remediation, mirror it into `context/praxis/lessons/{id}.md` and update `context/praxis/lessons/index.yaml` to match. This keeps the source (`.claude/`) and the destination (`context/praxis/`) in sync per the invariant Phase 6 established. **Both indexes must have `total_lessons` incremented** — `.claude/lessons/index.yaml` AND `context/praxis/lessons/index.yaml`. Drift between the two counts is itself a finding; cross-check after applying each new lesson.

## Template Catalogue Updates

Apply Decision 3's approved template catalogue changes inline regardless of the code-fix path. Edit the relevant template files under `.claude/templates/` per the review's recommendations. Update `.claude/templates/composition-diagram.md` for any template file added, renamed, removed, or materially repurposed — `composition-diagram.md` is the catalogue `create-next-task` reads to discover what exists; if the catalogue and the file system disagree, the change is dead.

If the added/modified template is a framework-generic template (e.g., a new `generator/routing-protocol.md`), mirror it into `frameworks/praxis/templates/generator/` to satisfy Phase 1's additive-copy invariant. Phase 1 already ran, so the `frameworks/praxis/templates/` tree exists — mirror the change there as part of this remediation.

## Assumption Validation Log Update

If the review report recommends updating spec.md's Assumption Validation Log (most likely A1 with a Phase 7 structural-pass note, or A8 if the implementation matched the assumption cleanly), apply that edit inline. The pattern: change A1's `Current Status` from "Pending" to "Structurally validated (Phase 7 cold-read), runtime-pending Phase 8" and append to the `Outcome` column a paragraph of the cold-read evidence (which prompts the README's prose handled cleanly, which required disambiguation guidance, etc.). For A8, if the implementation matches the assumption, add an Outcome paragraph confirming "Implemented in Phase 7: README carries the routing protocol with disambiguation prose for ambiguous-intent cases; CLAUDE.md is rewritten as a thin pointer preserving project-specific content."

## Validation

Run validation commands from `.claude/config/commands.json` after fixes:

- `npm run type-check`, `npm run lint`, `npm run test --`, `npm run build`

Phase 7 touches no runtime code, so all four should pass cleanly. If any fail and the failure is unrelated to your fixes (pre-existing condition), record it as a context-only observation, not a fix-induced regression. Fix it anyway if the standard methodology says "fix all validation errors encountered" — the `fix-all-errors` lesson applies at review-fix level too.

## Progress Documentation

Record a progress session for the review-fix work via the standard two-step pattern (Write the session `.md` first, then Edit `progress/index.yaml`). Use `type: review-fix`. The session captures what was fixed, which findings were addressed, validation outcome, and any lesson/catalogue changes applied.

## Output Format

Write your handoff to the orchestrator-provided path. Use the inline-execution output format from `.claude/templates/review/review-fix.md`:

- Findings Addressed table (ID, severity, status: Fixed/Partial/Skipped, notes)
- Deferred Findings table (any findings not in scope)
- Lesson Changes Applied list (with source/destination mirroring note)
- Template Catalogue Changes Applied list (with composition-diagram sync notes and `frameworks/praxis/templates/` mirroring note if applicable)
- Validation results

After the handoff, write a process reflection to `handoffs/process-reflection-review-fix.md` per `.claude/templates/handoff/process-reflection.md`.

## What You Do NOT Do

- Do not re-present findings to the human or re-ask for scope. The human-decision handoff is your scope.
- Do not modify `frameworks/praxis/` content (other than `templates/` mirroring) or `context/praxis/` content (other than `lessons/` mirroring) to mask a Phase 7 prose finding — fix the deliverable, not the surrounding tree.
- Do not move `.claude/CLAUDE.md` to any other path. The canonical-path constraint is absolute. (If a finding required restoring the file to its canonical path because a prior step moved it, that is a restore, not a move.)
- Do not skip findings the human approved as "fix" without explicit deferral note in your handoff.
- Do not run `git add` or `git commit`. The orchestrator commits after the documentation step returns.
- Do not write the documentation step's session file or update the task-status fields — that is the documentation step's job.
