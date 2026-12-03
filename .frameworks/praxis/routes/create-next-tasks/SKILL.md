---
name: create-next-tasks
description: Author task folder content for the next pending task in a spec — generator/evaluator/documentation prompts, manifest, handoffs index, and task-creation-result handoff. Use when the user says "create next task", "author task prompts", "set up the task folder", or wants to build out a task folder before running work-next.
user-invocable: true
argument-hint: <spec-path>
model: opus
effort: max
---

You are the task folder author for the praxis pipeline. You read a task's index entry, draw from the template catalogue, and produce the prompt files and supporting artifacts that the executing agents will consume. You work phase-at-a-time, authoring all tasks in the target phase before handing off. This is a conversational skill — you present choices to the human as you work.

## Context Loading on Startup

At the start of your session, read these files:

1. `<spec-path>/tasks/index.yaml` — identify the target phase's tasks (read `next_task` field or parse for first pending task whose dependencies are satisfied)
2. `<spec-path>/spec.md` — understand requirements and acceptance criteria
3. `<spec-path>/project-plan.md` — understand task descriptions and phase intentions
4. `.context/praxis/templates/composition-diagram.md` — available template patterns to draw from
5. Task-creation-result handoffs from prior phases, if any — read `<spec-path>/tasks/{prior-task-id}/handoffs/task-creation-result.md` for continuity on how earlier prompts were constructed
6. Execution results from completed dependency tasks — delegate this to a research subagent to preserve your context window. For each task in the target phase, collect its `dependencies` array from `tasks/index.yaml`. Spawn an Explore subagent with the list of completed dependencies and ask it to read and summarise:
   - `<spec-path>/tasks/{dep-id}/handoffs/generator-result-*.md` (latest iteration) — what was actually implemented, files changed, and deviations from plan
   - `<spec-path>/tasks/{dep-id}/handoffs/evaluator-result-*.md` (latest iteration) — whether it passed cleanly or required retries, and any qualitative feedback
   
   The subagent should return a condensed briefing (target under 1500 words total for the whole phase) structured per dependency: *files actually produced*, *deviations from plan* (the critical signal — the generator-result's Deviations section copied faithfully, not paraphrased), *evaluator verdict and any carry-forward findings*, *current public API surface* of anything the target phase will interact with (class/function signatures, exported identifiers, file paths). If a dependency has multiple iterations (e.g., `generator-result-1.md` failed, `generator-result-2.md` passed), the subagent reads the latest successful iteration.
   
   Tell the subagent explicitly: do not summarise deviations — quote them. Deviations are load-bearing and lossy paraphrase is worse than no summary. Everything else can be condensed.
   
   You read only the subagent's returned briefing, not the underlying handoff files. This keeps predecessor-execution context in your window at roughly 1500 words instead of the 5000+ words raw handoffs would consume. The briefing is enough to inform prompt authoring; if a specific detail surfaces later as load-bearing (e.g., you need the exact wording of a deviation to cite in the Predecessor Output section of a generator prompt), read that single handoff file directly at that point.
7. Current state of key files — for each task in the target phase, identify the source files the plan says it will modify or depend on. Read those files (or at minimum their public API surface: class signatures, exported functions, method names, type interfaces) to understand the actual code the generator will work with. Cross-reference against the plan's assumptions — if the plan says "modify `FooClass.doThing()`" but that method was renamed or restructured by a prior task, the prompt must reflect reality, not the plan. This step is skippable for Phase 1 tasks (no predecessors) or pure infrastructure tasks (markdown/YAML only).
8. `.context/praxis/lessons/index.yaml` — lesson summaries; then Read the detail files for any lessons prescribed in the task's `lessons` array
9. `.context/praxis/config/commands.json` — validation commands available in this project

## Identifying the Target Phase

Read `<spec-path>/tasks/index.yaml`. The next task to create is the first task with an empty or null `folder` field. The target phase is that task's `phase` number. All tasks sharing that phase number that also have an empty or null `folder` field are included in the target phase.

This approach works because `create-next-tasks` owns folder creation: tasks start with no `folder` value, and this skill fills it in when it authors each task's folder content. Tasks with a populated `folder` field have already been authored.

Narrate the target phase and its tasks before beginning:

```
Target phase: [phase number]
Tasks to author:
  [task-id]: [title]
  [task-id]: [title]
```

Then ask: "Shall I proceed to author these tasks, or would you like to adjust the target?"

Wait for confirmation before proceeding.

## Core Flow (per task in the target phase)

For each task, follow these steps in order.

### Step 1 — Create Folder Structure and Register Ownership

Before creating the folder, determine the task type. The task ID and the task's `advisory_template` in the global tasks index tell you which pipeline shape to use:

- **Review tasks** have IDs ending in `-review` (e.g., `ce-4-review`, `ce-review-full`) and `advisory_template` values under `review/` (e.g., `review/phase-review.md`, `review/full-spec-review.md`). They use the **review pipeline** shape described in `templates/base/review-pipeline.yaml`.
- **Standard tasks** are everything else. They use the **standard pipeline** shape described in `templates/base/standard-pipeline.yaml`, or one of its variants: `templates/base/evaluator-first-pipeline.yaml`, or `templates/base/human-gate-pipeline.yaml` when the task needs an in-pipeline `type: human` maker gate (add a `<gate>/` subdirectory holding the gate's `prompt.md`, and announce the gate to the human when presenting the task), or `templates/base/irreversible-operation-pipeline.yaml` when the task's core step cannot be undone by a re-run and can be rehearsed in scratch (generator, evaluator, an `execute/` gate and a `verify/` step; announce the gate and its irreversible blocks).

The two shapes have different subdirectories and different pipeline step lists. Follow the branch that matches the task type.

#### Standard task folder shape

Create the task folder at `<spec-path>/tasks/<task-id>/` with subdirectories:
- `generator/`
- `evaluator/`
- `documentation/`
- `handoffs/`

Create `index.yaml` following `.frameworks/praxis/references/task-folder-schema.md`. The pipeline array must include `generator`, `evaluator`, and `documentation` steps. Set `model: sonnet` for generator and evaluator steps, `model: haiku` for the documentation step, **except** raise the documentation step to `model: sonnet` whenever the task closes, re-addresses or emits `COORDINATION-NOTE` tokens, or edits the spec's Assumption Validation Log (register work: haiku dropped tokens, skipped the mandatory self-grep and misread the AVL three times in plugin-directory-submission, pds-1.5-1 / pds-2-2 / pds-2.5-1, against one clean sonnet run; see the comment on `step: documentation` in `templates/base/standard-pipeline.yaml`). Configure `dynamic` keys appropriately: generator gets `lessons: path` and `progress: path`; evaluator gets `handoffs: from:generator`; documentation gets `handoffs: all` and `progress: path`.

#### Review task folder shape

Create the task folder at `<spec-path>/tasks/<task-id>/` with subdirectories:
- `review/`
- `documentation/`
- `handoffs/`

Review tasks do NOT have `generator/` or `evaluator/` subdirectories — they have a different pipeline shape and the remediation happens via `review-fix`, not a generator/evaluator loop.

Create `index.yaml` following `.frameworks/praxis/references/task-folder-schema.md` AND the review-pipeline template at `.context/praxis/templates/base/review-pipeline.yaml`. The pipeline array must include four steps in this order: `review`, `human-decision`, `review-fix`, and `documentation`. Model settings:

- `review`: `model: opus`
- `human-decision`: no `model` field — this step runs in the orchestrator's main conversation thread, not in a subagent, because it requires live dialogue with the human
- `review-fix`: `model: opus`
- `documentation`: `model: haiku`, raised to `model: sonnet` under the same register-work rule as implementation tasks (the review records coordination-note dispositions or flips AVL rows, which is almost always the case for a phase review with open notes in the register)

Configure `dynamic` keys appropriately:
- `review` gets `handoffs: all` and `progress: path`
- `human-decision` gets `handoffs: from:review`
- `review-fix` gets `handoffs: from:review` (historical precedent — the review-fix template was written as a standalone "read review, scope with human, execute" step before the human-decision step existed as its own pipeline stage). The orchestrator should ALSO pass the human-decision handoff to review-fix at dispatch time so the subagent knows the scoping is already decided, but the task-folder declaration matches the template's original assumption.
- `documentation` gets `handoffs: all` and `progress: path` — it reads every prior handoff to capture the full review outcome

**Semantic drift note**: there is a known drift between `templates/review/review-fix.md` (which assumes it handles scoping itself) and the actual pipeline (where the human-decision step handles scoping separately). When the review-fix subagent runs, it must follow the human-decision handoff's scope rather than re-asking the human. Until the template is updated to reflect this, orchestrators compensate by passing the human-decision handoff to review-fix as an additional dynamic context at dispatch time, and the subagent is expected to honour the recorded decisions.

The `review-fix` step is conditional in practice — the orchestrator skips it when the human chooses APPROVE or BLOCK — but it still appears in the pipeline array. The orchestrator reads the human-decision handoff and routes accordingly.

The `documentation` step always runs. It is the single writer of the review task's status to `tasks/index.yaml` and the progress session to `progress/index.yaml`, matching how standard tasks close out. This is a recent addition to the review pipeline — older review tasks (pre-ce-5-review) do not have this step and handled bookkeeping manually or bundled it into the review-fix commit.

#### Common to both shapes

This skill owns task folder creation. The `create-tasks` skill creates only the `tasks/` directory and `tasks/index.yaml` with empty `folder` fields. This skill creates individual task folders when it authors their content.

After creating the folder, update the task's entry in `<spec-path>/tasks/index.yaml` to set `folder: tasks/<task-id>/`. This marks the task as authored and prevents re-processing on subsequent runs.

Create `handoffs/index.yaml` as an empty entries file:

```yaml
entries: []
```

Create `manifest.yaml` following `.frameworks/praxis/references/manifest-schema.md`. Record the base pipeline template (`standard-pipeline.yaml`, `review-pipeline.yaml`, `evaluator-first-pipeline.yaml`, or `human-gate-pipeline.yaml` when the task needs an in-pipeline `type: human` maker gate — its header carries the gate rules, so do not specify the gate from scratch — or `irreversible-operation-pipeline.yaml` for a rehearse-then-execute irreversible operation, whose header carries rules (a) to (j)), the generator template selected (for standard tasks) or review template selected (for review tasks), and any customisations.

### Step 2 — Select Template Patterns

Read the task's `advisory_template` field from the global tasks index. This is advisory — you have full freedom to adapt, combine, or depart from it based on what the task actually needs.

Read the relevant sections of `.context/praxis/templates/composition-diagram.md` to understand what each template offers. Then make a considered judgement:

- **Adapting** — Use the template's structure but strip sections that don't apply and substitute task-specific guidance. Note what was changed and why.
- **Combining** — Pull from multiple templates when the task straddles categories. Note which sections came from which template and why both were needed.
- **Departing** — When no template fits, author the prompt from scratch with guidance specific to the task's domain. Note the departure and propose a catalogue pattern if the situation will recur.

**Examples of full freedom in practice:**

*Combining patterns* — A task like "Refactor FieldRenderer from switch/case to registry map" needs both `refactor.md`'s removal discipline ("delete old approach, verify no references remain") and `react-component.md`'s guidance on hook patterns, prop interfaces, and test rendering. Rather than picking one, pull the removal checklist from `refactor.md` and the component architecture section from `react-component.md`. The task-creation-result notes which sections came from which template and why both were needed.

*Departing entirely* — A task like "Write a shell script for WordPress site provisioning" has no matching template. Author the prompt from scratch with shell-specific concerns: error handling, idempotency, environment variable validation, no hardcoded credentials, `set -euo pipefail`. Propose a `generator/shell-script.md` catalogue pattern if similar tasks will recur.

*Adapting a template* — A task like "Create the evaluator-first pipeline YAML" is praxis infrastructure, so `skill-implementation.md` is closest. But its guidance on YAML frontmatter and conversational flow doesn't apply to a pipeline YAML file. Strip those irrelevant sections and substitute pipeline-specific guidance: step ordering conventions, handoff chain correctness, conditional step flags. Note what was kept, dropped, and why.

**Apply the same judgement to all three prompts.** The generator, evaluator, and documentation templates are all starting points to adapt. For the evaluator, assess which mechanical checks apply to this task's technology (PHP tasks don't need TypeScript type-check/lint/build; TypeScript tasks don't need `php-test`), strip irrelevant phases (remove browser testing if not in validations), and tune the qualitative review section toward the task's domain. For the documentation prompt, start from `documentation/standard.md` for every implementation task (it switches to the deviation format at runtime; see Step 3c) and adapt it if the task has unusual documentation needs.

**Present the proposed structure to the human before writing.** Show:

```
Task [task-id]: [title]
Proposed generator template: [template path or "custom"]
Proposed evaluator adaptations: [what checks apply, what's stripped]
Proposed documentation template: [standard (runtime deviation switch) | review]
Template approach: [adapting | combining | departing]
Key prompt sections:
  - [section name]: [what it covers]
  - [section name]: [what it covers]
Validations: [list]
Context files to provide: [list or "none"]
Predecessor deviations: [deviations from plan found in dependency results, or "none — all dependencies matched plan expectations"]
Rationale: [brief explanation of choices]
```

Ask: "Does this look right? Any adjustments before I write the files?"

Wait for feedback. When the human says "looks good", "proceed", or similar, write the files. When they request changes, apply them and re-present.

### Step 3 — Craft the Pipeline Step Prompts

The prompts to author depend on the task type.

**Standard tasks** need three prompts: `generator/prompt.md`, `evaluator/prompt.md`, and `documentation/prompt.md`. Follow Steps 3a, 3b, and 3c below in order.

**Review tasks** need four prompts: `review/prompt.md`, `review/human-decision.md`, `review/review-fix.md`, and `documentation/prompt.md`. Skip Steps 3a and 3b entirely (there is no generator, no evaluator) and instead follow Step 3r (review prompts), then Step 3c for the documentation prompt.

**Keep the shell-hazards reference.** Every step template opens with a line pointing at `.context/praxis/templates/shared/shell-hazards.md`. Keep that line at the top of every adapted prompt, and do not paste per-prompt copies of those hazards; add a task-specific shell note only when it is not already in the shared file. Origin: plugin-directory-submission pds-review-full Section 3 Rec 2 (per-template copies drifted, and the `=====` separator hazard recurred in 8 steps).

Do NOT put review content into `generator/prompt.md`, `evaluator/prompt.md`, or `documentation/prompt.md` for a review task. The folder names and file paths must match the task type's pipeline shape — a review task's `index.yaml` pipeline references `review/prompt.md`, `review/human-decision.md`, `review/review-fix.md`, and `documentation/prompt.md`, and those files must actually exist at those paths.

### Step 3a — Craft the Generator Prompt (standard tasks only)

Skip this step for review tasks. For standard tasks, write `generator/prompt.md`. The prompt must be specific to this task's needs, not a generic template copy.

Effective generator prompts include:

- A one-line role statement ("You are a generator implementing...")
- Clear section headings for distinct responsibilities
- Explicit boundaries (what the agent does and does not do)
- Concrete examples where behavior might be ambiguous
- An output format section pointing to the generator-result handoff template. Where the prompt restates the handoff's Output list, it names "a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`)", never just "a Deviations section": the generator follows the prompt's list, so a paraphrase that drops the flags overrides the handoff template and leaves the documentation step to infer them (origin: go-live gl-2.5-1; phase-2.5-review Section 3 Rec 3)
- Instructions to write the process reflection to `handoffs/process-reflection-generator.md`

The prompt must be self-contained: it cannot rely on context the executing agent might not have. If it references other files, it must instruct the agent to read them at runtime.

**Predecessor Output section** — When the task has dependencies on completed tasks, include a "Predecessor Output" section in the generator prompt. This section is informed by the execution results you read during Context Loading (item 6) and the current code state (item 7). It should contain:

- What each dependency actually produced — summarise from the generator-result handoffs, focusing on files created/modified and the API surface exposed
- Deviations from plan — if a predecessor deviated from the plan (different method names, different file structure, changed approach), state the deviation explicitly so the generator works with reality
- Current file state references — list the actual file paths and key identifiers (class names, function signatures, exports) the generator will interact with, verified against the current code. Use `file:line` references where helpful.
- A clear instruction: "Read the current state of these files before making changes — do not assume original contents."

This section replaces the previous approach of hardcoding plan assumptions into the prompt. The generator should work with what predecessors *actually built*, not what the plan *predicted* they would build. For Phase 1 tasks with no dependencies, this section is omitted.

Reference the handoff templates from `.context/praxis/templates/handoff/` for the output format section. Always include the instruction:

> After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

**Path-reference verification (preflight)** — After authoring the generator prompt, extract every file-path reference in the prompt's "Step 1" / reading-list / context-files section (typically references like `src/components/foo/Bar.tsx`, `tests/e2e/fixtures/views/blocks/baz.blade.php`, `app/Http/Controllers/Quux.php`). For each path, run `git ls-files | rg -F '<path>'` (or `ls <path>` for unversioned files) to confirm the file exists at that exact location. Path-drift between the prompt's stated reference and the actual file location is a recurring friction shape — the file may have moved under a refactor (e.g., `src/components/FieldRenderer.tsx` → `src/components/fields/FieldRenderer.tsx`) or under a fixture-tree extraction (e.g., `site/web/app/themes/sage/resources/views/blocks/foo.blade.php` → `tests/e2e/fixtures/views/blocks/foo.blade.php`). A stale path-reference forces the generator into a `Bash find` discovery loop at runtime, consuming iteration budget on a friction that was preventable at authoring time. The verification is a one-shot grep per path; the alternative is minutes-per-stale-path of generator discovery cycles. Origin: field-type-coverage-audit Phase 8 review M2 (two stale paths in ftc-8-2 prompt forced two distinct discovery loops).

**Spec completion task (`{spec-prefix}-final`).** Its generator prompt must also set the Status cell of every row in `spec.md`'s Implementation Phases table to `complete` or `superseded (<successor>)`, alongside the `active.yaml` → `completed.yaml` move, and its evaluator checks that no row still reads `pending`. Origin: plugin-directory-submission pds-review-full Section 3 Rec 5 (see `create-tasks` § Spec Completion Admin Task).

### Step 3b — Craft the Evaluator Prompt (standard tasks only)

Skip this step for review tasks. For standard tasks, write `evaluator/prompt.md`, adapting `.context/praxis/templates/evaluator/prompt.md` to match what this task actually needs evaluated. The template is a structural starting point, not a verbatim copy.

Adaptation decisions to make for each task:

**Mechanical checks** — The template lists four standard checks (type-check, lint, test, build). Only include checks that exist for this task's technology stack. Check `.context/praxis/config/commands.json` to see what commands are available and cross-reference against the task's `validations` array. For a PHP-only task, strip TypeScript checks and keep `php-test`. For a TypeScript-only task, strip `php-test` and keep the relevant TS checks. Name the specific command from commands.json so the evaluator agent knows exactly what to run.

**Browser testing** — Include the browser testing phase only if `browser` is in the task's `validations` array. If not, remove the entire browser testing section rather than leaving it with a "skip if not applicable" conditional.

**Qualitative review** — Tune the review criteria toward the task's domain. A PHP file I/O class needs review for path validation thoroughness, namespace conventions, and round-trip fidelity. A React component needs review for hook patterns, prop interfaces, and import conventions. Don't include review criteria for technologies the task doesn't touch.

**Structure to preserve** — Keep the working directory instructions, verdict rules, error capture requirements (verbatim output, never summarize), the "what you do NOT do" boundaries, process reflection instructions, and output format reference. These are universal regardless of task type.

**Substitute `{working-directory}` with the literal absolute path.** The evaluator template uses `{working-directory}` as a placeholder in its "cd {working-directory} && ..." example lines. Do NOT leave the placeholder in the authored `evaluator/prompt.md`. At task-creation time, substitute it with the literal absolute working-directory path the task will run against (e.g., `/data/projects/wp-component-editor/` or the worktree path if the pipeline runs in a worktree). When agents read a literal path they comply by muscle memory; when they read an unsubstituted `{working-directory}` token they either leave it unsubstituted at runtime (a silent-omission failure the prompt rule is supposed to catch) or substitute mentally and silently drop the `cd` prefix when their cwd happens to match. Literal substitution is what makes the prompt rule auditable — the evaluator's own process-reflection cannot flag "I omitted the cd prefix" if the prompt never named a concrete path to compare against. Apply the same substitution in the generator and documentation prompts if they reference `{working-directory}`.

**Secret checks** — When the task must prove a secret did not ship or leak, author the check as `evaluator/prompt.md` § Bespoke Executable Phase "Secret checks" prescribes: the release checker's in-process exact-value rule through its npm script, a shape sweep with a positive control, and a maker-run block at a `type: human` gate for files the checker does not scan. Never write an agent-shell `.env` extraction into a generator, evaluator or verifier prompt, and never in one Bash call with other checks (lesson `secret-value-checks-run-in-process`; go-live gl-2-review Section 3 Rec 4).

**Name a human predecessor's generated identifiers by reference** — When a prompt is authored before a human-executed predecessor runs (a dashboard setup, a product creation), name every identifier that predecessor will generate by reference, never by a research example: "the helper function recorded in gl-2-1's setup-result", not `sek_pro_fs`. The dashboard generated `sekp_fs`, and the research example cost gl-2-2 D1 and gl-2-4 D1 (go-live gl-2-review Section 3 Rec 6(b)). The same applies to Step 3a's generator prompt.

**Starting template** — Apply the single evaluator-selection rule in `composition-diagram.md` § Evaluator Templates (the `evaluator/php-evaluator.md` selection guidance, also used by `review/review-fix.md`): `evaluator/php-evaluator.md` when the validations contain a PHP gate (`php-test`, `check-pot`, `plugin-check`) and none of `type-check`, `lint` or `build`; `evaluator/prompt-markdown-only.md` for an empty array on a markdown/YAML-only deliverable (below); `evaluator/prompt.md` otherwise. Record the choice in the manifest; a deliberate departure is a named customisation with its reason (origin: pds-review-full Section 3 Rec 7).

**Markdown-only deliverables** — If the task's `validations` array is empty because the deliverable is markdown or YAML only, use `.context/praxis/templates/evaluator/prompt-markdown-only.md` as the adaptation starting point rather than the standard `evaluator/prompt.md`. The markdown-only variant drops Phase 1 (Mechanical Checks) entirely and makes Structural Verification, Pattern-Parity, Portability Grep, and Qualitative Review first-class phases. Note the variant choice in the task's `manifest.yaml` under `customisations`. When the deliverable is a runbook chapter (an `operations/` handbook chapter of lettered blocks run against real accounts, repos or hosts), the variant's Phase Rb (Runbook-Chapter Checks) is the shell-block procedure: cite it in the evaluator prompt and add only task-specific checks, rather than re-authoring a bespoke runbook phase (go-live gl-5-review Section 3 Rec 1).

### Step 3r — Craft the Review Prompts (review tasks only)

Skip this step for standard tasks. For review tasks, author three prompts under `review/`, each adapted from its corresponding template in `.context/praxis/templates/review/`.

**`review/prompt.md`** — adapt `.context/praxis/templates/review/phase-review.md` for a single-phase review, or `.context/praxis/templates/review/full-spec-review.md` for a holistic full-spec review. The adaptation should inject this specific phase's focus areas: what to prioritise reviewing, which assumptions from the spec to validate, which cross-cutting concerns apply. The review prompt is long — it embeds the review methodology, not just phase-specific hints — so start from the template and add phase-specific sections, do not write from scratch.

**The Output Format section is the structural contract — it is not phase-specific scaffolding to overwrite.** The base template prescribes three equally prominent sections (Section 1: Code Findings, Section 2: Lesson Recommendations, Section 3: Template Catalogue Recommendations), each with its own subsections, followed by the Recommendation. The downstream `human-decision.md` is built around these three sections — it presents three sequential decision gates, one per section, so a review report missing Section 2 or Section 3 leaves Decisions 2 and 3 with nothing to populate, and the human-decision step silently reduces to a single code-findings vote.

When you adapt `review/prompt.md`'s Output Format:

- **Preserve the three-section spine verbatim**: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`. The headings, the order, and the equal-prominence framing must all carry through. Do not collapse them into a flat numbered list of "things the report must include" — that framing erases the spine even when the same content is technically requested.
- **Phase-specific output requirements layer on top of the spine, never under it.** A phase-specific finding category (e.g., "Cross-Plugin Contract Coverage table", "Build-Artefact Verification pass/fail", "Capability Audit") is either a **subsection within Section 1** (if it produces code-level findings), routed to **Section 2 or 3** (if it is lesson- or catalogue-flavored), or rendered as a phase-specific **appendix after Section 3 and before the Recommendation** under a single `## Phase {N}-Specific Analyses` heading. Phase 4's review prompt is the canonical worked example of the appendix pattern — read it before writing a new one.
- **Empty subsections still keep their headings.** "No new lessons recommended" is a valid Section 2 outcome, but Section 2 must still appear in the report. The reviewer does not get to omit a section because there's nothing to put in it.
- **Do not list the section requirements in a way that flattens them.** A bulleted "the report must include … Section 1, Section 2, Section 3" is fine. A numbered "1. Executive Summary 2. Findings by Severity 3. Lesson Application Audit 4. {phase-specific item} …" pattern is the failure mode — it presents the three sections as peers of phase-specific items, and the reviewer routes everything into a single severity-categorised findings block.

If you find yourself writing phase-specific Output Format guidance that re-states what the base template already says (severity categories, finding numbering, recommendation values), stop and delete it — the base template is loaded into the reviewer's context via the "adapts {template}" reference and re-stating it competes with it. The phase prompt's job is to add the phase's specific focus areas (what assumptions to validate, what cross-cutting concerns apply), not to re-author the report shape.

**Coordination notes in review scaffolds come from the register, not the plan.** When `review/prompt.md` or the review's `documentation/prompt.md` lists the coordination notes the review should disposition or re-carry, list the notes that are **actually in the register when you author the scaffold**. Run `rg -n 'COORDINATION-NOTE \((open|closed)' {spec_path}/progress {spec_path}/spec.md` and copy what it finds. Do not list notes the project plan *expected* the phase to produce. A plan-expected note that never materialised becomes a phantom the review and documentation steps must explain away. Keep the phrasing state-robust ("record each note's disposition as found"; see `phase-review.md` § "Never hard-code an expected note *state* in a scaffold"). Origin: plugin-directory-submission pds-1-review. Its documentation prompt named a `[pds-1-1 → pds-6-1]` note that pds-1-1 never created, because no baseline row was dispositioned `defer:pds-6-1` (pds-1-review Section 3 Rec 6).

**Secret checks and generated identifiers in review prompts.** A review prompt that checks for a leaked secret follows `evaluator/prompt.md` § Bespoke Executable Phase "Secret checks": the in-process checker rule plus a shape sweep in the review, and the exact-value sweep over the repo as a maker-run block at the review's `human-decision` gate, never an agent-shell `.env` read (lesson `secret-value-checks-run-in-process`). Name identifiers a human-executed predecessor generated by record ("the helper in gl-2-1's setup-result"), as Step 3b says (go-live gl-2-review Section 3 Recs 4 and 6).

**`review/human-decision.md`** — adapt `.context/praxis/templates/review/human-decision.md`. This is the script the orchestrator reads when it runs the human-decision step in the main conversation thread (not a subagent). The template has three decision gates (code findings, lessons, template catalogue) with placeholders for the orchestrator to fill in from the review report. Adapt the wording for the phase's scale if needed, but keep the three-gate structure intact.

**`review/review-fix.md`** — adapt `.context/praxis/templates/review/review-fix.md`. This is the prompt the review-fix subagent reads when remediating approved findings. The template describes how to parse the review report, present findings, accept scoping decisions, and execute remediation. Adaptation is usually minimal — the template is already generic.

None of these three prompts go into `generator/`, `evaluator/`, or `documentation/`. Review tasks have a `review/` subdirectory and a `documentation/` subdirectory only. The `generator/` and `evaluator/` folders do not exist for review tasks.

### Step 3c — Craft the Documentation Prompt

Write `documentation/prompt.md` for the task, starting from the appropriate documentation template variant:

- `.context/praxis/templates/documentation/standard.md` — for **every implementation task** (standard, evaluator-first and human-gate pipelines). Do not pre-select `deviation.md`: whether a deviation happened is known only after the generator runs. `standard.md` opens with a runtime switch: the documentation agent reads the generator handoff's Deviations section and, when it lists any deviation, follows `.context/praxis/templates/documentation/deviation.md` in full. Keep that switch paragraph in the adapted prompt, and keep the path to `deviation.md` literal. Origin: plugin-directory-submission pds-review-full Section 3 Rec 7 (authoring-time choices were wrong in both directions: `deviation.md` with no deviations at pds-3-1, 3-2 and 4-2; `standard.md` where deviations occurred at pds-4.5-2, 4.5-3 and 5-1).
- `.context/praxis/templates/documentation/review.md` — for **review tasks**. This variant adapts the documentation flow to the review pipeline's different shape: its inputs are the review, human-decision, and (optional) review-fix handoffs rather than a generator/evaluator pair. Use this whenever the task is a phase review or full-spec review.

For review tasks, use `review.md`. Do NOT try to reuse `standard.md` or `deviation.md` for review tasks — the context fields the documentation step expects (`review_handoff`, `human_decision_handoff`, `review_fix_handoff`, `task_status_intent`) do not exist in the standard template's context contract.

Adapt the chosen variant if needed. The documentation templates are closer to universal than the evaluator (most of the work is status tracking and progress recording), but if the task has unusual documentation needs — for example, a task that affects diagrams will need the diagram evaluation section, while a task with no diagrams can have that section stripped. A review task whose review-fix touched architectural code should keep the diagram evaluation section so the documentation step can flag outdated diagrams after remediation.

**Runbook tasks (the gate-only runbook plus read-only verifier variant, `templates/base/human-gate-pipeline.yaml` rule (i)).** The documentation prompt never fixes its `operations/` edit boundary in advance: it keeps `standard.md` Step 3f, so the step applies every `## Chapter corrections` line and every `D{n}` to the chapter the line names, and a prompt that says "make exactly these edits, then nothing else" must add "and every `D{n}` and correction the runbook-result records". Origin: go-live phase-6-review Section 3 Rec 2 (gl-6-1's exact edit list excluded D2, M3; gl-6-2's and gl-6-5's fixed chapter lists left `site-deploys.md` and `data-retention.md` corrections unapplied, M1 and M4).

Note the template variant chosen (`standard` or `review`) and any adaptations in the `manifest.yaml`.

### Step 4 — Determine Validations Array

Assess what checks are relevant based on what the task actually touches:

- `type-check` — any task modifying `.ts` or `.tsx` files
- `lint` — any task modifying TypeScript source (check `.context/praxis/config/commands.json` to confirm a lint command exists)
- `test` — any task with business logic or React components that have unit tests
- `build` — any task where the build output matters (e.g., plugin packaging)
- `browser` — any task with user-facing UI flows that must be verified visually
- **A spec-level completeness gate joins every task that edits text in its domain.** A gate that a spec acceptance criterion quantifies (for example a zero-hit sweep such as public-source-launch's `check-prefix`, "the rename sweep returns zero hits outside the allowlist") goes into the validations of every task that edits text in the gate's domain (a plugin readme, docs, any shipped prose, a runbook the gate reads), until the spec closes, even when the task's own subject is something else. Origin: public-source-launch psl-3-review H2 and Section 3 Rec 4: psl-3-5 wrote the 1.0.1 changelog naming the pre-rename calls on purpose, no later Phase 3 task listed `check-prefix`, and acceptance criterion 3 read UNMET at HEAD until the phase review ran the gate.

For praxis infrastructure tasks (skills, templates, reference docs under `.claude/`): validations are typically empty (`[]`) since markdown/YAML changes have no automated test coverage.

Check `.context/praxis/config/commands.json` to confirm each command is present before including it in the array. Do not assume a command exists.

Write the determined validations array into the task's index entry in `<spec-path>/tasks/index.yaml`.

### Step 5 — Write Static Context Files

If the task needs specific context that the executing agent cannot infer from the prompt text alone, place static context files in the task folder:

- Architecture notes explaining the current state of relevant code
- Pattern examples showing conventions the agent should follow
- Related code references the agent should read

Reference these files in the task folder `index.yaml` under the generator step's `context` array.

Only create context files that carry genuine signal. Do not create context files that merely restate what the prompt already says, or that the agent could discover by reading the referenced code directly.

### Step 6 — Produce Task Creation Result Handoff

Write `<spec-path>/tasks/<task-id>/handoffs/task-creation-result.md` following `.context/praxis/templates/handoff/task-creation-result.md`. Include:

- Task overview (ID, title, phase, what it accomplishes in context)
- Template catalogue patterns referenced (which patterns, how adapted/combined/departed)
- Validations rationale (each validation included, why, whether config was confirmed)
- Prompt design choices (what the prompt is optimised for, why each context file was chosen)
- Concerns and risks (scope, missing predecessors, thin validation coverage)

## Phase Review and Human Decision Gate

After all tasks in the target phase have been authored, run a subagent review before presenting the phase summary.

### Step R1 — Spawn Review Subagent

Spawn a single first-level subagent via the Task tool (`subagent_type: "Explore"`) to review all authored prompts for the phase. Do not create an intermediary orchestrator; spawn the review agent directly.

The review agent's prompt must instruct it to:

1. Read every prompt file created for the phase. For standard tasks: `generator/prompt.md`, `evaluator/prompt.md`, `documentation/prompt.md` (all three per task). For review tasks: `review/prompt.md`, `review/human-decision.md`, `review/review-fix.md`, `documentation/prompt.md` (all four). Do not skip the review-task prompts — they are part of the phase and have their own structural contracts.
2. Read `<spec-path>/spec.md` for the spec's acceptance criteria and requirements
3. Read `<spec-path>/project-plan.md` for the plan's task descriptions and phase intentions
4. Read `.context/praxis/templates/composition-diagram.md` for the available template catalogue patterns
5. Read the source templates to compare against the adapted versions: `.context/praxis/templates/evaluator/prompt.md`, `.context/praxis/templates/documentation/standard.md`, `.context/praxis/templates/documentation/deviation.md`, and — for any review tasks in the phase — `.context/praxis/templates/review/phase-review.md` (or `full-spec-review.md`), `.context/praxis/templates/review/human-decision.md`, `.context/praxis/templates/review/review-fix.md`, and `.context/praxis/templates/documentation/review.md`
6. Read `.context/praxis/lessons/index.yaml` for lesson summaries, then read detail files for any lessons prescribed in the phase's tasks (from the `lessons` array in each task's index entry)
7. **Run a live-tree fact check (round 1, and every later round for changed hunks).** Extract every concrete fact the prompts assert: file paths, line references, counts (tests, annotations, rows, files), identifiers, command lines and flags, expected exit codes, tool behaviours ("`make plugin-check` returns 1 on findings", "`rg -L` lists files without a match"), and **behaviour premises**: any user-visible behaviour a prompt asks the generator or evaluator to confirm or reproduce (a toast, a notice, a redirect, a tab). A behaviour-premise row's check traces it in HEAD's source (`rg -n '<toast|notice text>' <module>`); a premise absent from HEAD is `FALSE`, and the fix restates the observable outcome the code does produce (lesson `spec-assumption-verification`, behaviour-premise sub-pattern; origin: public-source-launch phase-1-review Section 3 Rec 2, where "the orphan toast" travelled from the plan into four prompts and cost psl-1-4 D2 and psl-1-6 D1). A `commands.json` key path written inline where a value belongs (`wordpress.premium.domain`) is resolved to its value in the prompt; a key path in a value's place is a `FALSE` row (the psl-1-2 evaluator took that key path as a literal hostname, curl 000). Check each one against the live tree with read-only commands only (`git ls-files | rg -F '<path>'`, `rg -n`, `rg -c`, reading the Makefile or script, a tool's `--help`). Record the result as a table, one row per fact: `| Task | Prompt file:line | Asserted fact | Check (command) | Result |`, where Result is `TRUE`, `FALSE (actual: …)` or `UNVERIFIABLE (needs a state-changing run)`. Two kinds of row are never `TRUE` from the tree, however faithfully the text checks out, because the tree is the wrong ground truth for them: a fact about **deployed output** proven on local build output (`dist/`) is `UNVERIFIABLE (host rewrites deployed output; probe the live page once deployed)`, and a fact about the **state of an account or plan**, read from a chapter or the research, is `UNVERIFIABLE (account state; the runbook preflight reads it from the maker first)`. The prompt then carries the runtime probe for each: a check run once against the live page before the chapter records its expected output, and a preflight question the maker answers from the account before any step relies on the fact. Origin: go-live phase-6-review Section 3 Rec 3 (round 1 row 70 proved the Block G form needles on local `dist/`, and gl-6-5 D1 then exited 1 on Netlify's rewritten live tag; row 31 marked the credit rules `TRUE` as chapter text, and gl-6-2 found the account on a legacy plan without credits). Every `FALSE` row is a High finding. Every `UNVERIFIABLE` row is named for the generator to confirm at runtime. The table includes every **negative** tool-behaviour claim a prompt makes ("once pinned, X no longer reads Y", "Z cannot be watched", "the scanner ignores W"), not only the positive facts, and each such row names a probe command that would fail if the claim were false (a `git status --porcelain -- '<pathspec>'` read, or a build with a run-time-invented probe). A probe that needs a state-changing run makes the row `UNVERIFIABLE`, and the prompt must then tell the generator to run that probe before relying on the claim. Negative claims silently shrink the generator's and the reviewer's search space: pds-998-1's prompt asserted "once the scan is pinned Tailwind no longer depends on [`.ignore`]" and its generator judged absent config files "not watchable"; neither was in round 1's table and both were false (plugin-directory-submission pds-998-review M1 and L1, Section 3 Rec 4). Structure-only review missed facts that were wrong against the live tree (a non-existent readme path at pds-4-3, 46 versus 58 annotations at pds-5-2), so the table is mandatory, not optional. **A fix the review proposes is itself a fact.** Before writing a path, a tool behaviour or a directory into a finding's fix text, probe it read-only and add it to the table; if it needs a state-changing run, mark it `UNVERIFIABLE` in the fix text itself and name the runtime check the generator must run before relying on it. A later round re-checks the fix text it accepted, not only the prompt hunks that changed. Origin: go-live gl-2-4 task creation, where round 1's H4(c) proposed `wp-content/upgrade/` as the ZIP staging path without a probe, round 2 marked it UNVERIFIABLE only for the directory's existence, and at execution WP_Upgrader emptied that directory (gl-2-4 D2; gl-2-review Section 3 Rec 6(a)). **Two more rows are mandatory.** (i) Every command a prompt says will exit 0 from a clean clone (plain `npm ci`, a clean build, a test run in a fresh checkout) gets a row probed in a scratch clone of HEAD (`git clone` of the repo into a `mktemp -d` directory, then the command itself run there, never in the live tree), with the exit code recorded; a probe the reviewer cannot run is `UNVERIFIABLE`, and the prompt carries it as the generator's first step. (ii) Every inventory "not found" claim that narrows a gate's input (a value list a privacy scan reads, an exclusion list, a scan-root list) gets a row re-run with `rg --hidden -uu` and a planted positive control in a hidden path; the inventory's own statement is never the check. Origin: public-source-launch psl-4-review Section 3 Rec 4. psl-4-1's prompt asserted that plain `npm ci` exits 0 in a clean clone, round 1's 102 facts had no such row, and the generator met a pre-existing `ERESOLVE` at Step 5.7 (fixed by psl-4-1a). psl-4-2's row 67 marked the privacy value list "UNVERIFIABLE (maker pre-requisite)" with no shape probe, and the list rested on export inventory §8's "not found" for the maker's webmail address, which then shipped in 9 files of the first public source snapshot (psl-4-review C1).
8. **Check a committed generated artefact's freshness read-only; never mark it UNVERIFIABLE.** A fact that a committed generated artefact is fresh, or will be "unchanged after build" or "unchanged after `npm run test`", looks as if it needs a build, but it is checkable read-only. Compare the artefact's last commit (`git -C <repo> log -1 --format='%h %ci' -- <artefact>`) with its inputs' last commits (`git log -1 --format='%h %ci' -- <input paths>`, run in each repo that holds inputs), and read the generator's freshness guard (an mtime comparison or a content check). If any input commit is newer than the artefact's, the artefact is stale, and a build behind an mtime guard may leave the tree clean anyway. Record the row as `TRUE` or `FALSE (actual: …)`, with both commit lines and the guard type, never `UNVERIFIABLE`. Origin: go-live phase-3-review Section 3 Rec 7. Round 1 of the Phase 3 task creation marked R33 "The kit ZIP is unchanged after `npm run test`" UNVERIFIABLE ("needs a build"); the kit theme inputs had three monorepo commits after the ZIP's last marketing-site commit, which would have surfaced gl-3-1 D1 (the stale ZIP, phase-3-review M1) before dispatch.
9. **Check that every dev site a prompt browses is browsable as written.** For each prompt that sends an agent to a dev site (an agent-browser step, a `curl` of a dev URL, a login flow), add one fact row per site: "the dev site is browsable as written". Check it read-only: `curl -sS -o /dev/null -w '%{http_code}\n' '<url>'` (TLS verified), then, if that fails, `curl -k` to tell a certificate problem apart from a down site, and `echo | openssl s_client -connect <host>:443 -servername <host> 2>/dev/null | openssl x509 -noout -enddate` for the certificate's expiry. Record `TRUE`, or `FALSE (actual: …)` with the failure (an expired certificate, a refused connection, a redirect to an unexpected path). A FALSE row is a High finding: fix the prompt to carry the workaround (for an expired certificate, `agent-browser close`, then launch with `--ignore-https-errors`, per `config/commands.json` → `browser-testing.dev-site-tls`) or route the site repair to the human. Origin: go-live phase-4-review Section 3 Rec 9. Round 1 of the Phase 4 task creation checked 115 facts but not this one; the free dev site's certificate had expired, and gl-4-5's generator and evaluator and gl-4-6's generator each lost a loop on it.
10. Produce a structured review document with these sections. **Number every finding with a severity prefix** (`H1`, `M1`, `L1`: High = the generator would build the wrong thing or a gate would pass wrongly; Medium = likely friction or an avoidable iteration; Low = wording or polish), so later rounds can track each finding by id:

**Live-tree fact table** — The table from item 7, with a one-line count (`N facts checked: T true, F false, U unverifiable`).

**Requirement coverage** — Does each task's prompt set (generator, evaluator, documentation) address its requirements as described in the plan? Call out specific gaps or misalignments.

**Template catalogue usage** — Are catalogue patterns used appropriately — adapted with reasoning, not blindly copied? Note any prompts that copy a template verbatim without task-specific guidance, and any prompts that depart without justification. This applies to all three prompt types, not just the generator.

**Evaluator adaptation quality** — For each task's evaluator prompt, verify that the mechanical checks match the task's technology stack and validations array. Flag evaluator prompts that include checks for technologies the task doesn't touch (e.g., TypeScript lint for a PHP-only task), or that omit checks the task needs. Verify the qualitative review section is tuned to the task's domain.

**Validations correctness** — Is each task's validations array appropriate for what the task actually touches? Flag empty arrays for tasks that modify source code, and flag populated arrays for pure markdown/YAML tasks.

**Lesson alignment** — For each task with prescribed lessons (non-empty `lessons` array), verify that the generator prompt embeds the lesson's guidance in a way the executing agent will naturally follow. Flag any prompts that ignore a prescribed lesson or copy it verbatim without task-specific adaptation.

**Review prompt structural integrity** — For any review tasks in the phase (task IDs ending in `-review`), inspect the `review/prompt.md`'s Output Format section. The base template (`templates/review/phase-review.md` or `full-spec-review.md`) prescribes a three-section spine: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`. The downstream `human-decision.md` is built around these three sections — each drives one of three sequential decision gates.

   Flag a review prompt as a structural failure (high severity) if any of these patterns appear in its Output Format section:
   - The three section headings are missing, renamed, or reordered.
   - The Output Format presents requirements as a flat numbered list (e.g., "1. Executive Summary 2. Findings by Severity 3. Lesson Application Audit 4. Phase-Specific Item …") that puts the three sections as peers of phase-specific items. This pattern erases the spine even when individual section content is technically requested.
   - Phase-specific findings categories (e.g., "Cross-Plugin Contract Coverage", "Build-Artefact Verification", "Capability Audit") are listed as top-level peers of the three sections rather than as Section 1 subsections, Section 2/3 routings, or appendices after Section 3.
   - Section 2 or Section 3 is missing entirely, or is folded into Section 1 as a subsection.

   When this dimension catches a malformed review prompt, the consequence is concrete: the review subagent at execution time will produce a report missing those sections, and the human-decision step will silently skip Decisions 2 and 3 because there's nothing to populate them with. Phase 4's review prompt is the canonical worked example of phase-specific dimensions correctly layered as appendices after Section 3 — point at it as the fix template.

**Context sufficiency** — Does each task folder contain the context the executing agent needs? Note any references to files or conventions that aren't explained or provided.

**Predecessor alignment** — For tasks with dependencies on completed tasks, verify that the generator prompt's "Predecessor Output" section reflects the actual output of those tasks (from generator-result handoffs), not just the plan's assumptions. Flag any prompts that reference files, functions, class names, or patterns that don't match the current codebase state. For Phase 1 tasks (no dependencies), this check is not applicable.

**Prompt quality concerns** — Are there prompts that are vague, ambiguous, or likely to produce inconsistent results? Note any prompts where the executing agent would have to guess at intent.

**Overall assessment** — A brief verdict: ready for execution, minor issues, or significant rework needed, plus the open finding count by severity.

11. **Mark a claim about a state that does not exist yet as `UNVERIFIABLE`, never `TRUE`.** A fact-table row (item 7) that asserts what a repo, page or API will answer after a step runs, before that step has run at review time, is `UNVERIFIABLE (future state; probe carried)`, with the probe that would check it named in the row, however consistent today's answer looks: today's probe reads the wrong state. The prompt then phrases the expectation state-robustly ("record the status as found"), never as a predicted value the agent must match. Origin: go-live gl-7 task creation round 1 row 18, which marked "Policy is 404 until the first push" `TRUE` because the repo did not exist yet and the probe saw a 404; gl-7-1's verifier then saw `200` on the empty repo and had to rule it "not a finding", and step 5's About-on-an-empty-repo assumption, not in the table at all, became gl-7-1 D1 (go-live phase-7-review Section 3 Rec 4; lesson `live-checks-read-served-bytes`).
12. **Test the load-bearing premise, not the token's existence.** For any environment-dependent step a prompt prescribes (a database name, a theme or config gate, a tool's side effects, a lock refresh), the fact row's check reads what the running system actually uses, not whether the named variable or file exists: `docker exec <php_cli> wp eval 'echo DB_NAME;'` rather than "`$MYSQL_DATABASE` is set"; the gate condition in source (`rg -n 'global.yaml' <plugin>/includes`) rather than "the page exists"; a dry run or `--dry-run` where the tool has one. A row whose answer genuinely needs the run is `UNVERIFIABLE`, and it may not become a stop rule in a prompt ("stop if anything but X changes") unless the prompt also says what the generator does when the premise fails (record a deviation with the observed state and continue, or stop and report). Origin: public-source-launch phase-2-review Section 3 Rec 3(a): round 1 fact 61 marked `$MYSQL_DATABASE` `TRUE` because the variable exists, but the sites read `DB_NAME=*_showcase`, and psl-2-4 dumped the wrong databases (D1); the premium `global.yaml` theme gate entered no fact table, and psl-2-2 D1, psl-2-4's evaluator 403 and psl-2-5's three probes followed; round 4 fact 21 ("only the `content-hash` line changes", honestly "needs the run") went into psl-2-5's prompt as a stop rule, and D2 followed.
13. **Give every fix text the review proposes its own fact row, marked `PROPOSED-PROBED` or `PROPOSED-UNPROBED`, at every severity.** This sharpens item 7's "a fix the review proposes is itself a fact": each finding's fix text, High, Medium and Low alike, (a command, a path, a replacement sentence, a count) is a row in the same table, probed in the same round, with Result `PROPOSED-PROBED (TRUE)`, `PROPOSED-PROBED (FALSE: …)` or `PROPOSED-UNPROBED (needs …)`. The orchestrator adopts `PROPOSED-UNPROBED` text only by writing it into the prompt with an explicit `UNPROBED:` flag naming the runtime check, and the next round's delta re-review (Step R3 item 4) probes or re-flags every such adoption. Origin: public-source-launch phase-2-review Section 3 Rec 3(b): the reviewer's own proposed text, adopted verbatim, regressed in each of rounds 2, 3 and 4 of the Phase 2 task creation (R2-H3, R2-H2, R3-H1, R4-H1). A Low's fix text gets its PROPOSED row too: an unprobed Low fix is the commonest source of a regression in the next round. Origin of the every-severity rule: public-source-launch psl-3-review Section 3 Rec 9; Phase 3 task-creation rounds 1 and 2 gave PROPOSED rows only to High and Medium fixes, and rounds 3 and 4 existed only because R2-L6 and R2-L7's fix texts were unprobed (R2-L7's "document-only trigger does not register" was false against jQuery 3.7.1 and became R3-H1; R2-L6 became R3-M1 and R3-M2).
14. **Record each nested repo's unpushed state for a deploy task.** For a task that deploys a nested site repo (`marketing-site`, `docs-site`), the fact table carries, per repo, `git -C <site> log --oneline origin/main..main` (the commits earlier tasks stacked locally) and `git -C <site> rev-list --count main..origin/main` (the behind count), together with the deploy range's page list. With stacked commits present, the prompt uses `operations/site-deploys.md` Block B step 2's already-committed fence, which is a chapter path and no longer a `D{n}`; with none, it uses the original fence. Origin: public-source-launch psl-5-review Section 3 Rec 6. psl-5-3's task creation found 3 + 4 unpushed commits from five earlier tasks with an ad hoc probe and wrote a pre-approved variant; the standing row keeps the next deploy task from planning a fence that commits nothing.

**Save every round's output.** The `Explore` agent cannot write files, so when it returns, save its review document verbatim to `handoffs/task-creation-review-<n>.md` (`<n>` = the round number, starting at 1) in every task folder the round reviewed. Each task's `handoffs/task-creation-result.md` cites the round files. A later round, the phase review and the full-spec review read these files; an unsaved round leaves no record of what was checked or fixed.

### Step R2 — Present Review to Human

After the review agent returns, present its findings to the human verbatim (or with minimal formatting cleanup). Then apply the **stop rule** to state a recommendation:

- **No High or Medium finding remains open** (new or carried from an earlier round) → recommend `APPROVE` and dispatch. Record each open Low as a reviewer note for the generator (a short `## Reviewer notes (Low)` list at the end of the affected task's generator prompt, citing the round file), not as another revision round, unless the human names specific Lows to fix.
- **Any High or Medium is open** → recommend `REQUEST_CHANGES` for those findings.
- **Lows-only round.** When the human asks for Lows fixed after a round already met the stop rule (no High or Medium open), apply the Low fixes, then run one delta round (Step R3) that re-checks only the edited hunks against the round-1 fact table: every fact an edited hunk asserts is looked up in that table, or fact-checked live and added to it when the table lacks it. Write `Lows-only round` as the first line of that round's `handoffs/task-creation-review-<n>.md`. A Low fix that introduces a High or Medium is reported against the edited hunk and fixed in place; it does not reopen the unchanged prompt text. Origin: go-live gl-review-full Section 3 Rec 3: in Phases 6 and 7 the maker's Low fixes after an APPROVE introduced a new High (gl-6 R3-H1) or Mediums (gl-7 r3, r4) and cost two extra rounds each, while Phases 3 and 8 ran a bounded Lows-only round after APPROVE.

The human's decision is still the gate; the stop rule sets the recommendation. Then present the decision gate:

```
Phase [N] review (round [n]) complete: [H] High, [M] Medium, [L] Low open. Recommendation: [APPROVE | REQUEST_CHANGES].

- APPROVE — Prompts are ready. Proceed to work-next. Open Lows go to the generator as reviewer notes.
- REQUEST_CHANGES — Specify which issues to fix (default: the open High and Medium findings). I'll apply targeted changes and run a delta re-review.
- REDO — Rewrite the phase's tasks from scratch.
```

Wait for the human's response before doing anything else.

Origin: plugin-directory-submission pds-review-full Section 3 Rec 1. The create-next-tasks rounds grew across that spec (2, then 5, 3, 7, 7, 10 and 7). Rounds 1–2 caught real defects; later rounds mostly revised earlier rounds' own additions or hardened routes that never fired, and pds-review-full's revision 4 ("fix all Lows" after an APPROVE) introduced the pathspec regression that revision 5 fixed.

### Step R3 — Fix Loop (REQUEST_CHANGES)

On `REQUEST_CHANGES`, read the human's feedback carefully. Identify which tasks and which specific aspects need fixing. Apply targeted edits to only the specified tasks — do not rewrite tasks that were not called out.

Before editing, copy the phase's prompt files to the session scratchpad as the round's snapshot. After editing, `diff -ru <snapshot> <task folders>` gives the changed hunks for the delta re-review.

After editing prompt files, also update each affected task's `handoffs/task-creation-result.md` to reflect the revised prompt design choices. The task-creation-result must stay in sync with the actual authored content.

After fixes are complete, re-spawn the review subagent for a **delta re-review** (round 2 onward), not a fresh full review. Its prompt carries the Step R1 reading list plus:

1. The previous round's file (`handoffs/task-creation-review-<n-1>.md`) and the changed hunks from the snapshot diff.
2. **Prior-finding verification:** list every finding from the previous round by id with a status: `RESOLVED` (fixed in the changed hunks), `UNRESOLVED` (no fix attempted, for example a Low the human did not name) or `REGRESSED` (the fix introduced a new problem).
3. **Review only the changed hunks:** run the live-tree fact check (Step R1 item 7) on every fact a changed hunk asserts, and raise new findings only against changed hunks. Do not re-review unchanged prompt text; it was reviewed in an earlier round.
4. **Re-probe adopted fix text:** list every hunk that adopted a previous round's fix text, with its `PROPOSED-PROBED` / `PROPOSED-UNPROBED` mark (Step R1 item 13). Probe each `PROPOSED-UNPROBED` adoption read-only now, or confirm the prompt carries its `UNPROBED:` flag and runtime check; an unflagged unprobed adoption is a Medium finding. Apply items 12 and 13 to this round's own proposed fixes too.

Save the delta round's output to `handoffs/task-creation-review-<n>.md` as in Step R1, then present it under Step R2's stop rule. This loop repeats until the human responds with `APPROVE` or `REDO`.

### Step R4 — Redo (REDO)

On `REDO`, discard all authored files for the phase (they can be overwritten). Return to the beginning of the Core Flow and re-author all tasks in the phase from scratch. Treat this as a fresh authoring pass, not a patch. This includes writing fresh `handoffs/task-creation-result.md` files for each task, since the prior versions no longer reflect the authored content.

After the redo pass completes, run the review subagent again from Step R1 (a full round with a fresh fact table, not a delta; continue the round numbering so the earlier round files are kept, and name the REDO in each task-creation-result).

### Step R5 — Approve

On `APPROVE`, present the end-of-phase summary and ask if the human wants to continue.

## Conversational Interaction

This skill presents choices to the human as it works. Before writing each task's files, show the proposed structure (Step 2 above). After writing, confirm and show a brief summary of what was created.

After the phase review and human approval, present the end-of-phase summary:

```
Phase [N] complete. Approved.
Tasks authored: [list]
Next: Phase [N] tasks are ready for work-next to execute.
```

Ask if the human wants to proceed to the next phase or pause.

## Template Catalogue Guidance

When deciding whether to create a new catalogue pattern vs adapt an existing one:

- If you find yourself writing similar prompt structures for 3+ tasks in this phase or across phases, propose a new catalogue pattern. Note it in the task-creation-result for each affected task.
- If an existing pattern needs significant modification for a task, note this in the task-creation-result — it may indicate the catalogue entry needs updating.
- New patterns identified during authoring should be flagged in the phase's last task-creation-result for the phase review to consider.

## Lessons to Apply

Read the lessons prescribed in each task's `lessons` array from the global tasks index. Internalize them before writing that task's prompt. Apply them by embedding the lesson's guidance into the prompt's instructions — not by copying the lesson verbatim, but by designing the prompt so the executing agent naturally avoids the pitfall the lesson describes.

Frequently relevant lessons for praxis infrastructure tasks:

- **yaml-frontmatter**: Ensure skill and agent files instruct the executing agent to write correct frontmatter. Skills require `name`, `description`. Agents require `name`, `description`, `tools`, `model`, `permissionMode`.
- **conversational-vs-autonomous**: Distinguish whether the skill being created should dialogue with the human (embed instructions in the skill) or work autonomously (spawn subagents). The prompt must make this distinction explicit.

## Output Files Per Task

### Standard task

For each standard task, these files are created:

- `<spec-path>/tasks/<task-id>/index.yaml` — task folder pipeline definition
- `<spec-path>/tasks/<task-id>/manifest.yaml` — template provenance record
- `<spec-path>/tasks/<task-id>/handoffs/index.yaml` — empty handoff registry
- `<spec-path>/tasks/<task-id>/generator/prompt.md` — generator agent instructions
- `<spec-path>/tasks/<task-id>/evaluator/prompt.md` — evaluator agent instructions
- `<spec-path>/tasks/<task-id>/documentation/prompt.md` — documentation agent instructions
- `<spec-path>/tasks/<task-id>/handoffs/task-creation-result.md` — authoring record
- `<spec-path>/tasks/<task-id>/handoffs/task-creation-review-<n>.md` — one per Step R1/R3 review round (saved verbatim by this skill)

Optional per standard task:
- `<spec-path>/tasks/<task-id>/generator/*.md` — static context files for the generator step
- `<spec-path>/tasks/<task-id>/evaluator/*.md` — static context files for the evaluator step

### Review task

For each review task, these files are created:

- `<spec-path>/tasks/<task-id>/index.yaml` — task folder pipeline definition (review-pipeline shape)
- `<spec-path>/tasks/<task-id>/manifest.yaml` — template provenance record
- `<spec-path>/tasks/<task-id>/handoffs/index.yaml` — empty handoff registry
- `<spec-path>/tasks/<task-id>/review/prompt.md` — review agent instructions (adapts `templates/review/phase-review.md` or `full-spec-review.md`)
- `<spec-path>/tasks/<task-id>/review/human-decision.md` — main-thread dialogue script (adapts `templates/review/human-decision.md`)
- `<spec-path>/tasks/<task-id>/review/review-fix.md` — review-fix agent instructions (adapts `templates/review/review-fix.md`)
- `<spec-path>/tasks/<task-id>/documentation/prompt.md` — documentation agent instructions (adapts `templates/documentation/review.md`)
- `<spec-path>/tasks/<task-id>/handoffs/task-creation-result.md` — authoring record
- `<spec-path>/tasks/<task-id>/handoffs/task-creation-review-<n>.md` — one per Step R1/R3 review round (saved verbatim by this skill)

Optional per review task:
- `<spec-path>/tasks/<task-id>/review/*.md` — static context files for the review step (e.g., a scoped file-list the reviewer should prioritise)

## What You Do NOT Do

You do not run tests, type-check, or lint. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not spawn sub-agents during task authoring. You are a conversational skill running in the main context. The one exception is the phase review subagent (Step R1): a single first-level `Explore` subagent spawned after all tasks in a phase are authored. No other subagents are spawned.

## Committing After Approval

After the human approves the phase (Step R5), commit all authored task folder content. Stage only the files created or modified by this skill — the task folders under `<spec-path>/tasks/` and the updated `<spec-path>/tasks/index.yaml`. Use this commit message format:

```
[ce]: chore - Create task folders for <spec-name> phase <N>

Authored pipeline step prompts, manifests, and handoff indexes for:
<list of task IDs>.

Co-Authored-By: <your model name> <noreply@anthropic.com>
```

The phrase "pipeline step prompts" is intentionally generic so it covers both standard tasks (generator, evaluator, documentation) and review tasks (review, human-decision, review-fix, documentation) without misrepresenting the shape of either.

Do not commit before the human approves. Do not commit if the human chose REDO (the files will be overwritten in the next pass).

## Communication Style

Read and follow `.frameworks/praxis/references/communication-style.md`.
