# Implementation Plan: Frameworks and Routes

**Spec**: `.claude/specs/frameworks-and-routes/spec.md`
**Created**: 2026-04-21
**Complexity**: 17hr total

## Approach

The migration is textually heavy but architecturally clean. Every file move is either a copy-with-path-rewrite or a fresh authoring operation, and the only runtime code in scope is a small amount of init route logic. The plan therefore treats each phase as a single coherent outcome rather than fine-grained subtasks, using sweep-table discipline in generator handoffs to make path-rewrite coverage auditable at evaluation time.

Phases 1 and 4 can in principle run in parallel (framework content copy versus init route authoring, both operating on `frameworks/praxis/` but in non-overlapping subdirectories). The plan sequences them anyway because the test rig for Phase 5 depends on a real `frameworks/praxis/` folder that Phase 1 built — running init in Phase 5 against an empty framework would be a less honest test.

We're keeping the spec's deliberate ordering where init is built and validated before the final context population (Phase 6). This inverts typical migration ordering but gives init a clean empty canvas to be tested against, and it matches the user's development loop of wiping and regenerating `context/praxis/` during iteration.

We're copying (not moving) from `.claude/` throughout. The pre-migration state remains fully functional at all times. A future spec or manual pass will clean up the duplicated content in `.claude/` once the new trees are validated. This is a deliberate deviation from the `refactors-replace` lesson, which normally says "remove the old path during a refactor" — it does not apply here because the user has explicitly scoped this spec to additive migration only.

### Alternatives Considered

**Moving (not copying) from `.claude/` during migration**: Rejected per spec. The user wants a pure-additive migration so `.claude/` content remains as a rollback target. This leaves duplicated content temporarily but eliminates the risk of breaking active workflows mid-spec.

**Splitting Phase 1 and Phase 2 into per-file-group subtasks**: Considered but rejected. Each phase has a single coherent outcome (framework tree exists / routes migrated), and the evaluator can reason about the phase as a whole using the grep-for-stale-paths sweep. Sub-splitting would add ceremony without improving validation fidelity.

**Building init first and deriving the framework tree from it**: Rejected. Init's job is to scaffold an empty context tree, not to author framework content. The framework tree has enough file-specific complexity (path rewrites across ~100 locations) that generating it from a script would be more brittle than copying and rewriting in place.

**Using slash-command-preserving skill-compatibility frontmatter to keep both invocation mechanisms during transition**: Rejected. The user confirmed skills disappear; the simpler design doesn't maintain a compatibility surface.

## Implementation Phases

### Phase 1: Framework tree

**Goal**: Build `frameworks/praxis/` with all framework-classified content copied from `.claude/` and internal path references rewritten.

**Complexity**: 4hr

**Dependencies**: None

**Tasks**:

1. **far-1-1**: Create `frameworks/praxis/` tree and copy all FRAMEWORK-classified content.
   - Files created (new directories): `frameworks/`, `frameworks/praxis/`, `frameworks/praxis/templates/`, `frameworks/praxis/templates/base/`, `frameworks/praxis/templates/generator/`, `frameworks/praxis/templates/evaluator/`, `frameworks/praxis/templates/documentation/`, `frameworks/praxis/templates/review/`, `frameworks/praxis/templates/handoff/`, `frameworks/praxis/references/`, `frameworks/praxis/docs/`, `frameworks/praxis/diagrams/`, `frameworks/praxis/scripts/`, `frameworks/praxis/routes/` (empty; populated by Phase 2).
   - Files copied from `.claude/templates/` (27 framework templates):
     - `base/standard-pipeline.yaml`, `base/review-pipeline.yaml`, `base/evaluator-first-pipeline.yaml`
     - `generator/general.md`, `generator/react-component.md`, `generator/refactor.md`, `generator/coordinated-fix.md`, `generator/audit-driven-coordinated-fix.md`, `generator/audit.md`, `generator/audit-procedure-template.md`, `generator/skill-implementation.md`, `generator/ui-authoring-audit.md` (exclude `add-field-type-yaml.md`, `test-values.md`, `browser-procedure.md` — those go to context in Phase 6)
     - `evaluator/prompt.md`, `evaluator/php-evaluator.md`
     - `documentation/standard.md`, `documentation/deviation.md`, `documentation/review.md`
     - `handoff/generator-result.md`, `handoff/evaluator-result.md`, `handoff/documentation-result.md`, `handoff/task-creation-result.md`, `handoff/process-reflection.md`
     - `review/phase-review.md`, `review/full-spec-review.md`, `review/review-fix.md`, `review/human-decision.md`
     - `composition-diagram.md`
   - Files copied from `.claude/references/` (4 files): `communication-style.md`, `manifest-schema.md`, `handoff-index-schema.md`, `task-folder-schema.md`
   - Files copied from `.claude/docs/` (4 files): `philosophy-guide.md`, `getting-started.md`, `troubleshooting.md`, `skills-reference.md`
   - Files copied from `.claude/diagrams/praxis/` (4 files): `task-execution-pipeline.md`, `orchestrator-control-flow.md`, `feedback-loop.md`, `template-composition-flow.md`
   - Files copied from `.claude/scripts/` (9 files): all `worktree-*.sh` scripts (setup, cleanup, cleanup-all, merge, registry, db, nginx, hosts, wp-setup)
   - Path rewrites applied to every copied file:
     - `.claude/lessons/` → `context/praxis/lessons/`
     - `.claude/templates/<framework-subpath>/` → `frameworks/praxis/templates/<framework-subpath>/` (applies to base/, generator/, evaluator/, documentation/, review/, handoff/, and composition-diagram.md)
     - `.claude/templates/<scaffold>` → `context/praxis/templates/<scaffold>` (applies to spec.md, project-plan.md, task.md, diagram.md, lesson-detail.md, session.md, lessons-index.yaml, tasks-index.yaml, progress-index.yaml)
     - `.claude/templates/browser-testing/` → `context/praxis/templates/browser-testing/`
     - `.claude/templates/generator/add-field-type-yaml.md` → `context/praxis/templates/generator/add-field-type-yaml.md`
     - `.claude/templates/generator/test-values.md` → `context/praxis/templates/generator/test-values.md`
     - `.claude/templates/generator/browser-procedure.md` → `context/praxis/templates/generator/browser-procedure.md`
     - `.claude/references/` → `frameworks/praxis/references/`
     - `.claude/docs/` → `frameworks/praxis/docs/`
     - `.claude/diagrams/praxis/` → `frameworks/praxis/diagrams/`
     - `.claude/diagrams/architecture/` → `context/praxis/diagrams/architecture/`
     - `.claude/diagrams/preview/` → `context/praxis/diagrams/preview/`
     - `.claude/scripts/` → `frameworks/praxis/scripts/`
     - `.claude/config/commands.json` → `context/praxis/config/commands.json`
     - `.claude/specs/` → `context/praxis/specs/` (for non-archive paths; archive paths stay as `.claude/specs/archive/`)
     - `.claude/context/research/` → `context/praxis/research/`
   - Do NOT rewrite `.claude/parallel-worktrees/`, `.claude/settings.local.json`, `.claude/CLAUDE.md` — these remain in `.claude/`.
   - Do NOT delete any file from `.claude/`.
   - Validation: Run `rg -l "\.claude/(lessons|templates|references|docs|scripts|config|specs|diagrams/praxis|diagrams/architecture|diagrams/preview|context/research|skills)" frameworks/praxis/` and expect zero results. Run `find frameworks/praxis -type f | wc -l` and expect ~48 files. Read a representative high-rewrite file (`frameworks/praxis/templates/review/review-fix.md`) to confirm rewrites applied correctly.
   - Generator template: `generator/general.md` — task is markdown/YAML/shell file copying with path-family find-and-replace, not React component work and not praxis infrastructure authoring (the content moved IS praxis infrastructure, but this task is moving it, not authoring it).
   - Evaluator template: `evaluator/prompt.md` — single evaluator template; skips type-check/lint/test/build since only markdown/YAML/shell moved, runs the path-sweep grep check as a qualitative review dimension.
   - Context files:
     - `.claude/specs/frameworks-and-routes/spec.md` — the spec driving the work
     - `.claude/templates/composition-diagram.md` — the source file with the highest density of template cross-references (30+); shows the rewrite pattern
     - `.claude/templates/review/review-fix.md` — second-highest-density source file (15+ refs); demonstrates multi-family rewrites
     - `.claude/templates/base/standard-pipeline.yaml` — a YAML file with `prompt:` path strings; different file shape from markdown

