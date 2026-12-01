# Implementation Plan: Praxis `audit` Route

**Spec**: `.context/praxis/specs/audit-route/spec.md`
**Created**: 2026-05-11
**Complexity**: 16hr (whole-spec aggregate; per-task estimates below)

## Approach

The audit route is praxis infrastructure — markdown prompt files, YAML pipeline definitions, and a route SKILL.md that orchestrates them. There is no application code to ship; the route's "implementation" is prose discipline encoded into the right files in the right places.

We're using the existing praxis pipeline patterns rather than inventing new ones because:
- Work-next already documents the lean-orchestrator discipline (`.frameworks/praxis/routes/work-next/SKILL.md:101–102` and `:583–592` — *"You do not read handoff artifact content. You verify the handoff file exists, extract metadata, and pass the path to downstream steps."*). The audit's orchestrator inherits this verbatim.
- Wave-based parallel dispatch is already documented in work-next (`SKILL.md:287–296`). The audit's per-area-per-category finder waves are this pattern at larger fan-out.
- Three-section review output (`phase-review.md:179`) is the existing downstream-consumer contract. The audit's overview matches this spine so review-fix machinery can consume it without translation.
- The composition-diagram catalogue (`templates/composition-diagram.md`) is the catalogue-evolution precedent. The audit-categories catalogue mirrors its judgement-first framing and growth path.

Implementation proceeds bottom-up: catalogue first (Phase 1, the route's input data), then pipeline templates (Phase 2, the route's vocabulary), then the route itself piece-by-piece (Phases 3–5, with reality-test moments at each phase end), then documentation/integration (Phase 6), then phase-review (Phase 7).

### Alternatives Considered

- **Implementing the route top-down (SKILL.md first, then templates, then catalogue)**: Rejected — the route prose references templates that reference catalogue entries; bottom-up means each phase references only artefacts that already exist, which keeps the NO_PRIOR_KNOWLEDGE_TEST tractable per phase.
- **Shipping a `coding/audit-route.md` generator template variant**: Rejected — `coding/skill-implementation.md` already handles praxis-route authoring (`composition-diagram.md:29–47`). A dedicated audit-route template would be premature abstraction with one usage.
- **Bundling phases 3–5 into a single large "implement the route" phase**: Rejected — each phase ends with a reality-test moment against this codebase that needs to land before the next phase's design choices are baked in.

## Implementation Phases

### Phase 1: Catalogue Foundation

**Goal**: Author the 14 starter category files at `.frameworks/praxis/routes/audit/categories/{id}.md`, the `index.md` catalogue entry-point with judgement-first philosophy preamble, and explicit checkable-subset scoping for the two project-aware first-class categories (`lessons-compliance`, `diagram-drift`).
**Complexity**: 4hr
**Dependencies**: None

**Tasks**:

1. **audit-1-1**: Author the catalogue index + project-aware categories (`lessons-compliance.md`, `diagram-drift.md`)
   - Files: `.frameworks/praxis/routes/audit/categories/index.md`, `.frameworks/praxis/routes/audit/categories/lessons-compliance.md`, `.frameworks/praxis/routes/audit/categories/diagram-drift.md`
   - Pattern: Follow `composition-diagram.md:8–13` (catalogue philosophy preamble); per-entry shape follows `composition-diagram.md:29–47` (skill-implementation entry as the structural template); index format mirrors `composition-diagram.md` opening section
   - `lessons-compliance.md` explicit checkable subset taken from `.context/praxis/research/audit-route/02-lessons-compliance-feasibility.md` recommendation list (12 lessons named); the file declares which lessons it skips and why
   - `diagram-drift.md` scope is `status: implemented` diagrams only; takes the five concrete-checkable diagrams from `.context/praxis/research/audit-route/03-diagram-drift-feasibility.md`
   - Validation: `npm run lint` (markdown frontmatter syntax via eslint if applicable; otherwise visual review); files exist; each entry has all required sections (frontmatter, what-it-looks-for, deterministic pre-filter, exemplars, prompt fragment, do-NOT-flag, lesson references)
   - Complexity: 1hr 30min
   - Generator template: `coding/skill-implementation.md` — authors praxis-infrastructure markdown content under `.frameworks/praxis/`
   - Evaluator template: `evaluator/prompt.md` — markdown-only deliverable, lightweight validation
   - Context files:
     - `.context/praxis/specs/audit-route/spec.md` — the spec, especially the catalogue-entry-format data model and the 14-category starter set
     - `.context/praxis/research/audit-route/02-lessons-compliance-feasibility.md` — the 12-lesson checkable subset
     - `.context/praxis/research/audit-route/03-diagram-drift-feasibility.md` — the five `status: implemented` diagrams
     - `.context/praxis/research/audit-route/05-composition-diagram-precedent.md` — catalogue-shape lessons
     - `.context/praxis/templates/composition-diagram.md` — structural precedent
     - `.context/praxis/lessons/index.yaml` — full lesson list to scope against
     - `.context/praxis/diagrams/architecture/overall-architecture.md` — example of a concrete-checkable diagram

2. **audit-1-2**: Author the deterministic-pre-filter categories
   - Files: `.frameworks/praxis/routes/audit/categories/subprocess-injection.md`, `.../barrel-files.md`, `.../dead-code.md`, `.../premature-abstraction-and-overengineering.md`, `.../inconsistent-patterns.md`
   - Pattern: Same per-entry shape as `audit-1-1` (frontmatter, what-it-looks-for, deterministic pre-filter, exemplars, prompt fragment, do-NOT-flag, lesson references)
   - Each category's deterministic pre-filter declared verbatim:
     - `subprocess-injection`: `rg -F 'exec(' && rg -F 'execSync(' && rg -F 'shell:true'`
     - `barrel-files`: `glob '**/index.{ts,tsx}'` plus a re-export-only check
     - `dead-code`: `npx ts-prune` plus `tsc --noUnusedLocals`
     - `premature-abstraction-and-overengineering`: AST query for "interface with one impl" via ts-morph
     - `inconsistent-patterns`: file-grouped grep for repeated structural patterns
   - Each entry's lesson references pull from the corresponding `.context/praxis/lessons/{id}.md` (e.g., `subprocess-injection` references `subprocess-injection-via-args-array.md`; `barrel-files` references `barrel-files.md`)
   - Validation: files exist; each entry has all required sections; deterministic pre-filters are executable commands (manually run one of them — e.g., `rg -F 'exec(' src/` — to confirm syntax)
   - Complexity: 1hr 30min
   - Generator template: `coding/skill-implementation.md` — praxis-infrastructure markdown content
   - Evaluator template: `evaluator/prompt.md` — markdown-only deliverable
   - Context files:
     - `.context/praxis/specs/audit-route/spec.md` — starter-set list and entry format
     - `.context/praxis/lessons/barrel-files.md` — pattern source for the barrel-files category
     - `.context/praxis/lessons/subprocess-injection-via-args-array.md` — pattern source for the subprocess-injection category
     - `.context/praxis/lessons/premature-abstraction.md` — pattern source
     - `.context/praxis/research/audit-route/04-prior-art-multi-agent-audit.md` — Semgrep deterministic-first pattern that grounds these entries

