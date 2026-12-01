# Review Fix Template

Instructions for remediating findings from a review report. This template has two execution paths: fixing findings inline (direct code changes) and creating tasks for deferred execution.

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.** It is the one canonical list (zsh `=====` separators, word-splitting of a command held in a variable, coloured `ls`, `rg` on the host versus `grep` in containers, `make` collapsing exit codes 1 and 2, `curl -g`, git `:!` pathspec ordering, `rg` flags before `--`, `rg --hidden` for dot-paths, the `**/` glob form for excludes, zsh special parameters such as `path` and `status`, state-robust tooling preconditions, the Write or Edit tool for result files). Origin: plugin-directory-submission pds-review-full Section 3 Rec 2.

## Your Task

Read a review report, take the human's scoping decisions, then execute the approved remediation. You are both an executor (inline fixes) and a planner (task creation for complex fixes).

**Scope comes from the human-decision handoff when one exists.** In the standard review pipeline (`review-pipeline.yaml`), a `human-decision` step runs before this one. It presents the findings to the human and records their scope (code findings, lesson changes, template changes, and any closure sign-offs) in `handoffs/human-decision-result-*.md`. When that handoff exists, it is **authoritative**: read it at runtime, execute the recorded decisions, and **skip Steps 1 and 2 below**. Do not re-present findings or re-ask the human for scope. Steps 1 and 2 apply only when review-fix is run standalone with no human-decision handoff. Task prompts therefore no longer need to restate this as a "known template/pipeline drift" compensation. Origin: marketing-site ms-review-full Section 3 Rec 4, where every one of the spec's 8 review manifests carried that compensation.

## Context

The review report is at `{{review_report_path}}` within spec `{{spec_name}}` at `{{spec_path}}`.

### Context Loading Procedure

0. **Human-decision handoff**: If `handoffs/human-decision-result-*.md` exists in this task folder, read the newest one first. It is the recorded, authoritative scope (see "Your Task").

1. **Review report**: Read `{{review_report_path}}`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Also parse the "Lesson Recommendations" section for suggested actions (weight adjustments, summary rewrites, deprecation, merge suggestions, new lessons). Also parse the "Template Catalogue Recommendations" section for pattern additions, modifications, and deprecations.

2. **Lessons index**: Read `lessons/index.yaml` for current lesson state (needed when applying lesson recommendations).

