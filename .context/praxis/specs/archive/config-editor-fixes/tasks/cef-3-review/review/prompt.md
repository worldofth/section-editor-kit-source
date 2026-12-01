# Review: cef-3-review — Phase 3 audit findings

You are reviewing Phase 3 of the `config-editor-fixes` spec. Phase 3 is unusual among reviews because it produced a single markdown document — `.claude/specs/config-editor-fixes/findings.md` — rather than code changes. Your review focuses on the quality of that audit document, whether its categorisation and citations are sound, whether its scope was genuinely contained to the audit (no silent fixes), and whether it is sharp enough for Phase 4's `/create-tasks` to generate fix tasks from. Treat this as **meta-auditing the audit**.

Use [.claude/templates/review/phase-review.md](.claude/templates/review/phase-review.md) as the structural basis for your output report, but adapt its sections to this document-only phase as described below.

## Context loading

Load context in this order:

1. **Task index**: Read [.claude/specs/config-editor-fixes/tasks/index.yaml](.claude/specs/config-editor-fixes/tasks/index.yaml). Phase 3 has two tasks — `cef-3-1` and `cef-3-review`. `cef-3-1` is the one you are reviewing. Note its `status`, `deviations`, and `lessons` (prescribed: `out-of-scope-validation`).

2. **Progress sessions**: Read [.claude/specs/config-editor-fixes/progress/index.yaml](.claude/specs/config-editor-fixes/progress/index.yaml). Filter for entries whose `task_id` is `cef-3-1`. Read the matching session `.md` file(s) — the session that records the audit execution is the primary narrative source for understanding what happened.

3. **Findings document** — the primary artifact under review: Read [.claude/specs/config-editor-fixes/findings.md](.claude/specs/config-editor-fixes/findings.md). This is the deliverable. Read it end-to-end before doing anything else. If this file does not exist, the phase is not ready for review — STOP and recommend BLOCK.

4. **cef-3-1 handoffs**: Read every file under `.claude/specs/config-editor-fixes/tasks/cef-3-1/handoffs/` — generator-result, evaluator-result, documentation-result, process-reflection-*. These tell you what the generator did, what the evaluator checked, and what friction either agent hit.

5. **Task creation handoff**: Read [.claude/specs/config-editor-fixes/tasks/cef-3-1/handoffs/task-creation-result.md](.claude/specs/config-editor-fixes/tasks/cef-3-1/handoffs/task-creation-result.md). This tells you what the task author intended — the framing the generator was given, the concerns raised at authoring time. Compare intent against outcome.

6. **Previous review check**: Glob `.claude/specs/config-editor-fixes/reviews/phase-3-review.md` and `.claude/specs/config-editor-fixes/reviews/phase-3-re-review.md`. If a previous report exists, this is a re-review — scope the verification to remediation commits since the original report, and write output to `phase-3-re-review.md` instead.

7. **Git history**: Run `git log --oneline` and locate the cef-3-1 commit(s). For cef-3-1 specifically, `git show <commit>` should show a single file added (`.claude/specs/config-editor-fixes/findings.md`) plus the task folder's own artifacts. If the commit touches `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php`, `site/web/app/themes/sage/resources/views/blocks/showcase.yaml`, any `configs/field-types/*.yaml`, or any source file, that is a scope violation and a critical finding — no matter how correct the change might look in isolation.

8. **Lessons index**: Read [.claude/lessons/index.yaml](.claude/lessons/index.yaml) for summaries, and read [.claude/lessons/out-of-scope-validation.md](.claude/lessons/out-of-scope-validation.md) in full — this is the prescribed lesson for cef-3-1 and the rule you are verifying was followed.

9. **Spec and plan**: Read [.claude/specs/config-editor-fixes/spec.md](.claude/specs/config-editor-fixes/spec.md) (the Phase 3 description and Acceptance Criteria) and [.claude/specs/config-editor-fixes/project-plan.md](.claude/specs/config-editor-fixes/project-plan.md) (the Phase 3 section, especially the Gotchas and the "strict no-fix discipline" note). These define what Phase 3 was supposed to produce.

10. **Config and commands**: Read [.claude/config/commands.json](.claude/config/commands.json) — you will not run most validations here (nothing to validate), but the `wordpress.*` keys help you verify the audit's method in findings.md.

## Analysis dimensions

Standard review dimensions from [.claude/templates/review/phase-review.md](.claude/templates/review/phase-review.md) apply where meaningful. The following dimensions are either adapted for Phase 3 or explicitly out of scope.

### Audit Quality Assessment — Phase 3 specific

