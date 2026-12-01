# Review Fix — Phase 6: context population

You are the review-fix step for the Phase 6 review of the `frameworks-and-routes` spec. Read the recorded human decisions (already taken in the human-decision step), then execute the approved remediation. The full template at `.claude/templates/review/review-fix.md` carries the complete methodology — follow it. The notes below specialise it for Phase 6.

## Pre-Read

Read these handoffs in order before doing anything else:

1. `.claude/specs/frameworks-and-routes/tasks/far-6-review/handoffs/review-result-*.md` — the review report with all findings, lesson recommendations, and template catalogue recommendations.
2. `.claude/specs/frameworks-and-routes/tasks/far-6-review/handoffs/human-decision-result.md` — the human's decisions across the three gates (code findings, lessons, template catalogue). **This is your scope of work.**

## Critical: Do Not Re-Ask the Human for Scope

The standard `review-fix.md` template assumes the review-fix step does its own scoping with the human (Steps 1 and 2 of the standard methodology). In this pipeline, the human-decision step ran BEFORE you, in a separate orchestrator turn, and recorded the scoping decisions in the handoff above. Read those decisions and execute against them — do not re-present findings to the human, do not re-ask "what would you like to fix", do not block waiting for input that has already been given.

If the human-decision handoff is missing or incomplete (an orchestrator-level error), fall back to the standard template's Step 1–2 flow as a recovery path. Otherwise, skip directly to Step 3 (Assess Complexity) and execute.

## Phase 6-Specific Guardrails

### Path-rewrite misses are fixed in place in the destination file

If a finding describes a path-rewrite miss in a copied file (e.g., "`context/praxis/lessons/handoff-runtime-read.md` still references `.claude/templates/handoff/`"), fix it directly in the destination file. The source in `.claude/lessons/` stays untouched — Phase 6 is additive-only copy, so modifications must be confined to `context/praxis/`.

Apply the same ten-family path-rewrite table the generator used (see `.claude/specs/frameworks-and-routes/tasks/far-6-1/generator/prompt.md`). If a miss shows a reference pattern not covered by the ten families, escalate — it may indicate a new path-rewrite family the review should capture as a finding rather than a fix.

### File-presence misses are fixed by copy-with-rewrite

If a finding describes a missing destination file (e.g., "`context/praxis/lessons/two-pass-acceptance-audit.md` is missing"), copy the file from its source location (`.claude/lessons/two-pass-acceptance-audit.md`), apply the path-rewrite families, and write the result to the destination. Do not short-circuit by copying without rewrites; the rewrite discipline is invariant.

### Archive-reference corruption is fixed by byte-for-byte restoration

If a finding describes a corrupted archive path in `context/praxis/specs/completed.yaml` (e.g., an entry whose `path:` field got rewritten from `.claude/specs/archive/foo` to `context/praxis/specs/archive/foo`), restore the path byte-for-byte from `.claude/specs/completed.yaml`. Do NOT attempt to re-rewrite — the archive carve-out is absolute.

### Stub-residue is fixed by full re-copy

If a finding describes init-placeholder residue in an overwritten file (e.g., `context/praxis/config/commands.json` still contains `<command to run…>` strings), re-copy the file from its source in full (`.claude/config/commands.json`). Do not surgically delete the placeholder lines — the overwrite must replace the stub completely, and a merged state is itself a lesson about copy discipline.

### Inline-fix path is the expected case

Phase 6's deliverables are 57 destination files, but individual fixes are small (a single file re-copy, a single path-rewrite miss). Most findings will fit the inline-fix path. Task creation would be unusual — only consider it if findings collectively require >6 files of changes AND indicate an architectural rework (e.g., the generator used a path-rewrite rule that was systematically wrong and all 57 files need re-verification).

### Re-audit after fix

After applying any fix:

- Re-run the canonical grep: `rg -l '\.claude/(lessons|templates|references|docs|scripts|config|diagrams/praxis|diagrams/architecture|diagrams/preview|skills)' context/praxis/` → expected zero hits.
- Re-run the non-archive specs grep: `rg -l '\.claude/specs/(?!archive)' context/praxis/` → expected zero hits.
- Re-run the archive-preservation count: `rg -c '\.claude/specs/archive' context/praxis/specs/completed.yaml` → expected to match `rg -c '\.claude/specs/archive' .claude/specs/completed.yaml`.
- Parse-check any YAML/JSON file you touched.

