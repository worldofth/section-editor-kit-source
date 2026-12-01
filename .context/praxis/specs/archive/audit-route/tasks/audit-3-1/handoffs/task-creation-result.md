# Task Creation Result — audit-3-1

## Task Overview

- **Task ID**: audit-3-1
- **Title**: Author the route SKILL.md and update `.frameworks/praxis/routes.md`
- **Phase**: 3 (Route Skeleton + Recon + Baseline)
- **What it accomplishes in context**: Lays down the route shell for the audit pipeline. Authors `.frameworks/praxis/routes/audit/SKILL.md` with full frontmatter, philosophy statement, nine-phase stubs (each pointing forward at the successor task that fills in the detailed procedure), an Orchestrator Discipline subsection citing `work-next/SKILL.md:101-102 / :287-296 / :583-592` verbatim, the full Output Files tree under `.context/praxis/audit/{date}-{n}/`, a What You Do NOT Do negative-instruction list, a brief Committing After Completion paragraph, and the Communication Style reference. Edits `.frameworks/praxis/routes.md` to add a new `## Audit` section between `## Execution` and `## Maintenance`. The deliverable is the audit's "route shell" — successor tasks audit-3-2 (Phase 0 baseline), audit-3-3 (Phase 1 recon + Phase 2 gate), audit-4-1 (Phase 3 finder wave), audit-4-2 (Phase 4 verifier), audit-5-1 (Phase 5 + Phase 6 synthesis), and audit-5-2 (Phase 7 gate + Phase 8 overview) fill in the per-phase procedural prose by Edit-in-place.

## Template Catalogue Patterns Referenced

- **Base template**: `.context/praxis/templates/generator/skill-implementation.md` — catch-all base for praxis-framework markdown authoring.
- **Combining patterns**:
  - `.context/praxis/templates/generator/praxis-route-update.md` — new-route shape (frontmatter contract, top-level section ordering, Communication Style reference at end). The audit route is a new-route case, not an update, but the structural conventions transplant.
  - `.frameworks/praxis/routes/work-next/SKILL.md` — the canonical praxis-route structural source. The audit's frontmatter shape, top-level section ordering, and Orchestrator Discipline citations all mirror work-next.
  - `.frameworks/praxis/routes/run-e2e/SKILL.md` — alternative reference; the audit's routes.md entry's description-paragraph shape mirrors run-e2e (a route that orchestrates subagents and produces categorised output).