3. **Task index**: Read `{{spec_path}}/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count.

4. **Config**: Read `config/commands.json` for validation commands.

## How to Work

### Step 1: Present Findings

*(Skip Steps 1 and 2 when a human-decision handoff exists; its recorded scope replaces them.)*

Present all code findings organized by severity, all lesson recommendations, and all template catalogue recommendations from the review report. For each code finding, show the ID, severity, description, and affected files. For lesson recommendations and template catalogue recommendations, list each item from the relevant sections of the review report.

Ask: "What would you like to fix?"

### Step 2: Get Human Scoping Decisions

Accept scope in any of these forms:

**Code fixes:**
- **"Fix all" / "fix everything" / "address all findings"** means every finding at every severity level (Critical, High, Medium, AND Low), plus all lesson recommendations, plus all template catalogue updates. This is non-negotiable: "all" includes Low-severity findings and all three categories. Do not skip lows as "cosmetic", "not blocking", or "can wait" -- the human said all, and all means all. The only valid reason to exclude a Low from "fix all" is if the code path literally does not exist yet (a true no-op), and even then, state that you are skipping it and why.
- **Specific finding IDs**: "Fix H1 and M2"
- **Exclusions**: "Fix all except L3"
- **Severity-scoped**: "Fix the high and medium issues" (explicit scoping -- lows are excluded)
- **Per-finding instructions**: "H1 -- fix but use approach X instead"

**Lesson changes:**
- **"Apply all lesson changes"**: apply every approved lesson recommendation
- **Specific recommendations**: by name or ID
- **"Skip lesson changes"**: do not apply any lesson changes

**Template catalogue updates:**
- **"Apply all template changes"**: apply every approved template catalogue recommendation
- **Specific recommendations**: by name or ID
- **"Skip template changes"**: do not apply any template catalogue updates

Record the human's decisions as the work scope.

### Step 3: Assess Complexity

Evaluate each scoped finding and recommend one of three paths. Use these thresholds as defaults, then present the assessment for the human to confirm or override.

**Inline fix** (default for small, contained changes):
- The scoped findings affect 5 or fewer files total
- No tests need to be rewritten (minor test adjustments are fine)
- No architectural changes -- the fix is a correction within the existing design
- 1-3 findings in scope

**Task creation** (default when inline would be risky or large):
- 4+ findings in scope, OR the findings collectively affect 6+ files
- At least one finding requires rewriting tests or adding new test coverage
- At least one finding requires an architectural change (new abstractions, different data flow, API changes)
- The fix would take the current agent session past a reasonable context window budget

**Sub-phase creation** (default when the work is too large for a single task):
- The findings decompose into multiple interdependent tasks that must execute in order
- The work spans genuinely new functionality beyond the original spec (not just corrections)
- The set of tasks warrants its own review cycle at the end

Present the assessment with rationale, showing which path you recommend for which findings. The human makes the final decision: "do it now" (inline execution), "create tasks" (deferred execution), or "create sub-phase" (deferred with review cycle).

Lesson recommendation changes (weight adjustments, summary rewrites, new lessons) are always applied inline regardless of the code-fix decision. They are metadata edits, not code changes.

Template catalogue updates (pattern additions, modifications, deprecations) are always applied inline regardless of the code-fix decision. They are metadata and prompt edits, not code changes.

### Step 4: Execute (Inline Path OR Task Creation Path)

Follow the appropriate path based on the human's decision.

---

## Inline Execution Path

For findings the human chose to fix now.

### Fix Implementation

Implement the fixes directly. For each finding:

1. Read the affected files
2. Make the targeted fix that addresses the finding
3. Fixes must REPLACE the problematic code, not add workarounds alongside it. When the review identifies a pattern violation, incorrect approach, or suboptimal implementation, replace it with the correct approach. Do not preserve the old code as a fallback or alternative path -- that turns a fix into an addition and the original problem becomes permanent baggage.

### Apply Template Catalogue Changes

For each approved template catalogue recommendation:

- **Pattern additions**: Write the new pattern description to the relevant template file, or create a new section in the catalogue as appropriate.
- **Pattern modifications**: Edit the existing pattern description in the template. Replace the old description entirely -- do not preserve both versions.
- **Pattern deprecations**: Remove the pattern from the catalogue with a brief note in the surrounding text explaining why it was removed.

After applying each change, verify it is consistent with other templates that reference or depend on the modified file.

#### Update `templates/composition-diagram.md` for any template file change

`composition-diagram.md` is the catalogue that `create-next-tasks` reads to discover which templates exist and when to pick each one. If any new template file is created, renamed, or removed under `templates/`, or if an existing template's purpose/applicability changes materially, `composition-diagram.md` **must** be updated in the same review-fix pass -- otherwise the new/changed template will never be selected by `create-next-tasks` and the change is effectively dead.

For **new template files**:
1. Add a descriptive subsection under the appropriate category heading (Generator Templates, Evaluator Templates, Documentation Templates, Review Templates, etc.). The subsection must explain: what the template contains, what patterns it embeds, what kinds of tasks it suits, and at least two concrete examples.
2. If the category previously held only one template, rewrite the category heading from singular ("Evaluator Template") to plural ("Evaluator Templates") and add selection guidance explaining when to pick the new template vs the existing one.
3. Add a one-line entry to the `Template Reference` list at the bottom, under the correct subsection.

For **renamed or moved template files**:
1. Update the subsection heading and any prose that references the old path.
2. Update the `Template Reference` list entry.
3. Search the rest of `composition-diagram.md` for stale references to the old path and update them.

For **removed template files**:
1. Delete the subsection entirely.
2. Remove the entry from the `Template Reference` list.
3. If removing the template invalidates a worked example in the "Composition Example" section, rewrite the example to use a still-existing template.

For **material changes to an existing template's purpose or applicability** (e.g., a generator template that previously only handled React work is extended to cover Vue):
1. Update the "Suited for" list in the subsection.
2. Update the examples list.
3. Update any selection-guidance prose in sibling subsections that contrasts this template with others.

Verification checklist (run before finishing the review-fix step):
- Every file under `templates/` that is tracked in git has either a subsection in `composition-diagram.md` or is a sub-component of a template that is documented (e.g., pipeline YAML fragments referenced by a main template).
- Every subsection in `composition-diagram.md` points to a file that exists.
- The `Template Reference` list and the per-category subsections agree on which templates exist.

If you made template changes but decided no `composition-diagram.md` update was needed, state explicitly in the handoff that the catalogue was reviewed and unchanged, and why.

### Validation

Run validation commands from `config/commands.json`:
- Type-check
- Lint
- Tests

If validation fails, fix the errors. Fix all validation errors encountered, including pre-existing ones not caused by the current fixes. The goal is a clean validation pass.

#### Post-closure-audit source changes: re-run the closure gate set or hand off a named residual list

When the review-fix changes **runtime source** (any file under `src/`, a plugin `includes/` tree, or another compiled/executed surface) *after* a spec-closure or phase-closure audit has already run its gate set, the closure's "green at HEAD" statement silently lapses — the audit's recorded gate results no longer describe the current tree. The three-gate default above (type-check, lint, test) is **not sufficient** in this case. Do one of two things, never neither:

- **(a) Re-run the full closure gate set** the audit ran — not just type-check/lint/test, but the builds, both PHP suites, and the Playwright / live-render gates the closure audit covered (dispatch Playwright projects sequentially per `playwright-concurrent-dispatch-shared-docker-race`). Record the results in the review-fix handoff.
- **(b) Hand the residual gate set to the full-spec review with an explicit named list** — state in the handoff exactly which gates you re-ran and which you are delegating, so a downstream reviewer re-runs the named remainder rather than assuming "green at HEAD" still holds.

The failure mode this guards is a silent partial re-run: re-running only the JS gates after retoning a runtime-source file leaves the PHP/Playwright/live-render half of "green at HEAD" unverified until some later review happens to notice. Origin: sba-8-review review-fix (sek-brand-application Phase 8) re-ran only 5 of the closure audit's gates after retoning `FieldRenderer.tsx`; the remainder went unverified until the full-spec review closed the gap (finding L2).

### Progress Documentation

Record a progress session documenting what was fixed, which findings were addressed, and the validation outcome. Use `type: review-fix` for the progress session entry.

### Apply Lesson Changes

Apply approved lesson recommendations:

- **Weight adjustments**: Edit `lessons/index.yaml` to update the `weight` field on the relevant entry.
- **Summary rewrites**: Edit `lessons/index.yaml` to update the `summary` field. Edit the corresponding `lessons/{id}.md` detail file if the summary section needs updating.
- **Deprecation**: Remove the entry from `lessons/index.yaml`, delete the `lessons/{id}.md` file, decrement `total_lessons`.
- **New lessons**: Write `lessons/{id}.md` first, then edit `lessons/index.yaml` to append the entry and increment `total_lessons` (two-step pattern: write detail file, then edit index).

### Recommend Re-Review

After fixes are complete, recommend running a phase review to verify the remediation.

---

## Task Creation Path

For findings the human chose to defer to tasks.

### Template Selection

Read `templates/composition-diagram.md` to select the correct templates for each generated task. The key decisions:

- **Generator template**: Match the finding's fix type to the composition diagram's selection criteria. If the fix modifies praxis infrastructure (templates, skills, references), use `generator/skill-implementation.md`. If it modifies React components, use `generator/react-component.md`. If it replaces an old approach with a new one, use `generator/refactor.md`. Otherwise use `generator/general.md`.
- **Evaluator template**: Apply the composition diagram's single evaluator-selection rule (`composition-diagram.md` § Evaluator Templates, the `evaluator/php-evaluator.md` selection guidance), the same rule `create-next-tasks` uses: `evaluator/php-evaluator.md` when the task's validations contain a PHP gate (`php-test`, `check-pot`, `plugin-check`) and none of `type-check`, `lint` or `build`; `evaluator/prompt-markdown-only.md` when validations are empty and the deliverable is markdown/YAML only; `evaluator/prompt.md` otherwise (including mixed PHP + TypeScript tasks). Record the choice in the manifest. Origin: plugin-directory-submission pds-review-full Section 3 Rec 7, which found this template saying "always the unified evaluator" while the diagram selected by validations, so fix tasks and planned tasks were evaluated by different rules.
- **Documentation template**: Always `documentation/standard.md`. Its documentation step switches to the `documentation/deviation.md` format at runtime when the generator handoff reports a deviation; do not pre-select `deviation.md`.

### Compose Task Folders

For each finding or group of related findings, create a complete task folder. The folder must be a valid execution unit that the orchestrator can dispatch through `work-next`.

#### Directory Structure

Create the following structure under `{{spec_path}}/tasks/{task-id}/`:

```
{task-id}/
  index.yaml          # Pipeline definition (see task-folder-schema.md)
  manifest.yaml       # Template provenance (see manifest-schema.md)
  generator/
    prompt.md          # Generator step instructions -- what to fix and how
  evaluator/
    prompt.md          # Evaluator step instructions
  documentation/
    prompt.md          # Documentation step instructions
  handoffs/            # Empty directory -- populated during execution
