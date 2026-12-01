---
name: create-plan
description: Break down spec into detailed implementation plan with complexity estimates. Use after spec is created, or when the user says "create a plan", "plan the implementation", "break this down", "how should we build this", or wants to go from a specification to a concrete implementation plan with phases, complexity estimates, and codebase pattern references.
argument-hint: <spec-path>
user-invocable: true
model: opus
effort: max
---

Break down a specification into a detailed implementation plan with complexity estimates, template suggestions, context file suggestions, and NO_PRIOR_KNOWLEDGE_TEST verification.

**Philosophy**: Exploration then synthesis - understand before planning.

## Context Loading on Startup

1. Read `spec.md` from the spec folder (especially phases table)
2. Read `.context/praxis/lessons/index.yaml` (lesson summaries), then Glob `.context/praxis/lessons/*.md` and Read all detail files (full collective wisdom)
3. Read `.context/praxis/config/commands.json` (validation commands)
4. Read `package.json` or equivalent (understand project structure)
5. Read `.context/praxis/templates/composition-diagram.md` (template selection criteria for generator and evaluator templates)
6. Read `.frameworks/praxis/references/task-folder-schema.md` (task folder data model for terminology alignment)
7. Run `git log --oneline -10` to see recent patterns

## Primary Tools

- **Explore agent** (Task tool with subagent_type='Explore', thoroughness="very thorough") - understand codebase architecture
- **Read** - examine similar features for patterns (read 2-3 examples in parallel)
- **WebSearch** - research gotchas, breaking changes, best practices
- **Write** - create project-plan.md

## Process

