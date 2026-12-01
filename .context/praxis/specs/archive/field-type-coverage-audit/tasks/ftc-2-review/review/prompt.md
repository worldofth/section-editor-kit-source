# Review — ftc-2-review: Phase 2 review (Prevention Diagram + Template Update)

You are conducting a single-phase code review for Phase 2 of the `field-type-coverage-audit` spec. Phase 2 has two implementation tasks — `ftc-2-1` (author the field-type-addition-surface.md prevention diagram) and `ftc-2-2` (update `templates/generator/react-component.md` to point at that diagram) — plus this review. The base methodology is `templates/review/phase-review.md`; this prompt adapts that template with one Phase 2-specific appendix.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&` where applicable. Read tool calls do not need the prefix when given absolute paths.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash. Use the Grep tool, or `rg` directly. For literal-brace or other regex-metacharacter searches, use `rg -F`. `rg` uses `-g '*.ext'` for glob filtering.

## Phase Context

- **Spec**: `field-type-coverage-audit` (hybrid audit + remediation + UX-fix + infrastructure-hardening)
- **Phase**: 2 — Prevention Diagram + Template Update
- **Phase tasks**: `ftc-2-1` (diagram), `ftc-2-2` (template-pointer edit), and this review
- **Spec path**: `.context/praxis/specs/field-type-coverage-audit/`
- **Phase deliverables**:
  - NEW `.context/praxis/diagrams/architecture/field-type-addition-surface.md`
  - MODIFIED `.context/praxis/templates/generator/react-component.md` (five-touchpoint inline block → pointer at the diagram)
- **Prescribed lessons on phase tasks**:
  - `ftc-2-1`: `cross-source-schema-parity` (weight 5) — load-bearing
  - `ftc-2-2`: empty array
- **Validations on phase tasks**: both `[]` (markdown deliverables, no automated runtime check)
- **Acceptance Criterion closed by this phase**: Spec AC #2 ("the prevention diagram exists, describes the full touchpoint surface, and is referenced from `templates/generator/react-component.md`")

## Phase-Specific Focus Areas

In addition to the standard review methodology (analysis dimensions, task design assessment, template evolution analysis, lesson alignment, severity categories), Phase 2 has two phase-specific concerns the reviewer must explicitly verify:

1. **Diagram-vs-canonical-source schema parity** (verified in Appendix A below). The prevention diagram is one of N≥3 sources describing the field-type touchpoint surface — the coverage table (ftc-1-1), react-component.md (the inline checklist, replaced by ftc-2-2's pointer + summary), and now the diagram itself. `cross-source-schema-parity` (weight 5) was prescribed on ftc-2-1 to keep the diagram's identifiers byte-symmetric with the coverage table's 11 column names and react-component.md's five touchpoint identifiers. The ftc-2-1 evaluator's Phase X is the first defence; this review is the second independent defence. A drift here corrupts a canonical source the rest of the spec depends on (Phase 10 re-walks both the diagram and the coverage table during audit closure).

2. **Template-pointer-resolution + summary-fidelity audit** (verified in Appendix A below). ftc-2-2's Edit replaced the five-touchpoint inline checklist in react-component.md with a pointer at the diagram plus a ten-step summary paragraph. The pointer must resolve byte-identically to the diagram's actual filename; the summary's ten clauses must align with the diagram's ten H2 section headings in the same order. A dangling pointer or a drifted summary silently breaks Spec AC #2.

## Context Loading Procedure

Follow the base template's context loading procedure, scoping to Phase 2:

1. Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Identify the Phase 2 tasks (`ftc-2-1`, `ftc-2-2`, and this review). Note statuses, complexity, deviations, and the `lessons` arrays on each.

2. Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` is `ftc-2-1` or `ftc-2-2`. Read every matching session `.md` file.

3. For both Phase 2 tasks, read `tasks/{task-id}/handoffs/task-creation-result.md` to understand the task author's intentions.

4. For both Phase 2 tasks, read all of `tasks/{task-id}/handoffs/generator-result-*.md` (latest iteration if multiple), `evaluator-result-*.md`, and `documentation-result-*.md`. Also read the three `process-reflection-*.md` files per task.