```

#### Task Folder `index.yaml`

Write the pipeline definition following the schema in `references/task-folder-schema.md`:

```yaml
task_id: {task-id}
title: "Fix: {description of what this task addresses}"
phase: {phase-number}

pipeline:
  - step: generator
    prompt: generator/prompt.md
    context: []
    handoff: handoffs/generator-result.md

  - step: evaluator
    prompt: evaluator/prompt.md
    context: []
    dynamic:
      handoffs: from:generator
    handoff: handoffs/evaluator-result.md

  - step: documentation
    prompt: documentation/prompt.md
    context: []
    dynamic:
      handoffs: all
      progress: path
    handoff: handoffs/documentation-result.md

handoffs:
  index: handoffs/index.yaml
  directory: handoffs/
```


#### Task Folder `manifest.yaml`

Record which templates were selected:

```yaml
created_from:
  base: templates/base/standard-pipeline.yaml
  steps:
    generator: templates/generator/{selected-generator-template}.md
    evaluator: templates/evaluator/{selected-evaluator-template}.md   # per the Template Selection rule above
    documentation: templates/documentation/standard.md
  customisations:
    - "Generated by review-fix from finding(s) {finding-ids}"
```

#### Step Prompt Files

**`generator/prompt.md`**: Write the generator instructions for this fix task. Include:
- Which review finding(s) the task addresses (by ID and description)
- The review report's analysis of the issue
- Any human instructions for the approach
- Files to examine and patterns to follow
- The specific code changes needed
- An Output list that, wherever it restates the handoff sections, names "a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`)", never just "a Deviations section". The generator follows the prompt's own Output list, so a paraphrase that drops the flags silently overrides the handoff template and leaves the documentation step to infer them. Origin: go-live gl-2.5-1, whose two deviations arrived without flags (phase-2.5-review Section 3 Rec 3).