- **Evaluator template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` — adapted for SKILL.md + routes.md authoring. Phase 1 runs `npm run lint`. Phase S verifies file existence, frontmatter shape, top-level section ordering, routes.md insertion point, scope containment, and predecessor-artefact existence (every path SKILL.md references resolves). Phase P checks structural parity against work-next/SKILL.md (frontmatter field set, section ordering) and routes.md (audit entry shape vs adjacent run-e2e). Phase Po SKIPPED with documented rationale (praxis-framework content authored AT this project FOR this project's audit workflow; standard portability grep would flood findings with expected hits). Phase Q reads SKILL.md end-to-end for: scope containment, internal coherence, pin-sentence presence, orchestrator-discipline citations verbatim, trigger-phrase completeness across both files, style adherence, no fabricated detail in stubs. Phase A (Two-Pass Acceptance Audit) ON because the deliverable has an enumerable 36-identifier contract — Pass 1 reads the handoff's Acceptance Reasoning section's per-cluster claim breakdown (step IDs / handoff paths / template paths / step-type markers / work-next citations / trigger phrases / routes.md insertion / pin sentence); Pass 2 independently re-greps each cluster and confirms counts match.
- **Documentation template**: `.context/praxis/templates/documentation/standard.md` — adapted with task identity (audit-3-1, phase 3, next_task audit-3-2 on passed, current_phase remains 3, commit_type feat), no-op assumption-validation-log update (Phase 0 reality-tests happen later), commit message format `[audit-3-1]: feat - ...`.

## Adaptations and Rationale

- **`skill-implementation.md` as catch-all base** rather than `praxis-route-update.md` because audit-3-1 is "new-route + registry-update", not "registry-update only". The skill-implementation catch-all + combining patterns from work-next/SKILL.md as the canonical structural source gives the generator both the discipline (predecessor-output runtime-read, cross-source-schema-parity directive, Acceptance Reasoning enumeration) and the structural pattern.
- **Route-shell with successor stubs** is the structural choice from project-plan.md Phase 3 — audit-3-1 authors the SKILL skeleton, audit-3-2 fills in Phase 0, audit-3-3 fills in Phase 1 + Phase 2. Each per-phase H2 in the audit-3-1 SKILL has a one-to-three-paragraph stub plus a forward reference ("Full procedure: see `audit-3-2`"). Successors Edit-in-place to expand stubs into detailed procedures. This shape preserves the SKILL's nine-phase ordering and lets reviewers audit the lineage.
- **Three-layer cross-source-schema-parity defence (Layer 1: prompt directive + identifier table; Layer 2: predecessor-briefing.md + canonical-sources.md + cross-source-parity-table.md static-context files; Layer 3: Acceptance Reasoning enumeration with per-element parity claims)** applied across the 36-identifier surface: 9 step IDs, 9 handoff paths, 8 template paths, 2 step-type markers (`type: orchestrator`, `type: human`), 3 work-next line citations (`:101-102`, `:287-296`, `:583-592`), 5 trigger phrases. The pin sentence ("This route's step IDs, handoff paths, and template references mirror `.context/praxis/templates/base/audit-pipeline.yaml`; any drift is a finding") anchors the SKILL against one authoritative source.
- **Phase Po skipped with rationale** because the deliverable is project-bound by design — SKILL prose names this project's commands (`npm run type-check`, `npm run lint`, `npm run build`, `git log`), working directory, output path convention. Running the standard portability grep would surface dozens of expected hits, drowning real findings. The skip-rationale section in the evaluator prompt names what the skip claims and what alternative the human can mandate (config-reference externalisation).
- **Acceptance Reasoning section enumerable in eight clusters** rather than a single boilerplate claim. Each cluster (step IDs / handoff paths / template paths / step-type markers / work-next citations / trigger phrases / routes.md insertion / pin sentence) names where verification holds. Pass 2 re-greps each cluster's claims independently — the per-cluster shape is what `two-pass-acceptance-audit` discipline targets.
- **Frontmatter `model: opus, effort: max`** matches the existing pattern for orchestrator routes (work-next, create-next-task, create-spec). The audit's orchestration is heavier than work-next (dozens of finder dispatches plus two human-decision gates), so opus is correct.

## Validations Rationale

- `validations: [lint]` — matches tasks/index.yaml entry. Phase 1 (Mechanical) runs `npm run lint`. Lint coverage of markdown is partial; if lint fails on content the generator didn't touch, that is baseline-failing — per `test-failures-never-out-of-scope` (weight 5, not in this task's lessons array but in force project-wide), baseline failures FAIL the task.
- `type-check`, `test`, `build`, `browser` — not applicable. The deliverable is markdown/YAML praxis-framework content with no compiled output, no test files, no UI surface.

## Prompt Design Choices

- **Three static context files**: `predecessor-briefing.md` (Phase 2 deliverables, deviation notes, audit-2-review outcomes worth carrying forward, trigger phrases, routes.md insertion point), `canonical-sources.md` (frontmatter shape verbatim, orchestrator-discipline citations, routes.md insertion shape, SKILL section-ordering pattern, Output Files tree), `cross-source-parity-table.md` (the 36-row identifier table the evaluator's Phase A confirms). The three-file context surface matches the audit-2-3 precedent (predecessor-briefing + canonical-sources + three-section-spine-reference) — three context files is the established Phase-2 pattern.
- **Pre-authoring batch directive**: read all four context files (three static + the cross-source-parity-table), the canonical source files (audit-pipeline.yaml in full; work-next/SKILL.md for line citations; routes.md for insertion point; communication-style.md), the handoff templates, and the prescribed lesson detail. This is the batched-read discipline from `skill-implementation.md` § Bash probe batch-isolation generalised — read everything needed before authoring rather than discovering missing context mid-pass.
- **Authoring order**: SKILL.md first (Write — new file), then routes.md (Edit — existing file). The SKILL is the larger deliverable; landing it first surfaces any cross-source-schema-parity issues that would also affect the routes.md entry's description.
- **Self-check Bash block** at the end of the generator prompt enumerating the verbatim greps the generator should run before publishing. Pre-empts an evaluator iterate round; matches the audit-2-3 precedent.

## Concerns and Risks

- **SKILL.md size**: target is 250–400 lines for the route shell. Successor tasks add per-phase procedural detail; the SKILL is expected to grow to ~600–900 lines by audit-5-2. Mention in the prompt that stubs should not over-commit to procedural detail — that's successor work.
- **Stub-with-forward-reference discipline**: easy to over-author Phase 0 here and pre-empt audit-3-2. The prompt's `## Deliverables` and `## How to Work` sections both emphasise that audit-3-1 authors the SHELL only. The evaluator's Phase Q § "No fabricated detail in stubs" checks for this.
- **routes.md insertion line numbers may shift**: Phase 2 did not touch routes.md, but the generator must read the live file to confirm the Execution and Maintenance section boundaries before editing. The prompt explicitly directs this.
- **cross-source-schema-parity surface is large**: 36 identifiers across 5 canonical sources. The three-layer defence handles it, but the Acceptance Reasoning section is correspondingly enumerable (eight clusters with ~36 individual claims). The evaluator's Phase A handles the load.
- **work-next line citations are precise** (`:101–102` vs `:101-102` vs `lines 101–102`): the prompt specifies en-dash (`–`) per project-plan.md convention. If the generator transcribes hyphens, evaluator Phase Q § orchestrator-discipline citations grep will catch it (`rg -F 'work-next/SKILL.md:101'` covers both forms; the hyphen-vs-en-dash question is a prose-style finding, not a grep finding — flag in Phase Q if it occurs).