5. Check for a previous review report: glob `.context/praxis/specs/field-type-coverage-audit/reviews/phase-2-review.md` and `phase-2-re-review.md`. If a previous report exists, this is a re-review (verification pass after remediation); the base template's re-review verification table applies.

6. Run `cd /data/projects/wp-component-editor/ && git log --oneline -20` to find the Phase 2 commits.

7. Run `cd /data/projects/wp-component-editor/ && git diff <phase-2-start-commit>..HEAD` to see all changes. The expected diff scope is:
   - NEW `.context/praxis/diagrams/architecture/field-type-addition-surface.md`
   - MODIFIED `.context/praxis/templates/generator/react-component.md`
   - Task-folder handoff artefacts under `tasks/ftc-2-1/`, `tasks/ftc-2-2/`
   - Progress index + new session entries
   - Tasks index updates (status, current_phase, next_task)
   
   Re-review scoping: if this is a re-review, scope the diff to remediation commits only.

8. Read `.context/praxis/lessons/index.yaml` for lesson summaries. For the prescribed lesson on ftc-2-1 (`cross-source-schema-parity`), read the detail file at `.context/praxis/lessons/cross-source-schema-parity.md` in full — the three-layer defence is the structural backbone of Appendix A's audit.

9. Read `.context/praxis/config/commands.json` for validation commands.