**`evaluator/prompt.md`**: Write evaluator instructions referencing `config/commands.json`. For runtime code fixes, include type-check, lint, test, and build. For YAML/markdown-only fixes, include only type-check and lint.

**Credential-source parity.** When the generator prompt prescribes logged-in WordPress checks and names their credential source, the evaluator prompt names the same source: `config/commands.json` → `wordpress.<site>.credentials` and `wordpress.<site>.login-url` (see the "Authenticated WordPress checks" paragraph in `evaluator/php-evaluator.md` and `evaluator/prompt.md`, Docker Preflight). Check the two prompts side by side before finishing the task folder. Origin: go-live gl-2.5-1, whose generator prompt named `commands.json` while its evaluator prompt did not, so evaluator iteration 1 stalled without an admin session (phase-2.5-review Section 3 Rec 2).

**`documentation/prompt.md`**: Write documentation instructions for recording a progress session and crafting a commit message.

#### Task Context File (`.md`)

Write a `tasks/{task-id}.md` file in the spec's tasks directory containing:
- Which review finding(s) it addresses (by ID and description)
- The review report's analysis of the issue
- Any human instructions for the approach
- Files to examine and patterns to follow

**Cite coordination notes by locator, not by line.** When the task file (or any of its step prompts) cites a `COORDINATION-NOTE` that the same review's documentation step will re-carry, cite it by its locator, the origin tag plus target as an `rg` command (`rg -n -F '[<origin> → <owner>] <target>' <spec_path>/progress/`), never by `session-NNN.md:L`. The documentation step runs after this step and re-carries every open note into its own session, so a line pointer goes stale before the task is dispatched and every step that reads it has to re-derive the note. Origin: go-live gl-8.5-1, whose task file F6 and documentation prompt cited `session-046.md:192`, already superseded by `session-053.md:120` when the task ran (`gl-8.5-1/process-reflection-documentation.md`); phase-8.5-review Section 3 Rec 5.

