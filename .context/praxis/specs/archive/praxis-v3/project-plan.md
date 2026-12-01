# Implementation Plan: Praxis v3

**Spec**: `.claude/specs/praxis-v3/spec.md`
**Created**: 2026-03-31
**Total Complexity**: ~20hr across 7 phases, 16 tasks + 7 review tasks

## Approach

We build the entire v3 system in a parallel `.claude-v3/` directory while the current `.claude/` system runs our tasks. This avoids the bootstrap paradox of editing the system that's executing the edits. The final phase is a cutover ceremony: rename `.claude` to `.claude-old`, rename `.claude-v3` to `.claude`, verify, then remove `.claude-old`. This is the same pattern used successfully for the praxis-v2 migration.

The build phases are organized by layer: unchanged assets first (bootstrap), then templates and handoff formats (the agent instruction layer), then schemas (the data contract layer), then scripts (the infrastructure layer), then skills (the orchestration layer, which references all prior layers), then diagrams (which visualize the system). Each layer can reference prior layers, so the ordering matters.

Task folders live in `.claude/specs/praxis-v3/tasks/` (so the current orchestrator can find and execute them), but the coding agents write their output to `.claude-v3/`.

### Alternatives Considered

- **In-place editing of `.claude/`**: Rejected. Modifying the system while it executes our tasks creates race conditions and makes rollback difficult. The v2 migration proved the parallel-directory approach works.
- **Incremental per-project migration**: Rejected. Both wp-component-editor and quiz-widget use identical templates. Build once here, copy to quiz-widget after verification.
- **Creating dedicated `.claude/agents/` definitions for worktree isolation**: Rejected. The Task tool accepts `isolation: "worktree"` inline, so wrapper agents are unnecessary complexity.

## Implementation Phases

### Phase 1: Bootstrap

**Goal**: Create `.claude-v3/` directory structure and copy unchanged assets that carry forward from v2 without modification.
**Complexity**: 30min
**Dependencies**: None

**Tasks**:

1. **pv3-1-1**: Bootstrap `.claude-v3/` with unchanged assets
   - Create the full directory structure under `.claude-v3/`: `config/`, `context/research/`, `diagrams/architecture/`, `diagrams/praxis/`, `diagrams/preview/`, `docs/`, `lessons/`, `references/`, `scripts/`, `skills/`, `specs/`, `templates/base/`, `templates/coding/`, `templates/evaluator/`, `templates/documentation/`, `templates/handoff/`, `templates/scout/`, `templates/review/`, `templates/browser-testing/`. Copy unchanged files: `config/commands.json`, all `lessons/*.md` and `lessons/index.yaml`, `docs/*.md`, `diagrams/architecture/*.md`, `diagrams/preview/*.md`, `diagrams/README.md`, `references/communication-style.md`, `CLAUDE.md`, `README.md`. Copy `specs/active.yaml`, `specs/completed.yaml`, and the `specs/archive/` directory (completed specs are historical, unchanged). Copy `specs/section-selector-enhancement/` (active spec, unchanged). Copy `specs/praxis-v2/` (completed but unarchived). Copy `specs/praxis-v3/` (this spec). Do NOT copy: `settings.local.json` (will be created fresh without `additionalDirectories`), `skills/` (rebuilt fresh), `templates/` (rebuilt fresh), `references/task-folder-schema.md`, `references/handoff-index-schema.md`, `references/manifest-schema.md` (rebuilt with new naming), `scripts/` (selectively rebuilt), `diagrams/praxis/` (rebuilt with new system).
   - Files: Many files copied, see list above. Creates `.claude-v3/` directory tree.
   - Pattern: Follow the v2 bootstrap pattern. Use `cp -r` for directory copies, individual `cp` for files.
   - Validation: Verify directory structure exists with `ls -R .claude-v3/`. Spot-check a few copied files.
   - Coding template: `coding/general.md` -- file operations (copy, mkdir), not praxis infrastructure or refactoring
   - Validation template: `validation/lightweight.md` -- no runtime code
   - Context files:
     - `.claude/specs/praxis-v3/spec.md` -- requirements for what to include/exclude
   - Scout config:
     - Lessons: none
     - Recommendation: skip scout (1 context file, 30min complexity, straightforward)

**Gotchas**:
- Do NOT copy `settings.local.json` — it contains `additionalDirectories` pointing to the sibling worktree directory which we're removing.
- The praxis-v3 spec itself needs to be copied so the cutover doesn't lose it.

---

### Phase 2: Templates and Handoff Formats