**Gotchas**:
- Shell scripts under `.claude/scripts/` contain shebangs and may reference `.claude/parallel-worktrees/` at runtime (via `$0` path resolution, or via hardcoded script paths); preserve those runtime references since `parallel-worktrees/` stays in `.claude/`. The grep sweep must not false-positive on internal script paths like `$(dirname "$0")/../parallel-worktrees/`.
- `composition-diagram.md` line 5 says "relative to `.claude/templates/`". Update this wording to reflect the new location: "relative to `frameworks/praxis/templates/`".
- Diagram frontmatter in `.claude/diagrams/praxis/*.md` references `spec: .claude/specs/praxis-v3.1` and similar; these are archived spec references and should rewrite to `.claude/specs/archive/praxis-v3.1` (archived specs stay in `.claude/`, not moving).

### Phase 2: Routes migration

**Goal**: Copy the 13 praxis skills from `.claude/skills/` to `frameworks/praxis/routes/` and rewrite the ~105 hardcoded path references.

**Complexity**: 4hr

**Dependencies**: Phase 1 (path-rewrite targets must exist so the evaluator sweep is meaningful)

**Tasks**:

1. **far-2-1**: Copy all 13 praxis skills into `frameworks/praxis/routes/` and apply path-family rewrites.
   - Directories created: one per route under `frameworks/praxis/routes/` — `create-spec/`, `create-plan/`, `create-tasks/`, `create-next-task/`, `work-next/`, `review-spec/`, `review-progress/`, `manage-progress/`, `manage-tasks/`, `compact-lessons/`, `mermaid-diagram/`, `generate-diagram/`, `pause/`
   - For each route directory, copy the full contents (SKILL.md plus any reference/ subdirectory — `mermaid-diagram/reference/` is the only one with extra content) from `.claude/skills/<name>/`.
   - Frontmatter is preserved as-is. Fields like `argument-hint`, `user-invocable`, `model`, `effort`, and `description` remain in place as documentation. They become inert but harmless once the file sits outside `.claude/skills/`.
   - Apply the same path-family rewrites listed in Phase 1 to every copied route file. Reference-density per route from the audit: create-next-task (26), work-next (18), create-tasks (13), create-spec (12), compact-lessons (12), create-plan (11), review-progress (5), mermaid-diagram (5), review-spec (3), generate-diagram (3), pause (2), manage-progress (1), manage-tasks (0).
   - Special handling for work-next: its references to `.claude/scripts/worktree-*.sh` rewrite to `frameworks/praxis/scripts/worktree-*.sh`. Its references to `.claude/parallel-worktrees/` stay unchanged (that directory stays in `.claude/`).
   - Special handling for mermaid-diagram and generate-diagram: references to `.claude/skills/mermaid-diagram/reference/` rewrite to `frameworks/praxis/routes/mermaid-diagram/reference/`.
   - Embed a sweep table in the generator handoff with one row per route, columns: route, refs-found, refs-rewritten, refs-deliberately-unchanged (for `.claude/parallel-worktrees/` and similar), evaluator-grep-expected-hits. This makes path-rewrite discipline auditable by structure.
   - Validation: Run `rg -l "\.claude/(lessons|templates|references|docs|scripts|config|specs|diagrams/praxis|diagrams/architecture|diagrams/preview|context/research|skills)" frameworks/praxis/routes/` and expect zero results. Run `rg "\.claude/parallel-worktrees" frameworks/praxis/routes/work-next/` and expect the preserved unchanged references. Count route directories: `ls frameworks/praxis/routes/ | wc -l` should be 13.
   - Generator template: `generator/coordinated-fix.md` — this is a multi-site rewrite task with pre-specified scope (13 routes, ~105 refs) that benefits from the sweep-table discipline the template embeds. Not `generator/refactor.md` because the old path is kept (no removal); not `generator/general.md` because the coordinated-fix template's sweep-table pattern is the right shape for this work.
   - Evaluator template: `evaluator/prompt.md` — grep-sweep is the primary mechanical check; skips runtime tests.
   - Context files:
     - `.claude/specs/frameworks-and-routes/spec.md`
     - `.claude/skills/create-next-task/SKILL.md` — highest-coupling route (26 refs); shows the variety of path families
     - `.claude/skills/work-next/SKILL.md` — the route with parallel-worktrees references that must be preserved; shows the selective-rewrite discipline
     - `.claude/skills/mermaid-diagram/SKILL.md` — the route with a nested reference/ subdirectory; shows the self-referential path rewrite pattern