#### Data-loss tasks: probe both transform directions and every payload shape

When the task fixes a data-loss defect (a save, import, migration or edit path that drops or corrupts stored data), the task context must list, as probes for the generator to reproduce before any edit, **the load transform and the save transform, each with every payload shape the client can post**: flat and wrapped, and at top level and nested wherever the shape nests (field lists, repeaters, tabs, children). Write each probe as a concrete input and the expected output. Do not trace only the direction, shape or depth at which the loss was observed: a transform pair that whitelists keys usually drops them in both directions and at every depth, and a fix confined to the observed direction can pass its own test while the data is still lost (lesson `lossless-transform-boundaries-pass-unknown-keys-through`). Name the editor-only keys that must still never reach disk, so the generator's probe covers the leak direction too. Origin: plugin-directory-submission pds-4.5-1, whose task context traced only `editorToConfig()` on the wrapped shape; the generator's own extra probes found that `configToEditor()` also dropped unknown keys, and the field-level sibling (pds-4.5-review M1) was a third layer a nested-shape probe would have surfaced at task creation (pds-4.5-review Section 3 Rec 1).

The probe domain also enumerates the client's **entry classes** for each nested list, not only depths and shapes: entries the client matches to a form, entries with no form (which the client turns into lost-value stubs before the save), and reference-shaped items (for example a children field's `{_id, sectionHandle}` handle reference). Produce the mounted payloads ("flat mounted" and "wrapped") with the **real client code**, not hand-written splits: for this codebase, import `src/lib/sectionsDataLayer.ts` and the migration runner with `jiti` (`alias: {'@': '<repo>/src'}`) from the session scratchpad, fed with `AdminPages::renderEditPage()`'s `data-config` and `data-field-types` output; or use an emulation that a test proves equal to the client for each class. For a client-mounted editor the mounted path also includes the client's **pre-submit guards** (for this codebase, `src/components/SaveValidator.tsx`): name them in the probe domain, and require a live save whose success signal (the redirect's `notice=saved`, or the file's mtime) is asserted before the read-back, because a probe that posts straight to `ConfigFormHandler::handleSubmission()` never meets them (origin: pds-4.5-3 D1, where `SaveValidator` blocked every top-level stub that the direct-handler probe reported as silently corrupted; pds-4.5-re-review-2 Section 3 Rec 1). A round-trip guard that skips a class (for example `if (isset($forms[$type]))`) is blind exactly where that class's loss lives, so name every skipped class in the task context. Origin: pds-4.5-2's probe table covered depths and shapes only; the form-less and handle-reference classes stayed "code trace not run", the schema guard skipped form-less types, and the pds-4.5-re-review real-client probe confirmed both as live deletions (pds-4.5-re-review M1 and Section 3 Rec 1).

### Update Task Index

Edit `{{spec_path}}/tasks/index.yaml` to append each fix task:

```yaml
  - id: {task-id}
    title: "Fix: {description}"
    phase: {phase-number}
    folder: tasks/{task-id}/
    status: pending
    complexity: {estimated from assessment}
    dependencies: [{dependencies}]
    validations: [type-check, lint, test]
    requires_human_review: false
    failure_count: 0
    last_failure_reason:
    diagrams: []
    deviations: []
    lessons: []
```

Increment `meta.total_tasks` for each added task.

### Sub-Phase Creation

When the Step 3 assessment recommends a sub-phase (multiple interdependent tasks warranting their own review cycle), follow this procedure.

#### Choosing Fractional Phase Numbers

Sub-phases use fractional numbers relative to the current review phase:
- First sub-phase: `{current_phase}.5` (e.g., phase 2 review creates sub-phase 2.5)
- Second sub-phase from the same review: `{current_phase}.7`
- Third sub-phase (rare): `{current_phase}.9`

