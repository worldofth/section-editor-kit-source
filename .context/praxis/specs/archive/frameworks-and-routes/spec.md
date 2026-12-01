# Feature: Frameworks and Routes

## Problem Statement

Praxis currently lives inside `.claude/` alongside Claude-Code-native content (the third-party `agent-browser` skill, `parallel-worktrees` execution scaffolding, settings, hooks). There is no clean way to add a second framework beside it — a second body of prompts, templates, lessons, and workflows with its own identity and lifecycle would have to be merged into the same `.claude/` tree, colliding with praxis and losing coherence. The boundary between praxis-the-framework and this-project-the-context is implicit; portability to another project is a manual, error-prone copy operation.

This spec reorganises the work into three clearly-bounded trees. `.claude/` keeps Claude-Code-native and third-party content. `frameworks/praxis/` holds the praxis framework itself as portable infrastructure. `context/praxis/` holds this project's praxis state — its lessons, specs, diagrams, and scaffolds. Additional frameworks sit beside praxis under `frameworks/` with matching context sub-trees under `context/`, with no cross-framework coupling.

Invocation changes too. Skills today are auto-discovered via YAML frontmatter and exposed as slash commands, which eagerly loads their metadata into every session. This spec replaces skills with routes: lazily-loaded prompt files indexed by a human-readable `routes.md` per framework, navigated through natural-language intent recognition rather than slash syntax. CLAUDE.md becomes a thin pointer to `frameworks/README.md`, which teaches Claude how the routing protocol works and registers the available frameworks. This gives the author direct control over what enters the context window and when, trading the convenience of auto-discovery for precise context curation and for the ability to run different frameworks in different sessions without each loading the other.

A new `init` route generates a fresh `context/praxis/` skeleton so that adopting praxis in a new project — or regenerating the context folder during iteration on this spec — is a single idempotent operation rather than a manual scaffolding task.

## Epistemic Humility

### What We Know (HIGH confidence)

The three-tree split has a sharp operational definition that resolves every file in the current `.claude/` tree without a gray zone: `.claude/` holds Claude-Code-native and third-party content that was never authored as part of praxis, `frameworks/praxis/` holds framework mechanics (how praxis runs: pipelines, composition, handoff formats, evaluators, orchestration), and `context/praxis/` holds project-specific state and scaffolds (lessons, specs, project diagrams, templates the user fills in per feature).

Migration is textually heavy but architecturally clean. The inventory is 13 user-authored skills becoming routes, 42 templates splitting across framework and context, 30 lessons moving to context, 4 praxis diagrams moving to framework, 8 project diagrams moving to context, 4 docs and 4 references moving to framework, 9 worktree scripts moving to framework, and 2 live spec indexes moving to context. Hardcoded `.claude/...` path references total roughly 172 (105 in skills, 67 in templates and references), with the densest concentrations in `create-next-task`, `work-next`, `composition-diagram.md`, and `review/review-fix.md`.

Praxis skills have zero coupling to `settings.json`, hooks, or other Claude-Code-harness configuration. This is the cleanest pre-condition: the pivot away from Claude-Code-native invocation does not have to unwind any hook wiring, any permission rules, or any keybinding integrations.

The `init` route has a small and well-specified seed set. It produces `context/praxis/` with an empty `spec.md` placeholder, empty `specs/active.yaml` and `specs/completed.yaml` indexes, empty `lessons/index.yaml`, empty `tasks-index.yaml`, empty `progress-index.yaml`, copies of the `session.md` and `lesson-detail.md` scaffold templates, and a `config/commands.json` template or prompt for user population.

Nothing in `.claude/` is deleted by this spec. Content is copied, not moved, so the pre-migration state remains fully functional throughout and a future spec (or a manual pass) can handle the clean-up of the old `.claude/` locations once the new trees are validated.

### What We're Assuming (MEDIUM confidence)

Natural-language intent recognition will reliably route "let's create a spec using praxis" through `CLAUDE.md` → `frameworks/README.md` → `frameworks/praxis/routes.md` → the specific route file. Phase 8 exercises this end-to-end; if disambiguation fails or Claude fails to traverse the chain, route descriptions in `routes.md` will need to be sharpened.