> **Recursive descent contract (section-scoped features).** When the spec describes a feature that consumes section data, the implementation plan must call out the recursive descent contract explicitly at the phase that introduces the feature's callsites. Do NOT enumerate paths to section instances in the plan; recurse the config tree by the same discriminators (`sections` / `children` / `tabs`) and invoke your feature's transform at each section-instance boundary encountered. Section instances live wherever the page-type config places them; there is no fixed location. Prescribe lesson `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5, category architecture) for the affected phase, and verify the spec's Architecture Overview names the contract. If the plan can't satisfy the descent contract without a shared helper (TS or PHP side), name the helper extraction as a discrete task rather than letting each callsite re-derive the walker.

1. **Read the spec** (especially phases table if present)
2. **Explore codebase** to understand existing patterns (internal patterns are priority)
3. **Research externally** if needed (library docs, gotchas, best practices)
4. **Discover existing diagrams** - glob `.context/praxis/diagrams/**/*.md` to find all diagrams. Read their frontmatter and descriptions to understand what each diagram documents (flows, architecture, data models, etc.). Note which diagrams are likely to be affected by which planned tasks so that `create-tasks` can assign specific diagram paths to tasks later. Include a "Diagram Impact" section in the plan listing each affected diagram and which tasks touch it.
5. **Suggest lessons per phase** -- Review the lessons loaded at startup (`.context/praxis/lessons/index.yaml` and detail files). For each phase, identify lessons whose full detail would genuinely help the generator agent avoid a known mistake. Not every phase needs lessons -- only prescribe where there's a specific risk pattern that matches a lesson's "when it applies" section. Include a "Lesson Suggestions" section in the plan output noting which lesson IDs apply to which phases, with brief rationale.
6. **Suggest templates per task** -- For each task, apply the decision criteria from `composition-diagram.md` to recommend template selections. These suggestions become defaults that `create-tasks` presents to the human during composition. Include rationale for each selection so the human can evaluate the recommendation. See the "Template Suggestions" section below for details.
7. **Suggest context files per task** -- For each task, identify specific existing files that the generator agent will need as static context. These are architecture notes, pattern examples, related component code, relevant test files, and reference documentation. Use actual codebase paths (the NO_PRIOR_KNOWLEDGE_TEST requires this). See the "Context File Suggestions" section below for details.
8. **Collaborative planning** with human:
   - Identify logical phases/milestones
   - Break phases into tasks
   - Assess complexity for each task
   - Complexity scale: 15min, 30min, 1hr, 2hr, 4hr, 8hr, 16hr
   - Based on experience/feel, not deterministic
9. **Delegate-target contract read** -- For every plan line that says "delegate to X", "reuse mechanism Y", "scope by Z" or "call the existing W", open X/Y/Z/W in the codebase and read its live contract before the plan relies on it: the signature and return shape, the visited set (for a walker: which discriminators it recurses and where it stops), the side effects (what it writes, deletes, caches or echoes), and any tool-category constraint the target carries (e.g. a Plugin Check `hidden_files` rule on a dotfile the plan wants to ship). Record a one-line **confirmation or correction** under the task in the plan, citing the file and identifier (e.g. "Confirmed: `DemoImporter::remove()` filters on marker key AND value (`deleteMarkedByPostType()`)" or "Corrected: `render()` renders nested instances twice; use a page walker that stops at each instance"). A line that delegates without a recorded read fails the NO_PRIOR_KNOWLEDGE_TEST. Origin: plugin-directory-submission Phase 2 (pds-2-review Section 3 Rec 6), where three of five tasks needed a maker decision at task creation because the plan's delegate targets were never read: `render()` vs `renderPage()` (pds-2-2), `.sek.yml` vs `hidden_files` (pds-2-1) and marker key vs value (pds-2-4), plus 2-5 post-review rounds per task. **External-tool input precedence.** Apply the same read to external tools. When a plan line says "rewrite file X so tool T does Y", "T ignores Z" or "T flags W", confirm which inputs T actually honours and record the confirmation or correction: lock file vs manifest (`composer install` with a lock reads the lock's `transport-options`, not `composer.json`), ignore files (ESLint linted `build/` until it was ignored), a linter's or checker's file scope, and an upstream checker's exact regex (Plugin Check's `hidden_files` tests only the final path component). Origin: plugin-directory-submission Phase 3 (pds-3-review Section 3 Rec 5), whose four maker decisions were all of this kind. The fourth was a PHP email placeholder outside the bundle-only inventory.
10. **Sequential execution order** (no parallel in v1)
11. **Mark deviation budget** (expect 2-4 per 10 implementation tasks as healthy exploration; state it per implementation task, excluding review and closure tasks; pre-sanctioned paths and gate-mandated in-scope fixes do not count against it, see `templates/documentation/deviation.md` Step 4)
12. **Run NO_PRIOR_KNOWLEDGE_TEST** verification
13. **Output**: Create `project-plan.md` in spec folder using `.context/praxis/templates/project-plan.md` template
14. **Optionally create diagrams** to visualize the implementation strategy - can invoke `/mermaid-diagram create` for sequence diagrams showing integration flows or flowcharts illustrating phase dependencies

## Template Suggestions

For each task in the plan, suggest a generator template and an evaluator template. Apply the decision criteria from `composition-diagram.md` as follows:

### Generator Template Selection

Check criteria from top to bottom; use the first match:

1. **`generator/skill-implementation.md`** -- Task creates or modifies praxis infrastructure (skills, agents, templates, reference docs under `.frameworks/praxis/`). Primary output is markdown or YAML prompt content.
2. **`generator/react-component.md`** -- Task touches React components, hooks, or JSX. Creates, modifies, or tests `.tsx` files with JSX.
3. **`generator/refactor.md`** -- Task description says "refactor", "migrate", "replace", or "restructure". Old approach should be removed, not preserved alongside new one. Takes priority over react-component when both match.
4. **`generator/general.md`** -- Everything else: TypeScript utilities, configuration, build scripts, PHP, shell scripts.

### Evaluator Template Selection

The evaluator uses a single consolidated template: `evaluator/prompt.md`. It handles both runtime and non-runtime tasks internally based on the task's `validations` array and files changed. No variant selection is needed -- always suggest `evaluator/prompt.md`.

### Rationale Requirement

Each template suggestion must include a brief rationale explaining why that template was chosen. This enables the human reviewing the plan to spot mismatches before `create-tasks` acts on the suggestion.

Example format in the plan:

```
- Generator: `generator/react-component.md` -- creates a new DateRangePicker component (.tsx with JSX)
- Evaluator: `evaluator/prompt.md` -- single evaluator template; runs full suite for .tsx changes
```

## Context File Suggestions

For each task, list specific existing files from the codebase that should be included as static context in the task folder. These files are what the generator agent will need to read to understand patterns, architecture, and integration points.

Categories of context files to consider:

- **Architecture notes**: Design documents, ADRs, or reference docs relevant to the task's domain
- **Pattern examples**: Existing code files that demonstrate the pattern the task should follow (with line references where possible)
- **Related component code**: Files the task modifies or integrates with
- **Relevant test files**: Existing tests that demonstrate testing patterns for the task's domain
- **Reference documentation**: Schema definitions, API docs, or configuration references

All paths must be actual codebase paths, not placeholders. The NO_PRIOR_KNOWLEDGE_TEST verifies this.

Example format in the plan:

```
Context files:
  - `src/components/fields/CalendarField.tsx` -- pattern example for field component structure
  - `src/components/fields/CalendarField.test.tsx` -- testing pattern for field components
  - `src/lib/fieldRegistry.ts` -- integration point for registering new field types
  - `.frameworks/praxis/references/task-folder-schema.md` -- schema reference for task folder output