If the review is itself within a sub-phase (e.g., reviewing phase 2.5), increment the decimal: 2.5 creates 2.55, 2.57, 2.59.

#### Task ID Convention

Tasks in a sub-phase follow `{spec}-{fractional-phase}-{sequence}`:
- `sse-2.5-1`, `sse-2.5-2`, `sse-2.5-3` for three tasks in sub-phase 2.5
- The review task at the end: `sse-2.5-review`

#### Updating `meta.phases`

Add a new entry to the `meta.phases` array in `{{spec_path}}/tasks/index.yaml`:

```yaml
meta:
  phases:
    - phase: 1
      title: Data Layer
    - phase: 2
      title: Grid View Enhancement
    - phase: 2.5                        # <-- new sub-phase
      title: "Review Fix: {description of what this sub-phase addresses}"
```

Insert the sub-phase entry after the parent phase so the array remains in execution order.

#### Sub-Phase Task Dependencies

- Tasks within a sub-phase depend on each other in sequence: `{spec}-{phase}-2` depends on `{spec}-{phase}-1`.
- The sub-phase review task depends on all implementation tasks in the sub-phase.
- The first task in the sub-phase has no dependencies (it starts immediately after the parent review-fix step creates it).

#### Sub-Phase Review Task

Every sub-phase must end with a review task. Create the review task folder using the review pipeline:

```yaml
task_id: {spec}-{fractional-phase}-review
title: "Review: Sub-phase {fractional-phase}"
phase: {fractional-phase}

pipeline:
  - step: review
    prompt: review/prompt.md
    context: []
    dynamic:
      handoffs: all
      progress: path
    handoff: handoffs/review-result.md

  - step: human-decision
    prompt: review/human-decision.md
    dynamic:
      handoffs: from:review
    handoff: handoffs/human-decision-result.md

  - step: review-fix
    prompt: review-fix/prompt.md
    context: []
    dynamic:
      handoffs: from:review
    handoff: handoffs/review-fix-result.md

handoffs:
  index: handoffs/index.yaml
  directory: handoffs/
```

The review task's manifest uses `templates/base/review-pipeline.yaml` as its base.

### Apply Lesson Changes and Template Catalogue Changes

Even when code fixes are deferred to tasks, lesson recommendation changes and template catalogue updates are still applied inline using the same processes described in the Inline Execution Path. These are metadata and prompt edits that should not wait for a task cycle.

### Narrate

Report what tasks were created, their IDs and descriptions, and which phase they belong to.

---

## Worked Examples

### Example 1: Single Follow-Up Task from a High-Severity Finding

**Scenario**: Phase 2 review of spec `sse` identifies finding H1: "FieldRenderer switch statement has no default case, causing silent failures for unknown field types." The human says "fix all" and the assessment recommends task creation because the fix requires adding error boundary logic and new test coverage across 7 files.

**Task creation**:

1. Choose task ID: `sse-2-fix-1` (fix task appended to phase 2).

2. Select templates via composition diagram:
   - Generator: `generator/react-component.md` (fix modifies a React component)
   - Evaluator: `evaluator/prompt.md`
   - Documentation: `documentation/standard.md` (default)

3. Create folder `{{spec_path}}/tasks/sse-2-fix-1/`:

   ```
   sse-2-fix-1/
     index.yaml
     manifest.yaml
     generator/prompt.md    # Instructions to add default case + error boundary
     evaluator/prompt.md    # Run type-check, lint, test, build
     documentation/prompt.md # Record progress session
     handoffs/
   ```

4. Write `tasks/sse-2-fix-1.md` with the finding context.

5. Update `{{spec_path}}/tasks/index.yaml`:
   ```yaml
     - id: sse-2-fix-1
       title: "Fix: Add default case and error boundary to FieldRenderer"
       phase: 2
       folder: tasks/sse-2-fix-1/
       status: pending
       complexity: 1hr
       dependencies: []
       validations: [type-check, lint, test]
       requires_human_review: false
       failure_count: 0
       last_failure_reason:
       diagrams: []
       deviations: []
       lessons: []
   ```
   Increment `meta.total_tasks` by 1.

### Example 2: Sub-Phase from Related Findings