3. **audit-1-3**: Author the read-checkable and boundary-focused categories
   - Files: `.frameworks/praxis/routes/audit/categories/comments.md`, `.../error-handling-theater.md`, `.../test-quality.md`, `.../documentation-code-mismatch.md`, `.../entry-point-audit.md`, `.../boundary-contract-drift.md`, `.../config-and-environment.md`
   - Pattern: Same per-entry shape as `audit-1-1` and `audit-1-2`. These categories' deterministic pre-filter field declares `none` (or a partial pre-filter where applicable, e.g., `test-quality` could pre-filter to `*.test.{ts,tsx}` files); each entry's do-NOT-flag list is critical because these are the categories most prone to over-flagging
   - Validation: files exist; each entry has all required sections; the do-NOT-flag list is non-empty and lists at least 3 concrete anti-noise items per category
   - Complexity: 1hr
   - Generator template: `coding/skill-implementation.md` — praxis-infrastructure markdown content
   - Evaluator template: `evaluator/prompt.md` — markdown-only deliverable
   - Context files:
     - `.context/praxis/specs/audit-route/spec.md` — entry format
     - `.context/praxis/research/audit-route/04-prior-art-multi-agent-audit.md` — anti-patterns to avoid section (null-finding anxiety, over-correction, speculative findings) informs do-NOT-flag lists for these subjective categories
     - `.context/praxis/lessons/premature-abstraction.md` — informs `premature-abstraction-and-overengineering` cross-reference

**Gotchas**:
- Each catalogue entry is self-contained — no inheritance chains. The composition-diagram's inheritance chains (kitchen-sink → multi-layer → spec) were flagged as cognitively expensive in the research; audit-categories deliberately avoid this.
- Frontmatter applicability field has four allowed shapes: `language-agnostic`, `project-aware`, `language: <lang>`, `scope: <globs>`. Multi-value applicability is comma-joined (e.g., `applicability: language: ts, scope: "src/**/*.{ts,tsx}"`).
- The `lessons-compliance` and `diagram-drift` entries must NOT pretend to cover the whole corpus — they declare their checkable subset and what they skip.

### Phase 2: Pipeline Templates

**Goal**: Author the audit-pipeline YAML, six audit-specific generator templates, an audit-finding handoff template, and two human-decision-gate review templates. Update `composition-diagram.md` to document the new pipeline type and templates.
**Complexity**: 4hr
**Dependencies**: Phase 1

**Tasks**:

1. **audit-2-1**: Author the base audit-pipeline YAML and update composition-diagram.md
   - Files: `.context/praxis/templates/base/audit-pipeline.yaml` (new); `.context/praxis/templates/composition-diagram.md` (edit)
   - Pattern: Follow `.context/praxis/templates/base/standard-pipeline.yaml` (three-step shape with model/prompt/context/dynamic/handoff fields) and `.context/praxis/templates/base/review-pipeline.yaml` (human-decision step shape, where `type: human` denotes a main-thread dialogue step). Audit-pipeline extends with steps for recon, step-2 human-decision gate, finder, verifier, vertical-synthesis, horizontal-synthesis, synthesis-review human-decision gate, overview.
   - `composition-diagram.md` edit adds a fourth Pipeline Types entry after `evaluator-first-pipeline` (composition-diagram.md current Pipeline Types section is at `templates/composition-diagram.md:15–24`; new audit-pipeline entry appended there)
   - Validation: YAML lints clean (no schema validator exists for pipeline YAML; visual review against the existing three base files); composition-diagram.md remains internally consistent (Pipeline Types section, Template Reference list, per-template subsections all agree)
   - Complexity: 1hr
   - Generator template: `coding/skill-implementation.md` — praxis-infrastructure YAML/markdown
   - Evaluator template: `evaluator/prompt.md` — YAML/markdown-only, lightweight validation
   - Context files:
     - `.context/praxis/templates/base/standard-pipeline.yaml` — three-step pattern (generator/evaluator/documentation)
     - `.context/praxis/templates/base/review-pipeline.yaml` — `type: human` human-decision step shape
     - `.context/praxis/templates/base/evaluator-first-pipeline.yaml` — conditional-step pattern (informs how verifier conditionally drops findings)
     - `.context/praxis/templates/composition-diagram.md` — the catalogue file being updated
     - `.frameworks/praxis/references/task-folder-schema.md` — pipeline YAML field reference

2. **audit-2-2**: Author the five agent-prompt generator templates (recon, finder, verifier, synthesis)
   - Files: `.context/praxis/templates/generator/audit-recon.md`, `.../audit-finder.md`, `.../audit-verifier.md`, `.../audit-synthesis-vertical.md`, `.../audit-synthesis-horizontal.md`
   - Pattern: Inherit structurally from `.context/praxis/templates/generator/audit.md` (auditor framing, no-fix discipline, default deliverable structure). Composition-diagram entry for `generator/audit.md` is at `templates/composition-diagram.md:135–158` and gives the precedent shape.
     - `audit-recon.md`: reads the deterministic baseline + samples source files; produces YAML plan + markdown rendering
     - `audit-finder.md`: per-area-per-category; consults catalogue entry, runs declared deterministic pre-filter, judges intent over candidate set; writes structured findings per the spec's finding format
     - `audit-verifier.md`: reads one finder's findings + cited evidence; prefers deterministic checks; outputs verified/contradicted/uncertain verdicts
     - `audit-synthesis-vertical.md`: reads one area's verified findings across all categories; produces area-level summary
     - `audit-synthesis-horizontal.md`: reads only the relevant sections of vertical syntheses (never raw findings); produces project-wide per-category pattern summary
   - Each template includes a negative-instruction "do NOT" section drawn from `.context/praxis/research/audit-route/04-prior-art-multi-agent-audit.md` anti-patterns (no null-finding anxiety; no speculative findings; no mandate-a-fix; no whole-area dumps)
   - Validation: files exist; each template has the structural sections of `generator/audit.md`; each one names which catalogue field its agent reads to know what to do
   - Complexity: 1hr 30min
   - Generator template: `coding/skill-implementation.md` — praxis-infrastructure markdown
   - Evaluator template: `evaluator/prompt.md` — markdown-only deliverable
   - Context files:
     - `.context/praxis/templates/generator/audit.md` — primary structural pattern (auditor framing, no-fix discipline)
     - `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md` — inheritance-from-audit.md precedent
     - `.context/praxis/specs/audit-route/spec.md` — spec's architecture-overview phases 1, 3, 4, 5, 6
     - `.context/praxis/research/audit-route/04-prior-art-multi-agent-audit.md` — anti-patterns informing do-NOT sections