These are the same checks the evaluator ran in Phase 6; running them again post-fix confirms remediation did not introduce regressions.

### Scope containment

Your edits should touch only:

- `context/praxis/` (fixes to destination files)
- `.claude/lessons/` files (if Decision 2 approved lesson changes — authored to the SOURCES because the lesson system lives there at authoring time)
- `.claude/templates/` files (if Decision 3 approved template catalogue changes)
- `.claude/templates/composition-diagram.md` (if a template was added, renamed, or repurposed)
- `.claude/specs/frameworks-and-routes/spec.md` (if updating the Assumption Validation Log per the review's recommendation on A4)
- `.claude/specs/frameworks-and-routes/tasks/far-6-review/handoffs/` (your handoff)
- Possibly `.claude/specs/frameworks-and-routes/progress/` (your fix session entry, if you record one)

Do NOT edit `.claude/lessons/` or `.claude/templates/` source files as a way to fix a `context/praxis/` finding — those are separate concerns. Phase 6 content is the destination tree; source edits are lesson- or template-catalogue-specific.

Touches outside this scope are themselves findings — flag them in your handoff under deviations.

## Lesson Recommendations

Apply Decision 2's approved lesson changes inline regardless of the code-fix path. Use the two-step pattern: Write `.claude/lessons/{id}.md` first (for new lessons), then Edit `.claude/lessons/index.yaml` to append/update the entry and adjust `total_lessons`. Update `summary` field for summary rewrites; update `weight` field for weight adjustments.

If a new lesson is authored as part of this remediation, it was NOT in `.claude/lessons/` when Phase 6 ran — so it is NOT in `context/praxis/lessons/` either. After authoring the new lesson at `.claude/lessons/{id}.md` and updating `.claude/lessons/index.yaml`, mirror the addition into `context/praxis/lessons/{id}.md` and update `context/praxis/lessons/index.yaml` to match. This keeps the source (`.claude/`) and the destination (`context/praxis/`) in sync, which is the invariant Phase 6 established.

## Template Catalogue Updates

Apply Decision 3's approved template catalogue changes inline regardless of the code-fix path. Edit the relevant template files under `.claude/templates/` per the review's recommendations. Update `.claude/templates/composition-diagram.md` for any template file added, renamed, removed, or materially repurposed — `composition-diagram.md` is the catalogue `create-next-task` reads to discover what exists; if the catalogue and the file system disagree, the change is dead.

If the added/modified template is a framework-generic generator template (e.g., a new `generator/copy-with-path-rewrite.md`), remember it will need to be present at both `.claude/templates/generator/` AND at `frameworks/praxis/templates/generator/` to satisfy Phase 1's additive-copy invariant. Phase 1 already ran, so the `frameworks/praxis/templates/generator/` tree exists — mirror the new template there as part of this remediation if you add one.

## Assumption Validation Log Update

If the review report recommends updating spec.md's Assumption Validation Log (most likely A4 after a clean Phase 6 pass), apply that edit inline. The pattern: change A4's `Current Status` from "Partially validated (Phase 2 — route shape)" to "Validated (Phase 2 route shape + Phase 6 context shape)", change `Validated When` to "Phase 2 and Phase 6", and append to the `Outcome` column a paragraph of the evidence Phase 6 produced (context-shape path rewrites applied to N files across Y families, zero residual `.claude/` references outside the archive carve-out, archive-preservation count matching source).

## Validation

Run validation commands from `.claude/config/commands.json` after fixes:

- `npm run type-check`, `npm run lint`, `npm run test --`, `npm run build`

Phase 6 touches no runtime code, so all four should pass cleanly. If any fail and the failure is unrelated to your fixes (pre-existing condition), record it as a context-only observation, not a fix-induced regression. Fix it anyway if the standard methodology says "fix all validation errors encountered" — the `fix-all-errors` lesson applies at review-fix level too.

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
- Do not modify `.claude/` source content to mask a `context/praxis/` copy bug — fix the destination, not the source. The spec is additive-only.
- Do not skip findings the human approved as "fix" without explicit deferral note in your handoff.
- Do not run `git add` or `git commit`. The orchestrator commits after the documentation step returns.
- Do not write the documentation step's session file or update the task-status fields — that is the documentation step's job.
