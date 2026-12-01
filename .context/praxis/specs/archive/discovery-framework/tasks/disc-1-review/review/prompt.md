# Review Prompt: disc-1-review (Phase 1 Review)

You are conducting a single-phase code review of Phase 1 of the discovery-framework spec — "Framework scaffold and registration". The phase has two implementation tasks (disc-1-1 authored the `.frameworks/discovery/` shell and routes index; disc-1-2 registered the framework in `.frameworks/README.md`). Produce a review report with findings categorised by severity.

This phase's deliverable is entirely markdown — there is no runtime code, no tests, no build output. Your review focus shifts accordingly: the load-bearing quality is **portability discipline** (authoring-project identifier bleed into framework-level content that ships to other projects), alongside pattern parity against the analogous praxis files, scope containment, and trigger-phrase completeness in routes.md.

## Context

You are reviewing Phase 1 of the discovery-framework spec. The spec directory is `.context/praxis/specs/discovery-framework`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.context/praxis/specs/discovery-framework/tasks/index.yaml`. Identify the Phase 1 implementation tasks (disc-1-1, disc-1-2) — note their IDs, statuses, `lessons` arrays (both prescribe `three-layered-portability-discipline`), and `deviations`.

2. **Progress sessions**: Read `.context/praxis/specs/discovery-framework/progress/index.yaml`. Filter for entries whose `task_id` is disc-1-1 or disc-1-2. Read every matching session `.md` file — decisions, deviations, retries, and reflections.

3. **Task-creation handoffs**: Read `.context/praxis/specs/discovery-framework/tasks/disc-1-1/handoffs/task-creation-result.md` and `.context/praxis/specs/discovery-framework/tasks/disc-1-2/handoffs/task-creation-result.md`. These describe the intended prompt design so you can assess whether implementation matched intent.

4. **Previous review check**: Glob `.context/praxis/specs/discovery-framework/reviews/phase-1-review.md` and `phase-1-re-review.md`. If a previous report exists, this is a re-review — read it to understand prior findings and filter `progress/index.yaml` for `type: review-fix` sessions related to this phase.

5. **Git history and diff**: Run `git log --oneline` to find commits covering disc-1-1 and disc-1-2. Identify the phase's start and end commits. Run `git diff [phase-start-commit]..HEAD` to see all changes. On re-review, scope the diff to remediation commits only.

6. **Lessons**: Read `.context/praxis/lessons/index.yaml` for summaries. Read the detail file for `three-layered-portability-discipline` (the lesson prescribed to both tasks in this phase).

7. **Config**: Read `.context/praxis/config/commands.json` — note that for this phase no runtime validation commands apply, so the `validation` key is informational only.

## Analysis Dimensions

The phase deliverable is markdown. Strip runtime dimensions (Security/OWASP, Type safety, Performance, Test coverage) and focus on dimensions that apply to documentation and framework infrastructure:

- **Portability discipline (primary)**: Run `rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/ .frameworks/README.md` and inspect every hit. Hits inside `.frameworks/discovery/**` and hits inside the new `### discovery` section of `.frameworks/README.md` are findings. Hits in untouched regions of `.frameworks/README.md` (if any existed before Phase 1) are pre-existing and out of scope for this review — note them as observations.
- **Pattern consistency**: Compare `.frameworks/discovery/routes.md` against `.frameworks/praxis/routes.md` for shape parity (header paragraph, lazy-loading protocol paragraph, H2 workflow-stage groupings, bullet form with trigger phrases). Compare the `### discovery` entry against the `### praxis` entry in `.frameworks/README.md` for H3/Routes-index/paragraph parity. Diff `.frameworks/discovery/references/communication-style.md` byte-for-byte against `.frameworks/praxis/references/communication-style.md` — they must match exactly.
- **Routes.md completeness**: Confirm all nine discovery routes are listed (init; the discovery orchestrator; discovery-identity, discovery-positioning, discovery-audience, discovery-messaging; category-retrospective; review-questions; synthesise-foundation) grouped under the four workflow stages (Bootstrap, Workshop, Evolution, Synthesis). Confirm every route entry contains a `Trigger phrases:` clause with at least two example phrases.
- **Status paragraph correctness**: The Status paragraph in `.frameworks/discovery/routes.md` must explicitly state that no routes are currently authored and that the routing protocol must not attempt to dereference the listed SKILL.md paths until they exist. A paragraph that merely lists routes without this warning is a finding.
- **Scope containment**: Run `git status` and `git diff --stat`. The changed files should be limited to `.frameworks/discovery/**`, `.frameworks/README.md`, and task-folder bookkeeping under `.context/praxis/specs/discovery-framework/tasks/disc-1-*`. Any other modified file is a scope-containment finding.
- **Assumption validation log**: Spec.md carries an Assumption Validation Log with six assumptions (A1–A6). Phase 1 is not expected to validate or invalidate any of them (the framework shell does not exercise the nine-skill decomposition, the session format, manual coverage tracking, the versioning scheme, seed-question research, or foundation regeneration). Confirm the log is unchanged and note this in the report. If it was changed without a validating or invalidating event, that is a finding.

## Task Design Assessment

For each of disc-1-1 and disc-1-2:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended? Check whether the generator followed the file-count discipline (four files, five directories for disc-1-1; single-file edit for disc-1-2), the portability directive, and the structural requirements (Status paragraph, workflow-stage groupings, `### discovery` entry placement).
2. **Prompt issues**: Were generator struggles traceable to ambiguous or missing instructions? Cite specific friction from the process-reflection-generator.md files.
3. **Template catalogue usage**: Did `generator/skill-implementation.md` (adapted) and `evaluator/prompt.md` (heavily adapted — mechanical checks skipped, structural/parity/portability phases added) serve the task shape, or were there mismatches that caused deviation?
4. **Validations accuracy**: The validations arrays are empty. Was that the right call, or did the evaluator's structural/parity/portability phases miss anything a mechanical check would have caught? For markdown-only phases, missing mechanical checks should not be a finding unless a specific issue is traceable to their absence.

Summarise findings per task, then identify cross-task patterns. Inform the Template Catalogue Recommendations section.

## Process Observations

Read every `process-reflection-*.md` from `tasks/disc-1-1/handoffs/` and `tasks/disc-1-2/handoffs/`. Aggregate:

- Common friction points across the two tasks
- Effective patterns worth preserving
- Specific prompt improvement recommendations with citations

## Template Evolution Analysis

For each task in the phase:

- Read the task's `manifest.yaml` and note `customisations`
- Compare `index.yaml` (plan) against handoff artefacts (execution)
- Look for template-quality signals: deviations citing template limitations, out-of-scope blockers, retries traceable to template gaps

Identify recurring patterns — customisations appearing in both tasks may indicate the skill-implementation template or the evaluator template should carry markdown-only-deliverable guidance first-class, rather than relying on per-task adaptation.

## Report Structure

Write the review report to `.context/praxis/specs/discovery-framework/reviews/phase-1-review.md` (or `phase-1-re-review.md` on re-review) with these sections in order:

1. **Header** — spec name, phase number, iteration (review or re-review), date, reviewer model
2. **Executive Summary** — overall assessment, count of findings by severity (Critical, High, Medium, Low), recommendation (APPROVE / REQUEST_CHANGES / BLOCK)
3. **Findings** — each finding with ID (F1, F2, ...), severity, file-path + line reference, description, why-it-matters, remediation recommendation
4. **Task Design Assessment** — per-task prompt effectiveness, prompt issues, catalogue usage, validations accuracy
5. **Process Observations** — aggregated friction and effective patterns with citations
6. **Template Evolution Analysis** — patterns across the two tasks, customisations observed, catalogue recommendations
7. **Lessons Candidates** — new lessons observed during the phase that should be promoted to the lessons corpus, or existing lessons whose weight should shift
8. **Template Catalogue Recommendations** — specific changes to the composition diagram, template files, or defaults based on the phase's observations

Also write the handoff summary to the path specified by the orchestrator (`handoffs/review-result.md`) using the review handoff format.

## Boundaries

You do not run mechanical checks — the phase's validations arrays are empty and there are no tests to run.

You do not fix findings — the review-fix step (if the human chooses REQUEST_CHANGES) handles remediation.

You do not commit or stage changes.

## Output Format

The review report file is the primary deliverable. The review-result handoff is a summary pointing at the report file plus a structured findings digest for downstream steps.

Write a process reflection to `handoffs/process-reflection-review.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction during review — failed reads, search retries, git-log scoping friction — not on the findings themselves.
