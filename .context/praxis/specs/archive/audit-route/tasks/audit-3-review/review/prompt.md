# Review: audit-3-review — Phase 3 (Route Skeleton + Recon + Baseline)

You are the reviewer for Phase 3 of the `audit-route` spec. Phase 3 covers three implementation tasks (`audit-3-1`, `audit-3-2`, `audit-3-3`) that authored the route's orchestration prose: the SKILL.md route shell plus the routes.md registry entry (audit-3-1), the Phase 0 deterministic-baseline procedure (audit-3-2), and the Phase 1 (recon) + Phase 2 (step-2 human-decision gate) procedures plus a reality-test recon dry run that validated Assumption A5 (audit-3-3).

Your job is to produce a structured review report with three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by a Phase 3-Specific Analyses appendix and a final Recommendation.

This review prompt **adapts** `.context/praxis/templates/review/phase-review.md`. Read the base template first; everything below is phase-specific layering on top of its discipline. Do not re-author the report shape from scratch — the three-section spine and the analysis dimensions inherit from the template.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Context

You are reviewing **phase 3** of spec `audit-route`. The spec directory is at `.context/praxis/specs/audit-route/`.

### Context Loading Procedure

Load context in this order:

1. `.context/praxis/specs/audit-route/tasks/index.yaml` — identify the three implementation tasks (`audit-3-1`, `audit-3-2`, `audit-3-3`), their statuses, complexity, deviations, and `lessons` arrays. Note that audit-3-3 has `requires_human_review: true`.
2. `.context/praxis/specs/audit-route/spec.md` — read **§ Architecture Overview** (canonical Phase 0–Phase 8 phase definitions; the audit-pipeline.yaml step IDs derive from these); **§ Requirements** (route invocability, optional scope argument, recon dispatch shape, step-2 gate three-decision shape, orchestrator-never-reads-handoff invariant); **§ Acceptance Criteria** (the Phase 3 deliverables: SKILL.md exists; routes.md updated; Phase 0 baseline produces real outputs; orchestrator never reads handoff content); **§ Assumption Validation Log** row A5 (the assumption audit-3-3 validates).
3. `.context/praxis/specs/audit-route/project-plan.md` — Phase 3 section in full; especially audit-3-1's pattern guidance (work-next anchor citations + trigger phrases), audit-3-2's command-from-commands.json verbatim discipline, audit-3-3's reality-test acceptance criterion and the A5 update flow.
4. `.context/praxis/specs/audit-route/progress/index.yaml` — filter sessions where `task_id ∈ {audit-3-1, audit-3-2, audit-3-3}`, then read each session `.md` file for narrative, deviations, retries, and lessons-applied claims.
5. Task-creation-result handoffs for each task:
   - `.context/praxis/specs/audit-route/tasks/audit-3-1/handoffs/task-creation-result.md`
   - `.context/praxis/specs/audit-route/tasks/audit-3-2/handoffs/task-creation-result.md`
   - `.context/praxis/specs/audit-route/tasks/audit-3-3/handoffs/task-creation-result.md`
6. Generator-result handoffs (latest passing iteration per task):
   - `.context/praxis/specs/audit-route/tasks/audit-3-1/handoffs/generator-result-*.md`
   - `.context/praxis/specs/audit-route/tasks/audit-3-2/handoffs/generator-result-*.md`
   - `.context/praxis/specs/audit-route/tasks/audit-3-3/handoffs/generator-result-*.md` (PLUS its `## Reality-Test Execution Notes` section)
7. Evaluator-result handoffs (latest passing iteration per task):
   - `.context/praxis/specs/audit-route/tasks/audit-3-1/handoffs/evaluator-result-*.md`
   - `.context/praxis/specs/audit-route/tasks/audit-3-2/handoffs/evaluator-result-*.md`
   - `.context/praxis/specs/audit-route/tasks/audit-3-3/handoffs/evaluator-result-*.md` (PLUS its Phase R Reality-Test Verification section)
8. Process-reflection-generator handoffs for handoff-runtime-read application audit:
   - `.context/praxis/specs/audit-route/tasks/audit-3-2/handoffs/process-reflection-generator.md` (did audit-3-2's generator note reading audit-3-1's handoff?)
   - `.context/praxis/specs/audit-route/tasks/audit-3-3/handoffs/process-reflection-generator.md` (did audit-3-3's generator note reading BOTH audit-3-1's AND audit-3-2's handoffs?)
9. `.context/praxis/specs/audit-route/reviews/phase-3-review.md` — if it exists, this is a re-review; read prior findings and scope diff to the review-fix commit.
10. Git history:
    ```bash
    cd /data/projects/wp-component-editor/ && git log --oneline -20
    ```
    Identify Phase 3's start (after audit-2-review's commit) and current state.
