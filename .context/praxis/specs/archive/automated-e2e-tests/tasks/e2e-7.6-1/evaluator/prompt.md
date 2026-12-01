# Evaluator Prompt — e2e-7.6-1

You are evaluating the generator's template-only deliverable for e2e-7.6-1: a `## Preconditions` section + bundle-rebuild step inserted into `playwright-deliberate-regression-audit.md`, plus a 5-site sweep that converts orphan `--output test-results-{name}` patterns to `--output test-results/{name}` across `.context/praxis/templates/`.

This is a **markdown-only deliverable** — no source code, no test specs, no fixtures, no compile/test/build to run. The evaluator template variant for this task is `evaluator/prompt-markdown-only.md`. Adapt its structure to the specific verification needs below.

## Working directory

`/data/projects/wp-component-editor/`

All `cd <working-directory> && ...` example commands below use this absolute path. Do not leave any literal `{working-directory}` placeholder in your work — substitute the path.

## Read first

1. `handoffs/generator-result-{N}.md` (latest iteration) — the generator's claims about what was done.
2. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.6-1/generator/c3-c4-context.md` — the static-context briefing that scoped the task. Use it to verify the generator's claims align with the task scope (no scope expansion, no scope drop).
3. The three template files the generator should have edited:
   - `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md`
   - `.context/praxis/templates/evaluator/prompt.md`
   - `.context/praxis/templates/composition-diagram.md`
4. `git diff --stat` and `git status` — verify scope containment.

## Phase S: Structural Verification

Verify the deliverable's structure exists in the modified files:

### S1 — Preconditions section

`.context/praxis/templates/generator/playwright-deliberate-regression-audit.md` must have a `## Preconditions` heading. Use:

```
rg -n "^## Preconditions" .context/praxis/templates/generator/playwright-deliberate-regression-audit.md
```

Expected: exactly one match, positioned BEFORE the Four-Step Procedure heading. Confirm the section names bundle-build as load-bearing for TypeScript-layer regressions (look for `dist/assets/`, `npm run build`, and `TypeScript` keywords in the section body).

### S2 — Bundle-rebuild step inserted between surgical Edit and dispatch

The same template must contain the literal command `cd /data/projects/wp-component-editor && npm run build:free && npm run build:premium`. Use:

```
rg -nF "npm run build:free && npm run build:premium" .context/praxis/templates/generator/playwright-deliberate-regression-audit.md
```

Expected: at least one match. Verify the surrounding context:

- The match must appear **after** the surgical Edit step and **before** the kitchen-sink dispatch step (read 30 lines of context around the match).
- The step must be conditional on the regression target being a TypeScript file (PHP regressions skip).
- The step must reference the Preconditions section for rationale (or restate the rationale concisely — agent's judgement).

### S3 — All 8 orphan `--output` sites converted

The generator should have converted 8 occurrences total (1 in audit-procedure + 4 in evaluator/prompt + 3 in composition-diagram). Verify by examining git diff:

```
git diff --stat .context/praxis/templates/
```

Expected: three template files modified, with insertion+deletion counts consistent with ~8 single-line edits plus the larger Preconditions + bundle-rebuild block in audit-procedure.

## Phase Po: Portability Grep — the load-bearing acceptance check

Run the sweep verification grep from the project root:

```
cd /data/projects/wp-component-editor && rg -n "--output[ =]test-results-" .context/praxis/templates/ .frameworks/praxis/
```

**Expected: zero matches.** This is the single most important check for this task. Any match means an orphan `--output test-results-{name}` (sibling) pattern remains.

If matches are found:
- Were they in the 5 originally-listed sites? → generator missed the fix; verdict `iterate`.
- Were they at additional sites the static context didn't list? → quote them in your handoff. The generator was scoped to the 5 listed sites; surfacing more sites is information for a follow-up task, not grounds for verdict `fail` (the generator did its scoped work). Verdict still `pass` if the 5 sites are clean; recommend a Phase 8 follow-up to address the additional sites.

Run a second grep to confirm the new pattern landed correctly:

```
cd /data/projects/wp-component-editor && rg -n "--output[ =]test-results/" .context/praxis/templates/
```

Expected: at least 8 matches (5 sweep sites + the audit-procedure's own `--output` line, depending on the file shape; verify the count makes sense given what the generator's handoff claims).

## Phase P: Pattern-Parity

The same `--output test-results/{name}` shape must appear consistently at every fix site:

- Spot-check 3 sites (one per file). Read the surrounding lines.
- The `{name}` portion must be preserved (e.g., `kitchen-sink-free` stays `kitchen-sink-free`, not renamed).
- The equals-vs-space form must match the original (e.g., if HEAD had `--output=foo`, the fix is `--output=test-results/foo` not `--output test-results/foo`).

If parity drift is found, quote the drift verbatim and verdict `iterate`.

## Phase C: Scope-Containment Check

Verify the generator did not exceed scope:

```
cd /data/projects/wp-component-editor && git status --short
```

Expected modifications:
- `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md`
- `.context/praxis/templates/evaluator/prompt.md`
- `.context/praxis/templates/composition-diagram.md`
- (Plus task-folder bookkeeping: `tasks/e2e-7.6-1/handoffs/generator-result-{N}.md`, `tasks/e2e-7.6-1/handoffs/process-reflection-generator.md`, `tasks/e2e-7.6-1/handoffs/index.yaml` if updated by the orchestrator.)

Forbidden modifications:
- Anything under `src/`
- Anything under `tests/`
- Anything under `.frameworks/praxis/`
- Any `spec.md`, `project-plan.md`, or other authoring artefact under `.context/praxis/specs/`

If forbidden modifications are present, verdict `iterate` (or `fail` on iteration 3).

## Phase Q: Qualitative Review

Read the modified `playwright-deliberate-regression-audit.md` end-to-end. Assess:

1. **Preconditions section reads cleanly** — flows naturally with the surrounding template prose; doesn't feel bolted-on; uses consistent formatting.
2. **Bundle-rebuild step's positioning is sensible** — a reader following the procedure top-to-bottom will encounter the rebuild at the right moment (after Edit, before dispatch). The numbering convention (Step 2.5? renumbered Steps?) is internally consistent.
3. **TypeScript vs PHP discriminator is clearly stated** — a reader using the template for a PHP-layer regression knows to skip the rebuild; a reader for a TypeScript regression knows it's required.
4. **No incidental rewrites** — the generator should NOT have refactored unrelated sections of the template "while they were there". The diff should be tight: Preconditions block + rebuild step + the 8 single-line `--output` edits.

## Verdict Rules

- **pass** — Phase Po returns zero matches in the 5 listed sites + their files; Preconditions section + bundle-rebuild step are present and well-positioned; all 8 sites converted with parity preserved; scope contained; qualitative review clean.
- **iterate** — any single-fix gap (e.g., one missed `--output` site, mis-positioned rebuild step, parity drift) that the generator can correct in a focused next iteration. Quote the specific gap so the iter-N+1 generator can fix mechanically.
- **fail** (iteration 3 only) — if iter-3 still has gaps. Per SKILL.md, iteration 3 verdict is `pass` or `fail`, never `iterate`.

## Output Format

Write your handoff to `handoffs/evaluator-result-{N}.md` following `.context/praxis/templates/handoff/evaluator-result.md`. Include:

- The Phase Po grep output verbatim (load-bearing).
- The git status / git diff --stat output verbatim.
- A per-phase pass/fail breakdown (S, Po, P, C, Q).
- The verdict + reasoning.
- Any additional `--output test-results-` sites found outside the 5 listed (information, not verdict-blocking).

After completing the evaluation, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

## What You Do NOT Do

- You do not fix anything. You verify and report.
- You do not edit the templates yourself even if you spot a clearly-fixable issue. The verdict is the channel for surfacing fixes; the iter-N+1 generator applies them.
- You do not mark `pass` if Phase Po returns matches in the 5 listed sites' files. That's a hard fail of the load-bearing acceptance criterion.
