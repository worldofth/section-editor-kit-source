# Task Creation Result — audit-3-2

## Task Overview

- **Task ID**: audit-3-2
- **Title**: Implement Phase 0 (deterministic baseline) procedure in SKILL.md
- **Phase**: 3 (Route Skeleton + Recon + Baseline)
- **What it accomplishes in context**: Expands the Phase 0 stub audit-3-1 wrote into the full deterministic-baseline procedure. Phase 0 is the orchestrator-run step that produces the deterministic state every downstream agent reads — file inventory, type-check output, lint output, build output, git churn metrics — into `.context/praxis/audit/{date}-{n}/baseline/`. The procedure also covers audit-folder creation with `{YYYY-MM-DD}-{n}` suffix computation, the file-inventory `find` command with the four canonical exclusions (`node_modules`, `vendor`, `dist`, `site/web/wp`), and manifest initialisation per spec § Data Models. The Edit is constrained to the `## Phase 0:` section of SKILL.md; no other sections, no other files.

## Template Catalogue Patterns Referenced

- **Base template**: `.context/praxis/templates/generator/skill-implementation.md` — catch-all base. Adapted with load-bearing application of `handoff-runtime-read` (Predecessor Output Runtime-Read Protocol section is the load-bearing section of the prompt).
- **Combining patterns**:
  - `.frameworks/praxis/routes/work-next/SKILL.md` — structural reference for procedure-section formatting (bash blocks, working-directory prefix, internal sub-structure).
  - `.context/praxis/templates/base/audit-pipeline.yaml` — canonical source for the `baseline` step's identifiers.
  - `.context/praxis/config/commands.json` — canonical source for validation command names.
  - `.context/praxis/specs/audit-route/spec.md` § Data Models — canonical source for manifest field names.