The Claude-Code-specific frontmatter fields in migrated route files (`argument-hint`, `user-invocable`, `model`, `effort`) become inert but harmless once the file lives outside `.claude/skills/`. Leaving them in place preserves route-author intent as documentation without destabilising prompts that currently work.

Placing all `worktree-*.sh` scripts (generic and WP-specific) in `frameworks/praxis/scripts/` is accepted as a known imperfection. The WP-specific scripts (`worktree-wp-setup.sh`, `worktree-nginx.sh`, `worktree-hosts.sh`) bleed project detail into framework territory. The trade-off is accepted because splitting them now is more disruptive than the benefit of a clean boundary; a future project adopting praxis will need to adapt these scripts for its own environment.

The three project-bleed generator templates (`add-field-type-yaml.md`, `test-values.md`, `browser-procedure.md`) belong in `context/praxis/templates/` as project-specific scaffolds rather than in the framework. These contain WP-component-editor-specific paths, credentials, or schema references that would need refactoring to be framework-generic; for v1 they are honestly treated as project-bleed content.

`config/commands.json` is project-specific (WordPress URLs, credentials, npm validation commands) and belongs in `context/praxis/config/`. This differs from an initial read that treated it as harness-level, but the user correctly identified it as per-project content that a different project would author for itself.

Populating `context/praxis/` with project content happens in a dedicated late phase *after* `init` is built and validated, so that `init` is built and tested against an empty canvas rather than a pre-populated one. This inverts typical migration sequencing but is deliberate: it forces `init` to be honest about what it produces, and it means the context folder can be wiped and regenerated freely during iteration.

### What We Don't Know (Questions to resolve)

The exact prose of `frameworks/README.md` that makes Claude reliably recognise framework-signal and traverse the route chain. We have the structural intent but not the wording. First authoring plus Phase 8 validation will settle it.

Whether natural-language routing degrades gracefully under ambiguous user intent ("let's plan something," "work on this"). We believe Claude can ask clarifying questions when framework-signal is absent, but the behaviour under partial-signal is unverified.

Whether the path-rewrite sweep catches every reference form. The audit found `.claude/...` paths plus relative path anchors (`templates/...`, `lessons/...`). Edge cases (URL-encoded, Windows-style backslash, embedded in code blocks) may require additional sweep rules discovered during Phase 2.

Whether any archived progress sessions or MEMORY.md entries referencing `/slash-command` syntax cause confusion during routing. These are decaying references and are expected to be harmless, but Phase 8 validation will audit them.

Whether the second framework the user plans to build next will surface any missing generality in this design. The current design is a one-framework instantiation; the second framework is the real proof of portability. Phase 8 cannot test this — only the subsequent spec will.

### How We'll Learn

Each phase's evaluator includes a grep-for-stale-paths sweep in addition to the standard lint and type-check steps, catching any `.claude/lessons/`, `.claude/templates/`, `.claude/skills/`, or `.claude/config/` references that should have been rewritten.

Phase 5 explicitly validates `init` by running it against an empty `context/praxis/` target and comparing the produced skeleton against the documented seed set. Any gap or extraneous content is a signal to iterate on `init`.

Phase 8 exercises one real route end-to-end — likely `create-spec` against a throwaway feature seed — to confirm that natural-language routing resolves correctly, that the route content renders without path-reference errors, and that the downstream dialogue proceeds as today's skills do.