**Goal**: Build all new templates in `.claude-v3/templates/` — generator templates, evaluator template, documentation templates, all handoff formats including process reflection, base pipelines, scout, review templates, and browser-testing scenario templates.
**Complexity**: 6hr
**Dependencies**: Phase 1

**Tasks**:

1. **pv3-2-1**: Build generator templates and handoff format
   - Create four generator templates in `.claude-v3/templates/coding/`: `general.md`, `react-component.md`, `refactor.md`, `skill-implementation.md`. These are based on the current coding templates but with updated naming (references to "generator" instead of "coding"), `window_percentage` removed from context_stats (report only `tokens_used`), and a process reflection instruction added at the end of each template's "How to Work" section directing the agent to write `handoffs/process-reflection-generator.md`. Create `.claude-v3/templates/handoff/generator-result.md` (renamed from coding-result.md, with `window_percentage` removed from context_stats). Also create `.claude-v3/templates/handoff/process-reflection.md` defining the lightweight reflection format (agent_step, went_well, went_wrong, suggestions).
   - Files to create: `.claude-v3/templates/coding/general.md`, `.claude-v3/templates/coding/react-component.md`, `.claude-v3/templates/coding/refactor.md`, `.claude-v3/templates/coding/skill-implementation.md`, `.claude-v3/templates/handoff/generator-result.md`, `.claude-v3/templates/handoff/process-reflection.md`
   - Pattern: Base on current templates at `.claude/templates/coding/general.md:1-68`, `.claude/templates/coding/react-component.md:1-85`, etc. The changes are: replace "coding" with "generator" in prose, remove `window_percentage` from context_stats output format, add process reflection step.
   - Validation: Verify all 6 files created. Review for internal consistency.
   - Coding template: `coding/skill-implementation.md` -- creates praxis template files (markdown prompt content)
   - Validation template: `validation/lightweight.md` -- only markdown files
   - Context files:
     - `.claude/templates/coding/general.md` -- base template to adapt
     - `.claude/templates/coding/react-component.md` -- base template to adapt
     - `.claude/templates/coding/refactor.md` -- base template to adapt
     - `.claude/templates/coding/skill-implementation.md` -- base template to adapt
     - `.claude/templates/handoff/coding-result.md` -- handoff format to adapt
     - `.claude/specs/praxis-v3/spec.md` -- process reflection format (lines 155-163), context stats changes (lines 101-103)
   - Scout config:
     - Lessons: none
     - Recommendation: include scout (6 context files across templates and spec, 2hr complexity)

