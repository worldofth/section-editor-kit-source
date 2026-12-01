# Review Result — e2e-4-review (Phase 4: Praxis Route Authoring)

## Verdict

**APPROVE**

## Report Location

Full review report saved to: `.context/praxis/specs/automated-e2e-tests/reviews/phase-4-review.md`

## Summary

Phase 4 ships a single implementation task (`e2e-4-1`) producing two markdown artefacts: `.frameworks/praxis/routes/run-e2e/SKILL.md` (new, 207 lines) and a single bullet entry in `.frameworks/praxis/routes.md` under `## Execution`. The deliverable is markdown-only with `validations: []`, so verification weight rests on structural / pattern-parity / cross-source-parity / qualitative / acceptance-audit dimensions.

The review found:

- **Cross-source schema parity**: 10/10 identifiers verbatim across both directions (SKILL.md ↔ canonical sources). Re-ran `rg -F` against `setup-free`, `setup-premium`, `kitchen-sink-free`, `kitchen-sink-premium`, `spot-check-free`, `spot-check-premium`, `WCE_E2E_FIXTURES`, `WCE_E2E_FIXTURES_PATH`, `tests/e2e/mu-plugin/wce-e2e-fixtures.php`, `site/web/app/mu-plugins/wce-e2e-fixtures.php` against `playwright.config.ts`, `tests/e2e/shared/global-setup.ts`, `tests/e2e/shared/global-teardown.ts` — all hit verbatim, no drift since evaluator-time.
- **Routes-index integration**: entry at line 25 under `## Execution`, after `work-next`, before `## Maintenance`. Link target resolves (`ls .frameworks/praxis/routes/run-e2e/SKILL.md` returns the file). Entry shape mirrors `work-next`. No dangling link, no group misplacement.
- **Trigger-phrase discrimination**: 7 phrases declared, 6 unambiguous E2E phrases, 1 generic ("run the tests") raised as L1 (forward-looking watch item, not a current collision since no competing route claims it).
- **Phase Po skip audit**: skip warranted. SKILL.md is densely project-bound by design (`make up`, `make isAccessible`, `tests/e2e/...`, `site/web/app/...`, `/data/projects/wp-component-editor/`). Rationale in evaluator prompt is auditable. Forward-debt option (externalise to config-references) captured as Section 3 Recommendation 4.
- **Phase 5 readiness**: contract is complete. Seven-section report shape is named in order with data sources and field listings; six project names discoverable from interaction matrix; cleanup contract is specific. Phase 5 implementer can begin without re-deriving from `spec.md`. One pre-emptive concern noted (per-section `pwtrace` JSON key mapping) — appropriately addressed at `e2e-5-2`, not as a Phase 4 finding.

## Findings Summary

- **Critical**: 0
- **High**: 0
- **Medium**: 0
- **Low**: 2

### Low Findings

- **L1**: "run the tests" trigger phrase is generic; semantically overlaps with hypothetical future Vitest/PHPUnit routes (no current collision). Recommendation: drop the phrase — six remaining phrases are unambiguous.
- **L2**: Default-behaviour rationale ("most conservative") could acknowledge the wall-clock cost (~14 min for `all both`). Purely informational improvement.

Both Lows are forward-looking polish items; neither blocks phase closure.

## Section 2 (Lessons)

`cross-source-schema-parity` (weight 5) and `acceptance-criteria` (weight 4), both prescribed for `e2e-4-1`, held cleanly. The three-layered cross-source-parity defence (prompt directive + canonical-source static context + evaluator confirmatory grep) produced zero schema drift. No weight adjustments, summary rewrites, deprecations, merges, or new lessons recommended from this phase.

## Section 3 (Template Catalogue)

Four recommendations captured:

1. **Recommendation 1 (medium)**: Promote the Cross-Source Schema Parity directive into `skill-implementation.md` as a first-class section (it is currently re-derived per task; the recipe has reproduced cleanly across multiple specs and warrants template status).
2. **Recommendation 2 (low)**: Add a Phase Po skip rationale note to `evaluator/prompt-markdown-only.md` covering when to skip, what the rationale must state, and the externalisation alternative for human-decision audit.
3. **Recommendation 3 (low)**: Author a small `skill-frontmatter-conventions.md` catalogue note documenting argument-hint conventions across praxis routes (angles for required, squares for optional; multi-argument acceptable when natural).
4. **Recommendation 4 (low — forward-debt only)**: If a future review mandates praxis-route portability across projects, codify externalisation of project identifiers into config-references against `.context/praxis/config/commands.json`. NOT a current finding — the e2e-4-1 framing is acceptable as-shipped.

## What Goes In Scope For e2e-4-review Closure

The verdict is APPROVE. No mandatory remediation. The two Low findings can be addressed at any time without re-running e2e-4-1 or blocking Phase 5.

If the human chooses to act on the two Lows pre-merge as a small polish pass, the change set is:

- L1: edit `.frameworks/praxis/routes/run-e2e/SKILL.md` line 3 (frontmatter `description:` field) and `.frameworks/praxis/routes.md` line 25 entry to drop "run the tests" from the trigger-phrase list.
- L2: edit `.frameworks/praxis/routes/run-e2e/SKILL.md` lines 32–36 (Default behaviour rationale) to add a one-clause wall-clock cost acknowledgement.

Both edits are scoped, low-risk, and would not require regenerator/evaluator re-runs.

## Files Read During Review

- `.context/praxis/specs/automated-e2e-tests/spec.md` (Praxis Route requirements lines 129–136; Architecture Overview "Praxis route as orchestrator"; Acceptance Criteria; Data Models)
- `.context/praxis/specs/automated-e2e-tests/project-plan.md` (Phase 4 plan + gotchas, lines 165–192)
- `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`
- `.context/praxis/specs/automated-e2e-tests/progress/index.yaml`
- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-4-1/handoffs/{task-creation-result,generator-result-1,evaluator-result-1,documentation-result-1,process-reflection-generator,process-reflection-evaluator,process-reflection-documentation}.md`
- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-4-1/generator/{predecessor-briefing,route-contract}.md`
- `.frameworks/praxis/routes/run-e2e/SKILL.md` (full read)
- `.frameworks/praxis/routes.md` (full read)
- `.frameworks/praxis/routes/work-next/SKILL.md` (full read for shape parity)
- `.frameworks/praxis/routes/create-plan/SKILL.md` (frontmatter only)
- `.frameworks/praxis/routes/create-next-task/SKILL.md` (frontmatter only)
- `playwright.config.ts` (full read for project-name parity verification)
- `tests/e2e/shared/global-setup.ts` (full read for env-var + path parity)
- `tests/e2e/shared/global-teardown.ts` (full read for env-var + path parity)
- `.context/praxis/lessons/index.yaml` (full read)
- `.context/praxis/lessons/{cross-source-schema-parity,acceptance-criteria}.md` (full reads)

## Verifications Run

All sixteen `rg -F` and structural-check commands from the prompt's "Verifications to Run" block were executed. Outputs cited inline in the review report's appendix table.

Git context verified: working tree clean; HEAD at `bdae0a7f [e2e-4-1]: feat - Author run-e2e praxis route and register in routes index`; only `.frameworks/praxis/routes.md` modified and `.frameworks/praxis/routes/run-e2e/SKILL.md` added in the Phase 4 commit (no out-of-scope edits).
