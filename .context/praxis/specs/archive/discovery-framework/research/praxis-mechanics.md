# Research: Praxis Framework Mechanics

Source: Phase 2 research agents during create-spec for discovery-framework. Captures the exact praxis patterns that discovery will borrow.

## Framework and context split

`.frameworks/<name>/` holds portable infrastructure with `routes.md` as the grouped route index (stage headings, trigger phrases per route), `routes/<name>/SKILL.md` as individual skills one directory deep, `references/` for shared docs like communication-style.md, `docs/` for framework documentation, `diagrams/` for framework-level pipeline diagrams, and optionally `scripts/` for utility scripts not invoked by skills. The paired `.context/<name>/` holds project-local state populated by the init route — never by framework files directly.

## SKILL.md frontmatter

Fields are `name` (required, matches directory name), `description` (required, includes trigger phrases for routing), `model` (optional, opus/sonnet/haiku), `effort` (optional, min/typical/max), `argument-hint` (optional, shows expected argument shape), `user-invocable` (optional, omitted when skill is only called from other skills). Skills document their expected arguments via `argument-hint`. The description contains trigger phrases so the routing protocol can match user intent without explicit slash commands.

## Init route 5-step pattern

Step 1 idempotence check: before writing anything, read the target `.context/` directory. If non-empty, refuse with a specific message listing what exists. Step 2 create directories in strict order. Step 3 write scaffold files with canonically specified content — no placeholders, no project-specific values. Step 4 verify in three sub-steps: directory existence, file existence and non-emptiness, format validity (parse YAML as YAML, JSON as JSON). If verification fails, stop and report the gap rather than continuing. Step 5 success report listing all created directories and files, plus next-step instructions for the user.

## Index YAML schemas

Praxis uses three canonical index YAML files. The lessons index carries `total_lessons` (manually maintained), `weight_scale` (fixed 1-5 with semantic labels: emerging, repeated, established, core, fundamental), `categories` (closed set defined at init), and a `lessons` array where each entry is id, weight, category, summary, and file pointer. The tasks index per spec carries spec name, timestamp, current phase, next task pointer, meta section with phase definitions and rules, and a tasks array with full pipeline metadata per task. The progress index per spec carries spec name, session counter, and an array of session entries linking timestamp, task id, status, and file pointer.

## Skill loading patterns

Pattern one is read-then-glob-then-read-all used by create-spec, create-plan, and manage-tasks: read the index file for summaries, glob the detail directory, read all matched files in parallel. Pattern two is conditional path resolution used by work-next: check if dynamic context is present in pipeline definition, resolve from:{step-name} to the latest handoff entry, pass the resolved path to the subagent. Pattern three is spec-relative paths: all paths relative to the spec folder, allowing skills to be invoked with a spec-path argument and work with consistent references.

## Lessons evolution loop (full shape)

The lessons system is not just "write lessons, compact when full" — it is the tail of a larger feedback loop. During task execution, handoff files record how the task was carried out, which lessons were applied, how evaluation ran. End-of-phase review reads these handoffs alongside code changes and promotes lesson weights, creates new lessons, and updates or creates templates. Code review contributes further signal. Compact-lessons is the pruning step at the end of that loop, not the whole mechanism.

This maps to discovery as: session runs, session artefact records execution detail (questions asked, answers produced, confidence annotations, user-flagged insights), end-of-category retrospective reads artefacts and produces corpus changes (question weight promotions, new questions, framework definition updates), periodic compact-questions prunes.

## Access tiers enforcement

Index-only versus full-detail loading is enforced in SKILL.md code directly, not via configuration. Each skill explicitly states whether it reads just the index or globs all detail files. Skills needing deep wisdom load everything; orientation-level skills load the index summary only. No central gating mechanism.

## Write patterns

Lessons, progress sessions, and other accumulating state follow a two-step write: author the detail markdown file first, then edit the index YAML to register the entry. This keeps the index the single source of truth while allowing rich per-entry content.

## Idiosyncrasies worth knowing

No nested subagents — all Task calls are first-level, spawned from the skill directly. No project-specific values in `.frameworks/` — everything there is portable; project-local values live in `.context/`. The manifest.yaml in a task folder is provenance not a recipe — records which templates were used to create the task, not an instruction for later edits. Handoffs are subagent contracts — the only way for subagents to communicate with the orchestrator; the orchestrator does not read code or config files directly. Templates are reference material and inspiration rather than decision trees — skills have full freedom to adapt or depart from catalogue patterns.

## Discovery-specific borrows

From this research, discovery will borrow the framework/context split exactly, the init route 5-step pattern exactly, SKILL.md frontmatter conventions exactly, routes.md grouping and trigger-phrase convention exactly, index-plus-detail-file pattern for both the question corpus and the framework registry, two-step write pattern for sessions and corpus mutations, access-tier enforcement via explicit skill-level directives, and spec-relative path conventions (subject-relative in discovery's case). Discovery will not borrow praxis's task pipeline, orchestrator-handoff patterns, or progress session schema — those are specific to convergent implementation work and do not fit accretion workflows.