3. **audit-2-3**: Author the overview generator template, audit-finding handoff template, two human-decision gate review templates; second composition-diagram.md update for all new generator templates
   - Files: `.context/praxis/templates/generator/audit-overview.md`, `.context/praxis/templates/handoff/audit-finding.md`, `.context/praxis/templates/review/audit-step2-decision.md`, `.context/praxis/templates/review/audit-synthesis-review-decision.md`; `.context/praxis/templates/composition-diagram.md` (edit)
   - Pattern:
     - `audit-overview.md` inherits from `generator/audit.md`; produces single `overview.md` with three-section spine matching `templates/review/phase-review.md:181–298` (Code Findings / Lesson Recommendations / Template Catalogue Recommendations)
     - `handoff/audit-finding.md` follows the structured-finding YAML shape from spec's data model section; pattern reference is `.context/praxis/templates/handoff/generator-result.md` for the YAML-plus-markdown frontmatter shape
     - `review/audit-step2-decision.md` mirrors `.context/praxis/templates/review/human-decision.md` (three sequential decision points, APPROVE/REQUEST_CHANGES/BLOCK response format); decision contexts are: approve area splits, approve category assignments, approve effort estimates
     - `review/audit-synthesis-review-decision.md` same pattern; decision contexts are: proceed-to-overview, request-synthesis-revision, cancel
   - `composition-diagram.md` edit adds subsections under Generator Templates for the six new audit-* generators (insertion point: after the `generator/playwright-deliberate-regression-audit.md` entry at composition-diagram.md:159–177, before `generator/coordinated-fix.md` at composition-diagram.md:210), plus a Template Reference list entry per new file, plus a new Review Templates subsection for the two audit-decision templates
   - Validation: files exist; review-fix's section parser would correctly parse the `audit-overview.md`-produced three-section output (visually inspectable against `templates/review/review-fix.md:15`); `composition-diagram.md` Template Reference list and per-category subsections agree on which templates exist
   - Complexity: 1hr 30min
   - Generator template: `coding/skill-implementation.md` — praxis-infrastructure markdown
   - Evaluator template: `evaluator/prompt.md` — markdown-only deliverable
   - Context files:
     - `.context/praxis/templates/review/human-decision.md` — human-decision gate pattern
     - `.context/praxis/templates/review/phase-review.md` — three-section spine reference; specifically lines 179–298 (the spine prose) and 216–308 (the three-section output format)
     - `.context/praxis/templates/review/review-fix.md` — consumer of the three-section spine; line 15 names the parsing contract
     - `.context/praxis/templates/handoff/generator-result.md` — YAML-plus-markdown handoff shape
     - `.context/praxis/templates/composition-diagram.md` — the catalogue file being updated
     - `.context/praxis/specs/audit-route/spec.md` — data models section (finding format, manifest format)

**Gotchas**:
- The `type: human` step in the audit-pipeline must mirror review-pipeline.yaml's documented shape — the orchestrator does not dispatch a subagent for these steps; it runs them in the main conversation thread. This is the same convention work-next inherits.
- `composition-diagram.md` updates are touched twice in this phase (`audit-2-1` adds the pipeline type; `audit-2-3` adds the generator/review template entries). `audit-2-3` must Read the current composition-diagram.md state, since `audit-2-1`'s edits will have shifted line numbers — runtime read of `audit-2-1`'s handoff is the discipline (`handoff-runtime-read` lesson applies).
- The Template Reference list at the bottom of composition-diagram.md and the per-category subsections must agree on which templates exist — this is enforced in `review-fix.md:133–138`.

### Phase 3: Route Skeleton + Recon + Baseline

**Goal**: Author `.frameworks/praxis/routes/audit/SKILL.md` with full pipeline orchestration prose; implement Phase 0 (deterministic baseline) and Phase 1 (recon + step-2 gate) end-to-end; reality-test: run a recon-only dry run against this codebase, read the proposed plan, validate Assumption A5.
**Complexity**: 4hr
**Dependencies**: Phase 2

**Tasks**:

