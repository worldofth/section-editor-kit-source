# Review: audit-2-review — Phase 2 (Pipeline Templates)

You are the reviewer for Phase 2 of the `audit-route` spec. Phase 2 covers three implementation tasks (`audit-2-1`, `audit-2-2`, `audit-2-3`) that authored the pipeline templates for the audit route: one base pipeline YAML, six audit-* generator templates (recon, finder, verifier, synthesis-vertical, synthesis-horizontal, overview), one handoff template (audit-finding), and two human-decision-gate templates (audit-step2-decision, audit-synthesis-review-decision). Plus two edits to `composition-diagram.md` registering all nine new template artefacts.

Your job is to produce a structured review report with three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by a Phase 2-Specific Analyses appendix and a final Recommendation.

This review prompt **adapts** `.context/praxis/templates/review/phase-review.md`. Read the base template first; everything below is phase-specific layering on top of its discipline. Do not re-author the report shape from scratch — the three-section spine and the analysis dimensions are inherited from the template.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Context

You are reviewing **phase 2** of spec `audit-route`. The spec directory is at `.context/praxis/specs/audit-route/`.

### Context Loading Procedure

Load context in this order:

1. `.context/praxis/specs/audit-route/tasks/index.yaml` — identify the three implementation tasks (`audit-2-1`, `audit-2-2`, `audit-2-3`), their statuses, complexity, deviations, and `lessons` arrays
2. `.context/praxis/specs/audit-route/spec.md` — read **§ Data Models** (manifest shape, finding format YAML), **§ Architecture Overview** (the canonical Phase 0–Phase 8 phase definitions that pipeline step IDs derive from), **§ Acceptance Criteria** (the orchestrator-never-reads-handoff discipline; the three-section spine requirement; the map-then-map-then-reduce shape)
3. `.context/praxis/specs/audit-route/project-plan.md` — Phase 2 section, especially the per-task pattern, validation, and context clauses; note the project-plan's authoritative five-template enumeration for audit-2-2 (vs the task-index title's "four")
4. `.context/praxis/specs/audit-route/progress/index.yaml` — filter sessions where `task_id ∈ {audit-2-1, audit-2-2, audit-2-3}`, then read each session `.md` file for narrative, deviations, retries, and lessons-applied claims
5. Task-creation-result handoffs for each task:
   - `.context/praxis/specs/audit-route/tasks/audit-2-1/handoffs/task-creation-result.md`
   - `.context/praxis/specs/audit-route/tasks/audit-2-2/handoffs/task-creation-result.md`
   - `.context/praxis/specs/audit-route/tasks/audit-2-3/handoffs/task-creation-result.md`
6. `.context/praxis/specs/audit-route/reviews/phase-2-review.md` — if it exists, this is a re-review; read prior findings and scope diff to the review-fix commit
7. Git history: `cd /data/projects/wp-component-editor/ && git log --oneline -20` to find Phase 2's start and end commits
8. Git diff: `cd /data/projects/wp-component-editor/ && git diff <phase-2-start>..HEAD` to see all changes
9. `.context/praxis/lessons/index.yaml` — lesson summaries; then read detail files for the lessons prescribed across this phase:
   - `.context/praxis/lessons/cross-source-schema-parity.md` (prescribed for all three tasks)
   - `.context/praxis/lessons/handoff-runtime-read.md` (prescribed for audit-2-3)
10. `.context/praxis/config/commands.json` — validation commands
11. The deliverables under review:
    - `.context/praxis/templates/base/audit-pipeline.yaml` (audit-2-1)
    - `.context/praxis/templates/composition-diagram.md` (edited twice — audit-2-1 + audit-2-3)
    - `.context/praxis/templates/generator/audit-recon.md` (audit-2-2)
    - `.context/praxis/templates/generator/audit-finder.md` (audit-2-2)
    - `.context/praxis/templates/generator/audit-verifier.md` (audit-2-2)
    - `.context/praxis/templates/generator/audit-synthesis-vertical.md` (audit-2-2)
    - `.context/praxis/templates/generator/audit-synthesis-horizontal.md` (audit-2-2)
    - `.context/praxis/templates/generator/audit-overview.md` (audit-2-3)
    - `.context/praxis/templates/handoff/audit-finding.md` (audit-2-3)
    - `.context/praxis/templates/review/audit-step2-decision.md` (audit-2-3)
    - `.context/praxis/templates/review/audit-synthesis-review-decision.md` (audit-2-3)