11. Git diff:
    ```bash
    cd /data/projects/wp-component-editor/ && git diff <phase-3-start>..HEAD
    ```
    See all Phase 3 changes.
12. `.context/praxis/lessons/index.yaml` — lesson summaries; then read detail files for lessons prescribed across this phase:
    - `.context/praxis/lessons/cross-source-schema-parity.md` (prescribed for audit-3-1 and audit-3-2)
    - `.context/praxis/lessons/handoff-runtime-read.md` (prescribed for audit-3-2 and audit-3-3)
    - `.context/praxis/lessons/test-failures-never-out-of-scope.md` (prescribed for audit-3-3)
13. `.context/praxis/config/commands.json` — validation commands and notes; audit-3-2's procedure quotes verbatim from this.
14. The deliverables under review:
    - `.frameworks/praxis/routes/audit/SKILL.md` (audit-3-1 created; audit-3-2 + audit-3-3 edited)
    - `.frameworks/praxis/routes.md` (audit-3-1 added the Audit section)
    - `.context/praxis/audit/{YYYY-MM-DD}-1/` — the reality-test artefacts from audit-3-3 (baseline/, recon-plan.yaml, recon-plan.md, manifest.yaml)
    - Possibly `.context/praxis/specs/audit-route/spec.md` § Assumption Validation Log (if audit-3-3 updated A5 row)
    - Possibly any in-scope fix targets named in audit-3-3's Deviations section
15. Predecessor sources for cross-source-schema-parity verification:
    - `.context/praxis/templates/base/audit-pipeline.yaml` (canonical step IDs + handoff paths)
    - `.context/praxis/templates/generator/audit-recon.md` (Phase 1 dispatch reference)
    - `.context/praxis/templates/review/audit-step2-decision.md` (Phase 2 decision script)
    - `.frameworks/praxis/routes/work-next/SKILL.md` (orchestrator-discipline citation source; sections at lines 101–102, 287–296, 583–592)

## How to Work

Follow the analysis discipline in `.context/praxis/templates/review/phase-review.md`: Analysis Dimensions, Task Design Assessment, Process Observations, Template Evolution Analysis, Lesson Alignment Verification, Severity Categories, Re-Review Verification (if applicable), and Running Validation. Below are the **phase-specific focus areas** that layer on top.

### Phase 3-Specific Focus Areas

Seven dimensions (the appendix structure mirrors these names):

**1. Route shell completeness.** audit-3-1's SKILL.md should contain: frontmatter (name, description with trigger phrases, user-invocable, argument-hint, model: opus, effort: max); pin sentence near top; Context Loading on Startup; nine `## Phase N: <name>` sections (Phase 0 through Phase 8); Orchestrator Discipline section citing work-next anchors; Output Files tree; What You Do NOT Do list; Committing After Completion (optional); Communication Style reference.

```bash
cd /data/projects/wp-component-editor/
rg -n '^---$' .frameworks/praxis/routes/audit/SKILL.md | head -5
rg -n '^## ' .frameworks/praxis/routes/audit/SKILL.md
```

