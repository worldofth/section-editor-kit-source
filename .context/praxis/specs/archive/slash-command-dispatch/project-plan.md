# Implementation Plan: Slash-Command Dispatch for Frameworks

**Spec**: `.context/praxis/specs/slash-command-dispatch/spec.md`
**Created**: 2026-05-20
**Complexity**: 2hr

## Approach

The spec splits cleanly into three sequential phases: a behaviour-introducing first phase (author two thin slash-command skills under `.claude/skills/`), a deletion-and-rewrite second phase (strip the routing protocol prose and three load-bearing cross-references), and a mechanical sweep third phase (rewrite 41 stale praxis slash refs plus discovery's refusal-message examples). Each phase ends with a manual end-to-end behavioural verification (invoke `/praxis create-spec` and `/discovery discovery wp-component-editor` from a fresh Claude Code session) rather than a test-suite gate, because the work is markdown-only and the validation surface is whether the dispatch path works in practice.

We're using the existing `.claude/skills/` directory pattern (already populated by `agent-browser/SKILL.md` and `parallel-worktrees/`) rather than introducing a new dispatch convention. The skill file shape follows the established frontmatter pattern: YAML metadata with `name`, `description`, and optional `allowed-tools`, then a markdown body containing the skill prompt. The two new skills are extremely thin — read the first positional arg, resolve to `.frameworks/<framework>/routes/<arg1>/SKILL.md`, read that file and proceed, with empty-arg falling back to a `routes.md` read and unknown-route failing fast with the route catalogue.

Phases run sequentially because Phase 2's deletion could break invocation if Phase 1's dispatch skills are not yet in place, and Phase 3's sweep depends on Phase 2 having established the namespaced form as canonical. The deviation budget is small (1-2) because the work is well-mapped, the file inventory is empirical (research surfaced exact paths and line numbers), and there is no runtime code to regress.

### Alternatives Considered

- **A single `/framework <name> <route>` skill rather than two skills**: Rejected. The two-skill split is the load-bearing affordance for keeping framework skill surfaces isolated — the user's stated motivation included wanting praxis's skill surface separate from discovery's so that loading one framework doesn't load the other.
- **Slim the routing protocol prose (e.g., five-line summary) rather than delete**: Rejected. Both failure modes the spec is solving (context bloat at session startup and discovery mis-routing) persist if any inference-layer protocol prose remains. Full deletion is the cleaner answer.
- **Encode each route's arg shape inside the dispatch skill**: Rejected. The dispatch skill stays arg-agnostic and relays remaining positional args verbatim; the route file handles its own arg parsing. Encoding per-route arg shapes inside the dispatch skill would duplicate the route file's contract and create drift risk.
- **Defer the stale-slash-command sweep to a separate spec**: Rejected. The cleanup is hygiene rather than load-bearing behaviour, but bundling it into this spec keeps the dispatch model internally consistent — stale `/create-spec` references inside `docs/getting-started.md` undermine the new namespaced form as soon as a user reads the docs.

## Implementation Phases

Three sequential phases, each ending with the same end-to-end behavioural test (invoke `/praxis create-spec` and `/discovery discovery wp-component-editor` from a fresh Claude Code session and confirm dispatch succeeds without inference-layer interference). Phase 1 establishes the new dispatch surface; Phase 2 removes the old one; Phase 3 sweeps the surface-area consequences.

### Phase 1: Author Dispatch Skills

**Goal**: Create the two thin slash-command skills at `.claude/skills/praxis.md` and `.claude/skills/discovery.md`. Each skill resolves its first positional arg to a route file path under `.frameworks/<framework>/routes/<arg1>/SKILL.md`, reads that file, relays remaining positional args, and proceeds. Empty-arg invocation falls back to reading the framework's `routes.md` and asking the user which route to invoke. Unknown-route invocation (the route directory does not exist) fails fast and prints the route catalogue from `routes.md`. End the phase with the behavioural verification.

**Complexity**: 30min
**Dependencies**: None

**Tasks**:

1. **scd-1-1**: Author `.claude/skills/praxis.md`
   - Files: `.claude/skills/praxis.md` (new)
   - Pattern: Follow the skill frontmatter shape in `.claude/skills/agent-browser/SKILL.md:1-5` (YAML frontmatter with `name`, `description`, optional `allowed-tools`, then markdown body). The body is the thin dispatch prompt — explicitly state "read SKILL.md at `.frameworks/praxis/routes/<arg1>/SKILL.md`, relay remaining args, execute the route's instructions in full, do not preload additional context, do not summarise the file, do not insert clarifying questions". Empty-arg: read `.frameworks/praxis/routes.md`, present the route catalogue, ask user which route. Unknown-route: print `routes.md` catalogue, report the named route does not exist, fail fast.
   - Validation: Manual smoke test — invoke `/praxis create-spec` from a fresh Claude Code session and confirm the create-spec route's Phase 1 dialogue starts without protocol-layer interference. Invoke `/praxis` alone and confirm the route catalogue is presented. Invoke `/praxis fubar` and confirm fail-fast.
   - Generator template: `coding/skill-implementation.md` — task creates praxis-shaped markdown prompt content under `.claude/skills/` (the parent skill-implementation template handles the conventions for skill authoring; the new file is dispatch prose, not a praxis route).
   - Evaluator template: `evaluator/prompt.md` — single evaluator template; markdown deliverable plus behavioural verification.
   - Context files:
     - `.claude/skills/agent-browser/SKILL.md` — pattern example for skill frontmatter and skill body shape.
     - `.frameworks/praxis/routes.md` — the praxis route catalogue the empty-arg fallback reads.
     - `.context/praxis/specs/slash-command-dispatch/spec.md` — the spec that authored this requirement (Requirements section names the dispatch contract).

2. **scd-1-2**: Author `.claude/skills/discovery.md`
   - Files: `.claude/skills/discovery.md` (new)
   - Pattern: Mirror `scd-1-1`'s authored `.claude/skills/praxis.md` — same dispatch shape, same fallback rules, same fail-fast behaviour, just pointing at `.frameworks/discovery/routes/<arg1>/SKILL.md` and `.frameworks/discovery/routes.md` instead. Arg-agnostic relay: do not parse subject-id, framework-id, category, or operation arguments; the route file handles its own arg parsing.
   - Validation: Manual smoke test — invoke `/discovery discovery wp-component-editor` from a fresh Claude Code session and confirm the discovery orchestrator runs against that subject without routing through praxis. Invoke `/discovery` alone and confirm the route catalogue is presented. Invoke `/discovery init` and confirm the init route loads (no project-id arg required). Invoke `/discovery category-retrospective wp-component-editor identity` and confirm the route file receives both positional args.
   - Generator template: `coding/skill-implementation.md` — same rationale as `scd-1-1`; skill prompt content under `.claude/skills/`.
   - Evaluator template: `evaluator/prompt.md` — markdown deliverable plus behavioural verification.
   - Context files:
     - `.claude/skills/praxis.md` — the sibling skill authored in `scd-1-1`, read at runtime to mirror its shape and dispatch contract exactly (cross-source schema parity discipline — the two skills must be byte-symmetric except for the framework name and route catalogue path).
     - `.frameworks/discovery/routes.md` — the discovery route catalogue the empty-arg fallback reads.
     - `.context/praxis/specs/slash-command-dispatch/spec.md` — Requirements section names the dispatch contract.

**Gotchas**:
- Claude Code's skill-invocation harness may insert behaviour between skill prompt and route-file read (context loading, summarisation, intermediate inference). If the Phase 1 behavioural test reveals the dispatch is not as thin as expected, the skill prompts may need an explicit "do not summarise, do not preload, just read the file and execute its instructions verbatim" — note this as an A1 assumption validation point.
- The empty-arg fallback's `routes.md` read must not trigger the same kind of inference layer the spec is trying to eliminate. The fallback prompt should be deterministic: "list the route names from `routes.md`'s H3 headings and ask the user to pick one", not "decide which route the user probably meant".

### Phase 2: Delete Routing Protocol

**Goal**: Remove the "## Routing Protocol" H2 section (lines 21-35) from `.frameworks/README.md` along with its four-case dispatch logic. Preserve the Framework Registry (lines 5-20) and the "Framework and Context Convention" section (lines 37-42) verbatim. Rewrite the three load-bearing cross-references identified by Phase 2 research: `.claude/CLAUDE.md:5-7`, `.frameworks/praxis/routes.md:1-3`, and `.frameworks/discovery/routes.md:1-3`. The two passing-mention "Route files are lazily loaded" sentences at line 5 of each framework `routes.md` survive as standalone conventions. End the phase with a behavioural re-test of Phase 1's invocations to confirm no regression.

**Complexity**: 30min
**Dependencies**: Phase 1

**Tasks**:

3. **scd-2-1**: Strip routing protocol from `.frameworks/README.md`
   - Files: `.frameworks/README.md`
   - Pattern: Delete lines 21-35 (the "## Routing Protocol" H2 and its four-case dispatch logic). Update line 3's intro paragraph to remove "and the routing protocol Claude uses to navigate them" (the file becomes a registry only, not a protocol-plus-registry). Preserve lines 5-20 (Framework Registry) and lines 37-42 ("Framework and Context Convention") verbatim.
   - Validation: `rg -n 'Routing Protocol' .frameworks/README.md` returns zero hits. `rg -n 'Framework Registry' .frameworks/README.md` returns at least one hit. Manual re-run of Phase 1's behavioural test confirms `/praxis create-spec` still dispatches correctly.
   - Generator template: `coding/skill-implementation.md` — markdown editing within the praxis-adjacent framework registry.
   - Evaluator template: `evaluator/prompt.md` — markdown deliverable plus behavioural verification.
   - Context files:
     - `.frameworks/README.md` (read-only, the file being edited) — the canonical before-state.
     - `.context/praxis/specs/slash-command-dispatch/spec.md` — Requirements section names which sections to preserve verbatim.

4. **scd-2-2**: Rewrite CLAUDE.md frameworks pointer
   - Files: `.claude/CLAUDE.md`
   - Pattern: The current lines 5-7 read "## Frameworks\n\nPraxis and any other frameworks configured for this project are indexed in `.frameworks/README.md`. Read it first to understand the routing protocol before invoking any framework operation." Rewrite to a thin invocation pointer that names the slash-command form rather than the protocol-loading instruction. Suggested replacement: a one-line statement under the same "## Frameworks" heading naming the two slash commands and pointing at `.frameworks/README.md` as the registry. Preserve the rest of CLAUDE.md unchanged (it is "near-empty (project name + pointers only)" per the user's convention, recorded in memory).
   - Validation: `rg -n 'routing protocol' .claude/CLAUDE.md` returns zero hits. `rg -n '/praxis' .claude/CLAUDE.md` returns at least one hit. Total line count of `.claude/CLAUDE.md` is within 1-2 lines of the current 21 — no expansion.
   - Generator template: `coding/skill-implementation.md` — markdown editing of a praxis-adjacent pointer file.
   - Evaluator template: `evaluator/prompt.md` — markdown deliverable.
   - Context files:
     - `.claude/CLAUDE.md` (read-only, the file being edited) — the canonical before-state.
     - `.context/praxis/specs/slash-command-dispatch/spec.md` — Requirements section names the rewrite shape.

5. **scd-2-3**: Rewrite framework `routes.md` opening paragraphs
   - Files: `.frameworks/praxis/routes.md`, `.frameworks/discovery/routes.md`
   - Pattern: Both files open with the same template paragraph at lines 1-3 that cross-references `.frameworks/README.md` ("typically after `.frameworks/README.md` has pointed here"). Rewrite each opening paragraph to remove the cross-reference and instead describe the file's role in the new invocation model — e.g., "This file is the {framework} route index. The `/{framework} <route>` dispatch skill reads it when invoked with no argument, or on an unknown-route invocation, to present the route catalogue." The "Route files are lazily loaded. Do not pre-load them..." sentence at line 5 of each file survives unchanged. Both files share a near-identical opening shape (cross-source schema parity); rewrite them in lockstep.
   - Validation: `rg -n 'pointed here' .frameworks/` returns zero hits. `rg -n 'Route files are lazily loaded' .frameworks/` returns exactly two hits (one per framework). Manual re-run of Phase 1's behavioural test confirms both empty-arg fallbacks still present the route catalogue correctly.
   - Generator template: `coding/skill-implementation.md` — markdown editing of two parallel-shape route-index files.
   - Evaluator template: `evaluator/prompt.md` — markdown deliverable plus behavioural verification.
   - Context files:
     - `.frameworks/praxis/routes.md` (read-only, the file being edited) — before-state.
     - `.frameworks/discovery/routes.md` (read-only, the file being edited) — before-state.
     - `.context/praxis/specs/slash-command-dispatch/spec.md` — Requirements section names the rewrite shape.

**Gotchas**:
- The Phase 2 research surfaced "Route files are lazily loaded" as a passing-mention reference, but the sentence is conceptually anchored in the protocol-defined "lazy loading" convention. After protocol deletion, the convention loses its parent definition but the instruction itself remains operationally valid (do not pre-load route files). Keep the sentence; it does not need a replacement parent definition.
- The intro paragraph in `.frameworks/README.md` line 3 ("This file is the framework registry and the routing protocol Claude uses to navigate them") must lose its "and the routing protocol" clause when the protocol section is deleted. Easy to miss because it is one sentence above the H2 boundary.

### Phase 3: Sweep Stale Slash-Command References

**Goal**: Rewrite 41 stale `/route-name` references inside praxis docs and route files to the namespaced `/praxis <route>` form. Rewrite discovery refusal-message examples inside discovery route SKILL.md files to the `/discovery <route> <args>` form. Author the `deterministic-dispatch-vs-dynamic-execution` lesson recommended by the spec. End the phase with a final `rg` sweep confirming zero residual bare slash-command references for either framework's route names.

**Complexity**: 1hr
**Dependencies**: Phase 2

**Tasks**:

6. **scd-3-1**: Sweep praxis docs
   - Files: `.frameworks/praxis/docs/getting-started.md`, `.frameworks/praxis/docs/skills-reference.md`, `.frameworks/praxis/docs/troubleshooting.md`, `.frameworks/praxis/docs/philosophy-guide.md`, `.frameworks/praxis/diagrams/orchestrator-control-flow.md`
   - Pattern: Find every bare `/route-name` reference matching the praxis route catalogue (the route names are: `create-spec`, `create-plan`, `create-tasks`, `create-next-task`, `work-next`, `run-e2e`, `audit`, `manage-tasks`, `manage-progress`, `review-progress`, `compact-lessons`, `pause`, `review-spec`, `generate-diagram`, `mermaid-diagram`, `init`). Rewrite each to the namespaced form `/praxis <route>` — preserving the surrounding prose and backtick formatting. Example: `` `/create-spec` `` becomes `` `/praxis create-spec` ``. Tutorial-list examples preserve their numbered shape; inline references preserve their prose context.
   - Validation: `rg -n '`/(create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/docs/ .frameworks/praxis/diagrams/` returns zero hits. The same grep with `/praxis ` prefix returns the expected post-rewrite count (~38 references across the five docs files).
   - Generator template: `coding/skill-implementation.md` — markdown editing within `.frameworks/praxis/docs/` (praxis-adjacent prompt and documentation content).
   - Evaluator template: `evaluator/prompt.md` — markdown deliverable plus grep verification.
   - Context files:
     - `.context/praxis/specs/slash-command-dispatch/spec.md` — Requirements section names the rewrite shape and the route catalogue.
     - `.frameworks/praxis/routes.md` — authoritative list of praxis route names.

7. **scd-3-2**: Sweep praxis route SKILL.md files and author the dispatch-vs-execution lesson
   - Files: `.frameworks/praxis/routes/review-spec/SKILL.md`, `.frameworks/praxis/routes/generate-diagram/SKILL.md`, `.frameworks/praxis/routes/create-tasks/SKILL.md`, `.frameworks/praxis/routes/work-next/SKILL.md`, plus `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md` (new) and `.context/praxis/lessons/index.yaml`
   - Pattern: For the four praxis route SKILL.md files, sweep the same bare `/route-name` references identified by Phase 2 research (e.g., `review-spec/SKILL.md:76-77` has `/create-plan`, `/create-tasks`, `/mermaid-diagram`; `generate-diagram/SKILL.md:6` has `/mermaid-diagram`; `create-tasks/SKILL.md:245` has `/create-next-task`; `work-next/SKILL.md:304` has `/work-next`) and rewrite to the namespaced form. Then author the new lesson at `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md` per the lesson-detail template, and register it in `.context/praxis/lessons/index.yaml` (append entry plus increment `total_lessons` from 57 to 58). Use weight 3, category platform. Lesson body content is specified in the spec's Lesson Recommendations section.
   - Validation: `rg -n '`/(create-spec|create-plan|create-tasks|create-next-task|work-next|review-spec|mermaid-diagram|generate-diagram|review-progress|manage-tasks|manage-progress|compact-lessons|pause|init|run-e2e|audit)`' .frameworks/praxis/routes/` returns zero hits. `rg -n 'deterministic-dispatch-vs-dynamic-execution' .context/praxis/lessons/index.yaml` returns at least one hit. `rg -n 'total_lessons: 58' .context/praxis/lessons/index.yaml` returns one hit.
   - Generator template: `coding/skill-implementation.md` — markdown editing within `.frameworks/praxis/routes/` (praxis route prompts) plus lesson authoring within `.context/praxis/lessons/` (the praxis lesson corpus).
   - Evaluator template: `evaluator/prompt.md` — markdown deliverable plus grep verification.
   - Context files:
     - `.context/praxis/templates/lesson-detail.md` — pattern example for lesson file shape.
     - `.context/praxis/lessons/index.yaml` (read-only, the file being edited) — before-state.
     - `.context/praxis/specs/slash-command-dispatch/spec.md` — Lesson Recommendations section names the lesson body content.

8. **scd-3-3**: Sweep discovery refusal-message examples
   - Files: `.frameworks/discovery/routes/synthesise-foundation/SKILL.md`, `.frameworks/discovery/routes/review-questions/SKILL.md`, plus any other discovery route SKILL.md files identified by a fresh grep during the task
   - Pattern: Discovery route files contain refusal-message code blocks and prose mentions referencing the old `/route-name` form (e.g., `synthesise-foundation/SKILL.md:52` has `/synthesise-foundation {subject-id}`, `:184` mentions `/category-retrospective {subject-id} {category}`; `review-questions/SKILL.md:49,:133,:297,:305` have multiple `/review-questions` references). Rewrite each to the namespaced `/discovery <route> <args>` form — e.g., `/synthesise-foundation {subject-id}` becomes `/discovery synthesise-foundation {subject-id}`. The user is the audience for these refusal messages, and the namespaced form is what they will type.
   - Validation: `rg -n '`/(discovery-identity|discovery-positioning|discovery-audience|discovery-messaging|category-retrospective|review-questions|synthesise-foundation)\b' .frameworks/discovery/` returns zero hits matched as bare slash commands (paths like `.context/discovery/...` are not matched by the leading backtick). A broader scan via `rg -n '/(discovery-identity|discovery-positioning|discovery-audience|discovery-messaging|category-retrospective|review-questions|synthesise-foundation)\s' .frameworks/discovery/` returns zero hits except inside the namespaced form `/discovery <route>`.
   - Generator template: `coding/skill-implementation.md` — markdown editing within `.frameworks/discovery/routes/`.
   - Evaluator template: `evaluator/prompt.md` — markdown deliverable plus grep verification.
   - Context files:
     - `.context/praxis/specs/slash-command-dispatch/spec.md` — Requirements section names the rewrite shape.
     - `.frameworks/discovery/routes.md` — authoritative list of discovery route names.

**Gotchas**:
- A naive find-and-replace risks rewriting paths that happen to start with a route name (e.g., `/context/discovery/` is not a slash command). Use the backtick-anchored grep pattern `` `/route-name` `` rather than a bare `/route-name` pattern. The Phase 2 research already confirmed that all 41 praxis stale references appear inside backticks; the same convention applies to discovery's refusal-message examples.
- The discovery `discovery-{category}` interpolation pattern at `discovery/routes/discovery/SKILL.md:114,136` — e.g., "Invoke `discovery-{category} {subject-id} {framework-id}`" — has no leading slash; it is interpolation prose rather than a slash command. Leave these unchanged; the namespaced form would be `/discovery discovery-{category} ...` which is correct but the prose example is template, not a literal invocation.
- The lesson authoring step in scd-3-2 must increment `total_lessons` in the index from 57 to 58, not just append the entry. Both edits are required by the lessons schema.

## Diagram Impact

Two diagrams have potential touchpoints. `.frameworks/praxis/diagrams/orchestrator-control-flow.md:22` mentions `/work-next` in a caption and `:174` mentions `/review` in a control flow note — these are swept by `scd-3-1` since they live under `.frameworks/praxis/diagrams/`. No structural diagram regeneration is required; the rewrite is in-place text editing of caption prose. No new diagrams are proposed for this spec.

- `.frameworks/praxis/diagrams/orchestrator-control-flow.md`: affected by `scd-3-1` — caption text rewrite from `/work-next` to `/praxis work-next` and `/review` to `/praxis review` (or whatever the namespaced form is for `/review` — confirm against `.frameworks/praxis/routes.md` at task time; the route catalogue contains `review-progress` and `review-spec` but not a bare `review`, so `:174`'s `/review` may be a stale or typo'd reference that the sweep should resolve into the closest match.)

## Lesson Suggestions

- **Phase 1**: `conversational-vs-autonomous` (weight 4, category platform) — both new dispatch skills must remain truly thin and not embed conversational subagent dispatch. Helps the generator avoid bloating the skill with route-shaped logic.
- **Phase 2**: `refactors-replace` (weight 4, category process) — deleting the routing protocol is a clean refactor; keep no backwards-compat shim, do not leave the H2 in a "deprecated" state. The full deletion is the spec's chosen approach for the stated reason.
- **Phase 3**: `cross-spec-test-helper-duplication-silent-drift` (weight 4, category testing) — although this lesson's literal scope is test helpers, the mechanical sweep across multiple files has the same drift hazard: if one stale-slash-command site is missed, the namespaced and bare forms coexist silently. The grep-confirmation discipline in the validation commands is the regression net.
- **Phase 3**: `three-layered-portability-discipline` (weight 3, category process) — also relevant; the discipline of evaluator-confirmatory-grep is exactly the shape Phase 3's validation uses.
- **Phase 1**: `handoff-runtime-read` (weight 5, category process) — load-bearing for `scd-1-2` specifically: the runtime-read of `.claude/skills/praxis.md` after `scd-1-1` lands keeps the two dispatch skills byte-symmetric except for the framework name. Line-number references in this plan are valid at authoring time but may drift before `scd-1-2` runs.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

All file:line references in this plan are taken from actual codebase reads during create-plan exploration. No placeholders, no invented patterns.

- [x] All patterns have file:line references from actual codebase
  - `.claude/skills/agent-browser/SKILL.md:1-5` (frontmatter pattern); `.claude/CLAUDE.md:5-7` (frameworks pointer); `.frameworks/README.md:21-35` (routing protocol section); `.frameworks/praxis/routes.md:1-3` (cross-reference); `.frameworks/discovery/routes.md:1-3` (cross-reference); `.frameworks/praxis/routes/review-spec/SKILL.md:76-77` (stale slash references); `.frameworks/praxis/routes/work-next/SKILL.md:304` (stale slash reference); `.frameworks/discovery/routes/synthesise-foundation/SKILL.md:52` (stale slash reference); `.frameworks/discovery/routes/review-questions/SKILL.md:49,:297` (stale slash references).
- [x] No placeholders or TODOs in implementation steps
- [x] Every task has executable validation command (not generic)
  - Tasks use `rg -n` greps with exact patterns and behavioural smoke tests with named invocations.
- [x] Integration points mapped to specific files
  - All file paths are absolute from the project root.
- [x] Gotchas documented with mitigation strategies
  - Backtick-anchored grep pattern, prose-vs-literal discovery interpolation, lessons index increment.
- [x] External dependencies have versions specified
  - No external dependencies.
- [x] Edge cases listed with test approaches
  - Empty-arg invocation, unknown-route invocation, multi-positional discovery routes (category-retrospective), init with no args.
- [x] Template selections have rationale
  - All tasks use `coding/skill-implementation.md` for the generator (markdown/YAML prompt content under praxis-shaped trees) and `evaluator/prompt.md` for the evaluator (markdown deliverables plus grep or behavioural verification).
- [x] Context files reference actual codebase paths
  - All context paths are real and were read during exploration.

## Codebase Patterns Identified

- **Skill file shape**: YAML frontmatter (`name`, `description`, optional `allowed-tools`) followed by markdown body. Established by `.claude/skills/agent-browser/SKILL.md` and other skills under `.claude/skills/`. The two new dispatch skills follow this shape exactly.
- **Framework registry shape**: H3-per-framework with a routes-index link and a description paragraph. Established by `.frameworks/README.md:5-20`. Survives Phase 2's deletion unchanged.
- **Route file shape**: YAML frontmatter (`name`, `description`, optional `argument-hint`, `model`, `effort`) followed by markdown body containing the route's phased instructions. Established by all SKILL.md files under `.frameworks/praxis/routes/<route>/` and `.frameworks/discovery/routes/<route>/`. Not touched by this spec; the dispatch skills hand off to these files unchanged.
- **Lessons index shape**: YAML index at `.context/praxis/lessons/index.yaml` with `total_lessons`, `weight_scale`, `categories`, and an entries array of `id`, `weight`, `category`, `summary`, `file`. Established by the existing 57-entry index. Phase 3's lesson authoring follows this shape exactly.
- **Backtick-anchored slash reference convention**: All 41 stale praxis slash references are inside backticks (e.g., `` `/create-spec` `` rather than bare `/create-spec`). The same convention applies to discovery's refusal-message examples. This is the anchor pattern for safe find-and-replace in Phase 3.

## Deviation Budget

**Expected deviations**: 1-2 (across 8 tasks total)

**Reasoning**: The work is well-mapped — research surfaced exact file paths, line numbers, and reference counts at authoring time. There is no runtime code to regress, no test suite to satisfy, and the validation surface is grep-and-behavioural rather than code-correctness. The most likely deviation source is A1 (Phase 1's thin-skill assumption — the harness may insert behaviour the skill prompt needs to override) or A4 (Phase 2's protocol-deletion assumption — an unforeseen cross-reference surfaces during deletion). Either deviation is bounded and surfaces inside a single task's iteration rather than across the phase.

## Dependencies & Integration Points

**External dependencies**: None.

**Integration points**:

- `.claude/skills/praxis.md:new` — the deterministic dispatch boundary for praxis route invocation. Read by Claude Code's skill-invocation harness when the user types `/praxis [args]`.
- `.claude/skills/discovery.md:new` — same shape, for discovery.
- `.frameworks/README.md:5-20` (Framework Registry) — preserved verbatim across Phase 2; the surviving registry is read by users (and Claude in cold-read contexts) to understand which frameworks exist.
- `.frameworks/praxis/routes.md` and `.frameworks/discovery/routes.md` — read by the two dispatch skills on empty-arg or unknown-route invocation.
- `.context/praxis/lessons/index.yaml` and `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md:new` — the lesson corpus's integration point for the new lesson.

## Risk Assessment

**High risk areas**:

- The thin-skill assumption (A1). If Claude Code's harness inserts behaviour between skill prompt and route-file read that the spec hasn't accounted for, Phase 1's behavioural test will surface this as a regression. Mitigation: the skill prompt can be expanded to include explicit "do not summarise, do not preload, just read the file and execute" directives. The cost is one iteration on `scd-1-1` and a mirror update on `scd-1-2`.
- The protocol-deletion regression (A2/A4). An unforeseen cross-reference inside a route file or `routes.md` may break dispatch after Phase 2 deletes the protocol section. Mitigation: end-of-phase behavioural re-test catches the regression early, and the rewrite-rather-than-delete pattern for the three identified cross-references keeps the dispatch path intact.

**Unknown complexity**:

- The args-relay-verbatim behaviour for discovery's multi-positional routes (A3). If Claude Code's harness collapses multiple positional args into a single string, the skill may need to split args before dispatch. This is testable via the `/discovery category-retrospective <subject-id> <category>` smoke test in Phase 1's verification.

## Success Criteria

- [ ] A fresh Claude Code session can invoke `/praxis create-spec` and the create-spec route's Phase 1 dialogue starts without inference-layer interference.
- [ ] A fresh session can invoke `/discovery discovery wp-component-editor` and the discovery orchestrator runs against that subject without routing through praxis.
- [ ] `/praxis` and `/discovery` invoked with no args each list their framework's routes and ask which one to run.
- [ ] `/praxis fubar` and `/discovery fubar` each fail fast with the route catalogue.
- [ ] `.frameworks/README.md` contains no "## Routing Protocol" section; Framework Registry and "Framework and Context Convention" sections preserved verbatim.
- [ ] `.claude/CLAUDE.md` line 7 has been rewritten to a thin invocation pointer with no reference to routing-protocol prose.
- [ ] `.frameworks/praxis/routes.md` and `.frameworks/discovery/routes.md` have their opening paragraphs rewritten to remove "pointed here" cross-references.
- [ ] `rg -n '`/(create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/` returns zero hits.
- [ ] `rg -n '`/(discovery-identity|discovery-positioning|discovery-audience|discovery-messaging|category-retrospective|review-questions|synthesise-foundation)`' .frameworks/discovery/` returns zero hits.
- [ ] `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md` exists; `.context/praxis/lessons/index.yaml` has `total_lessons: 58` and includes the new entry.
- [ ] No regression in existing functionality (the existing route files are untouched apart from the in-place slash-reference rewrites).
