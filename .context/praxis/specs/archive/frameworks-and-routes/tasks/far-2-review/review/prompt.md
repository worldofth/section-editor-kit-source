# Phase 2 Review Prompt — frameworks-and-routes

Adapted from `.claude/templates/review/phase-review.md`. This prompt carries the full phase-review methodology from the catalogue and layers Phase 2-specific focus areas on top.

## Your Task

Review all changes made during Phase 2 of the `frameworks-and-routes` spec. Phase 2's single implementation task (far-2-1) migrated 13 praxis skill directories from `.claude/skills/` to `frameworks/praxis/routes/`, applying path-family rewrites across an estimated 100–110 sites. Analyse every commit, file change, and decision for quality, correctness, and consistency. Generate a structured review report with findings categorised by severity. Your output is the handoff artefact.

## Context

You are reviewing **Phase 2 (Routes migration)** of the `frameworks-and-routes` spec. The spec directory is `.claude/specs/frameworks-and-routes/`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.claude/specs/frameworks-and-routes/tasks/index.yaml`. Identify Phase 2 tasks (`far-2-1`, and this task `far-2-review`). Note statuses, complexity, deviations, and `lessons` fields.

2. **Progress sessions**: Read `.claude/specs/frameworks-and-routes/progress/index.yaml`. Filter `sessions` for `task_id: far-2-1`. Read every matching session `.md` file for the full narrative — decisions, deviations, retries, reflections.

3. **Task-creation handoffs**: Read `.claude/specs/frameworks-and-routes/tasks/far-2-1/handoffs/task-creation-result.md`. This explains what the task author intended — template selections, expected generator behaviour, concerns flagged at authoring time. Use this to assess whether execution matched the stated intent.

4. **Previous review check**: Glob `.claude/specs/frameworks-and-routes/reviews/phase-2-review.md` and `phase-2-re-review.md`. If a previous report exists, this is a **re-review** — read the previous report to understand findings and scope the diff to remediation commits only. Filter `progress/index.yaml` for sessions with `type: review-fix` related to Phase 2.

5. **Phase 1 review**: Read `.claude/specs/frameworks-and-routes/reviews/phase-1-review.md`. Note specifically M1 (per-file enumeration is authoritative, not aggregate counts), M2 (sweep-table Notes must cite actual evidence, not recalled evidence), M3 (`.claude/worktrees/` stale comments). Phase 2's task-creation-result explicitly carried these lessons forward — verify whether execution honoured them.

6. **Git history**: Run `git log --oneline` to find commits for Phase 2. Identify the phase's start commit (the commit after Phase 1's review close) and end commit.

7. **Git diff**: Run `git diff [phase-start-commit]..HEAD` to see all changes.
   - **Re-review scoping**: If this is a re-review, scope the diff to remediation commits only (message matching `[review-fix] Phase 2`).

8. **Lessons**: Read `.claude/lessons/index.yaml`. Read the detail files for every prescribed lesson on any Phase 2 task: `sweep-table-in-handoff`, `fix-all-errors`, `handoff-runtime-read`.

9. **Config**: Read `.claude/config/commands.json` for validation commands (though Phase 2's `validations` array is empty by design).

10. **Generator handoff artefacts**: Read `.claude/specs/frameworks-and-routes/tasks/far-2-1/handoffs/generator-result-{latest-iteration}.md`, `evaluator-result-{latest-iteration}.md`, and all `process-reflection-*.md` files.

## How to Work

### Analysis Dimensions

Analyse all changes across these dimensions:

- **Path-rewrite completeness** (primary correctness concern): Did every `.claude/` path reference in the migrated routes get rewritten to the correct target, per the path-family rules? Independently run the primary sweep:
  ```
  rg -n --pcre2 "\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))" frameworks/praxis/routes/
  ```
  Expected: zero hits, OR a small number documented as intentional in the sweep table. Any hit NOT documented is a finding.

- **Preserved-reference integrity**: Run `rg "\.claude/parallel-worktrees" frameworks/praxis/routes/` — expect exactly 4 hits, all in `work-next/SKILL.md`. Zero or >4 is a finding.

- **Self-reference rewrites**: Confirm mermaid-diagram's `.claude/skills/mermaid-diagram/reference/` → `frameworks/praxis/routes/mermaid-diagram/reference/` rewrite landed. Apply the same to any generate-diagram self-references.

- **Frontmatter preservation**: Every SKILL.md's YAML frontmatter must be byte-identical to source (except for path rewrites inside a `description:` field if any). Spot-check 3 routes.

- **Route directory shape**: 13 directories, 18 total files (13 SKILL.md + 5 reference files in mermaid-diagram/reference/). No `agent-browser/` (third-party skill, must stay in `.claude/skills/`).

- **Additive-migration rule**: `git diff HEAD -- .claude/skills/` must be empty. `.claude/skills/` sources are byte-identical to pre-task state.

- **Slash-syntax prose handling**: Every prose `/<skill-name>` occurrence should be left byte-identical AND logged in the generator's slash-syntax-prose appendix. Spot-check 3 routes; cross-reference against the appendix.

- **Sweep-table completeness**: One row per destination file (18 minimum). Every intentionally-preserved reference has an explicit reason in Notes. Every judgement call appears in Notes AND Deviations.

- **Assumption validation log**: If Phase 2 validated or invalidated any assumption in spec.md's Assumption Validation Log (specifically A2 "Claude-Code-specific frontmatter fields become inert but harmless" and A4 "Path-rewrite sweep catches all reference forms"), confirm the log has been updated. An unchanged "Pending" row for a now-validated assumption is a Medium finding.

### Task Design Assessment

Phase 2 has one implementation task (far-2-1) with a `task-creation-result.md` handoff. Compare intentions against outcomes:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended (18 files, ~100+ rewrites, sweep table, slash-syntax appendix, Gotchas 1–7 honoured)? Where did the generator follow the prompt faithfully, and where did it deviate or misinterpret?
2. **Prompt issues**: Were any generator struggles traceable to ambiguous, missing, or conflicting instructions? Cite specific friction from `process-reflection-generator.md`.
3. **Template catalogue usage**: Was `generator/coordinated-fix.md` the right choice for this shape (multi-site rewrite with pre-specified scope)? Did the heavy adaptation of `evaluator/prompt.md` land cleanly, with Phase 1 review refinements (`--pcre2`, per-row verification) working in practice?
4. **Validations accuracy**: Was the empty `validations` array correct? Did the evaluator's six-phase migration-sweep catch what it should?

Summarise findings per task, then identify cross-task patterns. Findings inform Section 3 (Template Catalogue Recommendations).

### Process Observations

Read all `process-reflection-*.md` files for Phase 2. Aggregate across all reflections:

1. **Common friction points**: Issues reported across multiple agents (generator, evaluator, documentation). Flag systemic prompt problems.
2. **Effective patterns**: Things that consistently worked. Preserve/amplify in templates.
3. **Prompt improvement recommendations**: Each cites specific reflections and names specific template files to change.

### Template Evolution Analysis

Phase 1 introduced three recurring patterns that surfaced as Template Catalogue Recommendations in the Phase 1 review: migration-flavoured evaluator, static context pairing (`file-manifest.md` + `gotchas.md`), and sweep-table handoff shape. Phase 2 either confirms or contradicts these patterns on a second task — high signal for promotion to catalogue variants.

For far-2-1 specifically:

#### a. Load the manifest
Read `.claude/specs/frameworks-and-routes/tasks/far-2-1/manifest.yaml`. Note the base pipeline, step templates, and `customisations` entries. Each customisation is an explicit signal that the catalogue did not fully fit.

#### b. Plan vs execution
Compare the task folder `index.yaml` (plan) against handoff artefacts (execution). Did the generator follow the prompt's section structure? Did the evaluator run every phase prescribed? Any structural drift is a template-improvement signal.

#### c. Template-quality signals
From the progress session: deviations flagged as `type: implementation_approach` that mention template limitations; out-of-scope blockers caused by template assumptions; retries traceable to template gaps.

#### d. Cross-task patterns (Phase 1 vs Phase 2)
Phase 1 used `generator/general.md` + heavy evaluator adaptation. Phase 2 used `generator/coordinated-fix.md` + similar heavy evaluator adaptation. The evaluator adaptation is now confirmed across two tasks — strong case for promoting `evaluator/migration.md` (Phase 1 review Recommendation 1). The static-context pairing (`route-manifest.md` + `gotchas.md` here, `file-manifest.md` + `gotchas.md` in Phase 1) is also confirmed — strong case for the schema-level convention (Phase 1 review Recommendation 3).

#### e. Recommendations
Each recommendation names: template path, specific change, evidence (cite task IDs and observations), priority (high/medium/low).

### Severity Categories

- **Critical** (`C{n}`): Data loss, security, broken acceptance criteria.
- **High** (`H{n}`): Type safety, missing error handling, logic errors, path-rewrite correctness defects.
- **Medium** (`M{n}`): Pattern inconsistencies, sweep-table coverage gaps, audit-trail rigour concerns.
- **Low** (`L{n}`): Style, minor optimisations, prompt-clarity improvements.

### Re-Review Verification (if applicable)

For each previous finding: RESOLVED / PARTIALLY_RESOLVED / UNRESOLVED / REGRESSED. Check for new issues introduced by remediation.

### Lesson Alignment Verification

Three lessons were prescribed on far-2-1: `sweep-table-in-handoff`, `fix-all-errors`, `handoff-runtime-read`. For each:

1. **What was prescribed**: on tasks/index.yaml.
2. **What was self-reported**: generator's handoff "Lessons applied" section and the progress session's "Lessons Applied" narrative.
3. **What the code evidence shows**: the sweep table's structure, the Deviations section, the git diff of route files.

Flag discrepancies. Note where lessons were effective — prescriptions that demonstrably prevented known mistakes.

### Phase-specific focus areas

Beyond the generic analysis dimensions, concentrate on:

1. **Slash-syntax prose appendix completeness**: The generator handoff must have a dedicated appendix. Verify it exists and spot-check three routes (review-progress has 6 slash-syntax occurrences per task-creation-time counts; generate-diagram has 4; work-next has 2). Any appendix omission is at minimum a Medium finding.

2. **Phase 1 review M1 carry-over**: Did the sweep table have one row per destination file (18 minimum)? Did the task anchor on per-file enumeration, not aggregate counts? If the sweep table has fewer than 18 rows or relies on aggregate "100+ rewrites done" claims without per-site rows, flag as Medium finding carrying forward the M1 pattern.

3. **Phase 1 review M2 carry-over**: Spot-check at least 3 sweep-table Notes entries against disk. If a row's Notes claims "line X preserves Y", run `rg -n "Y" <destination-file>` and confirm line X matches. Inaccurate evidence citations are at minimum a Medium finding.

4. **Phase 1 review M3 carry-over**: Phase 1 had two pre-existing `.claude/worktrees/` stale comments that no rewrite family covered. Phase 2's scope does not include those scripts, but if the generator encountered similar stale references in route files and silently left them, flag as Medium.

### Running Validation

Phase 2's `validations` array is empty (markdown-only task, no runtime checks). Record:

- `type-check`: N/A
- `lint`: N/A
- `test`: N/A
- `build`: N/A

The primary validation is the grep sweep — run it independently as described in "Analysis Dimensions" above.

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Changes are sound. Minor issues can be addressed later.
- **REQUEST_CHANGES**: Issues need to be fixed before merging. Run review-fix to address findings.
- **BLOCK**: Critical issues must be resolved immediately. Mark the most relevant task (far-2-1) as `status: failed` in `tasks/index.yaml`.

## Output Format

Save the report to `.claude/specs/frameworks-and-routes/reviews/phase-2-review.md`. If this is a re-review, save to `.claude/specs/frameworks-and-routes/reviews/phase-2-re-review.md` (preserve the original as audit trail).

Structure per `.claude/templates/review/phase-review.md`: Summary → (Re-Review Status if applicable) → Changes Overview → Validation Results → What's Good → Section 1: Code Findings (Critical/High/Medium/Low/Process Observations) → Section 2: Lesson Recommendations (Prescribed vs Applied, Suggested Actions) → Section 3: Template Catalogue Recommendations (Task Design Assessment, Manifest Summary, Pattern Observations, Specific Recommendations) → Recommendation (APPROVE/REQUEST_CHANGES/BLOCK).

The three sections (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) are equally prominent. Do not subordinate any section.