12. Predecessor sources for cross-source-schema-parity verification:
    - `.context/praxis/templates/base/standard-pipeline.yaml` (audit-pipeline shape source)
    - `.context/praxis/templates/base/review-pipeline.yaml` (type: human convention source)
    - `.context/praxis/templates/base/evaluator-first-pipeline.yaml` (full base-pipeline vocabulary reference)
    - `.context/praxis/templates/generator/audit.md` (inheritance source for all six audit-* generators)
    - `.context/praxis/templates/review/phase-review.md` lines 216–303 (three-section spine source)
    - `.context/praxis/templates/review/human-decision.md` (three-gate structural source)
    - `.context/praxis/templates/handoff/generator-result.md` (YAML+frontmatter shape source for audit-finding.md)

## How to Work

Follow the analysis discipline described in `.context/praxis/templates/review/phase-review.md`: Analysis Dimensions, Task Design Assessment, Process Observations, Template Evolution Analysis, Lesson Alignment Verification, Severity Categories, Re-Review Verification (if applicable), and Running Validation. Below are the **phase-specific focus areas** that layer on top.

### Phase 2-Specific Focus Areas

When analysing the diff and the task handoffs, prioritise these eight dimensions (the appendix structure mirrors these names):

**1. audit-pipeline.yaml step set against spec.md Architecture Overview's nine phases.** The audit-pipeline declares nine ordered steps; each step ID must derive consistently from a phase name in spec.md § Architecture Overview's Phase 0 through Phase 8.

```bash
cd /data/projects/wp-component-editor/ && rg -n '^  - step:' .context/praxis/templates/base/audit-pipeline.yaml
```

Expected: 9 lines, in this order: `baseline`, `recon`, `step2-decision`, `finder`, `verifier`, `vertical-synthesis`, `horizontal-synthesis`, `synthesis-review`, `overview`. Any reorder or rename = High Code Finding (the kebab-case step IDs are downstream identifiers referenced by all six generator templates and both human-decision templates).

`type: human` count and step assignments:

```bash
cd /data/projects/wp-component-editor/ && rg -n -A 1 'step: step2-decision' .context/praxis/templates/base/audit-pipeline.yaml
cd /data/projects/wp-component-editor/ && rg -n -A 1 'step: synthesis-review' .context/praxis/templates/base/audit-pipeline.yaml
```