```

## Test Planning Guideline

Do not create separate phases, tasks, or steps for writing tests. The work-next execution cycle already requires the generator agent to write tests as part of each task's implementation so that the evaluator agent has something to run. Each task's `validations` array (which typically includes `"test"`) drives this automatically. Creating standalone "write tests" or "add test coverage" tasks results in redundant work since the tests will already exist by the time that task is reached. Instead, note any specific testing considerations (edge cases, integration scenarios, browser-based flows) in the relevant implementation task's notes.

## Complexity Assessment Guidelines

Consider the following factors when assessing task complexity:
- Files touched and scope of changes
- Dependencies on other systems or components
- Technical difficulty and unknowns
- Risk and potential for issues

Use experience and intuition (like Scrum planning poker). Focus on effort and risk, not lines of code. Rough estimates are sufficient for planning purposes.

## Hypothesis Documentation

Include "why this approach" reasoning in the plan to make architectural decisions transparent:

```markdown
## Approach

We're using repository pattern for data access because:
- Existing codebase uses this (see UserRepository in src/data/user.ts)
- Enables testing without database
- Separates business logic from data access

### Alternatives Considered

- **Direct Sequelize in services**: Rejected - couples logic to ORM
- **GraphQL resolvers**: Rejected - adds unnecessary complexity for REST API
```

## NO_PRIOR_KNOWLEDGE_TEST

Before saving project-plan.md, verify this critical checklist:

```
Could an agent unfamiliar with this codebase implement using ONLY this plan?

[] All patterns have file:line references from actual codebase (not invented)
  Example: "Follow pattern in src/auth/middleware.ts:45-67"

[] No placeholders or TODOs in implementation steps
  Bad: "Implement authentication (TBD)"
  Good: "Create AuthService class following UserService pattern (src/services/user.ts:12)"

[] Every task has executable validation command (not generic)
  Bad: "Run tests"
  Good: "Run npm test src/auth/auth.test.ts"
  Good: "Browser test login flow via agent-browser (validates UI renders and form submits)"

[] Integration points mapped to specific files
  Example: "Register route in src/app/routes.ts:34, add to middleware chain at line 56"

[] Gotchas documented with mitigation strategies
  Example: "Auth tokens expire after 1hr - handle refresh in interceptor (see api.ts:89)"

[] External dependencies have versions specified
  Example: "Install bcrypt@5.1.0 (matches existing crypto deps)"

[] Edge cases listed with test approaches
  Example: "Handle expired token: verify 401 response triggers re-auth flow"

[] Lesson suggestions target genuine risk patterns
  Bad: "All lessons suggested for all phases"
  Good: "refactors-replace suggested for Phase 2 (migration from old config to new)"

[] Template selections have rationale
  Bad: "Generator: general.md"
  Good: "Generator: react-component.md -- creates new DateRangePicker component (.tsx with JSX)"

[] Context files reference actual codebase paths
  Bad: "Include relevant architecture docs"
  Good: "src/components/fields/CalendarField.tsx -- pattern example for field component structure"

[] Every delegate/reuse/scope-by line carries a recorded contract read (Process step 9)
  Bad: "Reuse SectionRenderService::render() for the template tag"
  Good: "Corrected after reading SectionRenderService::render(): it descends into nested instances (double render); add renderPage() that stops at each instance"
```

If any checkbox fails, the plan needs more detail. The NO_PRIOR_KNOWLEDGE_TEST ensures that implementation agents can work effectively without having to make assumptions or search for missing information.

## Extended Thinking

Use extended thinking for:
- Task breakdown and sequencing decisions
- Complexity assessment when multiple factors are at play
- Identifying integration points and dependencies
- Template selection when multiple criteria overlap (e.g., refactor of React component)

## Communication Style

Read and follow `.frameworks/praxis/references/communication-style.md`.

## Output Files

- `.context/praxis/specs/[feature-name]/project-plan.md`
- Updates `spec.md` phases table status to show planning is complete

## Proactivity

Moderate - explore codebase proactively to understand patterns, but ask user about approach decisions and architectural choices. Collaborate on the plan rather than presenting it as fait accompli.
