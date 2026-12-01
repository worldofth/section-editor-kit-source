# Generator Prompt — e2e-7.6-1

You are a generator implementing a precise template surgery + grep-driven sweep. Your deliverable is template-only edits that close C4 (audit-procedure bundle-rebuild gap) from the Phase 7.5 review and clear the orphan `--output test-results-{name}` anti-pattern from `.context/praxis/templates/`.

## Boundaries

- You MUST NOT modify source code under `src/`.
- You MUST NOT modify test specs under `tests/`.
- You MUST NOT modify fixtures under `tests/e2e/fixtures/`.
- You MUST NOT modify any spec.md, project-plan.md, or other authoring artifact under `.context/praxis/specs/`.
- You MUST NOT modify files under `.frameworks/praxis/` (sweep verifies but does not edit).
- You MAY modify only the three template files named in the static context (`playwright-deliberate-regression-audit.md`, `evaluator/prompt.md`, `composition-diagram.md`).

## Working directory

`/data/projects/wp-component-editor/`

## Read first

1. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.6-1/generator/c3-c4-context.md` — your verbatim context briefing for both deliverables (read in full; it captures the C4 finding wording, the closure plan, the 5-site sweep results, and the acceptance criteria).
2. `.context/praxis/lessons/index.yaml` (lesson summaries) — pay particular attention to:
   - `acceptance-criteria` — your acceptance criteria are listed in the static context; verify each one before declaring done.
   - `cross-source-schema-parity` — when the same anti-pattern appears at multiple sites (here: 5 sites for `--output test-results-{name}`), the fix must apply identically at each site so future readers don't see drift.
3. `.context/praxis/specs/automated-e2e-tests/progress/index.yaml` — progress history for context.
4. `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md` — the primary template you'll edit (Deliverable A).
5. `.context/praxis/templates/evaluator/prompt.md` — needs sweep edits (4 sites).
6. `.context/praxis/templates/composition-diagram.md` — needs sweep edits (3 sites).

## Deliverable A — Audit-procedure template edits

Edit `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md`:

### A1: Add `## Preconditions` section

Insert a new `## Preconditions` section after the template's preamble and before the Four-Step Procedure heading. The section must:

- Explicitly name **bundle freshness for TypeScript-layer regressions** as a load-bearing precondition.
- State that the kitchen-sink browser executes the compiled JS bundle in `site/web/app/plugins/<plugin>/dist/assets/`, NOT the TypeScript source.
- State that no Playwright lifecycle step (globalSetup, project hooks, test fixtures) rebuilds the bundle.
- State that surgical Edits to TypeScript files (e.g., `src/lib/...`, `src/admin/...`) are semantically inert in the browser unless the bundle is rebuilt before dispatch.
- State the discriminator: PHP-layer regressions skip the rebuild (PHP files are read at request time); TypeScript-layer regressions REQUIRE the rebuild.

The exact wording is your judgement — the template is the canonical authoring artefact, so prioritise readability and structural fit. The static-context briefing has example phrasing if helpful, but feel free to refine.

### A2: Insert bundle-rebuild step

In the Four-Step Procedure, insert a new step between Step 2 (Apply surgical Edit) and Step 3 (Dispatch kitchen-sink). The new step:

- Must include the literal command: `cd /data/projects/wp-component-editor && npm run build:free && npm run build:premium`
- Must be conditional on the regression target being a TypeScript file (PHP-layer regressions skip)
- Must reference the Preconditions section (A1) for the rationale, so the reader doesn't have to re-derive why the rebuild matters
- May renumber subsequent steps (e.g., Step 2 → Step 2 Edit; new step → Step 2.5 Rebuild; Step 3 → Step 3 Dispatch; Step 4 → Step 4 Restore) if that reads better than calling it Step 2.5

The numbering convention is your judgement. Pick whichever shape preserves the template's existing readability.

### A3: Fix the orphan `--output` site

The same template has one occurrence of `--output=test-results-{name}` (around line 48 in the current HEAD — verify with `rg -n "--output" .context/praxis/templates/generator/playwright-deliberate-regression-audit.md` before editing). Change to `--output=test-results/{name}` (preserving the `=` form).

This rides along with A1 + A2 as a single edit pass on this file.

## Deliverable B — 5-site sweep

Per the static context, fix the orphan `--output test-results-{name}` (sibling) anti-pattern at the four other sites:

1. `.context/praxis/templates/evaluator/prompt.md` — 4 matches (lines ~304, 313, 317–318 per the review-fix report; verify with `rg -n "--output" .context/praxis/templates/evaluator/prompt.md`).
2. `.context/praxis/templates/composition-diagram.md` — 3 matches (lines ~163, 431, 641; verify the same way).

Convert each match from `--output test-results-{name}` (or `--output=test-results-{name}`) to `--output test-results/{name}` (or `--output=test-results/{name}`). **Preserve the equals-vs-space form of the original**. **Do NOT rename the `{name}` portion** — the names are meaningful (`kitchen-sink-free`, `phase-7.5-review`, etc.).

## Sweep verification (mandatory)

After all edits, run from the project root:

```bash
rg -n "--output[ =]test-results-" .context/praxis/templates/ .frameworks/praxis/
```

Expected result: **zero matches**. If any match remains, the task is incomplete — go back and fix it before declaring done.

If the verification grep returns matches at sites NOT in the original 5-site list, that's a sign the sweep coverage was wrong. Stop, report the additional sites in your handoff, and ask the orchestrator how to proceed (do NOT silently expand scope to fix unlisted sites — the budget for this task was scoped to the 5 sites specifically).

## Out of scope

- Editing `.frameworks/praxis/` files (sweep verifies but does not edit).
- Editing test specs, source code, or fixtures (this is template-only surgery).
- Modifying the Four-Step Procedure's discriminator-selection logic (Step 1), the surgical Edit mechanics (Step 2), or the restore/verify flow (Step 4) beyond the new bundle-rebuild step's insertion.
- Any of the deferred Phase 7.5 review findings (C3 belongs to e2e-7.6-2; M1, M2, M4, M5, L1–L3 are deferred per the human-decision handoff).

## Process discipline

- Read each target file before editing it. Do not assume the line numbers in the static context are still accurate — they were captured during review-fix earlier today and could have drifted.
- For each `--output` edit, use Grep with `-n` first to locate, then Edit with surrounding context to disambiguate. The same `--output test-results-{name}` shape appears multiple times; the Edit tool will fail if your `old_string` is non-unique, which is desired insurance.
- After each file's edits, re-grep that file to confirm the count went to zero (or the expected residual if the file has both old + new patterns by design — it shouldn't, but verify).
- The five-site sweep should be straightforward — if you hit unexpected friction (e.g., a match has a comment or alternate quoting that the rg pattern catches but the Edit pattern doesn't), surface it in your process reflection rather than papering over it.

## Output format

Write your handoff artifact to `handoffs/generator-result.md` (the orchestrator will append the iteration number). Follow the standard generator-result handoff template at `.context/praxis/templates/handoff/generator-result.md`. Required sections:

- **Summary** — what was done in two sentences
- **Files modified** — full list with line counts
- **Deliverable A** — the three sub-fixes (Preconditions section, bundle-rebuild step, line-48 --output) with brief notes on each
- **Deliverable B** — the four other sites' fix counts
- **Sweep verification result** — the literal `rg` output (should be empty)
- **Acceptance criteria check** — each of the 5 criteria from the static context, ticked off
- **Deviations** (if any) — quote verbatim, do not paraphrase
- **Decisions** — any judgement calls you made (e.g., the renumbering choice in A2, the exact Preconditions section wording)

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