The subsequent spec (a second framework built using the new praxis) is the ultimate reality test of portability. If that spec surfaces gaps in framework generality, those become inputs to a future praxis refinement rather than this spec's scope.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Natural-language routing resolves CLAUDE.md → frameworks/README.md → routes.md → route file reliably | Assumed (medium confidence) | Partially validated (Phase 8) | Phase 8 | Evidence-based traversal of the create-spec route (prompt "let's create a spec using praxis for \<throwaway feature\>") | Phase 8 Sub-phase 1c traced the chain end-to-end by reading each file in sequence: `.claude/CLAUDE.md` → `frameworks/README.md` (Case 1: framework+operation signals present) → `frameworks/praxis/routes.md` (create-spec distinguishable from create-plan/create-tasks) → `frameworks/praxis/routes/create-spec/SKILL.md` (frontmatter intact, internal links resolve, zero stale `.claude/` path refs). All five verification steps PASS. Limitation: this is an evidence-based traversal, not a live fresh-session test — it confirms the chain structure and prose are correct but cannot prove that Claude in an actual fresh session will recognise the framework signal without a real invocation. Final proof belongs to actual post-spec use. |
| A2 | Claude-Code-specific frontmatter fields become inert but harmless in routes | Assumed (medium confidence) | Partially validated (Phase 2) | Phase 2 routes migration | Observe whether any field causes unexpected behaviour when route files sit outside `.claude/skills/` | Phase 2: frontmatter preserved byte-identical across 13 routes (sole exception: mermaid-diagram `description:` rewrite per Gotcha 4 — a path-content rewrite, not a field-semantic change). Structural preservation confirmed; runtime inertness pending Phase 5 init exercise and Phase 8 end-to-end route run. |
| A3 | Placing all worktree scripts (generic and WP-specific) in frameworks/praxis/scripts/ is acceptable | Assumed (medium confidence, imperfection accepted) | Pending | Future spec that ports praxis to a non-WordPress project | Observe cost of adapting scripts for new environment | - |
| A4 | Path-rewrite sweep catches all reference forms | Assumed (medium confidence) | Validated (Phase 2 route shape + Phase 6 context shape) | Phase 2 and Phase 6 path-sweep evaluator check | Grep for residual `.claude/` path strings after rewrite | Phase 2: primary grep sweep returned zero hits across 18 destination files; 12 path-rewrite families caught every `.claude/` form present. One documented host-layer-prose preserve (create-next-task:244) and 4 architecturally-preserved `.claude/parallel-worktrees/` refs in work-next. Route-shape evidence strong; context-shape check pending Phase 6. Phase 6: zero-hit grep sweep (both `.claude/(lessons\|templates\|references\|docs\|scripts\|config\|diagrams/*\|skills)` and `.claude/specs/(?!archive)`) across 58 destination files in `context/praxis/`; archive-preservation carve-out correctly applied to the 23 archive entries in the live completed.yaml index (preserved byte-identical to source) and to two diagram frontmatter `spec:` fields. Context-shape path rewrites now validated at parity with Phase 2's route-shape validation; the ten-family rewrite table catches every reference form observed across both migration phases. |
| A5 | init produces a complete and correct scaffold on empty context/praxis/ | Assumed (high confidence) | Validated | Phase 5 | Run init against empty target, diff against documented seed set | Phase 5 executed init against an empty `context/praxis/` via the evaluator-first pipeline on 2026-04-22; the produced tree contained exactly 11 directories and 13 files matching the seed-set manifest byte-for-byte (all six YAML files and `commands.json` parse clean, Phase B/C structural audit). Idempotence was confirmed in Phase D: re-execution on the populated target refused gracefully with a quality-assessed refusal message (actual entries listed, two remedies named, "no files written" statement present) and the sha256sum snapshot diff returned `DIFF CLEAN`. Wipe-and-regenerate fidelity was confirmed in Phase E: `rm -rf context/praxis` followed by re-execution produced a byte-identical tree per sha256sum comparison. Phase F's project-agnostic grep (`rg -i "wp-component-editor\|wce-config\|wordpress\|npm run\|make up\|docker"`) returned zero functional hits — the two matches in `commands.json` are angle-bracket placeholder strings explicitly allowed by the portability discipline. The evaluator passed iteration 1; the generator was skipped as designed. |
| A6 | config/commands.json belongs in context/praxis/config/ as project-specific | Confirmed (user correction) | Confirmed | Pre-implementation | User clarification during Phase 4 | Confirmed; implemented in Phase 4 (init writes `context/praxis/config/commands.json` at the documented path per seed-set manifest). |
| A7 | Context content is populated after init is built and validated, not before | Confirmed (user correction) | Confirmed | Pre-implementation | User clarification during Phase 4 | Confirmed |
| A8 | frameworks/README.md carries the routing protocol; CLAUDE.md points at it | Confirmed (user decision) | Confirmed | Pre-implementation | User clarification during Phase 4 | Confirmed |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Framework tree | Build `frameworks/praxis/` structure. Copy (not move) all FRAMEWORK-classified content from `.claude/` to the new tree: framework templates (base pipelines, generator variants excluding the three project-bleed ones, evaluator variants, documentation variants, review templates, handoff schemas, composition-diagram.md), docs, references, praxis pipeline diagrams, and all worktree scripts including the WP-specific ones. Rewrite internal path references so framework content points at its new framework locations and at the planned context locations for cross-tree references. No content from `.claude/` is deleted. Refactor template for the rewrites (old-approach-is-copied-not-removed is a deliberate v1 choice; the classic refactors-replace discipline does not apply here since we are extending alongside, not replacing). | pending | - | [project-plan.md#phase-1-framework-tree](project-plan.md#phase-1-framework-tree) |
| 2 | Routes migration | Copy the 13 praxis skills from `.claude/skills/` to `frameworks/praxis/routes/`, one directory per route. Rewrite the roughly 105 hardcoded path references per family: `.claude/lessons/` → `context/praxis/lessons/`, `.claude/templates/<framework-path>/` → `frameworks/praxis/templates/<framework-path>/`, `.claude/templates/<scaffold-path>/` → `context/praxis/templates/<scaffold-path>/`, `.claude/config/commands.json` → `context/praxis/config/commands.json`, `.claude/references/` → `frameworks/praxis/references/`, `.claude/specs/` → `context/praxis/specs/`, `.claude/diagrams/praxis/` → `frameworks/praxis/diagrams/`, `.claude/diagrams/architecture/` and `.claude/diagrams/preview/` → `context/praxis/diagrams/`, `.claude/scripts/` → `frameworks/praxis/scripts/`, `.claude/context/research/` → `context/praxis/research/`. Frontmatter fields are preserved as-is. General template work with careful path-family discipline. | pending | 1 | [project-plan.md#phase-2-routes-migration](project-plan.md#phase-2-routes-migration) |
| 3 | routes.md authoring | Author `frameworks/praxis/routes.md` as a grouped index of all routes with a brief two-to-three-line description per route explaining purpose and when to use it. Groupings follow workflow stage: authoring (create-spec, create-plan, create-tasks), execution (create-next-task, work-next), maintenance (manage-tasks, manage-progress, review-progress, compact-lessons), reflection (pause, review-spec), diagrams (generate-diagram, mermaid-diagram), bootstrap (init). The file opens with a short preamble explaining the lazy-loading contract so Claude reading it understands how to use it. Skill-implementation template: this is praxis infrastructure authoring. | pending | 2 | [project-plan.md#phase-3-routesmd-authoring](project-plan.md#phase-3-routesmd-authoring) |
| 4 | init route | Author the init route at `frameworks/praxis/routes/init/`. The route scaffolds a fresh `context/praxis/` tree: creates `diagrams/`, `lessons/`, `specs/`, `templates/`, `config/`, and `research/` subdirectories; writes an empty `lessons/index.yaml`, `tasks-index.yaml`, and `progress-index.yaml` with the correct schema headers; writes empty `specs/active.yaml` and `specs/completed.yaml`; copies the scaffold templates (`session.md`, `lesson-detail.md`, and the empty `spec.md`, `project-plan.md`, `task.md`, `diagram.md`) from framework seeds into the context templates directory; creates a `config/commands.json` stub with placeholder commented fields for the user to populate. The route is idempotent — re-running on a populated context/praxis/ folder refuses gracefully rather than overwriting. Polish this thoroughly: no corner-cutting. Skill-implementation template. | pending | 1 | [project-plan.md#phase-4-init-route](project-plan.md#phase-4-init-route) |
| 5 | Validate init | Execute init against a fresh empty `context/praxis/` target. Verify the produced scaffold matches the documented seed set exactly — every expected directory, every expected file, every expected index header. Verify idempotence by re-running and confirming graceful refusal. If any gap or extraneous output surfaces, iterate on init until clean. Evaluator-first pipeline — the assessment drives any remediation rather than starting from a code-change intention. No browser testing (init is filesystem scaffolding, not UI). | pending | 4 | [project-plan.md#phase-5-validate-init](project-plan.md#phase-5-validate-init) |
| 6 | Populate context/praxis | Copy the full CONTEXT-classified content from `.claude/` into the validated `context/praxis/` scaffold: 30 lesson files plus the existing `lessons/index.yaml` (replacing the empty one from init); the two live spec indexes (`specs/active.yaml`, `specs/completed.yaml`) with path entries rewritten to point at their eventual new locations while allowing archived specs to remain accessible via their `.claude/specs/archive/...` paths; the 8 project diagrams (architecture and preview) into `context/praxis/diagrams/`; the scaffold templates (full versions of `spec.md`, `lesson-detail.md`, `session.md`, `project-plan.md`, `task.md`, `diagram.md`, `lessons-index.yaml`, `tasks-index.yaml`, `progress-index.yaml`) into `context/praxis/templates/`; the three project-bleed generator templates (`add-field-type-yaml.md`, `test-values.md`, `browser-procedure.md`) into `context/praxis/templates/generator/`; the three browser-testing scenario templates into `context/praxis/templates/browser-testing/`; `config/commands.json` into `context/praxis/config/`. Rewrite any internal path references in these files to match the new tree. General template work; path-sweep discipline. | pending | 5 | [project-plan.md#phase-6-populate-contextpraxis](project-plan.md#phase-6-populate-contextpraxis) |
| 7 | CLAUDE.md and frameworks/README.md | Author `frameworks/README.md` as the framework registry and routing-protocol reference. It registers the available frameworks (initially just praxis, pointing at `frameworks/praxis/routes.md`), teaches Claude the lazy-loading contract ("when the user signals a framework, read that framework's routes.md; when they signal a specific route, read that route file"), and describes the framework/context convention. Rewrite `.claude/CLAUDE.md` to: point at `frameworks/README.md` for framework guidance rather than embedding routing knowledge inline; retain project-specific content (tool aliases like `rg`/`rp`, WP-specific notes, a pointer to `context/praxis/config/commands.json` for validation commands); note that `agent-browser` and `parallel-worktrees` remain in `.claude/` as harness-level content. Skill-implementation template. | pending | 1, 3, 4, 6 | [project-plan.md#phase-7-claudemd-and-frameworksreadmemd](project-plan.md#phase-7-claudemd-and-frameworksreadmemd) |
| 8 | End-to-end validation | Wipe `context/praxis/` and re-run init to confirm the full bootstrap cycle works from scratch; then re-populate via a repeat of Phase 6. Exercise the create-spec route end-to-end against a throwaway feature seed — confirm Claude reads CLAUDE.md, traverses to frameworks/README.md, then to frameworks/praxis/routes.md, then to the create-spec route file, and begins the contemplative dialogue. Grep-sweep for residual `.claude/lessons/`, `.claude/templates/`, `.claude/skills/`, `.claude/config/`, `.claude/specs/` references across the new trees that should not be there. Audit the MEMORY.md file and archived progress sessions for `/slash-command` references and record which are worth rewriting versus allowing to decay. Evaluator-first pipeline: the evaluator drives any remediation work the generator performs. | pending | 7 | [project-plan.md#phase-8-end-to-end-validation](project-plan.md#phase-8-end-to-end-validation) |

## Requirements

The new tree structure must exist as:

```
.claude/                          (unchanged by this spec; pre-migration content remains)
    CLAUDE.md                     (rewritten to point at frameworks/README.md)
    skills/agent-browser/         (unchanged)
    parallel-worktrees/           (unchanged)
    settings.local.json           (unchanged)
    specs/                        (unchanged — archived specs stay here)
    skills/, templates/, lessons/, references/, docs/, config/, scripts/, diagrams/, context/
                                  (unchanged; content has been COPIED to new locations, not moved)

frameworks/
    README.md                     (new; framework registry + routing protocol)
    praxis/
        routes.md                 (new; grouped route index)
        routes/                   (13 routes migrated from .claude/skills/ minus agent-browser)
        templates/                (framework templates: base/, generator/, evaluator/, documentation/, review/, handoff/, composition-diagram.md)
        references/               (communication-style.md, manifest-schema.md, handoff-index-schema.md, task-folder-schema.md)
        docs/                     (philosophy-guide.md, getting-started.md, troubleshooting.md, skills-reference.md)
        diagrams/                 (4 praxis pipeline diagrams)
        scripts/                  (9 worktree scripts, including WP-specific ones)

context/
    praxis/
        config/commands.json      (project-specific validation commands)
        diagrams/                 (architecture/ and preview/ diagrams from .claude/diagrams/)
        lessons/                  (30 lesson files plus index.yaml)
        specs/                    (active.yaml and completed.yaml live indexes)
        templates/                (scaffolds: spec.md, lesson-detail.md, session.md, project-plan.md, task.md, diagram.md, index YAMLs, plus the three project-bleed generator templates and browser-testing scenario templates)
        research/                 (placeholder for spec research artifacts)
```

All route files must have their path references rewritten to match the new tree. A grep for `.claude/lessons/`, `.claude/templates/`, `.claude/skills/`, `.claude/config/`, or `.claude/specs/` in any file under `frameworks/praxis/` or `context/praxis/` must return zero hits after migration.

The `init` route must produce an empty-but-correct `context/praxis/` skeleton and must be idempotent. Re-running init against a populated target refuses without modifying existing content.

CLAUDE.md must remain at `.claude/CLAUDE.md` (Claude Code auto-loads that exact path) but its content is rewritten to delegate routing knowledge to `frameworks/README.md`.

`frameworks/README.md` must teach the lazy-loading protocol clearly enough that Claude, reading it cold, can navigate to a specific route in response to natural-language intent.

## Architecture Overview

The architecture rests on a three-tree split with a clear operational distinction between each tree.

`.claude/` is host-layer content — things that either exist for Claude Code specifically (CLAUDE.md auto-load path, settings, parallel-worktrees scaffolding) or that were authored outside the user's own framework work (agent-browser). This tree is small, stable, and mostly untouched by this spec.

`frameworks/` is portable infrastructure. Each sub-framework is a self-contained body of prompts, templates, and references that describes a workflow or discipline. `frameworks/praxis/` is the user's AI development workflow framework. A future `frameworks/<other>/` sits beside it with the same internal shape. Frameworks are siloed by design — no cross-framework composition, no shared-dependency graph, no routing from one framework into another. The `frameworks/README.md` file at the top registers what is available and teaches the routing protocol.

`context/` is project-specific state. Each framework that runs in a project has a matching `context/<framework>/` tree holding its project-local lessons, specs, scaffolds, diagrams, and config. `context/praxis/` is this project's praxis history and working state. A future second framework in this project would get `context/<other>/` for its own project-specific state. Context folders are generated by their framework's `init` route and are regenerable — nothing in context is irreplaceable except the accumulated project wisdom (lessons, spec history) which the user treats as version-controlled project data.

Routing replaces skill auto-discovery. Invocation flows from CLAUDE.md (auto-loaded) to `frameworks/README.md` (read when framework-signal recognised) to `frameworks/<name>/routes.md` (read when a specific framework is active) to a specific route file (read when a specific operation is invoked). Each file in the chain is read lazily — Claude does not eagerly load routes.md or route content; it reads them in response to user intent. This gives the author precise control over what enters the context window at any point.

Natural-language intent recognition replaces slash-command syntax. Users say "let's create a spec using praxis" rather than `/create-spec`. Claude reads the chain on demand. Frontmatter fields from the original skills remain on route files as documentation but do not drive any mechanism — there is no auto-discovery, no slash registration, no user-invocable binding. Claude Code treats these files as plain markdown.

Alternatives considered and rejected: keeping skills as the invocation mechanism would have been simpler but does not solve the multi-framework problem (skill names would collide or both frameworks' skills would bloat every session's context). Keeping everything under `.claude/` with namespaced sub-directories (`.claude/praxis/`, `.claude/other-framework/`) would have preserved some auto-discovery but kept the trees tangled with agent-browser and parallel-worktrees. Splitting into two trees (framework + context) rather than three was considered but `.claude/` has real harness-level content that belongs in neither tree.

## Data Models

The routes.md index is a markdown document with a documented shape rather than a formal schema. It contains a preamble explaining the lazy-loading contract and a sequence of grouped sections. Each group has a heading naming the workflow stage (Authoring, Execution, Maintenance, Reflection, Diagrams, Bootstrap). Each route within a group is listed with its name, its relative path, and a two-to-three-line description covering purpose and when to use it. Reading routes.md gives Claude both the available surface and enough signal to disambiguate under ambiguous user intent.

The framework registry in `frameworks/README.md` is similarly markdown-shaped. It names each registered framework, its routes.md path, and a one-paragraph description of what the framework is for. It also contains a Routing Protocol section describing the CLAUDE.md → frameworks/README.md → routes.md → route-file chain.

The context tree's `specs/active.yaml` and `specs/completed.yaml` retain their existing YAML shape (list of spec entries, each with name, path, status, summary, completion date). Path entries point at spec folder locations — for active work that locations is `context/praxis/specs/<name>/`, for archived specs it remains `.claude/specs/archive/<name>/` since archived content stays put.

The `lessons/index.yaml` retains its existing shape (total_lessons integer, weight_scale string, categories list, lessons list with id/weight/category/summary/file fields). Init produces an empty version of this shape.

The `tasks-index.yaml` and `progress-index.yaml` retain their existing shapes. Init produces headers with empty content lists.

The `config/commands.json` retains its existing shape (named command families keyed by purpose — type-check, lint, test, build, docker preflight, browser testing). Init produces a stub with placeholder commented fields.

## Testing Strategy

This spec does not modify runtime code; validation therefore focuses on the migration surface rather than on TypeScript or PHP runtime behaviour.

The mechanical validation is a structured grep sweep after each phase that produces content in the new trees. The sweep looks for `.claude/lessons/`, `.claude/templates/`, `.claude/skills/`, `.claude/config/`, `.claude/specs/`, `.claude/references/`, `.claude/diagrams/praxis/`, `.claude/diagrams/architecture/`, `.claude/diagrams/preview/`, and `.claude/context/research/` path strings anywhere under `frameworks/praxis/` or `context/praxis/`. After a phase's path-rewrite pass, the expected hit count is zero for that phase's scope — any residual hits are leaks to fix.

The structural validation confirms that every file listed in the phase's migration scope exists at its destination path, is readable, and has valid content (YAML files parse, markdown files render, no zero-byte mishaps).

The behavioural validation in Phase 8 exercises one full route end-to-end. The create-spec route is the richest and most path-reference-dense route, so it is the natural choice. The exercise confirms that Claude traverses the routing chain correctly, reads the route file without errors, loads lessons and templates it references, and begins the contemplative dialogue in the same way today's skill invocation does. Any divergence is a finding.

No browser testing is needed — no product UI changes. No TypeScript type-check or lint runs on the new trees because they contain only markdown and YAML; the existing `type-check` and `lint` continue to run against product code in `src/` unchanged.

The init route is validated in Phase 5 by running it against an empty target and diffing the output against the documented seed set. Idempotence is validated by re-running and confirming graceful refusal.

## Acceptance Criteria

All framework content exists under `frameworks/praxis/` with internal path references rewritten to match the new tree. No file under `frameworks/praxis/` references a `.claude/...` path that the framework owns (references to `.claude/parallel-worktrees/` and `.claude/settings.local.json` are acceptable since those remain in `.claude/` by design).

All context content exists under `context/praxis/` with internal path references rewritten. The two live spec indexes reference archived specs at their original `.claude/specs/archive/...` locations (a deliberate cross-tree reference) and active specs at their new `context/praxis/specs/...` locations.

The init route runs against an empty `context/praxis/` target and produces a complete and correct scaffold matching the documented seed set. Re-running init against a populated target refuses gracefully without modifying existing content.

`frameworks/README.md` exists and teaches the routing protocol clearly. `frameworks/praxis/routes.md` exists, lists all 13 routes grouped by workflow stage, and gives each a meaningful description.

`.claude/CLAUDE.md` is rewritten to point at `frameworks/README.md` and retains project-specific content (tool aliases, pointer to `context/praxis/config/commands.json`).

Asking Claude to "create a spec using praxis" in a fresh session results in the expected route-resolution chain: CLAUDE.md → frameworks/README.md → frameworks/praxis/routes.md → frameworks/praxis/routes/create-spec/ → contemplative dialogue. No errors, no missing-file messages, no broken path references.

The original `.claude/` content is not deleted. The pre-migration state remains fully functional. A future spec (or a manual cleanup by the user) can remove the duplicated content from `.claude/` once the new trees are established.

## Review Triggers

After Phase 2 (routes migration) to reality-test whether the path-rewrite sweep caught everything before subsequent phases depend on it. A failed sweep here saves compound rewrites later.

After Phase 5 (init validation) to confirm init produces what Phase 6 and Phase 8 expect. An incomplete init scaffolding would cascade into the context population phase.

After Phase 8 (end-to-end validation) to reality-test whether natural-language routing actually works in practice. If routing is flaky, iteration on `frameworks/README.md` and `frameworks/praxis/routes.md` copy is the remediation path.

Upon user request at any point.