**Gotchas**:
- Sweep discipline matters here — missing even one path reference per route compounds into runtime errors during Phase 8 validation. Every rewrite decision must be in the sweep table.
- The `argument-hint` frontmatter field will continue to be visible in route files but does nothing (Claude Code only parses frontmatter in `.claude/skills/`). This is intended — leaving it in place preserves authorial intent as documentation.
- If a route's description field contains the phrase "Use this skill..." or "/skill-name" slash-syntax references, those are prose, not path references — do not rewrite them as part of the mechanical path sweep. They can be rewritten separately in Phase 7 or left as decaying references; document the decision in the sweep handoff.

### Phase 3: routes.md authoring

**Goal**: Author `frameworks/praxis/routes.md` as the human-readable grouped route index.

**Complexity**: 1hr

**Dependencies**: Phase 2 (routes must exist before they can be indexed)

**Tasks**:

1. **far-3-1**: Author `frameworks/praxis/routes.md`.
   - File created: `frameworks/praxis/routes.md`
   - Content structure:
     - Preamble explaining the lazy-loading contract: Claude reads this file when a framework signal is recognised; reading this file reveals what routes exist and how to invoke them; individual route files are only read when the user expresses intent for a specific route.
     - Grouped route listing with headings matching the workflow stages. Under each heading, list each route with its name, the path to its route file (e.g., `routes/create-spec/SKILL.md`), and a two-to-three-line description of purpose and when-to-use. Use existing frontmatter `description` fields as the seed for each route's description, refined for routes.md readability.
     - Grouping (from spec): Authoring (create-spec, create-plan, create-tasks), Execution (create-next-task, work-next), Maintenance (manage-tasks, manage-progress, review-progress, compact-lessons), Reflection (pause, review-spec), Diagrams (generate-diagram, mermaid-diagram), Bootstrap (init — listed here even though it's built in Phase 4, since routes.md indexes all routes including ones authored later in the spec; if init doesn't exist yet at Phase 3 execution time, include a placeholder line and Phase 4 updates it, OR Phase 3 runs after Phase 4 — see note below on ordering).
   - NOTE on ordering: spec phase table has Phase 3 (routes.md) depend on Phase 2 and Phase 4 (init) depend on Phase 1. This plan executes in spec order: Phase 3 first, init placeholder in routes.md, Phase 4 updates routes.md to insert the real init entry. Alternative: run Phase 4 before Phase 3 so init is fully documented in the first routes.md draft. The generator template's flexibility means either order works; the plan sequences Phase 3 before Phase 4 to follow spec order, with a small handoff step in Phase 4 to insert the init description into routes.md.
   - Validation: Run `cat frameworks/praxis/routes.md | head -20` and verify the preamble is present. Run `rg "^##" frameworks/praxis/routes.md` and expect 6 group headings (Authoring, Execution, Maintenance, Reflection, Diagrams, Bootstrap). Count route entries: `rg "^- \[" frameworks/praxis/routes.md | wc -l` should be 12 after Phase 3 (init is added in Phase 4) or 13 if init is already present.
   - Generator template: `generator/skill-implementation.md` — this task authors praxis infrastructure (a new first-class file that Claude reads to understand the framework surface).
   - Evaluator template: `evaluator/prompt.md` — qualitative review dimensions: does the preamble teach the lazy-loading contract clearly? Do route descriptions disambiguate adjacent routes (e.g., manage-progress vs review-progress)? No runtime tests apply.
   - Context files:
     - `.claude/specs/frameworks-and-routes/spec.md`
     - `frameworks/praxis/routes/create-spec/SKILL.md` — a migrated route with rich frontmatter; use as seed for routes.md description
     - `frameworks/praxis/routes/work-next/SKILL.md` — the execution-stage route; disambiguating it from the authoring-stage routes in routes.md matters
     - `.claude/docs/skills-reference.md` — the existing skills reference that routes.md partially replaces; cross-check to ensure no functional information is lost

**Gotchas**:
- routes.md is the primary signal Claude uses to navigate. If descriptions are vague, disambiguation fails. Invest in clear verbs ("Creates X", "Reviews Y") over generic phrasing ("Helps with X").
- The preamble's job is to teach Claude, not the user — it explains the routing protocol from Claude's point of view. Don't write it as onboarding prose for the user.

### Phase 4: init route

**Goal**: Author the `init` route at `frameworks/praxis/routes/init/` that scaffolds a fresh empty `context/praxis/` tree idempotently.

**Complexity**: 2hr

**Dependencies**: Phase 1 (init references framework template seeds at their new locations)

**Tasks**:

1. **far-4-1**: Author the init route with polish.
   - Files created:
     - `frameworks/praxis/routes/init/SKILL.md` — the route prompt. Contains frontmatter (name: init, description: "Scaffolds a fresh context/praxis/ directory for a new project or regenerates it during development"), and instructions for Claude to execute the scaffolding.
   - Instructions in SKILL.md:
     - Check if `context/praxis/` exists and is non-empty. If so, refuse gracefully with a message explaining what would be overwritten and how to proceed (delete the folder first, or explicitly request re-init).
     - If target is absent or empty, create the directory structure: `context/praxis/diagrams/`, `context/praxis/diagrams/architecture/`, `context/praxis/diagrams/preview/`, `context/praxis/lessons/`, `context/praxis/specs/`, `context/praxis/templates/`, `context/praxis/templates/generator/`, `context/praxis/templates/browser-testing/`, `context/praxis/config/`, `context/praxis/research/`.
     - Write `context/praxis/lessons/index.yaml` with the schema header (total_lessons: 0, weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)", categories list, empty lessons list). Source the schema from `frameworks/praxis/templates/lessons-index.yaml` — wait, that's moved to context per the classification. The init route reads the seed from `frameworks/praxis/templates/` (where Phase 1 placed the framework templates) and produces the context instance.
     - NOTE: this exposes a subtle issue — `lessons-index.yaml`, `tasks-index.yaml`, `progress-index.yaml` are classified as CONTEXT scaffolds, yet init needs them as a source to produce the context instance. Resolution: init route treats these three YAML index templates as embedded within the SKILL.md prompt (it writes them inline rather than reading from a seed file), OR Phase 1 copies these three specifically to `frameworks/praxis/templates/` as framework seeds (a deliberate exception to the context classification for these three files specifically, since init needs them as source material). The plan's recommendation: embed the index YAML schemas inline within the init SKILL.md prompt. This keeps the framework/context distinction clean and makes init self-contained.
     - Write `context/praxis/specs/active.yaml` with header comment and empty entry list.
     - Write `context/praxis/specs/completed.yaml` with header comment and empty entry list.
     - Write `context/praxis/config/commands.json` with placeholder fields and instructional comments. Include a note pointing the user to fill in project-specific values (validation commands for their tooling, domain and credentials for their WordPress install if applicable).
     - Copy `frameworks/praxis/templates/lesson-detail.md` → `context/praxis/templates/lesson-detail.md`, `frameworks/praxis/templates/session.md` → `context/praxis/templates/session.md`. Wait — same issue. These are classified CONTEXT. Same resolution: embed these small scaffold templates inline in the init SKILL.md prompt, OR copy them to `frameworks/praxis/templates/` as a deliberate exception. Plan recommendation: since these files are small and self-contained, embed their content inline within init's SKILL.md using code blocks that init emits as literal file content.
     - Write empty (header-only) `context/praxis/templates/spec.md`, `context/praxis/templates/project-plan.md`, `context/praxis/templates/task.md`, `context/praxis/templates/diagram.md`.
     - Verify the completed tree matches the documented seed set before reporting success.
   - Idempotence: re-running init against a populated `context/praxis/` MUST refuse without modifying anything. The refusal message explains what was found (list of existing files) and the expected remedies.
   - Polish commitments per user's "best we can" directive:
     - Clear error messages for every refusal case
     - A preamble in the SKILL.md that explains init's lifecycle role (new project, regeneration during dev)
     - Inline comments in the scaffolded YAML files explaining how users grow each file over time
     - The scaffolded `commands.json` has a complete comment structure showing every field the config supports, even if placeholders
   - Validation: Manually executable sanity check by the evaluator: `rm -rf /tmp/test-context && mkdir /tmp/test-context && cd /tmp/test-context && <follow init's instructions> && find . -type f | sort` should produce the documented seed set. The generator handoff should include this manual verification output.
   - Generator template: `generator/skill-implementation.md` — task authors a new praxis route (infrastructure authoring). The user specifically directed polish, not corner-cutting; this template's conventions around prompt structure, section headings, and explicit boundaries match the need.
   - Evaluator template: `evaluator/prompt.md` — qualitative review dimensions: is the refusal logic robust? Are the scaffolded files complete? Does the prompt teach Claude how to bootstrap a context folder from a clean start? No runtime tests apply since the route is markdown; Phase 5 validates execution.
   - Context files:
     - `.claude/specs/frameworks-and-routes/spec.md`
     - `frameworks/praxis/routes/create-spec/SKILL.md` — a well-structured migrated route; shows the conventions for SKILL.md structure (frontmatter, section headings, boundaries)
     - `.claude/lessons/index.yaml` — the schema shape the init route embeds as an empty seed
     - `.claude/templates/lessons-index.yaml` — the existing schema reference for comparison
     - `.claude/templates/progress-index.yaml` — second schema reference
     - `.claude/config/commands.json` — reference for the placeholder structure init writes

2. **far-4-2**: Update `frameworks/praxis/routes.md` to insert the init entry under the Bootstrap group, replacing the placeholder from Phase 3.
   - Files modified: `frameworks/praxis/routes.md`
   - Validation: `rg "init" frameworks/praxis/routes.md` should return the updated entry with a meaningful description.
   - Generator template: `generator/general.md` — single-file edit, not infrastructure authoring at the scale of far-4-1.
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `frameworks/praxis/routes.md` — the file being edited
     - `frameworks/praxis/routes/init/SKILL.md` — source for the description

**Gotchas**:
- Init is not allowed to touch `.claude/` — only `context/praxis/`. If the generator's scaffolding accidentally writes to `.claude/`, this is a validation failure.
- The embed-inline-vs-copy-from-framework question for `lessons-index.yaml`, `tasks-index.yaml`, `progress-index.yaml`, `lesson-detail.md`, `session.md` is a real design choice. The plan recommends embedding inline within the init SKILL.md. If the generator chooses otherwise (e.g., copies from `frameworks/praxis/templates/` as framework-exception seeds), document the choice in the handoff and update Phase 1's file classification accordingly. This is a candidate deviation.
- Init must work in any host project, not just this one. Avoid any WP-specific content in init's scaffolded files.

### Phase 5: Validate init

**Goal**: Execute init against an empty `context/praxis/` target and confirm the produced scaffold matches the documented seed set.

**Complexity**: 1hr

**Dependencies**: Phase 4

**Tasks**:

1. **far-5-1**: Run init and verify output.
   - Steps:
     - Confirm `context/praxis/` does not yet exist in the repository (this spec has not yet populated it — Phase 6 is what does that).
     - Follow the init route's instructions against `context/praxis/` as the target. This may be the generator executing the route's prose instructions, or a specific verification step that invokes init in a simulated environment.
     - Diff the produced tree against the documented seed set in `far-4-1`.
     - Test idempotence: re-running init against the now-populated target must refuse gracefully without modifying anything.
     - Test the "simulated re-init for dev-loop" case: `rm -rf context/praxis && <run init>` should cleanly regenerate from scratch.
   - Known outcome: context/praxis/ exists with the complete scaffold after this phase. Phase 6 populates this scaffold with project content.
   - Validation: `find context/praxis -type f | sort` output compared against a documented expected file list. Every expected file present, no extraneous files, every YAML parses correctly.
   - Generator template: `generator/general.md` — this is an evaluator-first pipeline phase (assessment drives any remediation). If init works correctly, the generator step is a no-op. If not, the generator fixes init (not context).
   - Evaluator template: `evaluator/prompt.md` — the evaluator is the primary actor here; it executes init's instructions, diffs the output, and determines whether init needs remediation.
   - Context files:
     - `.claude/specs/frameworks-and-routes/spec.md`
     - `frameworks/praxis/routes/init/SKILL.md` — the route being exercised
     - A specific documented seed-set file produced by Phase 4 (expected output manifest) — create-tasks will author this as part of far-5-1's context folder

**Gotchas**:
- This phase uses the evaluator-first pipeline (per spec). The evaluator should run first, assess init's behaviour, and only invoke the generator if issues surface. If init works perfectly, this phase's generator is skipped.
- If init is found to need iteration, the remediation may cycle back to far-4-1 rather than patching the output of this phase. Keep generator scope here strictly to init itself, not to adjusting the produced scaffold by hand (that would mask init bugs).

### Phase 6: Populate context/praxis

**Goal**: Copy the full CONTEXT-classified content from `.claude/` into the `context/praxis/` scaffold that Phase 5 validated.

**Complexity**: 2hr

**Dependencies**: Phase 5

**Tasks**:

1. **far-6-1**: Copy context content and apply path rewrites.
   - Files copied from `.claude/lessons/` (30 files plus `index.yaml`):
     - Replace the empty `context/praxis/lessons/index.yaml` (from init) with the full version
     - Copy all 29 lesson detail `.md` files plus whatever is at time of execution (check before Phase 6 starts — new lessons may have been added)
   - Files copied from `.claude/diagrams/architecture/` (5 files) to `context/praxis/diagrams/architecture/`: `overall-architecture.md`, `crud-operations.md`, `validation-flow.md`, `reconciliation-flow.md`, `recursive-nesting.md`
   - Files copied from `.claude/diagrams/preview/` (2 files) to `context/praxis/diagrams/preview/`: `initial-load-sequence.md`, `live-update-cycle.md`
   - Files copied from `.claude/diagrams/README.md` to `context/praxis/diagrams/README.md`
   - Files copied from `.claude/specs/active.yaml` and `completed.yaml` to `context/praxis/specs/`. Rewrite path entries: entries pointing at `.claude/specs/<active-spec>/` update to `context/praxis/specs/<active-spec>/` ONLY if the spec is active; archived spec entries (at `.claude/specs/archive/...`) remain unchanged since archived specs stay in `.claude/`.
   - Files copied from `.claude/templates/` (scaffold templates) to `context/praxis/templates/`:
     - `spec.md`, `project-plan.md`, `task.md`, `diagram.md` (full content, replacing any placeholder init wrote)
     - `lesson-detail.md`, `session.md` (full content; if init embedded these inline, replace now with the full canonical versions)
     - `lessons-index.yaml`, `tasks-index.yaml`, `progress-index.yaml` (full headers; replace init's minimal versions if needed)
   - Files copied from `.claude/templates/generator/` (project-bleed templates) to `context/praxis/templates/generator/`: `add-field-type-yaml.md`, `test-values.md`, `browser-procedure.md`
   - Files copied from `.claude/templates/browser-testing/` (3 files) to `context/praxis/templates/browser-testing/`: `form-interaction.md`, `navigation.md`, `visual-validation.md`
   - Files copied from `.claude/config/commands.json` to `context/praxis/config/commands.json` (full project-specific content, replacing init's stub).
   - Path rewrites applied to every copied file using the same path-family rules from Phase 1.
   - Validation: Run `rg -l "\.claude/(lessons|templates|references|docs|scripts|config|specs|diagrams|context/research|skills)" context/praxis/` — for non-archive paths, expect zero results; for `.claude/specs/archive/` references in the live indexes, expect the preserved unchanged references (those archived specs stay put). Run `find context/praxis -type f | wc -l` and compare against expected count. Read `context/praxis/lessons/index.yaml` to verify it parses and has the full lessons list.
   - Generator template: `generator/general.md` — copy-with-path-rewrite work at similar scale to Phase 1. Not coordinated-fix because the scope is bounded content copy, not sweeping a single codebase pattern.
   - Evaluator template: `evaluator/prompt.md` — grep-sweep primary check plus YAML parsing.
   - Context files:
     - `.claude/specs/frameworks-and-routes/spec.md`
     - `.claude/lessons/index.yaml` — source for the lessons copy
     - `.claude/specs/active.yaml` — live index being rewritten
     - `.claude/specs/completed.yaml` — live index being rewritten (with archive preservation)
     - `.claude/templates/generator/add-field-type-yaml.md` — a project-bleed template; shows what needs to travel to context

**Gotchas**:
- The lesson count at time of Phase 6 execution may differ from the 29-30 observed during this plan's writing. Check `.claude/lessons/index.yaml` total_lessons at execution time and verify the copied count matches.
- Archive spec paths (`.claude/specs/archive/...`) must NOT be rewritten. These archived specs are explicitly staying in `.claude/`.
- If Phase 5's init wrote placeholder content to any of the files Phase 6 now overwrites, verify the overwrite is clean (no merge of placeholder + real content).

### Phase 7: CLAUDE.md and frameworks/README.md

**Goal**: Author `frameworks/README.md` as the framework registry and rewrite `.claude/CLAUDE.md` to delegate routing knowledge.

**Complexity**: 1hr

**Dependencies**: Phase 1, Phase 3, Phase 4, Phase 6

**Tasks**:

1. **far-7-1**: Author `frameworks/README.md` and rewrite `.claude/CLAUDE.md`.
   - File created: `frameworks/README.md`
     - Opening paragraph: what frameworks are, what the `frameworks/` folder holds, how it differs from `.claude/` and `context/`
     - Framework registry section: currently one entry (praxis) pointing at `frameworks/praxis/routes.md`. Describe the framework's purpose in a short paragraph. Structure the section so additional frameworks can be added by appending entries.
     - Routing protocol section: explains to Claude how to resolve user intent. When the user signals a framework by name ("praxis", "using praxis", etc.), read that framework's routes.md. When the user signals a specific operation ("create a spec", "plan this"), read the relevant route file from the active framework. If framework signal is absent, ask or default to no-framework mode (Claude does normal work without praxis).
     - Framework/context convention: explains that each `frameworks/<name>/` has a matching `context/<name>/` holding project-specific state.
   - File rewritten: `.claude/CLAUDE.md`
     - Preserve: project identifier ("WP Component Editor"), validation commands pointer (update to `context/praxis/config/commands.json`), tool-alias notes (`rg` / `rp`), `.wce.yml` guidance, and any other project-specific content.
     - Replace: the inline description of praxis mechanics. Instead, write a one-paragraph pointer to `frameworks/README.md` with a line like "Praxis and any other frameworks configured for this project are indexed in `frameworks/README.md`. Read it for the routing protocol."
     - Note that `agent-browser` and `parallel-worktrees/` remain in `.claude/` as harness-level content with a brief explanation of what each is for.
   - Validation: `cat frameworks/README.md | head -30` shows the registry and protocol sections. `cat .claude/CLAUDE.md` shows the rewritten delegation pointer. `rg "praxis" .claude/CLAUDE.md` should show only pointer-level references, no inline framework mechanics.
   - Generator template: `generator/skill-implementation.md` — authors praxis-adjacent infrastructure (framework registry + protocol documentation). CLAUDE.md rewrite is also praxis infrastructure authoring in character.
   - Evaluator template: `evaluator/prompt.md` — qualitative review: does frameworks/README.md teach the protocol clearly enough that a cold-read Claude could navigate? Does CLAUDE.md preserve project-specific content? No runtime tests apply.
   - Context files:
     - `.claude/specs/frameworks-and-routes/spec.md`
     - `.claude/CLAUDE.md` — the file being rewritten
     - `frameworks/praxis/routes.md` — the file CLAUDE.md indirectly points to (via README.md)
     - `frameworks/praxis/routes/init/SKILL.md` — a representative route to reference in the README's protocol section

**Gotchas**:
- CLAUDE.md must remain at `.claude/CLAUDE.md` — Claude Code auto-loads that exact path. Do not move it.
- The routing protocol in `frameworks/README.md` is the most load-bearing prose in the whole spec. Its clarity determines whether Phase 8 validation passes. Draft it with Phase 8's failure modes in mind: what if the user says "plan this"? What if they say "let's think about this spec"? The protocol must give Claude enough signal to ask rather than guess under ambiguity.
- The `context/praxis/config/commands.json` pointer in the new CLAUDE.md assumes Phase 6 has run. Order this task after Phase 6.

### Phase 8: End-to-end validation

**Goal**: Confirm the full system works — bootstrap cycle, routing, path-rewrite completeness, and route execution.

**Complexity**: 2hr

**Dependencies**: Phase 7

**Tasks**:

1. **far-8-1**: End-to-end cycle.
   - Steps:
     - Wipe `context/praxis/` entirely.
     - Run init as documented in `frameworks/praxis/routes/init/SKILL.md`. Verify scaffold matches the documented seed set.
     - Re-run Phase 6's population operation. Verify full context/praxis content is restored.
     - Exercise the create-spec route: in a fresh conceptual session, simulate a user saying "let's create a spec using praxis for <throwaway feature>". Confirm Claude's expected behaviour: read `.claude/CLAUDE.md`, follow pointer to `frameworks/README.md`, recognise praxis framework signal, read `frameworks/praxis/routes.md`, identify create-spec route, read `frameworks/praxis/routes/create-spec/SKILL.md`, begin the contemplative dialogue. The simulation can be done via an actual exercise (ask Claude to do it in a fresh session if possible) or via evidence-based reasoning (trace the file reads Claude would perform).
     - Grep sweep for residual stale paths: `rg "\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))" frameworks/ context/` — expect zero hits. Note the negative lookaheads for `specs/archive/` and `skills/agent-browser/` which are legitimately kept.
     - Audit MEMORY.md and archived progress session files for `/slash-command` references. For each found, decide case-by-case whether to rewrite or allow to decay. Document decisions in the handoff.
   - Validation: All of the above steps produce expected outcomes. Any unexpected finding fails the phase and triggers generator remediation.
   - Generator template: `generator/general.md` — this is an evaluator-first pipeline phase; if all checks pass, generator is a no-op. If not, generator fixes whatever the evaluator surfaces (path-rewrite leaks, routing prose issues, init bugs missed by Phase 5).
   - Evaluator template: `evaluator/prompt.md` — the primary actor; executes the bootstrap cycle, grep sweep, and routing exercise.
   - Context files:
     - `.claude/specs/frameworks-and-routes/spec.md`
     - `frameworks/README.md`
     - `frameworks/praxis/routes.md`
     - `frameworks/praxis/routes/init/SKILL.md`
     - `frameworks/praxis/routes/create-spec/SKILL.md`
     - `.claude/CLAUDE.md` (rewritten version)
     - `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md` — for the slash-command-decay audit

**Gotchas**:
- Simulating the routing chain without an actual fresh session is lossy. If possible, perform the routing exercise by starting a new Claude Code session against this repo and observing whether Claude naturally traverses the chain. Record the observation in the handoff.
- MEMORY.md audit reveals a lot of slash-command references. Most are prose ("use /manage-progress to record sessions") rather than actionable instructions. Decay is fine for most; flag any that would mislead future Claude instances.
- If the routing exercise fails — Claude doesn't traverse the chain correctly, or fails to recognise the praxis signal — the remediation is to refine the prose in `frameworks/README.md` and `frameworks/praxis/routes.md`. This can loop; cap at the standard three-failure guardrail.

## Diagram Impact

- `context/praxis/diagrams/architecture/*.md` — moved verbatim from `.claude/diagrams/architecture/` in Phase 6; content unchanged, path references inside may rewrite if they mention `.claude/` paths (most do not — these are WP architecture diagrams, not praxis diagrams).
- `context/praxis/diagrams/preview/*.md` — same treatment; Phase 6.
- `frameworks/praxis/diagrams/task-execution-pipeline.md`, `orchestrator-control-flow.md`, `feedback-loop.md`, `template-composition-flow.md` — moved in Phase 1; frontmatter `spec:` fields rewrite (`.claude/specs/praxis-v3.1` → `.claude/specs/archive/praxis-v3.1`). Internal prose may reference `.claude/templates/composition-diagram.md` — rewrite to `frameworks/praxis/templates/composition-diagram.md`.
- NEW DIAGRAM CANDIDATE: a routing-chain diagram showing CLAUDE.md → frameworks/README.md → frameworks/praxis/routes.md → route file, authored in Phase 7 as part of `frameworks/README.md` authoring. If helpful, this becomes `frameworks/praxis/diagrams/routing-chain.md` and gets invoked via `/mermaid-diagram create` as part of Phase 7's far-7-1 task. Decision: optional but recommended; create-tasks may surface this as a sub-decision when building the task folder.

## Lesson Suggestions

- **Phase 1**: `fix-all-errors` (weight 3) — path-rewrite sweeps must not leave stragglers; the lesson's discipline of "fix every error you see, not just the ones you caused" maps directly to path-rewrite completeness; `sweep-table-in-handoff` (weight 2) — the task has ~50 candidate sites for path rewrites and the handoff table pattern makes coverage auditable.
- **Phase 2**: `sweep-table-in-handoff` (weight 2) — 13 routes, ~105 path references; sweep table is essential; `fix-all-errors` (weight 3) — same discipline; `handoff-runtime-read` (weight 2) — if a subsequent phase depends on Phase 2 outputs, re-read Phase 2's handoff rather than trusting the original plan's counts (the audit surfaced 105 but real path-hit counts may drift as file content evolves).
- **Phase 3**: `acceptance-criteria` (weight 4) — routes.md's job is to enable disambiguation; the task's acceptance must actually verify disambiguation quality, not just "file exists and has 13 route entries".
- **Phase 4**: `acceptance-criteria` (weight 4) — init's acceptance must verify the scaffold matches the documented seed set exactly, including idempotence behaviour; not just "SKILL.md was written".
- **Phase 5**: `out-of-scope-validation` (weight 4) — if init is found to have bugs, the evaluator must FAIL the phase and loop back to Phase 4, not pass with "init scaffold mostly works". `acceptance-criteria` (weight 4) — same reason as Phase 4.
- **Phase 6**: `fix-all-errors` (weight 3) — second major path-rewrite phase; `sweep-table-in-handoff` (weight 2) — smaller surface than Phase 2 but still warrants discipline.
- **Phase 7**: `acceptance-criteria` (weight 4) — CLAUDE.md and frameworks/README.md have subjective quality dimensions (does it teach?) that must be explicitly verified, not reduced to "files exist".
- **Phase 8**: `out-of-scope-validation` (weight 4) — this is the ultimate reality-test phase; any blocker found must fail, not pass with caveats. `handoff-runtime-read` (weight 2) — review of earlier phases' handoffs is part of the validation.

Lessons NOT suggested (with rationale):
- `refactors-replace` — the spec explicitly scopes this as additive migration with no deletion from `.claude/`. Suggesting this lesson would produce the wrong outcome (agent removes `.claude/` content against user direction).
- `yaml-frontmatter` — relevant for skill authoring, but the migrated route files preserve existing frontmatter (not rewriting it), and new routes.md / README.md files don't need skill-style frontmatter.
- `directory-structure` — this lesson is about Claude Code's `.claude/` convention. The spec deliberately steps outside that convention; suggesting this lesson would muddy the design intent.
- `conversational-vs-autonomous` — interesting meta-relevance but not actionable for any specific phase.
- `meta-application` — same; philosophical context the plan already honours.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase (not invented) — `.claude/templates/composition-diagram.md`, `.claude/templates/review/review-fix.md`, `.claude/skills/create-next-task/SKILL.md`, `.claude/skills/work-next/SKILL.md`, `.claude/lessons/index.yaml` etc. referenced throughout.
- [x] No placeholders or TODOs in implementation steps — each task names actual files and actual path-family rewrite rules.
- [x] Every task has executable validation command (not generic) — `rg` patterns, `find ... | wc -l` counts, and explicit file-content reads are specified.
- [x] Integration points mapped to specific files — routes.md references specific route paths; CLAUDE.md rewrite points at frameworks/README.md; init scaffolds specific directories.
- [x] Gotchas documented with mitigation strategies — each phase has an explicit Gotchas section.
- [x] External dependencies have versions specified — no external dependencies are added; this is all internal file movement.
- [x] Edge cases listed with test approaches — archive path preservation, parallel-worktree internal script paths, idempotence, slash-command decay — all enumerated.
- [x] Lesson suggestions target genuine risk patterns — rationale given per phase; lessons NOT suggested also rationalised.
- [x] Template selections have rationale — each task explains why a specific template variant was chosen and what was rejected.
- [x] Context files reference actual codebase paths — every listed context file exists at the referenced path.

## Codebase Patterns Identified

- **Skill structure**: `.claude/skills/<name>/SKILL.md` with YAML frontmatter (name, description, argument-hint optional, user-invocable optional, model optional, effort optional) followed by prose instructions. Example: `.claude/skills/create-spec/SKILL.md`.
- **Template composition**: templates under `.claude/templates/` are organised by role (base/, generator/, evaluator/, documentation/, review/, handoff/). Cross-references use relative-to-`.claude/` paths. Example: `.claude/templates/base/standard-pipeline.yaml` references `generator/general.md`, `evaluator/prompt.md`, `documentation/standard.md` at line 18, 28, 37.
- **Lessons format**: `.claude/lessons/index.yaml` with `total_lessons`, `weight_scale`, `categories`, `lessons` list. Each lesson has a detail file at `.claude/lessons/<id>.md`. New lesson pattern: write detail first, then Edit index to append entry.
- **Live spec indexes**: `.claude/specs/active.yaml` and `completed.yaml` track in-flight and finished specs. Path entries point at spec folder locations; archived specs under `.claude/specs/archive/`.
- **Path references in markdown**: usually as inline code (backticks) like `` `.claude/templates/composition-diagram.md` `` or as plain prose path mentions. Rarely as links.
- **Shell scripts**: `.claude/scripts/worktree-*.sh` scripts use `$(dirname "$0")/../parallel-worktrees/` for internal path resolution. Relative navigation from the script location.

## Deviation Budget

**Expected deviations**: 2-3 across 10 tasks (healthy exploration rate).

**Reasoning**: The plan has two places where a design choice is honestly ambiguous and may prompt deviation:

The embed-inline-vs-copy-from-framework question for the three YAML index templates and two small scaffold templates (lesson-detail.md, session.md) in far-4-1. The plan recommends embedding inline in init's SKILL.md. If the generator chooses to copy from `frameworks/praxis/templates/` as framework-exception seeds instead, that's a reasonable deviation warranting Phase 1 classification update.

The ordering of Phase 3 (routes.md) vs Phase 4 (init route). The plan runs Phase 3 first with a placeholder, then Phase 4's far-4-2 updates routes.md. If the generator chooses to defer routes.md authoring until after Phase 4 (so Phase 3 becomes "author routes.md with init already present"), that's a reasonable deviation that removes one sub-task (far-4-2) at the cost of making Phase 3 depend on Phase 4.

## Dependencies & Integration Points

**External dependencies**: None. This spec makes no package additions.

**Integration points**:
- `.claude/CLAUDE.md` — rewritten in Phase 7; Claude Code auto-loads this file on session start and it must stay at this path.
- `frameworks/README.md` — new primary navigation entry; authored in Phase 7; referenced by the rewritten CLAUDE.md.
- `frameworks/praxis/routes.md` — new route index; authored in Phase 3; referenced by `frameworks/README.md`.
- `context/praxis/specs/active.yaml` and `completed.yaml` — relocated live indexes; Phase 6; existing skills that read `.claude/specs/active.yaml` will now need their path references rewritten (this is covered by Phase 2's route migration sweep).
- `.claude/scripts/worktree-*.sh` (post-move: `frameworks/praxis/scripts/worktree-*.sh`) — used by work-next route; copied in Phase 1, path references rewritten.
- `.claude/parallel-worktrees/` — stays unchanged; referenced by work-next route using preserved unchanged path.

## Risk Assessment

**High risk areas**:
- Phase 2 path-rewrite completeness. A missed reference in `create-next-task` or `work-next` cascades into Phase 8 failure. Mitigation: sweep-table discipline enforced via generator template (`generator/coordinated-fix.md` embeds this pattern) and validated by evaluator grep check.
- Phase 7 CLAUDE.md and frameworks/README.md clarity. If the routing protocol is muddy, Phase 8's routing exercise fails and the whole spec's user-facing benefit is undermined. Mitigation: iterate the copy based on Phase 8 findings; at least one loop is expected.
- Phase 4 init's handling of the embed-inline-vs-framework-copy question. If the generator makes the wrong call without surfacing it, downstream phases may be confused about where scaffold seeds live. Mitigation: the gotcha is explicitly documented and the template's prompt conventions require the generator to surface ambiguity resolutions.

**Unknown complexity**:
- How robust natural-language routing actually is in Phase 8. We're assuming Claude can reliably recognise "let's create a spec using praxis" and traverse the chain. Phase 8 is how we find out. If it fails, iteration on prose copy is the remedy, and the loop may need to cap at 3 iterations before flagging a design question back to the user.
- The final lesson count and spec archive count at Phase 6 execution time may drift from the plan's numbers. Mitigation: Phase 6 task prompt includes a "read current index.yaml at execution time" instruction (the `handoff-runtime-read` lesson).

## Success Criteria

- [ ] `frameworks/praxis/` exists with all framework content copied from `.claude/` and internal path references rewritten.
- [ ] `context/praxis/` exists with all context content copied from `.claude/` and internal path references rewritten.
- [ ] `frameworks/praxis/routes.md` exists and lists all 13 routes grouped by workflow stage with clear descriptions.
- [ ] `frameworks/praxis/routes/init/SKILL.md` exists and scaffolds a fresh `context/praxis/` idempotently.
- [ ] `frameworks/README.md` exists and teaches the routing protocol.
- [ ] `.claude/CLAUDE.md` is rewritten to delegate routing knowledge to `frameworks/README.md`.
- [ ] A grep sweep for residual stale `.claude/` path references in `frameworks/` and `context/` returns zero hits (excluding legitimately-preserved references to `.claude/parallel-worktrees/`, `.claude/settings.local.json`, and `.claude/specs/archive/`).
- [ ] Natural-language routing exercises end-to-end: asking Claude to "create a spec using praxis" in a fresh session traverses the chain and begins the dialogue.
- [ ] Nothing in `.claude/` is deleted. Pre-migration content remains fully functional.