- **Evaluator template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` — adapted. Phase 1 runs lint. Phase S verifies Edit-in-place semantics (stub replaced not appended; scope containment; pin sentence preserved). Phase P checks structural parity (bash blocks, working-directory prefix discipline, internal section structure). Phase Po SKIPPED with rationale (project-bound praxis-framework content). Phase Q reads Phase 0 prose end-to-end for: command parity with commands.json (3 commands); exclusion-pattern correctness (4 paths); manifest field parity with spec § Data Models (7 fields); audit-pipeline.yaml identifier presence (3 identifiers); wall-clock note (indicative); failure-as-finding discipline (indicative); style adherence and internal coherence. Phase A ON because the deliverable has an enumerable 17-identifier contract — Pass 1 reads the handoff Acceptance Reasoning section's six-cluster claim breakdown; Pass 2 re-greps each cluster independently.
- **Documentation template**: `.context/praxis/templates/documentation/standard.md` — adapted with task identity (audit-3-2, phase 3, next_task audit-3-3 on passed, current_phase remains 3, commit_type feat), no-op assumption-validation-log update.

## Adaptations and Rationale

- **`handoff-runtime-read` as the load-bearing lesson**. audit-3-1 created the SKILL this task Edits — the exact line range of the Phase 0 stub heading and content reflects audit-3-1's actual output, not the plan's assumption. The Predecessor Output Runtime-Read Protocol section of the generator prompt prescribes the runtime reads in order: audit-3-1's generator-result-1.md → `ls` SKILL.md → read SKILL.md in full → read audit-pipeline.yaml → read commands.json → read spec.md § Data Models → read the three static-context files → read the prescribed lessons → read handoff templates.
- **Edit (not Write)** because the SKILL.md exists. The generator's prompt explicitly directs Edit, with the `old_string` matched against audit-3-1's actual stub content (read at runtime, not assumed from briefing).
- **Three static context files** (predecessor-briefing.md + canonical-sources.md + cross-source-parity-table.md) match the Phase 2 / audit-3-1 precedent — three-file context surface is the established pattern for cross-source-schema-parity tasks.
- **17-identifier parity surface** spans three canonical sources: `commands.json` (3 commands), `spec.md` § Data Models (7 manifest fields), `audit-pipeline.yaml` (3 baseline-step identifiers), `project-plan.md` § Phase 3 Gotchas (4 exclusion paths). Smaller than audit-3-1's 36-identifier surface — the route shell touches more cross-cutting identifiers than a single-phase procedure.
- **Phase Po skipped with rationale** for the same reason as audit-3-1: praxis-framework content authored AT this project FOR this project's audit workflow. Project-bound identifiers in Phase 0 prose (`npm run *`, `/data/projects/wp-component-editor/`, `node_modules`, etc.) are expected, not portability leakage.
- **Wall-clock and failure-as-finding notes** are required prose elements per project-plan.md Phase 3 § Gotchas. The evaluator's Phase Q checks them with indicative-keyword greps (the exact wording can vary; presence of the concept is what matters).

## Validations Rationale

- `validations: [lint]` — matches tasks/index.yaml. Phase 1 (Mechanical) runs `npm run lint`. Lint coverage of markdown is partial; if it fails on baseline content, `test-failures-never-out-of-scope` (project-wide invariant) fails the task.
- Other validations not applicable (no compiled output, no tests, no UI).

## Prompt Design Choices

- **Predecessor Output Runtime-Read Protocol section** is positioned BEFORE the "How to Work" section in the generator prompt — load-bearing context that must be loaded before any authoring step.
- **Bash example blocks** for audit-folder creation, baseline commands, git churn, file inventory, and manifest initialisation are EXPLICIT in the generator prompt. The generator's job is to author these as procedure prose in the SKILL, but the prompt gives the canonical bash form so there is no ambiguity about command syntax.
- **Manifest initialisation YAML block** in the prompt names the spec § Data Models shape verbatim. The generator transcribes this into the SKILL prose as the manifest-initialisation example.
- **Self-check Bash block** at end of generator prompt enumerates the verbatim greps for the 17-identifier surface. Pre-empts evaluator iterate rounds.
- **Edit discipline** section explicitly warns that `old_string` must match what audit-3-1 actually wrote (read at runtime) — not what the briefing assumes.

## Concerns and Risks

- **Section boundary drift**: if audit-3-1 used a slightly different Phase 0 heading (e.g., `## Phase 0: Baseline` vs `## Phase 0: Deterministic Baseline`), the generator's Edit must match the live heading byte-for-byte. The prompt explicitly directs this; the runtime-read protocol catches it.
- **Stub-replacement vs append**: easy to accidentally append the new procedure after the stub rather than replacing it. The evaluator's Phase S § "Stub forward-reference removed" check (`rg -Fc 'Full procedure: see \`audit-3-2\`'` returning 0) catches this.
- **Scope containment**: easy to drift into other Phase sections, the Output Files section, or routes.md while editing. The evaluator's Phase S § scope containment check (`git diff --stat` shows one file, diff confined to Phase 0 line range) catches this.
- **Build profile clarity**: `npm run build` defaults to premium per `commands.json` § `notes.build-profiles`. If the generator over-qualifies (e.g., always uses `build:premium` explicitly), the Phase 0 prose may diverge from what an actual audit run would invoke. The canonical-sources briefing names the default explicitly; the generator should preserve the default and note the build:free / build:premium variants as available.
- **Pin sentence preservation**: audit-3-1's pin sentence ("This route's step IDs ... mirror `templates/base/audit-pipeline.yaml`") near the top of SKILL.md must remain. The Phase 0 edit doesn't touch the top of the file, but the evaluator's Phase S confirms.

## Predecessor Deviations

(To be filled at runtime — the generator reads audit-3-1's generator-result-1.md and carries forward any noted deviations.)

audit-3-1 was expected to use `type: orchestrator` notation in the Phase 0 stub per audit-2-1's deviation; if audit-3-1 used different wording, the generator's Phase 0 procedure should normalise to `type: orchestrator` (the canonical audit-pipeline.yaml marker).

## Lessons Prescribed

- **`handoff-runtime-read`** (weight 5, fundamental) — the load-bearing lesson. Edit-in-place over audit-3-1's stub requires runtime read of audit-3-1's generator-result + the live SKILL.md.
- **`cross-source-schema-parity`** (weight 5, fundamental) — secondary defence for the 17-identifier surface (3 commands × commands.json + 7 fields × spec § Data Models + 3 identifiers × audit-pipeline.yaml + 4 paths × project-plan § Gotchas).

The `test-failures-never-out-of-scope` lesson (weight 5) is not formally prescribed but is in force: lint failures, baseline or not, fail the task.

## Phase 3 Continuation

After audit-3-2 lands, audit-3-3 authors the Phase 1 (recon) + Phase 2 (step-2 gate) procedures AND runs a reality-test recon dry run against this codebase (validates Assumption A5). audit-3-3 also applies `handoff-runtime-read` (audit-3-1 + audit-3-2 have both edited the SKILL by then) and `test-failures-never-out-of-scope` (the reality-test may surface bugs that must be fixed in scope).