## Predecessor Deviations

audit-2-1: `type: orchestrator` for the baseline step (no `model:` field) — this is the intended convention, not a deviation. SKILL prose's Phase 0 stub must name this.

audit-2-2: dangling forward reference to `templates/handoff/audit-finding.md` resolved when audit-2-3 landed. No carry-forward concern for audit-3-1.

audit-2-3: composition-diagram.md gained two new H2 sections (`## Handoff Templates`, `## Review Templates`) plus backtick-wrapped H3 path convention. Not load-bearing for audit-3-1 (which does not edit composition-diagram.md).

audit-2-review: APPROVE outcome; `handoff-runtime-read` weight bumped 4 → 5; catalogue authoring conventions documented in coding/catalogue-entry.md and composition-diagram.md.

## Lessons Prescribed

- **`cross-source-schema-parity`** (weight 5, fundamental) — the load-bearing application across 36 identifiers and 5 canonical sources. Three-layer defence applied verbatim.

The `handoff-runtime-read` lesson is NOT prescribed for audit-3-1 because no predecessor edits the SKILL — this task creates it. The lesson activates for audit-3-2 and audit-3-3 (which sequentially edit the SKILL audit-3-1 creates) and for audit-4-1, audit-4-2, audit-5-1, audit-5-2 thereafter.

The `test-failures-never-out-of-scope` lesson (weight 5) is not formally prescribed (it's a project-wide invariant) but is in force: if `npm run lint` fails for any reason, including baseline-failing on untouched content, the task is not passable.

## Phase 3 Continuation

After audit-3-1 lands, audit-3-2 authors the Phase 0 (deterministic baseline) procedure by editing the SKILL.md's Phase 0 stub into full detail (bash commands taken verbatim from commands.json, exclusion patterns, manifest initialisation). audit-3-3 follows with Phase 1 (recon) + Phase 2 (step-2 gate) procedures and a reality-test recon dry run against this codebase (A5 validation).