Both blocks must contain `type: human` (the orchestrator runs these in the main thread per review-pipeline.yaml's convention).

Baseline step (orchestrator-only) marker:

```bash
cd /data/projects/wp-component-editor/ && rg -n -A 8 'step: baseline' .context/praxis/templates/base/audit-pipeline.yaml
```

The block must NOT contain `model:`. Whatever marker audit-2-1 chose (`type: orchestrator`, an inline comment, absence-of-model) the no-subagent-dispatch shape must be obvious to a reader. `model: sonnet` on baseline = High Code Finding.

**2. Cross-template schema parity across six audit-* generator templates.** The six templates (audit-2-2's five + audit-2-3's audit-overview) form a sibling family with byte-identical eight-H2 ordering, verbatim Working Directory section, verbatim opening sentence of No-Fix Discipline, verbatim Process Reflection section, and the inheritance sentence pinning to generator/audit.md.

```bash
cd /data/projects/wp-component-editor/ && for f in audit-recon audit-finder audit-verifier audit-synthesis-vertical audit-synthesis-horizontal audit-overview; do echo "=== $f ==="; rg -n '^## ' .context/praxis/templates/generator/$f.md | awk -F: '{print $NF}'; done
```

Expected: all six list the same eight H2s in the same order: `## Your Task`, `## Inputs You Read`, `## Working Directory`, `## How to Work`, `## The No-Fix Discipline`, `## Output Format`, `## Do NOT`, `## Process Reflection`. Any divergence = High Code Finding (cross-template schema parity is the prescribed cross-source-schema-parity lesson's load-bearing application).

Inheritance-sentence presence:

```bash
cd /data/projects/wp-component-editor/ && rg -cF 'inherits from' .context/praxis/templates/generator/audit-recon.md .context/praxis/templates/generator/audit-finder.md .context/praxis/templates/generator/audit-verifier.md .context/praxis/templates/generator/audit-synthesis-vertical.md .context/praxis/templates/generator/audit-synthesis-horizontal.md .context/praxis/templates/generator/audit-overview.md
```

Each file must have ≥1 hit. Zero = Medium Code Finding (inheritance is structural; missing the sentence is a discoverability cost for future readers).

Verbatim opening No-Fix sentence:

```bash
cd /data/projects/wp-component-editor/ && rg -cF 'You MUST NOT fix anything you find during this audit' .context/praxis/templates/generator/audit-recon.md .context/praxis/templates/generator/audit-finder.md .context/praxis/templates/generator/audit-verifier.md .context/praxis/templates/generator/audit-synthesis-vertical.md .context/praxis/templates/generator/audit-synthesis-horizontal.md .context/praxis/templates/generator/audit-overview.md
```

Each file: ≥1 hit. Variation in wording (e.g., "You must not fix anything during this audit" without the **bold** or with different casing) = Medium Code Finding.

Step ID references in opening paragraphs:

```bash
cd /data/projects/wp-component-editor/ && rg -lF 'recon' .context/praxis/templates/generator/audit-recon.md
cd /data/projects/wp-component-editor/ && rg -lF 'finder' .context/praxis/templates/generator/audit-finder.md
cd /data/projects/wp-component-editor/ && rg -lF 'verifier' .context/praxis/templates/generator/audit-verifier.md
cd /data/projects/wp-component-editor/ && rg -lF 'vertical-synthesis' .context/praxis/templates/generator/audit-synthesis-vertical.md
cd /data/projects/wp-component-editor/ && rg -lF 'horizontal-synthesis' .context/praxis/templates/generator/audit-synthesis-horizontal.md
cd /data/projects/wp-component-editor/ && rg -lF 'overview' .context/praxis/templates/generator/audit-overview.md
```

Each must return the file path. Zero matches = parity failure.

Handoff path patterns (cross-source-schema-parity against audit-pipeline.yaml):

```bash
cd /data/projects/wp-component-editor/ && rg -F 'areas/{area}/handoffs/finder-{category}.md' .context/praxis/templates/generator/audit-finder.md
cd /data/projects/wp-component-editor/ && rg -F 'areas/{area}/handoffs/verifier-{category}.md' .context/praxis/templates/generator/audit-verifier.md
cd /data/projects/wp-component-editor/ && rg -F 'syntheses/vertical/{area}.md' .context/praxis/templates/generator/audit-synthesis-vertical.md
cd /data/projects/wp-component-editor/ && rg -F 'syntheses/horizontal/{category}.md' .context/praxis/templates/generator/audit-synthesis-horizontal.md
cd /data/projects/wp-component-editor/ && rg -F 'overview.md' .context/praxis/templates/generator/audit-overview.md
```

Each must return ≥1 hit. If a template references a different path than audit-pipeline.yaml's `handoff:` field for that step, that's a High Code Finding (broken cross-source-schema-parity).

**3. audit-overview.md three-section spine byte-identity against templates/review/phase-review.md.** The overview deliverable's three sections are byte-identical with phase-review.md's spine; the downstream consumer (review-fix's section parser at `templates/review/review-fix.md:15`) reads by exact heading text.

```bash
cd /data/projects/wp-component-editor/ && rg -F '## Section 1: Code Findings' .context/praxis/templates/generator/audit-overview.md .context/praxis/templates/review/phase-review.md
cd /data/projects/wp-component-editor/ && rg -F '## Section 2: Lesson Recommendations' .context/praxis/templates/generator/audit-overview.md .context/praxis/templates/review/phase-review.md
cd /data/projects/wp-component-editor/ && rg -F '## Section 3: Template Catalogue Recommendations' .context/praxis/templates/generator/audit-overview.md .context/praxis/templates/review/phase-review.md
cd /data/projects/wp-component-editor/ && rg -F '## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK' .context/praxis/templates/generator/audit-overview.md .context/praxis/templates/review/phase-review.md
```

Each command must return ≥2 hits (≥1 in each file). The four headings byte-identical = parity holds. Drift in any heading wording = Critical Code Finding (breaks the downstream parser contract).

**4. audit-finding.md YAML+frontmatter shape against templates/handoff/generator-result.md plus spec.md § Data Models finding format.** The handoff template carries frontmatter delimiters and the spec's finding-format field set.

```bash
cd /data/projects/wp-component-editor/ && rg -c '^---$' .context/praxis/templates/handoff/audit-finding.md
```

Expected: ≥2 (at least one frontmatter pair).

```bash
cd /data/projects/wp-component-editor/ && rg -F -e 'finding_id' -e 'file' -e 'category' -e 'severity' -e 'confidence' -e 'evidence' -e 'what' -e 'why' -e 'suggested_direction' -e 'tags' -e 'verifier_status' -e 'verifier_notes' .context/praxis/templates/handoff/audit-finding.md
```

All twelve field names must appear. Missing any = Medium Code Finding (the spec's finding format is the canonical source; the handoff template's job is to declare the schema).

Empty-result case documentation: confirm the template names the `findings: []` pattern with notes-entry for pre-filters returning zero candidates.

**5. Two human-decision templates against templates/review/human-decision.md.** audit-step2-decision.md mirrors the three-gate shape (Areas / Categories / Effort estimates); audit-synthesis-review-decision.md mirrors the single-decision shape.

```bash
cd /data/projects/wp-component-editor/ && rg -c '^## Decision' .context/praxis/templates/review/audit-step2-decision.md
cd /data/projects/wp-component-editor/ && rg -c '^## Decision' .context/praxis/templates/review/audit-synthesis-review-decision.md
```

Expected: `3` for step2-decision; `1` for synthesis-review (or 1 decision heading equivalent if the generator chose different wording).

```bash
cd /data/projects/wp-component-editor/ && rg -c '^### Options' .context/praxis/templates/review/audit-step2-decision.md .context/praxis/templates/review/audit-synthesis-review-decision.md
cd /data/projects/wp-component-editor/ && rg -c '^### Response Format' .context/praxis/templates/review/audit-step2-decision.md .context/praxis/templates/review/audit-synthesis-review-decision.md
```

Expected: 3 + 1 = 4 `### Options` headings total across the two files; 3 + 1 = 4 `### Response Format` headings total. The per-decision Options + Response Format structure mirrors human-decision.md.

Handoff paths:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'gates/step2-decision.md' .context/praxis/templates/review/audit-step2-decision.md
cd /data/projects/wp-component-editor/ && rg -F 'gates/synthesis-review.md' .context/praxis/templates/review/audit-synthesis-review-decision.md
```

Each must return ≥1 hit, matching audit-pipeline.yaml's `handoff:` field for the respective step.

**6. composition-diagram.md coherence after two phase-2 edits.** Two edits to the same file in one phase is the canonical handoff-runtime-read scenario; audit-2-3's prescribed lesson application is the structural correction. Verify the resulting file's coherence.

Section structure:

```bash
cd /data/projects/wp-component-editor/ && rg -n '^## ' .context/praxis/templates/composition-diagram.md
```

Expected H2 sections: `## Catalogue Philosophy` (or similar opening preamble heading), `## Pipeline Types` (audit-2-1 appended the audit-pipeline entry here), `## Generator Templates` (audit-2-3 added six new audit-* subsections), `## Evaluator Templates` (untouched by Phase 2), `## Handoff Templates` (audit-2-3 created or extended), `## Review Templates` (audit-2-3 created or extended), and possibly a Template Reference list section at the bottom.

Pipeline Types section count update:

```bash
cd /data/projects/wp-component-editor/ && rg -n 'pipeline types cover' .context/praxis/templates/composition-diagram.md
```

Expected: "Four pipeline types cover the range of tasks in this system" (audit-2-1 should have updated "Three" → "Four"). If still "Three" = audit-2-1 missed the update and audit-2-3 didn't catch it; Medium Code Finding.

Audit-pipeline entry presence:

```bash
cd /data/projects/wp-component-editor/ && rg -nF '**Audit pipeline**' .context/praxis/templates/composition-diagram.md
```

Expected: 1 hit in the Pipeline Types section.

Six new generator subsections:

```bash
cd /data/projects/wp-component-editor/ && rg -nF '### generator/audit-' .context/praxis/templates/composition-diagram.md
```

Expected: 6 hits (`### generator/audit-recon.md`, `### generator/audit-finder.md`, `### generator/audit-verifier.md`, `### generator/audit-synthesis-vertical.md`, `### generator/audit-synthesis-horizontal.md`, `### generator/audit-overview.md`).

Handoff and review subsections:

```bash
cd /data/projects/wp-component-editor/ && rg -nF '### handoff/audit-finding' .context/praxis/templates/composition-diagram.md
cd /data/projects/wp-component-editor/ && rg -nF '### review/audit-step2-decision' .context/praxis/templates/composition-diagram.md
cd /data/projects/wp-component-editor/ && rg -nF '### review/audit-synthesis-review-decision' .context/praxis/templates/composition-diagram.md
```

Each: 1 hit.

Template Reference list (if present):

```bash
cd /data/projects/wp-component-editor/ && rg -n 'Template Reference' .context/praxis/templates/composition-diagram.md
```

If a reference list exists, verify entries for all 10 new templates appear. If absent, audit-2-3's handoff should have flagged the no-op; no Code Finding either way.

**7. Forward-dependency resolution.** audit-2-2's audit-finder.md and audit-verifier.md reference `templates/handoff/audit-finding.md`. After audit-2-3 lands, that reference resolves. Confirm:

```bash
cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/handoff/audit-finding.md
cd /data/projects/wp-component-editor/ && rg -F 'templates/handoff/audit-finding.md' .context/praxis/templates/generator/audit-finder.md .context/praxis/templates/generator/audit-verifier.md
```

Both checks must succeed. If audit-finder.md or audit-verifier.md does NOT reference audit-finding.md, the forward dependency was either resolved differently (e.g., the finder template summarised the finding format inline) or the reference was missed. Either is acceptable if intentional; flag for human-decision attention.

Also: audit-2-1's audit-pipeline.yaml step IDs and handoff paths are referenced by all six audit-* generator templates' opening paragraphs and `## Output Format` sections. Spot-check that the cross-source-schema-parity holds by reading audit-pipeline.yaml's nine step entries and confirming the templates' references match:

```bash
cd /data/projects/wp-component-editor/ && rg -n 'handoff:' .context/praxis/templates/base/audit-pipeline.yaml
```

For each `handoff:` line, confirm the corresponding template's `## Output Format` section references the same path.

**8. Task-title vs project-plan discrepancy for audit-2-2.** The task's `index.yaml` title says "four agent-prompt generator templates" but enumerates five names (recon, finder, verifier, vertical-synthesis, horizontal-synthesis). The project-plan also names five. Five is canonical (audit-2-2 authored five). The "four" is a documentation drift.

```bash
cd /data/projects/wp-component-editor/ && rg -n 'four agent-prompt' .context/praxis/specs/audit-route/tasks/index.yaml
cd /data/projects/wp-component-editor/ && rg -n 'four agent-prompt' .context/praxis/specs/audit-route/project-plan.md
```

Expected: 1 hit in tasks/index.yaml (the title); 0 hits in project-plan.md (which uses "the four agent-prompt generator templates" only in the plan's Phase 2 sub-heading enumerating five — read context to verify). The discrepancy is a documentation finding (Low severity); the human at the decision step may opt to fix inline during review-fix or leave for downstream cleanup.

## Section-Specific Guidance

The base template's three sections apply verbatim. Phase-2-specific framing for each section:

### Section 1: Code Findings

The eight phase-specific dimensions above produce most of the code findings. Categorise by severity:

- **Critical**: drift in audit-overview.md's three-section spine wording (breaks downstream parser); audit-pipeline.yaml step IDs that don't derive from spec.md phase names.
- **High**: cross-template schema parity violations across the six audit-* generators; handoff path mismatches between audit-pipeline.yaml and the templates; `model:` on the baseline step; missing `type: human` on the two human-decision steps.
- **Medium**: inheritance-sentence wording variation; missing finding-format field in audit-finding.md; "Three pipeline types" not updated to "Four"; missing Template Reference list entries when a list exists.
- **Low**: size budget overflows (templates >220 lines soft / >280 lines hard); task-title vs project-plan discrepancy for audit-2-2; minor prose-density drift in composition-diagram new subsections.

### Section 2: Lesson Recommendations

**Prescribed vs Applied Analysis** for Phase 2:

- `cross-source-schema-parity` (weight 4 per index — prescribed for all three tasks)
  - audit-2-1: applied to map step IDs → spec.md phase names + audit-pipeline.yaml filename → composition-diagram entry parenthetical
  - audit-2-2: applied to map step IDs and handoff paths → audit-pipeline.yaml + catalogue field names → catalogue files
  - audit-2-3: applied to map three-section spine → phase-review.md + step IDs → audit-pipeline.yaml + finding format → spec.md Data Models

- `handoff-runtime-read` (prescribed for audit-2-3 only)
  - audit-2-3: applied load-bearingly because composition-diagram.md was already edited by audit-2-1 earlier in phase. Read the audit-2-3 process-reflection-generator.md to confirm the discipline was applied at runtime (line-number shifts acknowledged before each Edit).

**Suggested Actions** likely candidates:

- **New lesson candidate**: heterogeneous-deliverable tasks (audit-2-3 spans three template categories — generator + handoff + review — plus a composition-diagram edit; the prompt's "combining patterns" approach was the structural correction). If a similar shape recurs across future specs, this becomes a lesson worth codifying. For now, flag as observation, not promotion (one application is not yet a pattern).
- **Weight adjustment**: `handoff-runtime-read` may warrant a weight bump if audit-2-3 applied it cleanly and the resulting composition-diagram.md coherence holds. Defer decision to human if findings are clean.
- **New lesson candidate**: `forward-dependency-acceptable-when-coordinated-within-phase` — audit-2-2's references to audit-2-3's audit-finding.md template were forward dependencies that resolved cleanly when audit-2-3 landed. The pattern is "if N tasks in the same phase coordinate to land a feature group, forward references between them are intentional intermediate state". Worth codifying if recurrent.

### Section 3: Template Catalogue Recommendations

**Task Design Assessment** for the three Phase 2 tasks:

- **audit-2-1**: prompt effectiveness — did the three-layer cross-source-schema-parity defence catch step ID drift cleanly? Was the predecessor-briefing layer-2 sufficient given that audit-2-1 has no predecessors?
- **audit-2-2**: prompt effectiveness — did the catalogue-entry.md adapted-with-departures base provide the right structural discipline? Did the eight-H2 schema parity hold across five sibling templates?
- **audit-2-3**: prompt effectiveness — did the heterogeneous-deliverable framing (skill-implementation.md as catch-all + combining patterns) work? Did handoff-runtime-read application produce a coherent composition-diagram.md?

**Pattern Observations**:

- **Customisation candidates**: did `prompt-markdown-only.md`'s Phase Po skip rationale need any new wording across these three tasks? (Probably no — the project-bound framing is settled.)
- **Optional step candidates**: any pipeline step that ran differently from base across Phase 2 tasks.
- **Handoff format candidates**: the audit-finding.md handoff template adopts generator-result.md's YAML+frontmatter shape — confirm parity holds for downstream consumers.

**Specific Recommendations** candidates:

- **catalogue-entry.md generator template extension**: if audit-2-2's catalogue-entry.md application surfaced any gap (e.g., the schema-departure case for generator-template families needs first-class support in the template's prose), recommend an update.
- **composition-diagram.md handoff template subsection coverage**: if audit-2-3 had to create a Handoff Templates section (it didn't pre-exist), the template-catalogue structure now has a new section. Verify it's coherent and propose normalization if needed.
- **Promote audit-pipeline.yaml as a new base pipeline pattern**: with one application (this spec), it's a pattern candidate; future audit-class specs would benefit from `audit-pipeline` being a first-class entry alongside standard/review/evaluator-first.

## Output Format

Save the report to `.context/praxis/specs/audit-route/reviews/phase-2-review.md`. If this is a re-review, save to `phase-2-re-review.md`.

Follow the base template's Output Format verbatim — the report has three equally prominent sections (Code Findings, Lesson Recommendations, Template Catalogue Recommendations), the Phase 2-Specific Analyses appendix, and a final Recommendation. Do not subordinate any section to the others. Do not collapse the three-section spine into a flat list.

The Phase 2-Specific Analyses appendix follows the eight named dimensions above:

```markdown
## Phase 2-Specific Analyses

### Dimension 1: audit-pipeline.yaml step set against spec.md
[findings]

### Dimension 2: Cross-template schema parity across six audit-* generators
[findings]

### Dimension 3: audit-overview.md three-section spine byte-identity
[findings]

### Dimension 4: audit-finding.md shape against generator-result.md + spec Data Models
[findings]

### Dimension 5: Two human-decision templates against human-decision.md
[findings]

### Dimension 6: composition-diagram.md coherence after two phase-2 edits
[findings]

### Dimension 7: Forward-dependency resolution
[findings]

### Dimension 8: Task-title vs project-plan discrepancy for audit-2-2
[findings]
```

Place this appendix between Section 3 and the Recommendation line, per the e2e-1-review / audit-1-review precedent.

## Boundaries

You produce a report; you do NOT modify any deliverable files. The human-decision step (next in the pipeline) reads your report and chooses how to remediate. The review-fix step (conditional on REQUEST_CHANGES) applies remediations.

You do not author new lessons or new templates yourself. Section 2 and Section 3 surface recommendations; the human at the decision gate approves which to apply.

You do not run lint, type-check, or full validation suites. The implementation tasks' evaluators ran those. Your job is meta-review of the phase's output coherence.