10. Read both deliverables in full:
    - `.context/praxis/diagrams/architecture/field-type-addition-surface.md` (ftc-2-1)
    - `.context/praxis/templates/generator/react-component.md` (ftc-2-2's edit target)

11. Read the predecessor coverage table for the cross-source-parity audit:
    - `.context/praxis/diagrams/architecture/field-type-coverage.md` (ftc-1-1, passed in Phase 1)

12. Read `.context/praxis/specs/field-type-coverage-audit/spec.md` (sections: Architecture Overview > two-artefact preventive context model; Acceptance Criterion #2) and `project-plan.md` Phase 2 section.

## Analysis Dimensions

Follow the base template's analysis dimensions. For Phase 2's markdown-only surface, the dimensions most likely to surface findings are:

- **Pattern consistency**: Does the diagram's frontmatter shape match sibling architecture diagrams (`reconciliation-flow.md`, `wordpress-integration-bridge.md`)? Does the template edit preserve the surrounding prose conventions (paragraph shape, inline-code formatting, heading-phrase pattern)?
- **Assumption validation log**: Phase 2 does NOT directly validate any of A1–A7 (the diagram is a preventive artefact, not an assumption test). Confirm the documentation steps recorded "no rows applicable" in their handoffs.
- **Lesson alignment**: ftc-2-1 has `cross-source-schema-parity` prescribed. Verify via Appendix A whether the three-layer defence (prompt directive table + canonical-source runtime reads + Acceptance Reasoning enumeration) held byte-for-byte.

Security, type safety, performance, runtime logic correctness, and test coverage are inapplicable for this phase's markdown surface; do not invent findings in those dimensions.

## Task Design Assessment

Read `tasks/ftc-2-1/handoffs/task-creation-result.md` and `tasks/ftc-2-2/handoffs/task-creation-result.md`. Compare the task authors' stated intentions against the actual execution.

For ftc-2-1:

1. **Prompt effectiveness**: Did the generator produce a mermaid `flowchart TD` covering all ten steps with conditional branches for compound (Step 1), TextFieldProps wrapper (Step 2), eager/lazy (Step 3), feature-flag-gated (Step 4), and free/pro (Step 5)? Did it embed the two load-bearing rules verbatim? Did the Acceptance Reasoning enumerate per-identifier cross-source-parity claims substantively?

2. **Prompt issues**: Were any generator struggles traceable to ambiguous or missing instructions? Cite specific friction from `process-reflection-generator.md`. The most likely friction points: the cross-source-parity identifier table (was the prompt's Layer 1 directive clear enough?), the mermaid syntax sanity, the live-files-win override (did the generator have to invoke it for any identifier?).

3. **Template catalogue usage**: Was `generator/skill-implementation.md` the right template for a single-new-mermaid-diagram authoring task? Was `evaluator/prompt-markdown-only.md` the right evaluator variant with the task-specific Phase X grafted on?

4. **Validations accuracy**: Was `[]` the right validations array? Phase X's confirmatory grep was the load-bearing audit; did it catch any drift, or did all identifiers land cleanly on first iteration?

For ftc-2-2:

1. **Prompt effectiveness**: Did the generator's surgical Edit replace the named region (five-touchpoint inline checklist + after-touchpoint-5 validation) without touching the four KEEP regions (wrapper-bridging, type-check-lint-test, feature-flag-constants, component-file-export-hygiene)? Was the diagram pointer byte-identical to the actual filename? Was the ten-step summary aligned with the diagram's ten H2 section headings?

2. **Prompt issues**: Were generator struggles traceable to anchor drift (the prompt's "Anchor Block" section vs the live file)? The most likely friction: anchor uniqueness, anchor-boundary verification, summary fidelity to the diagram's H2 names.

3. **Template catalogue usage**: Was `generator/skill-implementation.md` adapted to a surgical-edit shape correctly? Was the task-specific Phase E (Edit-Scope Containment) the right addition to `evaluator/prompt-markdown-only.md`?

4. **Validations accuracy**: Was `[]` the right validations array? Phase E's diff-scope audit was the load-bearing check; did it catch any out-of-scope changes?

Summarize per-task findings, then identify cross-task patterns. Findings inform Section 3 (Template Catalogue Recommendations).

## Process Observations

Read all `process-reflection-*.md` files from `tasks/ftc-2-1/handoffs/` and `tasks/ftc-2-2/handoffs/`. Aggregate the patterns across both tasks:

1. **Common friction points**: issues that both tasks reported. The most likely cross-task pattern: `rg -F` pattern refinements when grepping against markdown deliverables (`rg -F` for literal-bracket matches vs bare `rg` for regex), or working-directory prefix omissions in Bash commands.

2. **Effective patterns**: disciplines that consistently worked. Likely candidates: the verbatim-anchor pattern (embedding `old_string` text in the prompt), the predecessor-artefact existence check, the static-context-declined-inline pattern.

3. **Prompt improvement recommendations**: from the aggregated reflections, identify specific prompt changes for the parent templates (`generator/skill-implementation.md`, `evaluator/prompt-markdown-only.md`) or for the spec's downstream task-creation passes.

## Template Evolution Analysis

For each Phase 2 task, read the `manifest.yaml` and the customisations list. Phase 2's tasks both customised `generator/skill-implementation.md` and `evaluator/prompt-markdown-only.md` — the customisations are recorded in the manifests. The relevant patterns to check:

- **Customisation candidates**: ftc-2-1's evaluator added a Phase X (Cross-Source Schema Parity Audit) to the markdown-only evaluator template; ftc-2-2's evaluator added a Phase E (Edit-Scope Containment). Both are task-specific additions. If similar customisations recur in 2+ tasks across this spec or others, consider proposing a new evaluator variant (`evaluator/cross-source-parity-audit.md` or `evaluator/surgical-edit-containment.md`) — note as a Section 3 recommendation if the recurrence is plausible.

- **Context removal candidates**: both tasks declined static context. The generator prompts both cite canonical files by path for runtime read. If the runtime-read discipline consistently works, that's an effective pattern to amplify rather than a removal candidate.

- **Optional step candidates**: documentation Step 4 (Evaluate Diagrams) was triggered for ftc-2-1 (diagrams array non-empty) and skipped for ftc-2-2 (diagrams array empty). Both behaviours are correct per the base template; no optionality change is warranted.

- **Handoff format candidates**: ftc-2-1's generator-result handoff must include a substantive cross-source-parity sub-block (Acceptance Reasoning section (c)); if either evaluator iteration was caused by handoff thinness, that's a handoff-format finding the parent template should address.

## Severity Categories and Numbering

Severity prefixes: `C{n}` Critical, `H{n}` High, `M{n}` Medium, `L{n}` Low. Number sequentially within each severity (C1, C2, H1, H2, M1, etc.). Do NOT use a continuous F-1/F-2/F-3 scheme.

For Phase 2's markdown-only surface, plausible severities:

- **Critical**: a load-bearing rule (Step 5 premium-YAML or Step 8 admin-notice) missing entirely from the diagram; the diagram file missing from disk; the template pointer dangling.
- **High**: a cross-source-parity drift (a coverage-table column name or a five-touchpoint identifier not present byte-for-byte in the diagram); the summary in react-component.md missing 3+ of the ten steps; a KEEP region accidentally removed from react-component.md.
- **Medium**: frontmatter shape drift from `reconciliation-flow.md`; the diagram's conditional branches rendered only in prose, not as forks in the mermaid chart; an unchanged Assumption Validation Log row that should have been touched (none expected this phase).
- **Low**: stylistic phrasing variations, minor formatting drift.

## Running Validation

Phase 2's validations are `[]` (both tasks). Run no automated validation commands. The reviewer's confirmatory greps in Appendix A are the validation surface.

## Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: changes are sound; minor issues can be addressed later.
- **REQUEST_CHANGES**: issues need fixing before phase closure. Run `review-fix` to address findings.
- **BLOCK**: critical issues must be resolved immediately. Mark the most relevant task (likely `ftc-2-1` for diagram-content failures or `ftc-2-2` for template-edit failures) as `status: failed` in the task index.

## Output Format — The Three-Section Spine

Save the report to `.context/praxis/specs/field-type-coverage-audit/reviews/phase-2-review.md` (or `phase-2-re-review.md` on a re-review). The report has the three equally prominent sections from the base template, in the prescribed order, followed by Appendix A and the final Recommendation:

```markdown
# Code Review: field-type-coverage-audit - Phase 2: Prevention Diagram + Template Update

## Summary
[High-level overview of what changed in Phase 2 — the new prevention diagram + the react-component.md pointer edit]

## Re-Review Status
[Only include for re-reviews. Previous Findings Verification table + New Issues from Remediation section]

## Changes Overview
| File | Changes | Assessment |
|---|---|---|
| .context/praxis/diagrams/architecture/field-type-addition-surface.md | +N (new file) | PASS/WARN/FAIL |
| .context/praxis/templates/generator/react-component.md | +M / -K | PASS/WARN/FAIL |
| (handoffs, indexes, etc.) | ... | PASS |

## Validation Results
| Check | Status | Notes |
|---|---|---|
| Type-check | N/A | validations: [] (markdown deliverables) |
| Lint | N/A | validations: [] |
| Tests | N/A | validations: [] |
| Build | N/A | validations: [] |

## What's Good
[Positive aspects: cross-source-parity discipline holding clean, KEEP regions preserved intact, mermaid chart legibility, summary fidelity to diagram H2 headings, etc.]

---

## Section 1: Code Findings

Issues in the changes. Numbered sequentially within each severity (C1, H1, M1, L1).

### Critical (C)
[Section 1 must include this subsection even when empty. Phase 2 plausible Criticals: missing load-bearing rule, missing diagram file, dangling pointer.]

### High (H)
[Phase 2 plausible Highs: cross-source-parity drift, summary missing 3+ steps, KEEP region accidentally removed.]

### Medium (M)
[Phase 2 plausible Mediums: frontmatter drift, conditional branches prose-only, etc.]

### Low (L)
[Phase 2 plausible Lows: stylistic phrasing, minor formatting.]

### Process Observations

#### Common Friction Points
[Issues reported across both ftc-2-1 and ftc-2-2 process reflections]

#### Effective Patterns
[Disciplines that worked consistently across both tasks]

#### Prompt Improvement Recommendations
[Specific prompt changes for skill-implementation.md, prompt-markdown-only.md, or this spec's downstream task-creation passes]

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
[ftc-2-1: cross-source-schema-parity prescribed. State what the generator reported applying (the three-layer defence) and whether the code/diagram confirms or contradicts the self-report. ftc-2-2: lessons array empty; no analysis needed beyond confirming the handoff stated this explicitly.]

### Suggested Actions
[Specific actionable suggestions with rationale. Phase 2 may surface:
- Weight adjustments to cross-source-schema-parity (already weight 5, fundamental — likely no change)
- New lesson candidates if Phase 2 surfaced a recurring discipline not yet captured (e.g., "mermaid-chart-conditional-fork-rendering" if multiple tasks across this spec or others show conditional branches degrading to prose-only)
- "no new lessons recommended" with rationale is a valid Section 2 outcome — Section 2 must still appear even if empty]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
[For each of ftc-2-1 and ftc-2-2, summarise prompt effectiveness, prompt issues, template catalogue usage, validations accuracy per the "Task Design Assessment" section above.]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|---|---|---|---|
| ftc-2-1 | templates/base/standard-pipeline.yaml | 5 customisations (Phase X added; skill-implementation.md adapted; etc.) | none expected |
| ftc-2-2 | templates/base/standard-pipeline.yaml | 5 customisations (Phase E added; surgical-edit shape; etc.) | none expected |

### Pattern Observations
[Recurring patterns across Phase 2's tasks. Likely candidates:
- Customisation candidate: both evaluators added a task-specific phase to `evaluator/prompt-markdown-only.md` (Phase X for cross-source-parity; Phase E for surgical-edit containment) — if similar additions recur in future phases or other specs, propose a new evaluator variant.
- Effective pattern: static-context-declined-inline with runtime-read directives; consider amplifying in skill-implementation.md if not already prominent.]

### Specific Recommendations
[Each recommendation: priority + template + change + evidence + rationale]

---

## Phase 2-Specific Analyses

### Appendix A — Diagram + Template Pointer Coherence Audit

This appendix operationalises Phase 2's two phase-specific concerns: cross-source schema parity between the diagram and its canonical sources, and template-pointer resolution + summary fidelity. It is the reviewer's second independent defence after the ftc-2-1 evaluator's Phase X and the ftc-2-2 evaluator's Phase E.

**A1 — Diagram structural verification.** Run:
- `cd /data/projects/wp-component-editor/ && ls .context/praxis/diagrams/architecture/field-type-addition-surface.md` — confirm file exists
- `cd /data/projects/wp-component-editor/ && rg -c '^## ' .context/praxis/diagrams/architecture/field-type-addition-surface.md` — confirm ≥10 H2 sections (the ten-step contract; "Cross-references" is the 11th)
- Read the file's frontmatter (first ~20 lines) and confirm fields (`title`, `type: flowchart`, `status`, `created`, `updated`, `spec`, `changelog`) match `reconciliation-flow.md`'s shape.

A missing file or missing required H2 section is a Critical or High finding (the diagram is structurally broken).

**A2 — Cross-source schema parity (independent re-walk).** For each identifier the ftc-2-1 evaluator's Phase X audited, run `rg -F '<identifier>' .context/praxis/diagrams/architecture/field-type-addition-surface.md` and capture the count. Identifiers to verify (the canonical sources are in parentheses):
- `FieldType`, `SectionConfigField`, `COMPOUND_FIELD_TYPES` (`src/types/index.ts`)
- `EAGER_FIELD_COMPONENTS`, `LAZY_FIELD_COMPONENTS`, `ALL_KNOWN_FIELD_TYPES` (`src/components/fields/FieldRenderer.tsx`)
- `__FEATURE_FIELD_`, `FIELD_GROUPS` (`vite-plugins/feature-flags.d.ts`, `vite-plugins/feature-flags.ts`)
- `is_plugin_active` (`site/web/app/plugins/wp-component-editor/includes/AdminPages.php`)
- `npm run generate:schema`, `npm run check:schema`, `npm run lint:config:field-types` (`.context/praxis/config/commands.json`)
- Each of the 11 coverage-table column names (read at runtime from `.context/praxis/diagrams/architecture/field-type-coverage.md`'s header row)

Any zero-hit grep is a High finding (cross-source-parity drift) unless the ftc-2-1 generator handoff explicitly flagged a live-files-win override for that identifier.

**A3 — Load-bearing rules verbatim (independent re-walk).** Run:
- `cd /data/projects/wp-component-editor/ && rg -F "premium field types' YAMLs live in wp-component-editor-pro/configs/field-types/" .context/praxis/diagrams/architecture/field-type-addition-surface.md`
- `cd /data/projects/wp-component-editor/ && rg -F "the malformed-YAML admin-notice surfacing on the config-editor admin page is the feedback signal" .context/praxis/diagrams/architecture/field-type-addition-surface.md`

Each expected to return ≥1 hit. Zero hits is a Critical finding (a load-bearing rule is missing — the spec's structural-correction layer is broken).

**A4 — Conditional branches rendered as forks (not prose-only).** Read the mermaid chart and confirm five decision diamonds (curly-brace nodes) exist for: compound (Step 1), TextFieldProps wrapper (Step 2), eager/lazy (Step 3), feature-flag-gated (Step 4), free/pro (Step 5). Decision diamonds typically use the syntax `S1_compound{Compound?}`. If a conditional branch is described in prose but absent from the chart, that's a Medium finding (the "decision tree" framing is weakened to a linear list).

**A5 — Template-pointer resolution.** Run:
- `cd /data/projects/wp-component-editor/ && rg -F '.context/praxis/diagrams/architecture/field-type-addition-surface.md' .context/praxis/templates/generator/react-component.md`

Confirm at least one hit, and confirm the path is byte-identical to the actual diagram filename (the file from A1 exists at that path). A typo or wrong directory level is a High finding (dangling pointer; Spec AC #2 silently broken).

**A6 — Summary fidelity vs diagram H2 sections.** Read the diagram's H2 section headings (from A1's `rg -c '^## '` follow-up read). Read the summary paragraph in `react-component.md` (the new pointer + summary block ftc-2-2 wrote). Confirm the summary's ten clauses align with the diagram's ten step-H2 headings in the same order. Allow minor wording drift (the summary may say "Component creation" where the diagram says "Step 2: Component creation"); flag major drift (3+ steps missing or paraphrased away from the diagram) as a High finding.

**A7 — KEEP regions in react-component.md.** Run:
- `cd /data/projects/wp-component-editor/ && rg -F 'Wrapper-component bridging when the new field' .context/praxis/templates/generator/react-component.md`
- `cd /data/projects/wp-component-editor/ && rg -F 'Type-check + lint + test before declaring done' .context/praxis/templates/generator/react-component.md`
- `cd /data/projects/wp-component-editor/ && rg -F 'Feature-flag constants live in two places' .context/praxis/templates/generator/react-component.md`
- `cd /data/projects/wp-component-editor/ && rg -F 'Component-file export hygiene' .context/praxis/templates/generator/react-component.md`

Each expected to return ≥1 hit. Zero hits on any one is a High finding (a KEEP region was accidentally removed from the template).

**A8 — Spec Acceptance Criterion #2 closure.** Confirm Spec AC #2 ("the prevention diagram exists, describes the full touchpoint surface, and is referenced from `templates/generator/react-component.md`") is closed by Phase 2:
- Diagram exists (A1) ✅
- Full touchpoint surface covered (A2 + A4 + ≥10 H2 sections) ✅
- Referenced from `templates/generator/react-component.md` (A5) ✅

If all three sub-clauses pass, AC #2 is MET. If any sub-clause fails, AC #2 is UNMET and remains a follow-on for review-fix or a successor phase.

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for the recommendation, tying back to Section 1 findings and Appendix A's verdicts]
```

The three-section spine is non-negotiable. Appendix A is appended after Section 3 and BEFORE the final Recommendation, per the base template's Phase-Specific Adaptation section.

## Boundaries

You do not modify source code, deliverables, or any project file. You do not run state-changing git commands. You do not run validation commands (the task's `validations` array is empty). You do not dispatch sub-agents.

## What You Do NOT Do

- Do not invent findings to fill empty severity subsections. Empty subsections with "None" are valid.
- Do not subordinate Section 2 or Section 3 to Section 1. The three-section spine is equally prominent.
- Do not collapse the three sections into a flat numbered list (e.g., "1. Executive Summary 2. Findings by Severity 3. Lesson Audit 4. Phase-Specific…"). The spine is structural.
- Do not skip Appendix A. It is the load-bearing phase-specific audit for the two phase-specific concerns named at the top of this prompt.