1. **audit-3-1**: Author the route SKILL.md and update `.frameworks/praxis/routes.md`
   - Files: `.frameworks/praxis/routes/audit/SKILL.md` (new); `.frameworks/praxis/routes.md` (edit)
   - Pattern: Follow `.frameworks/praxis/routes/work-next/SKILL.md` structural shape — frontmatter (`name`, `description`, `user-invocable`, `argument-hint`, `model`, `effort`), philosophy statement, Context Loading on Startup section, Process section detailing the nine phases (Phase 0 through Phase 8), orchestrator discipline subsection (cite work-next's `:101–102` and `:583–592` as the inherited discipline), Communication Style reference, Output Files section
   - Frontmatter `description` field includes trigger phrases: "run an audit", "audit the codebase", "audit `src/`", "deep audit", "code audit"
   - `routes.md` edit adds a new "Audit" section between the existing "Execution" section (`routes.md:17–25`) and "Maintenance" section (`routes.md:27–37`), with a single entry pointing at the new SKILL
   - Validation: SKILL.md frontmatter is valid YAML; route is invocable via natural-language trigger (manually attempt invocation); routes.md remains internally consistent
   - Complexity: 1hr 30min
   - Generator template: `coding/skill-implementation.md` — praxis-route SKILL.md authoring
   - Evaluator template: `evaluator/prompt.md` — markdown-only deliverable
   - Context files:
     - `.frameworks/praxis/routes/work-next/SKILL.md` — structural pattern; cite lines 101–102 (orchestrator-passes-paths discipline), 287–296 (wave dispatch), 583–592 (what-you-do-NOT-do section)
     - `.frameworks/praxis/routes/run-e2e/SKILL.md` — alternate structural reference (a route that orchestrates subagents and produces a categorised output)
     - `.frameworks/praxis/routes.md` — the index file being updated
     - `.frameworks/praxis/references/communication-style.md` — referenced at end of every SKILL
     - `.context/praxis/specs/audit-route/spec.md` — architecture-overview section as the source of phase definitions
     - `.context/praxis/templates/base/audit-pipeline.yaml` — pipeline structure the SKILL orchestrates

2. **audit-3-2**: Implement Phase 0 (deterministic baseline) — the orchestration steps in SKILL.md that run baseline commands and write outputs to `.context/praxis/audit/{date}-{n}/baseline/`
   - Files: `.frameworks/praxis/routes/audit/SKILL.md` (edit — add detailed Phase 0 procedure)
   - Pattern: The SKILL prose names the exact bash commands taken verbatim from `.context/praxis/config/commands.json`:
     - `npm run type-check` (validation.type-check)
     - `npm run lint` (validation.lint)
     - `npm run build` (validation.build) — captures build output; failure is a finding for Phase 3, not a halt
     - `git log --since="$(date -d '30 days ago' -I)"` and `git log --stat --since=...` for churn metrics
     - File-inventory: `find . -type f -name '*.ts' -o -name '*.tsx' -o -name '*.php' | grep -v node_modules | grep -v vendor` then `wc -l` grouped by directory
   - Outputs land at `.context/praxis/audit/{YYYY-MM-DD}-{n}/baseline/{filename}.txt` — one file per command
   - The audit folder's `{n}` suffix is computed by looking for existing `{YYYY-MM-DD}-*` folders and incrementing (similar to how progress sessions number)
   - The manifest at `.context/praxis/audit/{date}-{n}/manifest.yaml` gets initialised with the audit_id, created timestamp, status: in_progress, and phase: 0 status: complete
   - Validation: SKILL.md Phase 0 section names actual commands from commands.json (verifiable by grep); the manifest example shape matches the spec's data-model section
   - Complexity: 1hr
   - Generator template: `coding/skill-implementation.md` — SKILL.md prose
   - Evaluator template: `evaluator/prompt.md` — markdown-only deliverable
   - Context files:
     - `.context/praxis/config/commands.json` — canonical command list
     - `.context/praxis/specs/audit-route/spec.md` — manifest data model
     - `.frameworks/praxis/routes/work-next/SKILL.md` — pattern for how SKILL prose describes commands

3. **audit-3-3**: Implement Phase 1 (recon) and Phase 2 (step-2 human-decision gate); reality-test
   - Files: `.frameworks/praxis/routes/audit/SKILL.md` (edit — add detailed Phase 1 and Phase 2 procedure)
   - Pattern: Phase 1 dispatches a single subagent using the audit-recon template authored in `audit-2-2`. The recon subagent reads the baseline outputs, samples representative source files, and writes a YAML plan plus markdown rendering to `audit/{date}-{n}/recon-plan.yaml` and `recon-plan.md`. Phase 2 is a main-thread human-decision step (no subagent) following `.context/praxis/templates/review/human-decision.md` pattern. The human's response is recorded in `audit/{date}-{n}/gates/step2-decision.md`.
   - Reality-test as part of this task's acceptance: at the end of authoring, run the route's recon-only dry-run mode against this codebase (`run an audit on src/` or similar), capture the produced plan, evaluate whether it makes structural sense (areas correctly scoped, category coverage matches intent, reasoning is legible). The reality-test outcome is recorded as a deviation note in the task's progress session whether or not it surfaces issues.
   - Validation: SKILL.md Phase 1 and Phase 2 sections are complete; recon-only dry run produces `audit/{YYYY-MM-DD}-1/recon-plan.{yaml,md}` against this codebase; the plan is reviewable and broadly sensible
   - Complexity: 1hr 30min
   - Generator template: `coding/skill-implementation.md` — SKILL.md prose, with the reality-test embedded as an integration test
   - Evaluator template: `evaluator/prompt.md` — markdown-only deliverable plus a dry-run check
   - Context files:
     - `.frameworks/praxis/routes/audit/SKILL.md` — the SKILL being incrementally built (read for the runtime-read discipline; predecessor `audit-3-1` and `audit-3-2` have modified it)
     - `.context/praxis/templates/generator/audit-recon.md` — the recon-agent prompt template
     - `.context/praxis/templates/review/human-decision.md` — pattern for the step-2 gate
     - `.context/praxis/specs/audit-route/spec.md` — Phase 1 and Phase 2 architecture description

**Gotchas**:
- The route uses natural-language invocation, so the `description` frontmatter in `SKILL.md` must include sufficient trigger phrases for the routing protocol to pick it up. Cross-check against `.frameworks/README.md:14–17` (the routing protocol).
- Phase 0's baseline commands may take minutes (especially `npm run build`). The SKILL prose names this expectation so the user isn't surprised.
- The `find` command used for file inventory must explicitly exclude `node_modules`, `vendor`, `dist`, and `site/web/wp` — these are vendored or generated paths. Pattern: `find . -type f \\( -name '*.ts' -o -name '*.tsx' -o -name '*.php' \\) -not -path '*/node_modules/*' -not -path '*/vendor/*' -not -path '*/dist/*' -not -path '*/site/web/wp/*'`.
- The reality-test for `audit-3-3` is the validation of Assumption A5 (recon agent can produce a usable plan from baseline plus sample). The progress session records the outcome explicitly so the assumption-validation log can be updated in Phase 7.

### Task-Creation Convention Update — canonical-sources.md briefing anchors (forward-only, Phase 4+)

Forward-only convention change captured at the close of Phase 3 review (L1a remediation): when authoring per-task `canonical-sources.md` briefings for Phase 4–5 tasks (and any subsequent phases), cite work-next/SKILL.md (and any other live-evolving canonical source) via **grep-content anchors** rather than line-range citations.

**Rationale**: Phase 3's audit-3-1 cited `work-next/SKILL.md:101–102`, `:287–296`, `:583–592` per the static-context briefing. By the time audit-3-1 ran, line 583 had shifted — the orchestrator-discipline content lived at line 644 in the live file. The cited ranges still function as bibliographic anchors (they point at the right neighbourhood) but a reader who line-jumps to verify finds drift. Line-range citations in briefing files are inherently fragile because work-next/SKILL.md (and similar living documents) evolve independently.

**The convention.** Use a short verbatim phrase the briefing reader can grep for, rather than a numeric line range:

- Bad: `` `.frameworks/praxis/routes/work-next/SKILL.md:583–592` (what-you-do-NOT-do) ``
- Good: `` `.frameworks/praxis/routes/work-next/SKILL.md` § "What You Do NOT Do" — anchor phrase: `"You do not read handoff artifact content"` ``

The grep-content anchor must be a phrase distinctive enough that a single `rg -F` returns the canonical occurrence (typically a discipline sentence or a section heading). The phrase substitutes for line-range precision; if the file edits move the content, the phrase still resolves to the right place.

**Scope of the convention.**

- **Forward-only**: Applies to canonical-sources.md briefings authored in Phase 4 (`audit-4-1`, `audit-4-2`) and Phase 5 (`audit-5-1`, `audit-5-2`, `audit-5-3`) task-creation. The already-shipped audit-route/SKILL.md citations (`:101–102`, `:287–296`, `:583–592`) are NOT retroactively rewritten — they function as bibliographic anchors in their consumed form.
- **Applies to**: canonical-sources.md briefing entries that point at evolving framework documents (work-next/SKILL.md, composition-diagram.md, other route SKILLs).
- **Does not apply to**: stable spec sections (e.g., `spec.md § Architecture Overview Phase 1`), config files (`commands.json` — keys are stable), or template files that this spec is itself authoring (those are tracked by `handoff-runtime-read` at the implementation layer).

**Task-creation step**: When the task-creation skill drafts canonical-sources.md, it should run a quick grep against the named anchor phrase to confirm it returns a single hit. If the phrase has duplicate matches, widen the anchor to a more distinctive phrase.

### Phase 4: Finder Wave + Verifier Pass

**Goal**: Implement Phase 3 (finder wave with parallel per-area-per-category agents and deterministic pre-filter execution) and Phase 4 (verifier pass per finder); reality-test against a single focused subdirectory; validate Assumptions A1, A2, A10.
**Complexity**: 4hr
**Dependencies**: Phase 3

**Tasks**:

1. **audit-4-1**: Implement Phase 3 (finder wave dispatch with deterministic-pre-filter execution mechanism)
   - Files: `.frameworks/praxis/routes/audit/SKILL.md` (edit — add detailed Phase 3 procedure)
   - Pattern: SKILL prose names the wave-based parallel dispatch mechanism modelled on `.frameworks/praxis/routes/work-next/SKILL.md:287–296`. For each area in the approved plan, dispatch one finder subagent per category in parallel (all in a single message, multiple Task tool calls). Each finder reads its catalogue entry from `.frameworks/praxis/routes/audit/categories/{category}.md`, runs the declared `deterministic_pre_filter` command (if any) to produce a candidate set, then judges intent over the candidate set. Findings write to `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md` in the spec's structured-finding YAML format.
   - The orchestrator does not run pre-filter commands itself — each finder agent runs its own pre-filter. The orchestrator dispatches, waits, verifies handoff existence, advances.
   - Manifest updates after each finder completes — `agents_dispatched` array grows by one entry per finder.
   - Validation: SKILL Phase 3 section names the parallel-dispatch pattern; a dry run on a single area produces N handoff files for N categories; one of the handoff files visibly contains structured-finding YAML
   - Complexity: 2hr
   - Generator template: `coding/skill-implementation.md` — SKILL.md prose
   - Evaluator template: `evaluator/prompt.md` — markdown-only deliverable plus dry-run check
   - Context files:
     - `.frameworks/praxis/routes/work-next/SKILL.md` — wave-based dispatch pattern at lines 287–296; "what you do NOT do" at 583–592
     - `.frameworks/praxis/routes/audit/SKILL.md` — current state of the route being built (runtime-read discipline)
     - `.context/praxis/templates/generator/audit-finder.md` — the finder agent prompt template
     - `.frameworks/praxis/routes/audit/categories/index.md` — for sampling category entries
     - `.context/praxis/specs/audit-route/spec.md` — finding format data model

2. **audit-4-2**: Implement Phase 4 (verifier pass per finder); reality-test on a single area
   - Files: `.frameworks/praxis/routes/audit/SKILL.md` (edit — add Phase 4 procedure)
   - Pattern: SKILL prose names the per-finder verifier dispatch — one verifier subagent per completed finder, reading only that finder's findings file plus the cited evidence. Verifier reads the catalogue entry's `deterministic_pre_filter` field to know whether deterministic checking is available; if yes, runs the relevant commands; if no, falls back to re-reading source. Each finding is marked `verified | contradicted | uncertain`. Contradicted findings drop from the area's verified-findings file; uncertain findings flow forward with reduced confidence.
   - Output: `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md` — replaces the finder's raw output as the area's authoritative findings.
   - Reality-test as part of this task's acceptance: run a finder + verifier pass on `src/lib/` (or a focused subdirectory of comparable size — small enough to read findings manually). Compare a sample of finder-raw findings against verifier-passed findings. Record qualitative assessment: did verifier reduce noise? Did deterministic checks confirm or contradict findings? Update assumption-validation log row A1 with the observation (Pending → Refined/Confirmed) and A2 (deterministic-pre-filter signal-to-noise).
   - Validation: SKILL Phase 4 section is complete; single-area dry run produces verifier handoffs alongside finder handoffs; reality-test observations are recorded in the progress session
   - Complexity: 2hr
   - Generator template: `coding/skill-implementation.md` — SKILL.md prose
   - Evaluator template: `evaluator/prompt.md` — markdown-only deliverable plus dry-run check
   - Context files:
     - `.frameworks/praxis/routes/audit/SKILL.md` — current state (runtime-read predecessor handoff from `audit-4-1`)
     - `.context/praxis/templates/generator/audit-verifier.md` — verifier prompt template
     - `.context/praxis/specs/audit-route/spec.md` — Phase 4 architecture; data model for verifier_status field
     - `.context/praxis/research/audit-route/04-prior-art-multi-agent-audit.md` — verifier-role pattern from RepoAudit/Cloudflare/CritiCal

**Gotchas**:
- The number of finder agents dispatched in one wave can be large (e.g., 5 areas × 14 categories = 70). The Task tool's parallel-dispatch limit is not formally documented but practically caps around 10–20 per message. The SKILL prose names this constraint and prescribes batching: dispatch all finders for one area in one message, advance to the next area's finders only when the first batch completes. This is sequential-across-areas, parallel-within-area.
- Verifier agents are dispatched per finder, so the per-area verifier wave is also batched the same way.
- Deterministic pre-filter commands may produce zero candidates (e.g., a clean codebase yields no `exec(` matches). The finder agent must handle the empty-candidate case explicitly — write a finding-set with `findings: []` and notes that the pre-filter found nothing — rather than crashing or producing speculative findings to fill the void.
- The reality-test in `audit-4-2` validates three assumptions; the progress session must explicitly cite each (A1, A2, A10) and record observations even when Pending remains the right status.

### Phase 5: Synthesis Layers + Overview

**Goal**: Implement Phase 5 (vertical synthesis), Phase 6 (horizontal synthesis), Phase 7 (synthesis-review human gate), Phase 8 (overview); reality-test with a full audit on this codebase; validate Assumptions A3, A4, A6, A7, A8.
**Complexity**: 4hr
**Dependencies**: Phase 4

**Tasks**:

1. **audit-5-1**: Implement Phase 5 (vertical synthesis) and Phase 6 (horizontal synthesis)
   - Files: `.frameworks/praxis/routes/audit/SKILL.md` (edit — add Phase 5 and Phase 6 procedures)
   - Pattern: Phase 5 dispatches one vertical-synthesis subagent per area in parallel. Each reads `audit/{date}-{n}/areas/{area}/handoffs/verifier-*.md` (all verified findings for that area) and writes `audit/{date}-{n}/syntheses/vertical/{area}.md`. Phase 6 dispatches one horizontal-synthesis subagent per category that the recon plan flagged `cross_cutting: true`. Each reads only the relevant sections of the vertical synthesis files (not raw verifier output) and writes `audit/{date}-{n}/syntheses/horizontal/{category}.md`.
   - Map-then-map-then-reduce discipline: vertical = map by area; horizontal = map by category; overview later = reduce. Synthesis agents consume structured outputs only, per the `04-prior-art-multi-agent-audit.md` finding.
   - Validation: SKILL Phase 5 and Phase 6 sections are complete; a single-area run from Phase 4 can now flow through vertical synthesis (horizontal won't run for a single area)
   - Complexity: 1hr 30min
   - Generator template: `coding/skill-implementation.md` — SKILL.md prose
   - Evaluator template: `evaluator/prompt.md` — markdown-only deliverable
   - Context files:
     - `.frameworks/praxis/routes/audit/SKILL.md` — current state (runtime-read)
     - `.context/praxis/templates/generator/audit-synthesis-vertical.md` — vertical synthesis prompt
     - `.context/praxis/templates/generator/audit-synthesis-horizontal.md` — horizontal synthesis prompt
     - `.context/praxis/research/audit-route/04-prior-art-multi-agent-audit.md` — map-then-map-then-reduce pattern

2. **audit-5-2**: Implement Phase 7 (synthesis-review human gate) and Phase 8 (overview agent)
   - Files: `.frameworks/praxis/routes/audit/SKILL.md` (edit — add Phase 7 and Phase 8 procedures)
   - Pattern: Phase 7 is a main-thread human-decision step using `.context/praxis/templates/review/audit-synthesis-review-decision.md`. Records decision at `audit/{date}-{n}/gates/synthesis-review.md`. Default-on for v1 per spec.
   - Phase 8 dispatches a single overview subagent reading only `audit/{date}-{n}/syntheses/vertical/*.md` and `audit/{date}-{n}/syntheses/horizontal/*.md` (never raw findings). Writes `audit/{date}-{n}/overview.md` with the three-section spine matching `templates/review/phase-review.md:181–308`.
   - Update manifest after each phase completes; mark `status: complete` and `completed: <ISO>` on the audit when Phase 8 closes.
   - Validation: SKILL Phase 7 and Phase 8 sections complete; output structurally parses against `templates/review/review-fix.md:15` parsing contract (manually visually verified for v1; no automated parser test required)
   - Complexity: 1hr
   - Generator template: `coding/skill-implementation.md` — SKILL.md prose
   - Evaluator template: `evaluator/prompt.md` — markdown-only deliverable
   - Context files:
     - `.frameworks/praxis/routes/audit/SKILL.md` — current state
     - `.context/praxis/templates/generator/audit-overview.md` — overview prompt
     - `.context/praxis/templates/review/audit-synthesis-review-decision.md` — Phase 7 gate template
     - `.context/praxis/templates/review/phase-review.md` — three-section spine reference (lines 181–308)

3. **audit-5-3**: Reality-test: run a full audit on this codebase
   - Files: progress session recording outcomes; possibly minor SKILL.md edits if the reality-test surfaces a gap
   - Pattern: Invoke the route against this codebase (likely scope: `src/` or whole-project). Observe the full pipeline running end-to-end through all nine phases. Record observations against assumption-validation log rows A3 (starter-set adequacy), A4 (synthesis-review gate value), A6 (wall-clock budget), A7 (manifest re-read scaling), A8 (project-aware-category contribution). Update assumption-validation log entries from Pending to Confirmed / Refined / Invalidated based on observation.
   - The full-audit overview.md is itself a deliverable artefact for this task — committed alongside the SKILL.md updates as part of the task's progress.
   - Validation: a complete `audit/{YYYY-MM-DD}-1/` folder exists with all expected subdirectories and files; `overview.md` has all three sections populated; manifest shows all phases status: complete; progress session names every assumption checked and its observed outcome
   - Complexity: 1hr 30min
   - Generator template: `coding/skill-implementation.md` — primarily produces a progress session and an audit folder
   - Evaluator template: `evaluator/prompt.md` — markdown-only deliverable plus inspection of the produced audit folder
   - Context files:
     - `.frameworks/praxis/routes/audit/SKILL.md` — fully implemented route
     - `.context/praxis/specs/audit-route/spec.md` — assumption-validation log rows to update
     - `.context/praxis/research/audit-route/01-praxis-pipeline-patterns.md` — comparison reference for evaluating the manifest-scaling claim

**Gotchas**:
- The full-audit reality-test is the single largest validation moment in the spec. Wall-clock budget is unknown going in — could be 30 minutes, could be several hours. Allow for this in scheduling.
- If the audit reveals A4 should be Invalidated (synthesis-review gate consistently rubber-stamps), the v1 spec accepts this as recorded observation and Phase 7 of the implementation plan (phase-review) decides whether to demote the gate to optional in spec.md. Do NOT modify the spec inside Phase 5 — that's Phase 7's job.
- Horizontal synthesis only runs for categories the recon plan flagged `cross_cutting: true`. If no categories are flagged (small audit), Phase 6 is a no-op and that's correct. The SKILL prose names this explicitly so an evaluator doesn't flag the empty Phase 6 as broken.

### Phase 6: Documentation + Composition-Diagram Integration

**Goal**: Document the audit route in `.frameworks/praxis/routes.md` under its own section; ensure `templates/composition-diagram.md` integration is complete and internally consistent; write a getting-started note for first-time users.
**Complexity**: 1hr
**Dependencies**: Phase 5

**Tasks**:

1. **audit-6-1**: Finalise documentation and composition-diagram integration
   - Files: `.frameworks/praxis/routes.md` (edit, if not already done in Phase 3); `.context/praxis/templates/composition-diagram.md` (audit pass for consistency); `.frameworks/praxis/routes/audit/README.md` (new — getting-started note); possibly minor SKILL.md edits
   - Pattern: routes.md gets a finalised "Audit" section between "Execution" (`routes.md:17–25`) and "Maintenance" (`routes.md:27–37`). composition-diagram.md is checked for: Pipeline Types section includes audit-pipeline; Generator Templates section includes all six audit-* generators; Template Reference list at the bottom agrees with per-category subsections (per `templates/review/review-fix.md:133–138` consistency rules). README.md is a short prose note explaining when to run an audit, what scope to pass, and how to read the overview output.
   - Validation: visual review of routes.md and composition-diagram.md for internal consistency; README.md is concise and helpful
   - Complexity: 1hr
   - Generator template: `coding/skill-implementation.md` — praxis-infrastructure markdown
   - Evaluator template: `evaluator/prompt.md` — markdown-only deliverable
   - Context files:
     - `.frameworks/praxis/routes.md` — current state
     - `.context/praxis/templates/composition-diagram.md` — current state
     - `.frameworks/praxis/routes/audit/SKILL.md` — fully implemented route
     - `.context/praxis/templates/review/review-fix.md` — composition-diagram consistency rules at lines 133–138

**Gotchas**:
- If `audit-3-1` already added the `routes.md` entry, `audit-6-1` only needs to verify it's still correct and possibly refine wording. The task is conservative — make sure things are in order, don't re-do work.

### Phase 7: Phase Review

**Goal**: Holistic review of the route against praxis conventions, the three-section review-template spine, lesson capture, and template catalogue updates. Re-read the assumption-validation log and mark each entry's Current Status.
**Complexity**: variable (review-pipeline; depends on findings)
**Dependencies**: Phase 6

**Tasks**:

1. **audit-7-review**: Phase review of the spec's full implementation
   - Files: `.context/praxis/specs/audit-route/reviews/full-spec-review.md` (new); possibly `.context/praxis/specs/audit-route/spec.md` (edits to assumption-validation log status fields)
   - Pattern: Standard review pipeline (three steps — review → human-decision → review-fix) following `.context/praxis/templates/review/full-spec-review.md`. Review produces a three-section spine report (Code Findings / Lesson Recommendations / Template Catalogue Recommendations). Specifically, re-read each row of the spec's assumption-validation log (A1 through A10), pull observations from reality-test progress sessions in Phases 3, 4, 5, and mark each row's Current Status as Confirmed / Refined / Invalidated. The review's Section 2 (Lesson Recommendations) may surface new lessons from the implementation experience; Section 3 (Template Catalogue Recommendations) may propose audit-template refinements based on actual usage.
   - Validation: review report exists with three sections; assumption-validation log has all rows updated; if any assumption is Invalidated, the human decides whether to amend the spec or accept the divergence
   - Complexity: variable (review-pipeline)
   - Generator template: N/A (this is a review pipeline, not a standard pipeline)
   - Review template: `templates/review/full-spec-review.md`
   - Context files:
     - `.context/praxis/specs/audit-route/spec.md` — assumption-validation log, all phases, acceptance criteria
     - `.context/praxis/specs/audit-route/progress/index.yaml` — all progress sessions from Phases 1–6
     - `.frameworks/praxis/routes/audit/SKILL.md` — fully implemented route
     - `.frameworks/praxis/routes/audit/categories/index.md` — catalogue
     - `.context/praxis/templates/composition-diagram.md` — integration point

**Gotchas**:
- The audit route's own three-section overview shape *should not* be reviewed using the audit route — that's a fragile circular dependency. Use the existing `full-spec-review.md` review template (which has the same three-section spine, deliberately, since the audit's overview was designed to mirror it). Self-review against the same shape is sufficient.

## Diagram Impact

No existing diagrams describe praxis-route internals; the audit route is new framework infrastructure that doesn't touch the application's architecture diagrams.

Potential new diagrams (deferred — not required for v1):
- A sequence diagram showing the audit's nine-phase pipeline with the two human-decision gates highlighted. Useful as documentation but not required for the route to function. Can be added post-Phase 6 via `/mermaid-diagram create` if desired.

## Lesson Suggestions

- **Phase 1**: `cross-source-schema-parity` — the 14 category files share a schema (frontmatter shape, section ordering, do-NOT-flag conventions). Predecessor-output runtime-read pattern (read `audit-1-1`'s output before authoring `audit-1-2`'s files, etc.) keeps the schema consistent across the series.
- **Phase 2**: `handoff-runtime-read` — `audit-2-1` and `audit-2-3` both modify `composition-diagram.md`; `audit-2-3` must read `audit-2-1`'s handoff at runtime because line numbers will have shifted. Also `cross-source-schema-parity` for the second composition-diagram edit (Template Reference list ↔ per-template subsections must agree).
- **Phase 3**: `cross-source-schema-parity` again — SKILL.md prose, `routes.md` entry, and audit-pipeline YAML must agree on phase names, step types, and command references. `handoff-runtime-read` for `audit-3-2` and `audit-3-3` since they each edit SKILL.md after `audit-3-1`.
- **Phase 4**: `handoff-runtime-read` — `audit-4-2` edits SKILL.md after `audit-4-1`. `test-failures-never-out-of-scope` — the reality-test in `audit-4-2` validates assumptions; if the dry run surfaces a real bug in `audit-4-1`'s wave-dispatch prose, fix it in scope (don't pass with "baseline-failing").
- **Phase 5**: `handoff-runtime-read` for the three sequential SKILL.md edits. `test-failures-never-out-of-scope` for the full-audit reality-test in `audit-5-3`. `discovery-first-scope-expansion-vs-phase-boundary-deferral` — if the full audit reveals a missing capability (e.g., a category fundamentally doesn't work), fix it in scope rather than deferring to Phase 7.
- **Phase 6**: `cross-source-schema-parity` — routes.md, composition-diagram.md, and SKILL.md all reference the audit route; they must agree.
- **Phase 7**: No specific lesson prescription — review-pipeline applies its own conventions.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
  - `routes/work-next/SKILL.md:101–102` (orchestrator-passes-paths discipline)
  - `routes/work-next/SKILL.md:287–296` (wave dispatch)
  - `routes/work-next/SKILL.md:583–592` (what-you-do-NOT-do)
  - `templates/composition-diagram.md:15–24` (Pipeline Types section insertion point)
  - `templates/composition-diagram.md:135–158` (audit.md entry as inheritance pattern)
  - `templates/composition-diagram.md:159–177` (playwright-deliberate-regression-audit as siblng-inheritance precedent)
  - `templates/composition-diagram.md:210` (insertion point for new audit-* generator entries)
  - `templates/review/human-decision.md:1–115` (human-decision step pattern)
  - `templates/review/phase-review.md:179, 181–308` (three-section spine and output format)
  - `templates/review/review-fix.md:15, 133–138` (parsing contract and consistency rules)
  - `templates/base/standard-pipeline.yaml` (three-step pipeline pattern)
  - `templates/base/review-pipeline.yaml` (human-decision step shape)
  - `templates/base/evaluator-first-pipeline.yaml` (conditional-step pattern)
  - `templates/handoff/generator-result.md` (YAML-plus-markdown handoff shape)
  - `.frameworks/praxis/routes.md:17–25, 27–37` (Audit section insertion point)
  - `.frameworks/README.md:14–17` (routing protocol)
  - `.frameworks/praxis/references/task-folder-schema.md` (pipeline YAML field reference)
- [x] No placeholders or TODOs in implementation steps — every task names files, patterns, validations
- [x] Every task has executable validation commands (`npm run type-check`, `npm run lint`, dry-run invocations of the route)
- [x] Integration points mapped to specific files (composition-diagram.md, routes.md, individual templates)
- [x] Gotchas documented with mitigation strategies (parallel-dispatch limits, command exclusions, runtime-read discipline, assumption-validation log discipline)
- [x] External dependencies have versions specified — none new; the route uses existing npm and praxis infrastructure
- [x] Edge cases listed with test approaches — empty pre-filter candidates, horizontal-synthesis no-op for single-area runs, reality-test failure observations recorded in progress
- [x] Lesson suggestions target genuine risk patterns (cross-source-schema-parity for multi-file schema, handoff-runtime-read for sequential edits to the same file)
- [x] Template selections have rationale — every task names `coding/skill-implementation.md` because every task authors praxis-infrastructure markdown/YAML
- [x] Context files reference actual codebase paths — every task lists 3–7 specific files

## Codebase Patterns Identified

- **Route SKILL.md structure**: Frontmatter (`name`, `description`, `model`, `effort`, `user-invocable`, `argument-hint`) → philosophy statement → Context Loading on Startup → Process (phase-by-phase) → orchestrator discipline section → Communication Style reference → Output Files. See `routes/work-next/SKILL.md` and `routes/create-spec/SKILL.md` as the structural templates.
- **Orchestrator-pass-paths-never-content discipline**: `routes/work-next/SKILL.md:101–102` and `:583–592`. Inherited verbatim by the audit's orchestrator.
- **Wave-based parallel dispatch**: `routes/work-next/SKILL.md:287–296`. Multiple Task tool calls in one message, wait for all to complete, advance to next wave.
- **Three-section review spine**: `templates/review/phase-review.md:179` enforces *"three equally prominent sections… Do not subordinate any section to the others"*; review-fix parses by section per `:15`. The audit's overview matches this shape.
- **Composition-diagram catalogue evolution**: New templates/pipelines added under appropriate category headings; Template Reference list at bottom; consistency rules enforced per `templates/review/review-fix.md:133–138`.
- **Pipeline YAML conventions**: `templates/base/*.yaml` — step objects with `step`, `prompt`, `model`, `context`, `dynamic`, `handoff` fields; `type: human` for main-thread human-decision steps; handoff paths follow `handoffs/{step}-result.md` convention.
- **Lesson reference format**: lessons in `.context/praxis/lessons/{id}.md` are referenced by id in `lessons/index.yaml`; cross-references between lessons use the same id.
- **Diagram structure**: `.context/praxis/diagrams/` with frontmatter (`title`, `type`, `status`, dates, optional changelog) plus Mermaid blocks. Five `status: implemented` diagrams are drift-checkable per research.

## Deviation Budget

**Expected deviations**: 2–3 across the spec's ~14 tasks (roughly 1 in 5 — slightly above the 2–4 per 10 baseline, because this spec involves a lot of cross-file consistency that runtime discovery may reveal).

**Reasoning**: The spec is framework infrastructure; the runtime-read discipline is a known risk shape (multiple tasks edit the same files). Phase 2's `audit-2-1` and `audit-2-3` both touch `composition-diagram.md`; Phases 3, 4, and 5 sequentially edit `SKILL.md`. Cross-source schema parity across catalogue entries and template files is another known risk shape. Reality-test moments in Phases 3, 4, and 5 may surface unanticipated gaps in the design (especially Phase 5's full-audit run, which is the first time the whole pipeline runs end-to-end).

## Dependencies & Integration Points

**External dependencies**: None new. The route uses existing npm scripts (`type-check`, `lint`, `build`, `test`) and existing praxis infrastructure.

**Integration points**:
- `.frameworks/praxis/routes.md:17–25, 27–37` — new "Audit" section inserted between Execution and Maintenance
- `.context/praxis/templates/composition-diagram.md:15–24` — Pipeline Types section gains audit-pipeline entry
- `.context/praxis/templates/composition-diagram.md:177–210` — Generator Templates section gains six audit-* entries
- `.context/praxis/templates/composition-diagram.md` (bottom) — Template Reference list gains entries for all new templates
- `.context/praxis/templates/review/*.md` — gains `audit-step2-decision.md` and `audit-synthesis-review-decision.md`
- `.context/praxis/audit/` — new project-state directory created at first audit run
- `.context/praxis/config/commands.json` — read-only reference; the audit invokes documented validation commands verbatim

## Risk Assessment

**High risk areas**:
- **Full-audit wall-clock cost** (Phase 5 reality-test in `audit-5-3`): unknown going in. Mitigation: timebox the run; if it exceeds a reasonable budget (say, 2 hours), record the observation in the assumption-validation log (A6 Invalidated) and let Phase 7's phase-review decide whether to amend the spec.
- **Verifier role producing thin output**: if the verifier consistently marks findings `uncertain` because deterministic checks aren't available for many categories, the verifier-as-noise-reducer assumption (A1) is challenged. Mitigation: the verifier prompt explicitly authorises confidence-downgrade-with-explanation over wholesale-uncertain.
- **Recon agent over-scoping**: recon may propose audit areas that don't make sense for this codebase shape. Mitigation: the step-2 human-decision gate exists exactly for this; reality-test in `audit-3-3` validates it.
- **Composition-diagram drift**: two phases edit composition-diagram.md (Phase 2 twice, Phase 6 once). Mitigation: `handoff-runtime-read` and `cross-source-schema-parity` lessons prescribed; runtime read of predecessor handoff before each edit.

**Unknown complexity**:
- **How well lessons-compliance and diagram-drift work in practice** — both validated as feasible in research, but the first real-world dispatch is the real test. Reality-test in `audit-5-3` validates A8.
- **Synthesis-review gate value** — designed default-on for v1 to prevent compounding errors; reality may show it consistently rubber-stamps (A4 Invalidated). Phase 7 decides whether to demote.
- **Manifest-on-disk scaling** — at ~70 finder agents plus ~70 verifier agents plus ~5 synthesis agents plus phase entries, the manifest is moderate-sized but readable. If it grows pathologically, Phase 7 may propose a v2 schema split.

## Success Criteria

- [ ] The route is invocable via natural language and dispatches without errors against this codebase
- [ ] A clean run produces `audit/{YYYY-MM-DD}-{n}/` with: populated `baseline/`; `recon-plan.{yaml,md}`; `gates/step2-decision.md`; per-area handoff folders with finder + verifier outputs; `syntheses/vertical/*.md`; `syntheses/horizontal/*.md` for cross-cutting categories; `gates/synthesis-review.md`; final `overview.md` with three sections
- [ ] Catalogue ships 14 starter categories, of which `lessons-compliance` and `diagram-drift` are project-aware first-class with explicit checkable-subset scoping
- [ ] Each catalogue entry has all required sections populated (frontmatter, what-it-looks-for, deterministic pre-filter, exemplars, prompt fragment, do-NOT-flag, lesson references)
- [ ] The orchestrator never reads handoff content during dispatch (verifiable from SKILL.md prose)
- [ ] Source code is never modified during an audit run (verifiable by `git status` after a clean run)
- [ ] The deterministic baseline produces real outputs from `npm run type-check`, `npm run lint`, `npm run build`, and `git log`
- [ ] The overview's three sections parse correctly against the review-fix template's section parser (visually verifiable)
- [ ] Both human-decision gates present structured-decision interfaces with recorded decisions in the manifest
- [ ] The verifier role is dispatched per finder; contradicted findings are dropped before they reach synthesis
- [ ] Vertical synthesis reads area's verified findings; horizontal synthesis reads only relevant sections of vertical syntheses; overview reads only synthesis outputs — map-then-map-then-reduce shape preserved
- [ ] `composition-diagram.md` is updated to document the new pipeline type and the six audit generator templates
- [ ] `.frameworks/praxis/routes.md` includes a new "Audit" section documenting the route
- [ ] All assumption-validation log rows (A1–A10) are marked Confirmed / Refined / Invalidated after Phase 7's phase-review pass
- [ ] All validations passing for each task (type-check, lint, test where applicable)
- [ ] No regression in existing functionality (visual review of changed `composition-diagram.md` and `routes.md` for consistency)
