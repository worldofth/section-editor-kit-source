# Task Creation Result — e2e-7.6-1

Task folder authored by `create-next-task` on 2026-05-09.

## Task summary

Update the `playwright-deliberate-regression-audit.md` template with a `## Preconditions` section + bundle-rebuild step, and sweep + fix orphan `--output test-results-{name}` patterns at 5 sites across `.context/praxis/templates/`. Closes C4 from the Phase 7.5 review.

## Pipeline shape

Standard task — three steps: generator (sonnet) → evaluator (sonnet) → documentation (haiku). Pipeline declared in `index.yaml`.

## Templates selected

- **Generator**: `skill-implementation.md` (adapting). The closest fit because the deliverable is praxis-infrastructure (templates under `.frameworks/praxis/templates/`). Stripped its YAML/skill-frontmatter sections; substituted task-specific guidance for the audit-procedure surgery + grep sweep.
- **Evaluator**: `evaluator/prompt-markdown-only.md` (adapting). The deliverable is markdown-only — no compile/test/build. Phase Po (Portability Grep) is the load-bearing acceptance check.
- **Documentation**: `documentation/standard.md` (adapting). Standard flow.

## Context files

- `generator/c3-c4-context.md` — verbatim C4 finding from `regression-test-evidence-rerun.md`, the closure plan, and the 5-site sweep results from `review-fix-result-1.md`. The static-context briefing keeps the generator's prompt window focused.

## Predecessor handoffs cited

This task has no Praxis-pipeline predecessors (`dependencies: []`). The "predecessor output" surface — the Phase 7.5 review's findings + sweep results — is captured in the static-context briefing instead.

## Decisions

- **Validations array**: `[]` — markdown-only deliverable, no automated validation.
- **Sweep mechanics**: generator must verify line numbers via `rg` before editing (line numbers reported in the briefing were captured during review-fix earlier today and may have drifted; sites and patterns are stable).
- **Step renumbering in audit-procedure**: left to generator's judgement (Step 2.5 vs full renumber). The orchestrator did not lock in a specific shape — readability is the criterion.
- **Preconditions section wording**: the briefing has example phrasing; the generator may refine for structural fit. The discriminator (TypeScript regressions REQUIRE rebuild; PHP regressions skip) MUST be stated explicitly.

## Out of scope

- Editing `.frameworks/praxis/` files (sweep verifies but does not edit).
- Editing test specs, source code, or fixtures.
- Modifying the Four-Step Procedure's discriminator-selection logic (Step 1), surgical Edit mechanics (Step 2), or restore/verify (Step 4) beyond the new bundle-rebuild step's insertion.
- Phase 7.5 deferred findings (C3 belongs to e2e-7.6-2; M1, M2, M4, M5, L1–L3 are deferred per the human-decision handoff).

## Acceptance criteria (mirrored to manifest.yaml)

1. Preconditions section present and names bundle-build as load-bearing for TypeScript-layer regressions.
2. Four-Step Procedure includes a bundle-rebuild step (literal `npm run build:free && npm run build:premium`) between Edit and Dispatch, conditional on TypeScript regressions.
3. All 8 occurrences of `--output test-results-{name}` converted to `--output test-results/{name}`.
4. `rg -n "--output[ =]test-results-" .context/praxis/templates/ .frameworks/praxis/` returns zero matches.
5. No source code, spec, or fixture files modified — strictly templates.