**Scenario**: Phase 3 review of spec `sse` identifies H1 ("state management leaks between sections"), M1 ("missing cleanup in useEffect"), and M2 ("section ordering not persisted on save"). These three findings are interdependent: the state leak (H1) must be fixed before the cleanup (M1) makes sense, and the persistence fix (M2) depends on the corrected state model. The human says "fix all" and the assessment recommends a sub-phase.

**Sub-phase creation**:

1. Choose sub-phase number: `3.5` (first sub-phase from phase 3 review).

2. Plan three implementation tasks + one review task:
   - `sse-3.5-1`: Fix state management isolation between sections (H1)
   - `sse-3.5-2`: Add useEffect cleanup for section lifecycle (M1, depends on 3.5-1)
   - `sse-3.5-3`: Persist section ordering on save (M2, depends on 3.5-2)
   - `sse-3.5-review`: Review sub-phase 3.5 (depends on all three)

3. Update `meta.phases` in `{{spec_path}}/tasks/index.yaml`:
   ```yaml
   meta:
     phases:
       - phase: 1
         title: Data Layer
       - phase: 2
         title: Grid View Enhancement
       - phase: 3
         title: List View and Toggle
       - phase: 3.5
         title: "Review Fix: State management and persistence corrections"
       - phase: 4
         title: Integration Testing and Polish
   ```

4. Create task folders for all four tasks, each with full directory structure, `index.yaml`, `manifest.yaml`, step prompt files, and empty `handoffs/` directory.

5. Append all four task entries to `tasks` array in `{{spec_path}}/tasks/index.yaml`:
   ```yaml
     - id: sse-3.5-1
       title: "Fix: State management isolation between sections"
       phase: 3.5
       folder: tasks/sse-3.5-1/
       status: pending
       complexity: 2hr
       dependencies: []
       validations: [type-check, lint, test]
       requires_human_review: false
       failure_count: 0
       last_failure_reason:
       diagrams: []
       deviations: []
       lessons: []

     - id: sse-3.5-2
       title: "Fix: Add useEffect cleanup for section lifecycle"
       phase: 3.5
       folder: tasks/sse-3.5-2/
       status: pending
       complexity: 1hr
       dependencies: [sse-3.5-1]
       validations: [type-check, lint, test]
       requires_human_review: false
       failure_count: 0
       last_failure_reason:
       diagrams: []
       deviations: []
       lessons: []

     - id: sse-3.5-3
       title: "Fix: Persist section ordering on save"
       phase: 3.5
       folder: tasks/sse-3.5-3/
       status: pending
       complexity: 1hr
       dependencies: [sse-3.5-2]
       validations: [type-check, lint, test]
       requires_human_review: false
       failure_count: 0
       last_failure_reason:
       diagrams: []
       deviations: []
       lessons: []

     - id: sse-3.5-review
       title: "Review: Sub-phase 3.5"
       phase: 3.5
       folder: tasks/sse-3.5-review/
       status: pending
       complexity: 1hr
       dependencies: [sse-3.5-1, sse-3.5-2, sse-3.5-3]
       validations: []
       requires_human_review: true
       failure_count: 0
       last_failure_reason:
       diagrams: []
       deviations: []
       lessons: []
   ```
   Increment `meta.total_tasks` by 4.

## Output Format

### Inline Execution Output

The handoff artifact is the set of code changes plus a progress session file at `{{spec_path}}/progress/session-{NNN}.md`:

```markdown
# Review Fix: Phase {{phase_number}}

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: description | High | Fixed | what was changed |
| M2: description | Medium | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: description | Low | Human chose to skip |

## Lesson Changes Applied
- [list of lesson index changes made, e.g. weight adjustments, new lessons, deprecations]

## Template Catalogue Changes Applied
- [list of pattern additions, modifications, or deprecations made to template files]
- Composition diagram sync: [describe how `templates/composition-diagram.md` was updated to reflect template file additions/removals/modifications, or state "reviewed, no changes needed" with reasoning]

## Validation
[type-check, lint, test results]
```

### Task Creation Output

The handoff artifact is the set of new task files and the updated task index. Report:
- Number of tasks created
- Task IDs and titles
- Phase assignment
- Whether sub-phases were created
- Lesson changes applied (these happen inline even in this path)
- Template catalogue changes applied (these happen inline even in this path)