Expected H2 ordering: Context Loading on Startup → Phase 0 → Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6 → Phase 7 → Phase 8 → Orchestrator Discipline → Output Files → What You Do NOT Do → (Committing After Completion) → Communication Style. Missing or out-of-order sections = Medium Code Finding (the route shape is the route's discoverable contract; drift breaks the praxis-route conventions).

Pin sentence presence:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'templates/base/audit-pipeline.yaml`; any drift is a finding' .frameworks/praxis/routes/audit/SKILL.md
```

Expected ≥1. Absence = High Code Finding (the cross-source-schema-parity anchor is broken).

**2. routes.md insertion correctness.**

```bash
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/praxis/routes.md
```

Expected order: Authoring → Execution → **Audit** → Maintenance → Reflection → Diagrams → Bootstrap. If Audit is missing or out-of-place = High Code Finding.

Trigger phrases parity between SKILL.md frontmatter and routes.md audit entry:

```bash
cd /data/projects/wp-component-editor/
for phrase in 'run an audit' 'audit the codebase' 'deep audit' 'code audit'; do
  skill=$(rg -Fc "$phrase" .frameworks/praxis/routes/audit/SKILL.md)
  routes=$(rg -Fc "$phrase" .frameworks/praxis/routes.md)
  echo "$phrase: SKILL=$skill routes=$routes"
done
rg -Fc 'audit `src/`' .frameworks/praxis/routes/audit/SKILL.md
rg -Fc 'audit `src/`' .frameworks/praxis/routes.md
```

Each phrase ≥1 in both files. Missing in either = High Code Finding (the routing-protocol depends on the description matching the trigger phrases).

**3. Phase 0 procedure correctness.** audit-3-2's Phase 0 section quotes commands verbatim from commands.json and uses the four exclusion paths:

```bash
cd /data/projects/wp-component-editor/
for cmd in 'npm run type-check' 'npm run lint' 'npm run build'; do
  echo "$cmd in SKILL: $(rg -Fc "$cmd" .frameworks/praxis/routes/audit/SKILL.md)"
  echo "$cmd in commands.json: $(rg -Fc "$cmd" .context/praxis/config/commands.json)"
done
for excl in node_modules vendor dist 'site/web/wp'; do
  echo "$excl: $(rg -Fc "$excl" .frameworks/praxis/routes/audit/SKILL.md)"
done
```

Each command ≥1 in both files. Each exclusion path ≥1 in SKILL.md. Missing = High Code Finding (command-parity drift means the audit's baseline will fail in unexpected ways).

Manifest field parity with spec § Data Models:

```bash
cd /data/projects/wp-component-editor/
for f in audit_id created scope status phases agents_dispatched gates; do
  echo "$f: $(rg -Fc "$f" .frameworks/praxis/routes/audit/SKILL.md)"
done
```

Each ≥1. Missing manifest field name = Medium Code Finding.

`step: baseline` and `type: orchestrator` markers:

```bash
cd /data/projects/wp-component-editor/
rg -F 'step: baseline' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'type: orchestrator' .frameworks/praxis/routes/audit/SKILL.md
```

Both ≥1. Missing = High Code Finding (the dispatch-shape statement is broken).

**4. Phase 1 + Phase 2 procedure correctness.** audit-3-3's Phase 1 + Phase 2 sections reference the audit-recon and audit-step2-decision templates plus handoff paths:

```bash
cd /data/projects/wp-component-editor/
rg -F 'generator/audit-recon.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'review/audit-step2-decision.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'step: recon' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'step: step2-decision' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/recon-plan.yaml' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/recon-plan.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/gates/step2-decision.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'type: human' .frameworks/praxis/routes/audit/SKILL.md
```

Each ≥1 hit. Missing identifier = High Code Finding (cross-source-schema-parity violation).

Three decision names in Phase 2 prose (indicative — exact wording can vary):

```bash
cd /data/projects/wp-component-editor/
rg -in 'decision 1\|decision 2\|decision 3' .frameworks/praxis/routes/audit/SKILL.md | head -10
```

Look for the three sequential decisions (Areas, Categories, Effort estimates) being named. Absent = Medium Code Finding.

Cancellation path mention:

```bash
cd /data/projects/wp-component-editor/ && rg -in 'aborted\|cancel' .frameworks/praxis/routes/audit/SKILL.md | head -5
```

Indicative; ≥1 hit expected. Phase 2 cancellation endpoint must be documented somewhere in Phase 2 prose.

**5. Cross-source-schema-parity audit across the combined 60+ identifier surface.** Phase 3's three implementation tasks combine for 36 (audit-3-1) + 17 (audit-3-2) + 16 (audit-3-3) = ~69 identifiers across five canonical sources (audit-pipeline.yaml, commands.json, spec § Data Models, audit-recon.md, audit-step2-decision.md). Sample-check (do not exhaustively re-grep — that's the per-task evaluator's job; the review looks for whether the discipline held at phase scale):

- Sample 3 identifiers per task at random; confirm each appears in SKILL.md AND its canonical source. Drift in any sampled identifier = High Code Finding (sample-evidence of broader parity break).
- Verify the pin sentence near the top of SKILL.md (already in dimension 1).
- Check whether any Phase 3 task's deviations or evaluator findings record cross-source-schema-parity violations that should have surfaced at review time but didn't.

**6. handoff-runtime-read application audit.** Read audit-3-2's and audit-3-3's `process-reflection-generator.md` handoffs. The reflections should mention the runtime-read protocol explicitly:

- audit-3-2's reflection: should note reading audit-3-1's generator-result-1.md + live SKILL.md before editing
- audit-3-3's reflection: should note reading BOTH audit-3-1's AND audit-3-2's generator-result handoffs + live SKILL.md before editing

If a reflection is silent on the runtime-read AND the Edit landed correctly, log as process observation (the discipline was applied effectively even if reflection is silent). If a reflection IS silent AND the Edit had `old_string` mismatches (visible from evaluator handoffs as iterate cycles), the runtime-read was skipped or insufficient = Medium Process Finding.

**7. Reality-test outcome assessment.** Read audit-3-3's generator-result handoff's `## Reality-Test Execution Notes` section AND the evaluator's Phase R findings.

Confirm:

- A5 verdict is named explicitly (Confirmed / Refined / Invalidated) — not "needs more thought" or boilerplate
- A5 verdict is grounded in observations from the recon-plan content (the rationale cites specific areas, categories, reasoning quality)
- The reality-test artefacts exist on disk:
  ```bash
  cd /data/projects/wp-component-editor/
  ls -d .context/praxis/audit/*-1/
  ls .context/praxis/audit/*-1/recon-plan.yaml
  ls .context/praxis/audit/*-1/recon-plan.md
  ls .context/praxis/audit/*-1/manifest.yaml
  ```
- The manifest's `status` is `in_progress` (not `complete` — the dry run stopped after Phase 1)
- Any in-scope fixes per `test-failures-never-out-of-scope` are: named in audit-3-3's Deviations section with file path + line range; targeted (not refactor-creep); justified by a specific bug the reality-test surfaced
- If A5 is Invalidated, the review surfaces it as Critical (the recon-design assumption broke; spec re-evaluation is warranted) and recommends a follow-on task or a spec-level revision

The A5 row in spec.md § Assumption Validation Log should be updated by the documentation step:

```bash
cd /data/projects/wp-component-editor/ && rg -n '^\| A5 \|' .context/praxis/specs/audit-route/spec.md
```

The row's Current Status column should show the verdict (Confirmed / Refined / Invalidated), not Pending. If it still shows Pending, the documentation step failed to update — Low Code Finding (mechanical Edit slip).

## Section-Specific Guidance

The base template's three sections apply verbatim. Phase-3-specific framing for each:

### Section 1: Code Findings

The seven phase-specific dimensions produce most findings. Categorise by severity:

- **Critical**: A5 Invalidated outcome surfacing a fundamental recon-design break; SKILL.md frontmatter malformed (route would not be invocable); routes.md edit broke existing route entries.
- **High**: Cross-source-schema-parity drift across step IDs / handoff paths / template paths; pin sentence missing; trigger phrases inconsistent between SKILL frontmatter and routes.md; baseline command drift from commands.json; Phase 1/2 step ID or handoff path drift from audit-pipeline.yaml; missing `type: orchestrator` or `type: human` markers; in-scope fix in audit-3-3 unjustified or refactor-creep.
- **Medium**: Route shell section ordering minor drift; manifest field names partially missing; three decision names not clearly enumerated in Phase 2 prose; cancellation path documentation thin; process-reflection silent on runtime-read despite Edit slips.
- **Low**: Pin sentence wording minor variation; bash-block formatting drift between sections; A5 row in spec.md still Pending (documentation slip); description-paragraph length minor drift from run-e2e shape; sub-heading granularity drift from audit-3-2's Phase 0 pattern.

### Section 2: Lesson Recommendations

**Prescribed vs Applied Analysis** for Phase 3:

- `cross-source-schema-parity` (weight 5, fundamental — prescribed for audit-3-1 and audit-3-2)
  - audit-3-1: 36-identifier surface across 5 canonical sources (step IDs / handoff paths / template paths / step-type markers / work-next citations / trigger phrases / routes.md insertion / pin sentence)
  - audit-3-2: 17-identifier surface across 3 sources (commands / manifest fields / audit-pipeline.yaml baseline-step identifiers / exclusion paths)
  - Note: audit-3-3 does NOT list cross-source-schema-parity in its lessons array, but its prompt applies the discipline implicitly across the 16-identifier surface; review the application as a process-observation

- `handoff-runtime-read` (weight 5, fundamental — prescribed for audit-3-2 and audit-3-3)
  - audit-3-2: read audit-3-1's handoff + live SKILL.md (single-predecessor case)
  - audit-3-3: read BOTH audit-3-1's AND audit-3-2's handoffs + live SKILL.md (multi-predecessor case; latest-predecessor rule applied)

- `test-failures-never-out-of-scope` (weight 5, fundamental — prescribed for audit-3-3)
  - audit-3-3: applies if the reality-test surfaced a bug in audit-3-1/audit-3-2 SKILL prose or audit-recon.md template that the generator fixed in scope rather than deferred

**Suggested Actions** likely candidates:

- **No new lesson promotions from Phase 3 are expected**. The three prescribed lessons covered the Phase 3 surface cleanly per design; Phase 3 is execution-of-established-discipline, not a lesson-discovery phase.
- **Possible new lesson candidate**: `reality-test-as-acceptance-criterion` — Phase 3's audit-3-3 is the first task where a reality-test execution is part of generator acceptance (not a separate validation phase). The pattern is "embed a one-off live exercise of the procedure into the generator's deliverable, capturing observations and assumption-validation outcomes in the handoff." Worth flagging as observation; defer to Phases 4 and 5 (which also embed reality-tests) to confirm the pattern recurs.
- **Possible new lesson candidate**: `four-static-context-file-pattern` — audit-3-3 used predecessor-briefing.md + canonical-sources.md + cross-source-parity-table.md + reality-test-protocol.md (four files vs the typical three from audit-3-1 / audit-3-2). Worth flagging if the pattern recurs in Phase 4 and 5.

### Section 3: Template Catalogue Recommendations

**Task Design Assessment** for the three Phase 3 tasks:

- **audit-3-1**: route-shell-with-successor-stubs approach effective? Did the stub-with-forward-reference pattern hold across audit-3-2 and audit-3-3's edits? Did the three-layer cross-source-schema-parity defence catch any identifier drift cleanly?
- **audit-3-2**: command-from-commands.json verbatim discipline produced a coherent Phase 0 procedure? Did `handoff-runtime-read` application surface any line-number drift that would have caused Edit slips without the discipline?
- **audit-3-3**: the four-static-context-file pattern (with reality-test-protocol.md as the novel fourth file) provided sufficient context? The reality-test as embedded-in-generator was effective?

**Pattern Observations**:

- **Customisation candidates**: Did the evaluator template's new Phase R (Reality-Test Verification) for audit-3-3 work as designed? If yes, propose `prompt-markdown-only-with-reality-test.md` as a variant template, or absorb the pattern into prompt-markdown-only.md with a conditional phase like Phase C / Phase A.
- **Optional step candidates**: none anticipated for Phase 3.
- **Handoff format candidates**: audit-3-3's `## Reality-Test Execution Notes` section in generator-result handoff is a novel sub-section. If the pattern recurs in Phases 4 and 5, propose codifying as a generator-result template variant.

**Specific Recommendations** likely candidates:

- **praxis-route-update.md as a new-route-creation template** — audit-3-1 combined it with skill-implementation.md. If the audit-route SKILL serves as a viable precedent, recommend promoting praxis-route-update.md (or a new sibling `praxis-new-route.md`) as a first-class entry.
- **Four-static-context-file authoring pattern** — codify if recurrence in Phases 4 and 5 confirms.
- **Reality-test-as-acceptance pattern** — codify if recurrence confirms.

## Output Format

Save the report to `.context/praxis/specs/audit-route/reviews/phase-3-review.md`. If this is a re-review, save to `phase-3-re-review.md`.

Follow the base template's Output Format verbatim — the report has three equally prominent sections (Code Findings, Lesson Recommendations, Template Catalogue Recommendations), the Phase 3-Specific Analyses appendix, and a final Recommendation. Do not subordinate any section. Do not collapse the spine into a flat list.

The Phase 3-Specific Analyses appendix follows the seven dimensions above:

```markdown
## Phase 3-Specific Analyses

### Dimension 1: Route shell completeness
[findings]

### Dimension 2: routes.md insertion correctness
[findings]

### Dimension 3: Phase 0 procedure correctness
[findings]

### Dimension 4: Phase 1 + Phase 2 procedure correctness
[findings]

### Dimension 5: Cross-source-schema-parity across 60+ identifier surface
[findings]

### Dimension 6: handoff-runtime-read application audit
[findings]

### Dimension 7: Reality-test outcome assessment
[findings]
```

Place the appendix between Section 3 and the Recommendation, per the audit-1-review / audit-2-review precedent.

## Boundaries

You produce a report; you do NOT modify any deliverable files. The human-decision step (next in the pipeline) reads your report and chooses remediation scope. The review-fix step (conditional on REQUEST_CHANGES) applies remediations.

You do not author new lessons or new templates yourself. Section 2 and Section 3 surface recommendations; the human at the decision gate approves which to apply.

You do not run lint, type-check, or full validation suites. The implementation tasks' evaluators ran those. Your job is meta-review of the phase's output coherence and the reality-test outcome assessment.