2. **pv3-2-2**: Build evaluator template and handoff format
   - Create `.claude-v3/templates/evaluator/prompt.md` — the unified assessment template. The evaluator runs mechanical checks in fail-fast order (type-check, lint, test, build), optionally runs browser tests (when the task's `validations` array includes `browser`), reads code changes via `git diff`, provides qualitative feedback on code quality, and writes a verdict (pass, iterate, or fail). The evaluator reads commands from `config/commands.json`. On the final iteration (3rd evaluator call), if issues remain the verdict is "fail" not "iterate". The template includes browser testing instructions (from current `validation/browser.md`) as a conditional section. Add process reflection instruction. Create `.claude-v3/templates/handoff/evaluator-result.md` defining the evaluator's output: mechanical status block, errors (full output), qualitative feedback (issue/why/suggestion/files), verdict, iteration count, and `tokens_used` (no `window_percentage`).
   - Files to create: `.claude-v3/templates/evaluator/prompt.md`, `.claude-v3/templates/handoff/evaluator-result.md`
   - Pattern: Combine the mechanical validation logic from `.claude/templates/validation/full-suite.md:1-98` with browser testing patterns from `.claude/templates/validation/browser.md:1-188`. Add qualitative review section. The handoff format follows the spec's data model at `spec.md:117-151`.
   - Validation: Verify both files created. Check that the template references `config/commands.json` correctly.
   - Coding template: `coding/skill-implementation.md` -- creates praxis template (markdown prompt content)
   - Validation template: `validation/lightweight.md` -- only markdown files
   - Context files:
     - `.claude/templates/validation/full-suite.md` -- mechanical validation logic to absorb
     - `.claude/templates/validation/browser.md` -- browser testing logic to absorb
     - `.claude/templates/handoff/validation-result.md` -- handoff format to evolve
     - `.claude/templates/handoff/browser-result.md` -- browser handoff format to absorb
     - `.claude/config/commands.json` -- validation commands the evaluator references
     - `.claude/specs/praxis-v3/spec.md` -- evaluator requirements (lines 63-72, 117-151)
   - Scout config:
     - Lessons: none
     - Recommendation: include scout (6 context files spanning 3 domains, 2hr complexity)

3. **pv3-2-3**: Build documentation, scout, review, and remaining templates
   - Create `.claude-v3/templates/documentation/standard.md` and `deviation.md` — based on current templates but with updated commit message format (`[task-id]: type - message` where type is feat/fix/refactor/review/chore), `window_percentage` removed from context_stats, and process reflection instruction added. Create `.claude-v3/templates/handoff/documentation-result.md` with updated commit message example and no `window_percentage`. Create `.claude-v3/templates/handoff/scout-result.md` (unchanged from current except removing `window_percentage`). Create `.claude-v3/templates/scout/default.md` (carry forward from current). Create `.claude-v3/templates/review/phase-review.md`, `full-spec-review.md`, `review-fix.md`, `human-decision.md` — based on current review templates but with generator/evaluator naming, process reflection consumption (a "Process Observations" section that reads `process-reflection-*.md` from tasks in the phase), and `window_percentage` references replaced by token-based thresholds. Create `.claude-v3/templates/base/standard-pipeline.yaml` with generator/evaluator step names and model fields. Create `.claude-v3/templates/base/review-pipeline.yaml` (carry forward with model field added). Create `.claude-v3/templates/browser-testing/form-interaction.md`, `navigation.md`, `visual-validation.md` (carry forward from current). Copy remaining utility templates: `session.md`, `lesson-detail.md`, `spec.md`, `project-plan.md`, `task.md`, `default.md`, `diagram.md`, `composition-diagram.md` (update composition diagram for generator/evaluator naming), `tasks-index.yaml`, `lessons-index.yaml`, `progress-index.yaml`.
   - Files to create: ~20 template files in `.claude-v3/templates/`
   - Pattern: Base on corresponding current templates. Key changes: commit message format, generator/evaluator naming, process observation section in reviews, model fields in pipelines, `window_percentage` removal.
   - Validation: Verify all files created. Check composition-diagram.md for consistent generator/evaluator references.
   - Coding template: `coding/skill-implementation.md` -- creates praxis templates
   - Validation template: `validation/lightweight.md` -- only markdown/YAML files
   - Context files:
     - `.claude/templates/documentation/standard.md` -- base template to adapt
     - `.claude/templates/documentation/deviation.md` -- base template to adapt
     - `.claude/templates/review/phase-review.md` -- review template to adapt
     - `.claude/templates/review/review-fix.md` -- review template to adapt
     - `.claude/templates/base/standard-pipeline.yaml` -- pipeline to update
     - `.claude/templates/composition-diagram.md` -- composition criteria to update
     - `.claude/specs/praxis-v3/spec.md` -- commit format (lines 182-188), pipeline architecture (lines 63-72)
   - Scout config:
     - Lessons: none
     - Recommendation: include scout (7 context files across multiple template domains, 2hr complexity)

**Gotchas**:
- The evaluator template is the most complex single file. It needs to handle both "full-suite" (runtime code) and "lightweight" (non-runtime) modes. Rather than two evaluator variants, one template reads the task's `validations` array to decide which checks to run.
- Browser testing within the evaluator means the evaluator needs `agent-browser` tool access patterns. The browser testing section should be conditional: "If the task's validations include 'browser', also perform the following browser testing steps..."
- The composition diagram needs careful updating — the coding template selection becomes generator template selection, and the validation template selection section is replaced by a simpler evaluator section (one evaluator template, no full-suite vs lightweight distinction at template level — the evaluator template itself handles both cases).

---

### Phase 3: Schemas and References

**Goal**: Build updated schema reference docs in `.claude-v3/references/` with new naming, model fields, and token-based monitoring.
**Complexity**: 1hr
**Dependencies**: Phase 2

**Tasks**:

1. **pv3-3-1**: Build updated schemas
   - Create `.claude-v3/references/task-folder-schema.md` — based on current schema but with `generator` and `evaluator` as standard step names (replacing `coding`, `validation`, `browser-testing`), `model` field added to step object documentation, and updated examples showing the new pipeline structure. Create `.claude-v3/references/handoff-index-schema.md` — with `generator`/`evaluator` step names, `window_percentage` removed from context_stats (only `tokens_used`), 250k/300k token thresholds replacing 75% guidance, and updated examples. Create `.claude-v3/references/manifest-schema.md` — with `generator`/`evaluator` in step mappings and examples, model field referenced.
   - Files to create: `.claude-v3/references/task-folder-schema.md`, `.claude-v3/references/handoff-index-schema.md`, `.claude-v3/references/manifest-schema.md`
   - Pattern: Base on current schemas at `.claude/references/task-folder-schema.md`, `.claude/references/handoff-index-schema.md`, `.claude/references/manifest-schema.md`. Key changes: step name renaming, model field, token-based thresholds.
   - Validation: Verify all 3 files created. Check YAML examples for valid syntax.
   - Coding template: `coding/skill-implementation.md` -- creates praxis reference docs
   - Validation template: `validation/lightweight.md` -- only markdown
   - Context files:
     - `.claude/references/task-folder-schema.md` -- current schema to evolve
     - `.claude/references/handoff-index-schema.md` -- current schema to evolve
     - `.claude/references/manifest-schema.md` -- current schema to evolve
     - `.claude/specs/praxis-v3/spec.md` -- model fields (lines 165-178), context monitoring (lines 101-103)
   - Scout config:
     - Lessons: none
     - Recommendation: skip scout (4 context files, all directly relevant, 1hr complexity)

---

### Phase 4: Scripts

**Goal**: Build updated scripts in `.claude-v3/scripts/` — retain WordPress provisioning scripts with updated paths, retain merge script, omit deprecated worktree lifecycle scripts.
**Complexity**: 1hr
**Dependencies**: Phase 1

**Tasks**:

1. **pv3-4-1**: Build updated scripts
   - Copy and update `.claude-v3/scripts/worktree-merge.sh` — update path construction to accept worktree path as a parameter instead of constructing from `<project>-worktrees/wt-<task-id>`. The merge script needs to work with `.claude/worktrees/` paths that Claude's `isolation: "worktree"` creates. Copy and update `.claude-v3/scripts/worktree-wp-setup.sh` — update path references from `<project>-worktrees/` to `.claude/worktrees/`. Copy and update `.claude-v3/scripts/worktree-nginx.sh`, `worktree-hosts.sh`, `worktree-db.sh` — update any path assumptions. Do NOT copy `worktree-setup.sh`, `worktree-cleanup.sh`, `worktree-cleanup-all.sh`, `worktree-registry.sh` — these are replaced by `isolation: "worktree"`. Create a slim browser-site tracking mechanism (simple JSON file or inline orchestrator state) for knowing which worktrees have browser sites to tear down.
   - Files to create: `.claude-v3/scripts/worktree-merge.sh`, `.claude-v3/scripts/worktree-wp-setup.sh`, `.claude-v3/scripts/worktree-nginx.sh`, `.claude-v3/scripts/worktree-hosts.sh`, `.claude-v3/scripts/worktree-db.sh`
   - Pattern: Current scripts at `.claude/scripts/`. Path construction currently uses `WORKTREES_PARENT="${MAIN_WORKTREE}-worktrees"` — change to use `.claude/worktrees/` or accept path as parameter.
   - Validation: Run `bash -n <script>` syntax check on each script.
   - Coding template: `coding/refactor.md` -- replacing old path patterns with new
   - Validation template: `validation/lightweight.md` -- shell scripts, not runtime code
   - Context files:
     - `.claude/scripts/worktree-merge.sh` -- script to update
     - `.claude/scripts/worktree-wp-setup.sh` -- script to update
     - `.claude/scripts/worktree-nginx.sh` -- script to update
     - `.claude/scripts/worktree-hosts.sh` -- script to update
     - `.claude/scripts/worktree-db.sh` -- script to update
   - Scout config:
     - Lessons: `refactors-replace` -- replacing old path patterns
     - Recommendation: include scout (5 context files, path migration across scripts)

**Gotchas**:
- The merge script currently constructs the worktree path from task-id. With `isolation: "worktree"`, the path is determined by Claude and may not follow our naming convention. The merge script should accept the worktree path as a parameter instead of constructing it.
- The WordPress provisioning scripts use Docker container paths that map from host paths. If worktrees move from `<project>-worktrees/` to `.claude/worktrees/`, the Docker volume mapping in `docker-compose.yml` may also need updating (but that's application infrastructure, not praxis — flag for manual verification).

---

### Phase 5: Skills

**Goal**: Build all skills in `.claude-v3/skills/` with new naming, generator/evaluator pipeline, model tiering, token-based monitoring, worktree isolation, and no `/review` skill.
**Complexity**: 8hr
**Dependencies**: Phases 2, 3, 4

**Tasks**:

1. **pv3-5-1**: Build work-next orchestrator skill
   - Create `.claude-v3/skills/work-next/SKILL.md` — the core orchestrator, rebuilt to incorporate all v3 changes. Key differences from v2: uses `isolation: "worktree"` for parallel tasks (no custom worktree scripts), dispatches generator and evaluator steps (not coding and validation), handles the generator/evaluator feedback loop (3 evaluator iterations, 4 total generator calls), passes `model` field from task pipeline to Task tool, uses token-based context monitoring (250k advisory, 300k stop), no browser-testing wave (evaluator handles browser tests), no stale worktree detection (Claude manages worktrees), no `/review` suggestion at phase boundaries (review tasks are picked up naturally), simplified worktree cleanup (Claude auto-cleans, orchestrator only tears down browser sites). Retain: task selection priority logic, sequential pipeline execution, parallel batch identification, sequential merge with post-merge validation, continuation logic, error recovery principles.
   - Files to create: `.claude-v3/skills/work-next/SKILL.md`
   - Pattern: Base on current orchestrator at `.claude/skills/work-next/SKILL.md:1-640`. This is a major rewrite incorporating all v3 changes. The structure (session start, pipeline execution, parallel mode, error recovery, task completion, continuation) is preserved but content is updated throughout.
   - Validation: Review for logical consistency. Verify all references to templates and schemas point to v3 versions.
   - Coding template: `coding/skill-implementation.md` -- creates praxis skill
   - Validation template: `validation/lightweight.md` -- only markdown
   - Context files:
     - `.claude/skills/work-next/SKILL.md` -- current orchestrator to evolve
     - `.claude-v3/templates/handoff/evaluator-result.md` -- new evaluator handoff format
     - `.claude-v3/references/handoff-index-schema.md` -- updated schema
     - `.claude-v3/references/task-folder-schema.md` -- updated schema with model field
     - `.claude-v3/templates/base/standard-pipeline.yaml` -- new pipeline structure
     - `.claude/specs/praxis-v3/spec.md` -- all requirements
   - Scout config:
     - Lessons: `refactors-replace` -- removing old worktree/validation/review patterns
     - Recommendation: include scout (6 context files across skills, templates, schemas, spec; 4hr complexity)

2. **pv3-5-2**: Build planning skills (create-spec, create-plan, create-tasks)
   - Create `.claude-v3/skills/create-spec/SKILL.md` — based on current but with `model: opus` and `effort: max` in frontmatter (or equivalent configuration for extended thinking). Create `.claude-v3/skills/create-plan/SKILL.md` — based on current but with opus + extended thinking, updated template suggestion section to reference generator/evaluator templates instead of coding/validation, updated context file suggestion section. Create `.claude-v3/skills/create-tasks/SKILL.md` — based on current but with opus + extended thinking, generator/evaluator naming in template selection and folder creation, `model` field in pipeline steps, `default_model` in task entries, updated manifest examples, updated commit message format in Phase 8.
   - Files to create: `.claude-v3/skills/create-spec/SKILL.md`, `.claude-v3/skills/create-plan/SKILL.md`, `.claude-v3/skills/create-tasks/SKILL.md`
   - Pattern: Base on current skills at `.claude/skills/create-spec/SKILL.md`, `.claude/skills/create-plan/SKILL.md`, `.claude/skills/create-tasks/SKILL.md`. Key changes: frontmatter additions, generator/evaluator naming, model fields, commit message format.
   - Validation: Verify all 3 files created. Check that template references point to v3 naming.
   - Coding template: `coding/skill-implementation.md` -- creates praxis skills
   - Validation template: `validation/lightweight.md` -- only markdown
   - Context files:
     - `.claude/skills/create-spec/SKILL.md` -- current skill to evolve
     - `.claude/skills/create-plan/SKILL.md` -- current skill to evolve
     - `.claude/skills/create-tasks/SKILL.md` -- current skill to evolve
     - `.claude-v3/templates/composition-diagram.md` -- updated template selection criteria
     - `.claude-v3/references/task-folder-schema.md` -- updated schema with model field
     - `.claude-v3/references/manifest-schema.md` -- updated manifest format
     - `.claude/specs/praxis-v3/spec.md` -- model tiering requirements (lines 84-89), commit format (lines 182-188)
   - Scout config:
     - Lessons: none
     - Recommendation: include scout (7 context files across skills, templates, schemas, spec; 2hr complexity)

3. **pv3-5-3**: Build management and utility skills
   - Copy and adapt remaining skills to `.claude-v3/skills/`: `manage-tasks/SKILL.md`, `manage-progress/SKILL.md`, `review-progress/SKILL.md`, `review-spec/SKILL.md`, `pause/SKILL.md`, `mermaid-diagram/SKILL.md` (with `reference/` subdir), `generate-diagram/SKILL.md`, `compact-lessons/SKILL.md`, `agent-browser/SKILL.md` (with `references/` and `templates/` subdirs). These skills need minimal changes — primarily updating any references to coding/validation step names if they appear, and ensuring they reference v3 conventions. Do NOT create a `review/` skill — it is intentionally omitted in v3.
   - Files to create: ~10 skill files + supporting files in `.claude-v3/skills/`
   - Pattern: Most of these are near-copies with minor naming updates. The `agent-browser` skill has subdirectories that need copying.
   - Validation: Verify all skill directories created. Spot-check for any remaining references to old step names.
   - Coding template: `coding/skill-implementation.md` -- creates praxis skills
   - Validation template: `validation/lightweight.md` -- only markdown
   - Context files:
     - `.claude/skills/manage-tasks/SKILL.md` -- skill to adapt
     - `.claude/skills/manage-progress/SKILL.md` -- skill to adapt
     - `.claude/skills/review-progress/SKILL.md` -- skill to adapt
     - `.claude/skills/pause/SKILL.md` -- skill to adapt
     - `.claude/skills/agent-browser/SKILL.md` -- skill to adapt (has subdirs)
   - Scout config:
     - Lessons: none
     - Recommendation: include scout (5 context files, 2hr complexity, many files to review)

**Gotchas**:
- Extended thinking configuration (assumption A4) — if skill frontmatter doesn't support `model` or `effort` fields, the planning skills task (pv3-5-2) will need to use a different mechanism. The coding agent should research this before writing.
- The `agent-browser` skill has `references/` and `templates/` subdirectories that need copying in full.
- The `mermaid-diagram` skill has a `reference/` subdirectory.

---

### Phase 6: Diagrams

**Goal**: Build updated praxis diagrams in `.claude-v3/diagrams/praxis/` reflecting the new pipeline, worktree, and feedback architecture.
**Complexity**: 1.5hr
**Dependencies**: Phase 5

**Tasks**:

1. **pv3-6-1**: Build updated praxis diagrams
   - Create `.claude-v3/diagrams/praxis/task-execution-pipeline.md` — show the generator/evaluator loop (scout → generator → evaluator ↔ generator up to 3 iterations → documentation) instead of the linear coding → validation chain. Create `.claude-v3/diagrams/praxis/orchestrator-control-flow.md` — show simplified worktree lifecycle (isolation: "worktree" instead of shell scripts), generator/evaluator step names, token-based monitoring, no `/review` suggestion. Create `.claude-v3/diagrams/praxis/template-composition-flow.md` — show generator/evaluator template selection instead of coding/validation. Create `.claude-v3/diagrams/praxis/feedback-loop.md` — include process reflections in the learning cycle. Create `.claude-v3/diagrams/praxis/scout-agent-flow.md` — carry forward with minor naming updates (coding → generator in downstream references).
   - Files to create: 5 diagram files in `.claude-v3/diagrams/praxis/`
   - Pattern: Base on current diagrams at `.claude/diagrams/praxis/`. Update mermaid syntax for new naming and flows.
   - Validation: `/mermaid-diagram validate` on each diagram (run against the `.claude-v3/` copies).
   - Coding template: `coding/skill-implementation.md` -- creates praxis diagrams
   - Validation template: `validation/lightweight.md` -- only markdown
   - Context files:
     - `.claude/diagrams/praxis/task-execution-pipeline.md` -- current diagram to evolve
     - `.claude/diagrams/praxis/orchestrator-control-flow.md` -- current diagram to evolve
     - `.claude/diagrams/praxis/template-composition-flow.md` -- current diagram to evolve
     - `.claude/diagrams/praxis/feedback-loop.md` -- current diagram to evolve
     - `.claude/diagrams/praxis/scout-agent-flow.md` -- current diagram to evolve
     - `.claude-v3/skills/work-next/SKILL.md` -- source of truth for orchestrator flow
   - Scout config:
     - Lessons: `diagrams-during-planning` -- diagrams should accurately reflect the system
     - Recommendation: include scout (6 context files spanning diagrams and skills, 1.5hr complexity)

---

### Phase 7: Cutover

**Goal**: Rename directories, verify the new system works, create settings, clean up.
**Complexity**: 1hr
**Dependencies**: All prior phases

**Tasks**:

1. **pv3-7-1**: Pre-cutover verification
   - Before the rename ceremony, verify `.claude-v3/` is complete. Check that all expected directories exist. Check that all expected files exist (skills, templates, schemas, scripts, diagrams). Verify no files reference `.claude-v3/` in their content (internal references should use relative paths or `.claude/` which will be correct after rename). Run `rg "window_percentage" .claude-v3/` to confirm zero results. Run `rg "step: coding" .claude-v3/` and `rg "step: validation" .claude-v3/` to confirm zero results (only generator/evaluator). Run `rg "/review" .claude-v3/skills/` to confirm no review skill references. Create `.claude-v3/settings.local.json` without the `additionalDirectories` entry (permissions only, no worktree directory reference).
   - Files: `.claude-v3/settings.local.json` (create), various verification checks
   - Validation: All verification checks pass.
   - Coding template: `coding/general.md` -- verification and settings creation
   - Validation template: `validation/lightweight.md` -- no runtime code
   - Context files:
     - `.claude/specs/praxis-v3/spec.md` -- acceptance criteria to verify against (lines 198-207)
     - `.claude/settings.local.json` -- current settings to adapt (remove additionalDirectories)
   - Scout config:
     - Lessons: none
     - Recommendation: skip scout (2 context files, 30min complexity)

2. **pv3-7-2**: Execute cutover ceremony
   - Rename `.claude` to `.claude-old`. Rename `.claude-v3` to `.claude`. Add `.claude/worktrees/` to `.gitignore`. Verify git status shows the expected changes. Note in commit message that the sibling `<project>-worktrees/` directories should be manually deleted by the user.
   - Files: Directory renames, `.gitignore` update
   - Validation: `ls .claude/skills/` shows v3 skills (no `review/`). `ls .claude/templates/evaluator/` exists. `cat .claude/templates/base/standard-pipeline.yaml` shows generator/evaluator steps.
   - Coding template: `coding/general.md` -- directory operations
   - Validation template: `validation/lightweight.md` -- no runtime code
   - Context files:
     - `.claude/specs/praxis-v3/spec.md` -- cutover requirements
   - Scout config:
     - Lessons: none
     - Recommendation: skip scout (1 context file, 15min complexity)

3. **pv3-7-3**: Post-cutover verification and `.claude-old` cleanup
   - Verify the renamed `.claude/` works: check that CLAUDE.md is findable, skills are listed, templates exist. Run a quick sanity check. After human confirms everything is working, delete `.claude-old/` directory.
   - Files: `.claude-old/` (delete after confirmation)
   - Validation: System responds correctly to skill queries. No errors from missing files.
   - Coding template: `coding/general.md` -- verification and cleanup
   - Validation template: `validation/lightweight.md` -- no runtime code
   - Context files:
     - `.claude/specs/praxis-v3/spec.md` -- acceptance criteria
   - Scout config:
     - Lessons: none
     - Recommendation: skip scout (1 context file, 15min complexity)

**Gotchas**:
- The rename ceremony must happen in the correct order: `.claude` → `.claude-old` THEN `.claude-v3` → `.claude`. If reversed, there's a moment with no `.claude/` directory.
- The `.claude/specs/praxis-v3/` directory is inside `.claude/` which gets renamed to `.claude-old/`. But the spec was also copied to `.claude-v3/specs/praxis-v3/` in Phase 1, so it survives the rename.
- After cutover, the praxis-v3 spec's task folders are in `.claude-old/specs/praxis-v3/tasks/` (since we didn't copy active task folders to `.claude-v3/`). The spec and plan are in both locations, but the task execution artifacts are only in `.claude-old/`. This is fine — the tasks are complete by cutover time.

---

## Diagram Impact

- `.claude-v3/diagrams/praxis/orchestrator-control-flow.md`: built fresh in pv3-6-1 — shows new worktree isolation and generator/evaluator pipeline
- `.claude-v3/diagrams/praxis/task-execution-pipeline.md`: built fresh in pv3-6-1 — shows generator/evaluator loop
- `.claude-v3/diagrams/praxis/template-composition-flow.md`: built fresh in pv3-6-1 — shows updated template selection
- `.claude-v3/diagrams/praxis/feedback-loop.md`: built fresh in pv3-6-1 — includes process reflections
- `.claude-v3/diagrams/praxis/scout-agent-flow.md`: built fresh in pv3-6-1 — minor naming updates
- `.claude/diagrams/architecture/*`: unchanged, copied in Phase 1
- `.claude/diagrams/preview/*`: unchanged, copied in Phase 1

## Lesson Suggestions

- **Phase 1**: none — straightforward file copy
- **Phase 2**: none — building fresh templates, no removal risk
- **Phase 3**: none — building fresh schemas
- **Phase 4**: `refactors-replace` — replacing old path patterns in scripts
- **Phase 5**: `refactors-replace` — orchestrator rebuild removes old patterns
- **Phase 6**: `diagrams-during-planning` — diagrams must accurately reflect the system
- **Phase 7**: none — verification and directory operations

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
  - Example: "Base on current orchestrator at `.claude/skills/work-next/SKILL.md:1-640`"
  - Example: "Mechanical validation logic from `.claude/templates/validation/full-suite.md:1-98`"

- [x] No placeholders or TODOs in implementation steps
  - Every task specifies which files to create and what content they should contain

- [x] Every task has executable validation command
  - Bootstrap: `ls -R .claude-v3/`
  - Scripts: `bash -n <script>`
  - Cutover verification: `rg "window_percentage"`, `rg "step: coding"`, directory listings
  - All tasks: lightweight validation (markdown files)

- [x] Integration points mapped to specific files
  - Orchestrator references schemas, templates, and config by specific paths
  - Create-tasks references composition diagram, task-folder schema, manifest schema

- [x] Gotchas documented with mitigation strategies
  - Bootstrap paradox → `.claude-v3/` parallel build
  - Merge script path construction → accept path as parameter
  - Extended thinking configuration → research before modifying
  - Rename ceremony order → `.claude` → `.claude-old` first

- [x] External dependencies have versions specified
  - No external dependencies. All changes are to internal praxis files.

- [x] Template selections have rationale
  - Every task includes coding and validation template with rationale

- [x] Context files reference actual codebase paths
  - All context files are verified paths from codebase exploration

## Codebase Patterns Identified

- **Skill structure**: YAML frontmatter + markdown body. All under `.claude/skills/{name}/SKILL.md`.
- **Template structure**: "Your Task", "Context", "How to Work", "Boundaries", "Output Format" sections. Under `.claude/templates/{category}/{variant}.md`.
- **Handoff format**: Markdown templates defining YAML-structured output. Under `.claude/templates/handoff/`.
- **Schema references**: Field-level documentation with examples. Under `.claude/references/`.
- **v2 migration pattern**: Build in parallel directory → cutover ceremony → verify → cleanup old. Proven in praxis-v2 spec.

## Deviation Budget

**Expected deviations**: 2-3 per 16 tasks (below average)
**Reasoning**: Building fresh in `.claude-v3/` reduces deviation risk compared to in-place editing — each task creates new files rather than modifying existing ones, so there are fewer "does the edit break something" surprises. Main deviation risk is around assumptions A1 (isolation: "worktree" behavior) and A4 (extended thinking configuration).

## Dependencies & Integration Points

**External dependencies**: None.

**Integration points**:
- `work-next/SKILL.md` references `task-folder-schema.md`, `handoff-index-schema.md`, `config/commands.json`
- `create-tasks/SKILL.md` references `composition-diagram.md`, `task-folder-schema.md`, `manifest-schema.md`
- Generator templates reference `handoff/generator-result.md`
- Evaluator template references `handoff/evaluator-result.md` and `config/commands.json`
- Documentation templates reference `handoff/documentation-result.md`
- Review templates reference all handoff formats + process reflections
- Scripts reference `.claude/worktrees/` paths (post-cutover)

## Risk Assessment

**High risk areas**:
- Evaluator template complexity (pv3-2-2): Merging full-suite validation, browser testing, and qualitative review into one template. Mitigation: keep mechanical checks close to current full-suite; add qualitative review as distinct section after checks pass.
- Orchestrator rebuild (pv3-5-1): Largest single task, many interconnected changes. Mitigation: base on current orchestrator structure, change content not architecture.

**Unknown complexity**:
- Extended thinking configuration (pv3-5-2): Mechanism unclear until researched.
- Worktree path discovery after `isolation: "worktree"` (pv3-5-1): How the orchestrator gets the path. Mitigation: fall back to `git worktree list`.

## Success Criteria

- [ ] `.claude-v3/` contains complete, self-consistent praxis system
- [ ] No `/review` skill in `.claude-v3/skills/`
- [ ] Generator/evaluator pipeline in all templates, schemas, skills, and diagrams
- [ ] Model fields in pipeline schemas and standard pipeline template
- [ ] Process reflection format and consumption in review templates
- [ ] `[task-id]: type - message` commit format in documentation templates
- [ ] Token-based monitoring (250k/300k) in orchestrator and schemas
- [ ] Zero references to `window_percentage`, `step: coding`, `step: validation`, `step: browser-testing` in `.claude-v3/`
- [ ] WordPress provisioning scripts work with `.claude/worktrees/` paths
- [ ] Planning skills configured for opus with extended thinking
- [ ] Cutover ceremony completes cleanly
- [ ] No regression in existing functionality