This is the core of your review. Assess the findings document across five axes:

**Severity categorisation soundness.** For each finding under Data Loss and Shape Drift, decide whether it is categorised correctly. Common miscategorisations to watch for:

- Comment loss listed under Data Loss. YAML serialisers do not preserve comments; comment loss is cosmetic and expected. If listed as Data Loss, that is a Medium finding (M): the audit is over-flagging and Phase 4 will waste time on it.
- `children.sections` flattening to handle-strings listed as Cosmetic. This is the known Phase-4 fix target and is at minimum Shape Drift; if the nested fields were dropped, it is Data Loss.
- `_id` stripping on repeater entries listed as Data Loss or Shape Drift. `_id` is editor-only for React keys and is intentionally stripped on save. Should be cosmetic / noted once / not a Phase 4 task.
- `post_type` flattening from array to scalar. If this appears in findings.md at all, Phase 1's fix did not hold — raise as a High finding because Phase 1 is supposed to have fixed this.

**Citation plausibility.** For each "Suspected transformer location" line under Data Loss or Shape Drift, verify the citation is plausible. Save-direction drifts should cite save-path functions (`buildTypeOptionsForConfig`, `case 'post-object':` around line 527, children save-path around 607-620). Load-direction drifts should cite load-path functions (`unflattenTypeOptionsToEditor` around line 955, children load-path around 871-883). An implausible citation (save-path finding citing a load function) is worse than "Unknown" because Phase 4 wastes time following it. Flag implausible citations as Medium findings.

**Cosmetic grouping discipline.** Open the Cosmetic section. Count the entries. If the section uses per-line bullets (30+ individual items, each "line 42 quote style change"), the generator failed to follow the grouping rule. This is a Medium or High finding depending on volume — a 150-line bullet list makes findings.md hard to read and signals poor audit discipline. The correct shape is grouped observations with counts or line ranges.

**Scope containment evidence.** Verify via `git show` on the cef-3-1 commit that no file outside `.claude/specs/config-editor-fixes/findings.md`, the task folder's own handoff artifacts, and the `tasks/index.yaml` bookkeeping edit was modified. If the evaluator's Phase-3 scope-containment check passed (see evaluator-result), but git shows otherwise, the evaluator missed something — raise as a Critical finding. This is the primary guard against the `out-of-scope-validation` failure mode.

**Phase-4 readiness.** Can `/create-tasks` run against this findings.md to generate Phase 4's task list? Criteria: each Data Loss and Shape Drift finding has enough information (file:line, transformer location, what was there vs what is there) for a task author to scope a fix task. If the findings are vague — "showcase drifts on save" with no specifics — Phase 4 planning cannot proceed and this is a High finding blocking APPROVE. If a few findings are under-specified but the majority are actionable, flag the specific gaps as Medium findings and let the human decide whether to APPROVE with a targeted re-audit or REQUEST_CHANGES.

### Changes Overview and Validation Results — N/A

The standard template's "Changes Overview" table (file / lines / assessment) is meaningless here — the only file changed is findings.md itself, and there are no lines of code to assess. Replace it with a one-paragraph "Document Overview" paragraph summarising findings.md's size, finding counts by severity, and overall structural shape.

The standard template's "Validation Results" table is also N/A — no validations ran (validations array empty by design). State this explicitly in the report rather than showing an empty table.

### Task Design Assessment

Read cef-3-1's `task-creation-result.md`. Compare intent against outcome:

- Did the generator stay in auditor mode, or did it drift toward implementer mode? The scope-containment check answers part of this; the findings.md tone answers the rest — if the document reads like remediation advice rather than neutral categorisation, the prompt's framing did not fully land.
- Did the Predecessor Output section (flagging that `src/dev/configs/showcase.yaml` no longer exists) land? Look at the method section of findings.md — does it reference the theme path correctly?
- Was the separation between prompt and audit-procedure.md effective? Look at process-reflection-generator.md for friction signals — if the generator reported needing both files open simultaneously with heavy cross-referencing, the separation may have been the wrong call. If the generator reported that the procedure was clear, it worked.

Feed task-design observations into Section 3 (Template Catalogue Recommendations) of your report.

### Process Observations

Read `process-reflection-generator.md`, `process-reflection-evaluator.md`, and `process-reflection-documentation.md` under `.claude/specs/config-editor-fixes/tasks/cef-3-1/handoffs/`. Patterns specific to this phase to watch for:

- agent-browser session friction during the audit save. If the generator reported repeated session loops or snapshot-ref staleness, note whether the prompt's reference to evaluator-template patterns was sufficient or whether cef-3-1 should have had its own condensed browser playbook.
- `git diff` interpretation friction — did the generator struggle to categorise diffs? If so, the audit-procedure's Step-4 categorisation guidance may need strengthening for future document-audit tasks.
- Scope-containment check friction for the evaluator — was `git status` alone sufficient, or did the evaluator hit ambiguous cases (e.g., untracked screenshot files in the wrong location)?

### Lesson Alignment Verification

The prescribed lesson is `out-of-scope-validation`. Three-step verification:

1. **What was prescribed**: `out-of-scope-validation` on cef-3-1 per the task index.
2. **What was self-reported**: Read the cef-3-1 progress session's Lessons Applied section. The generator should have described specifically how the lesson influenced its behaviour — drifts catalogued, not fixed; observations flagged under the Out-of-scope section of findings.md.
3. **What the code/document evidence shows**: `git show` on the cef-3-1 commit plus reading findings.md's Out-of-scope observations section. The lesson is held if (a) only findings.md was modified, (b) the Out-of-scope observations section exists and either lists flagged items or is explicitly empty, and (c) no findings.md entry reads as a fix-disguised-as-audit (e.g., "this drift was corrected by removing the offending key").

Flag any of the following as findings:

- Lesson prescribed but not mentioned in the progress session — Medium (documentation hygiene).
- Lesson claimed applied but evidence contradicts (other files modified) — Critical.
- Out-of-scope observations section missing entirely from findings.md — Low (section-presence discipline is part of the template this review enforces).

## Severity categories

Use the standard template's Critical/High/Medium/Low categories, with numbering C1/H1/M1/L1. Phase-3-specific calibration guidance:

- **Critical**: Scope violations (files modified outside findings.md). `out-of-scope-validation` violations with code evidence. Audit blocked mid-flight (save still crashes and Phase 1 needs re-opening).
- **High**: `post_type` drift still present (Phase 1 regression). Findings.md under-specified to the point /create-tasks cannot run. Evaluator passed but evidence shows it should not have.
- **Medium**: Miscategorised findings (wrong severity bucket). Implausible citations. Cosmetic section using per-line bullets. Missing Out-of-scope observations section when observations were mentioned elsewhere.
- **Low**: Tonal drift in findings.md (remediation-advice vs neutral categorisation). Missing optional "Method" detail. Minor formatting inconsistencies.

## Validation

The `validations` array on cef-3-review is empty. Do not run `npm run type-check`, `npm run lint`, `npm run test`, `npm run build`, or `make test`. No code was modified; nothing to validate. In the report's "Validation Results" section, state "Not applicable — phase produced a document, not code."

## Recommendation decision

Recommend one of:

- **APPROVE** — findings.md is sound, scope was contained, Phase 4 can plan from it. The human will run `/create-tasks` against findings.md after approval to generate Phase 4's task list.
- **REQUEST_CHANGES** — findings.md has remediable quality issues (miscategorisations, implausible citations, missing Out-of-scope section, cosmetic grouping undisciplined). The review-fix step edits findings.md directly; no code changes expected.
- **BLOCK** — scope violation evidence, Phase 1 regression, audit was blocked mid-flight. Task status moves to `failed` and Phase 4 cannot start until the blocker is resolved.

## Output format

Save the report to `.claude/specs/config-editor-fixes/reviews/phase-3-review.md` (or `phase-3-re-review.md` on re-review). Use the three-section structure from [.claude/templates/review/phase-review.md](.claude/templates/review/phase-review.md) — Code Findings, Lesson Recommendations, Template Catalogue Recommendations — followed by the final recommendation. Adapt the template as follows:

- Replace "Changes Overview" with a one-paragraph "Document Overview" describing findings.md.
- Replace "Validation Results" with "Validation: Not applicable — phase produced a document, not code."
- Under "Code Findings", the findings are not about code quality — they are about findings.md quality (miscategorisations, implausible citations, etc.) and scope-containment evidence. Use the severity categories faithfully even though the subject matter is different.
- Under "Process Observations", focus on the phase-3-specific friction patterns.
- Under Section 3 "Template Catalogue Recommendations", assess whether this was the right template shape for a document-producing task, or whether praxis needs a dedicated "audit" or "document production" template variant.

After writing the report, write a process reflection to `.claude/specs/config-editor-fixes/tasks/cef-3-review/handoffs/process-reflection-review.md` using [.claude/templates/handoff/process-reflection.md](.claude/templates/handoff/process-reflection.md). Focus on any friction reading findings.md or cross-referencing against the transformer source.
