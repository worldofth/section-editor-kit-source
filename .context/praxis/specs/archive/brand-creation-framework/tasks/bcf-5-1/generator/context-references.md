# Context References — bcf-5-1

## Runtime reads (open before drafting)

These files are required reading before authoring `.frameworks/brand/routes/brand/SKILL.md`. The first six are reading-list discovery / brand context; the last two are mandatory handoff templates the generator-result and process-reflection must conform to.

1. `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (8 total) `brand` description; Architecture Overview (the orchestrator's read scope: registry + per-subject state surface + one content-surface excerpt; lazy context loading discipline); Cross-cutting framework requirements (lazy context loading; slash-command dispatch); Acceptance Criteria (AC11 lazy context loading at scale).
2. `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 5 / bcf-5-1 section names the eight-step pattern from discovery and calls out the brand extensions explicitly (content-surface excerpt spanning four directories; two-branch pre-init refusal; check/foundation-impact lazy-walk routing).
3. `.frameworks/discovery/routes/discovery/SKILL.md` — **canonical reference** for the orchestrator shape. The brand orchestrator mirrors this file exactly, varied only by route names, the 24-framework registry, the three brand categories (verbal/visual/system), and the three documented brand-extensions named in the prompt.
4. `.frameworks/discovery/references/communication-style.md` (or `.frameworks/brand/references/communication-style.md`, which is bcf-1-1's byte-identical copy) — prose-over-lists convention.
5. `.frameworks/brand/routes/init/SKILL.md` — bcf-1-3's output. Confirms the brand tree shape the orchestrator's pre-init refusal points at; confirms File 1 (the framework registry) is the canonical schema the orchestrator's Context Loading step 4 consumes (24 entries; categories verbal/visual/system; per-entry shape `{id, category, status, weight, summary, file}`).
6. `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-1/handoffs/generator-result-{N}.md` (highest-numbered iteration that passed) — predecessor handoff. Confirms the dispatch SKILL at `.claude/skills/brand/SKILL.md` and the route catalogue with eight routes. The orchestrator's dispatch-on-acceptance uses the slash-command surface this SKILL provides.
7. `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-2/handoffs/generator-result-{N}.md` (highest-numbered iteration that passed) — predecessor handoff. Confirms the three category templates landed at `.frameworks/brand/templates/categories/` with the per-category `## Character` paragraph shape. The orchestrator's Element 1 step 3 reads `.context/brand/categories/{category}.md` (populated by bcf-1-3's recursive copy from the bcf-1-2 source) and extracts one sentence from `## Character` to orient the user at category-boundary suggestions.
8. `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-3/handoffs/generator-result-{N}.md` (highest-numbered iteration that passed) — predecessor handoff. **Load-bearing for this task**: confirms File 1 (framework registry shape — what the orchestrator's Context Loading step 4 reads), confirms the `.context/brand/` tree directory structure (what the pre-init refusal Branch 2 points at), and confirms the foundation-refusal recovery path strings (the orchestrator's Pre-init Refusal Branch 1 mirrors them).
9. `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output.
10. `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output.

## Predecessor runtime-read protocol

Read all three predecessor handoffs (items 6, 7, 8) before authoring. The orchestrator SKILL's content depends on:

- The dispatch SKILL at `.claude/skills/brand/SKILL.md` existing (bcf-1-1's output). The orchestrator's dispatch-on-acceptance vocabulary names slash-command invocations (`/brand brand-framework {subject-id} {framework-id}` etc.); those work because bcf-1-1 wired `/brand <route>` resolution.
- The three category templates at `.frameworks/brand/templates/categories/` existing with the `## Character` H2 paragraph (bcf-1-2's output). The orchestrator's Element 1 step 3 reads from `.context/brand/categories/{category}.md` (populated by bcf-1-3's third recursive copy from the bcf-1-2 source files). If bcf-1-2's category templates lack `## Character`, the orchestrator's category-boundary excerpt-read has nothing to extract.
- The init route SKILL at `.frameworks/brand/routes/init/SKILL.md` existing with File 1 (framework registry) in the documented shape (bcf-1-3's output). The orchestrator's registry-shape validator (Context Loading step 4) cross-checks `total_frameworks: 24`, the three categories enumeration, the per-entry shape, and the 9/9/6 per-category counts against what bcf-1-3 scaffolds. **The orchestrator must NOT diverge from bcf-1-3's File 1 schema** — drift here would mean a fresh init followed by an orchestrator invocation fails the validator.

If any predecessor handoff records a deviation that changes a path, file name, or registry shape, the predecessor's actual output wins; reflect the divergence in the orchestrator SKILL prose and flag the divergence in your handoff.

## What the predecessor reads tell you (anchor facts)

- **Discovery's orchestrator is 161 lines**, with this structural spine: YAML frontmatter + opening role-statement paragraph + `## Philosophy and Lifecycle Role` + `## Context Loading on Startup` (8-step numbered list) + `## Pre-init Refusal` (single branch) + `## Lazy-Walk Suggestion Flow` (prose subsections) + `## The Three-Element Contract` (with H3 sub-sections Element 1 Lazy-Walk Suggestion Priority / Element 2 Acceptance and Deviation Handling / Element 3 Between-Framework Handoff) + `## Boundaries` + `## What This Route Does NOT Do`. The brand orchestrator mirrors this spine, extends Context Loading from 8 to 11 numbered loads (adding the check/foundation-impact directory listings and the multi-directory content-surface read), extends Pre-init Refusal from one branch to two, extends Element 1's lazy-walk priority to recognise check / foundation-impact as user-initiated-only branches, and extends Element 3's between-framework handoff to cover five sibling-SKILL artefact paths instead of discovery's three.

- **The brand framework registry** (bcf-1-3 File 1, shipped) carries:
  - `total_frameworks: 24`
  - `categories: [verbal, visual, system]` (in that order; the orchestrator surfaces by category in this order)
  - 24 framework entries: 9 verbal (brand-architecture, naming, aaker-dimensions, archetype-expression, voice-system, terminology-bank, do-dont-pairs, messaging-hierarchy, ai-voice) + 9 visual (semiotic-positioning, aaker-visual-bridge, visual-spectra, reference-gathering, pattern-surfacing, distilled-principles, fixed-vs-variable-decomposition, sensorial-coherence, inclusive-inputs) + 6 system (token-architecture, colour-system, typography-system, spacing-shape-motion, imagery-iconography, components-and-rules)
  - Each entry carries `{id, category, status, weight, summary, file}`. The orchestrator reads `id`, `category`, and `status` for lazy-walk filtering; reads `summary` for state-summary surfacing; reads `file` only on dispatch (not in the orchestrator itself — the sibling SKILL loads the definition).
  - All entries currently `status: active`. The orchestrator filters by `active`-only; other status values are ignored.

- **The eight brand routes** (bcf-1-1's routes.md):
  - `init` (Phase 1, shipped) — scaffolds `.context/brand/`
  - `brand` (Phase 5 / THIS TASK) — state-aware orchestrator
  - `brand-framework` (Phase 5 / bcf-5-2, parallel sibling) — per-framework runner
  - `category-retrospective` (Phase 5 / bcf-5-3, parallel sibling) — per-category retrospective
  - `review-questions` (Phase 5 / bcf-5-4, parallel sibling) — deliberate corpus work
  - `synthesise-system` (Phase 6) — multi-file bundle synthesis
  - `check` (Phase 6) — ad-hoc idea-vs-brand
  - `foundation-impact` (Phase 6) — on-demand discovery-change analysis

  The orchestrator dispatches to `brand-framework`, `category-retrospective`, `synthesise-system` via the lazy-walk priority; dispatches to `check` and `foundation-impact` only on explicit user prompt (these are user-initiated ad-hoc routes, NOT default suggestions).

- **The brand-specific extensions beyond discovery's orchestrator** (three, all named in spec / project-plan):
  1. **Multi-directory content-surface excerpt** (Context Loading step 10). Discovery's orchestrator reads the most-recently-modified workshop session artefact only. Brand's orchestrator reads the most-recently-modified artefact across `sessions/` + `syntheses/` + `check/` + `foundation-impact/`. The state-surface filesystem glob expands to multiple directories; the most-recent-artefact across all of them is the read target.
  2. **Two-branch pre-init refusal** (Pre-init Refusal section). Branch 1: foundation absent (recovery: run discovery + `synthesise-foundation` first). Branch 2: brand tree absent (recovery: run `/brand init {subject-id}`). Branch 1 takes precedence — the foundation check fires before the brand-tree check, mirroring bcf-1-3's foundation-first ordering rule.
  3. **Check / foundation-impact in lazy-walk priority** (Element 1). These two ad-hoc routes are NOT default suggestions — they appear in Element 1 prose as user-initiated-only routes; the lazy-walk priority's six steps do not surface them. The orchestrator's dispatch vocabulary (Element 2) handles them when the user explicitly names them.

- **The no-acknowledge-gate discipline** (Boundaries + Lazy-Walk Suggestion Flow). The state summary + content-surface excerpt + suggested-next-framework all arrive in the SAME response — never split across two responses with a "ready?" gate between them. This is load-bearing: the v1 discovery orchestrator had a phase-2 acknowledge-gate; v2 removed it; the brand orchestrator must NOT re-introduce it. The single-response shape is what reduces orchestrator ceremony from the v1 three-phase gated flow to one response.

- **The lazy-context-loading bound** (Boundaries + AC11). The orchestrator's read scope is: framework registry (one file) + per-subject state surface (filesystem globs over five directories — sessions/, syntheses/, check/, foundation-impact/, system/) + foundation existence check (one file probe, not a content read) + one most-recent-artefact top-paragraph read + optionally one preferences.yaml read + conditionally one category guidance file read when the lazy-walk resolves to Element 1 step 3. Total: ~3 actual content reads per invocation regardless of corpus size. The orchestrator must NOT pre-load all 24 framework definition files at `.context/brand/frameworks/{framework-id}.md` and must NOT pre-load any question corpus at `.context/brand/questions/{framework-id}/`. The sibling SKILLs load those on dispatch.

## What the new deliverable must contain (per-section structural contract)

### `.frameworks/brand/routes/brand/SKILL.md`

YAML frontmatter:

- `name: brand`
- `description:` — names what the route does + trigger phrases (state-aware brand orchestrator; "run brand", "continue brand work", "what should I do next on brand", "open brand orchestrator")
- `argument-hint: [subject-id]`
- `user-invocable: true`
- `model: sonnet`
- `effort: max`

Body sections (H2 in order, with H3 sub-sections under The Three-Element Contract):

1. Opening role-statement paragraph (no heading; sits between frontmatter and Philosophy section)
2. `## Philosophy and Lifecycle Role` — prose; work-next analogue, single-voice no-subagent, suggestion-then-dispatch framings
3. `## Context Loading on Startup` — numbered list, 11 loads (foundation check at step 3, registry read at step 4, content-surface multi-directory extraction at step 10)
4. `## Pre-init Refusal` — two branches (foundation absent; brand tree absent); Branch 1 takes precedence
5. `## Lazy-Walk Suggestion Flow` — prose subsections (Subject resolution / Single-response surfacing / Dispatch on acceptance / Between-framework handoff)
6. `## The Three-Element Contract` — H2 with three H3 sub-sections (Element 1 Lazy-Walk Suggestion Priority / Element 2 Acceptance and Deviation Handling / Element 3 Between-Framework Handoff)
7. `## Boundaries` — required statements as a prose section
8. `## What This Route Does NOT Do` — required negative-scope statements as a prose section

Length expectation: ~200-300 lines. Discovery's orchestrator is 161 lines; brand's adds three extensions (multi-directory content-surface; two-branch pre-init refusal; check/foundation-impact in Element 1) plus references to five sibling-SKILL artefact paths (vs discovery's three). A file under 150 lines is a finding (under-specified). A file over 400 lines is a finding (scope drift).

## What the new deliverable must NOT contain

- No acknowledge-gate between the state summary and the suggestion. The single-response shape is the contract; re-introducing a gate breaks the v2 design.
- No phase-gated flow (no H3 `## Phase 1`, `## Phase 2`, `## Phase 3` sub-headings). The orchestrator's runtime is suggestion-then-dispatch, not phase-gated. Phase gates belong to the workshop SKILLs (bcf-5-2 / bcf-5-3 / bcf-5-4); the orchestrator is gate-free.
- No pre-loading of framework definition files or question corpora at startup. Lazy context loading is load-bearing (AC11).
- No category-conditional branching in the orchestrator body (`if category == verbal`). The orchestrator's category awareness comes from the registry's `category` field; downstream sibling SKILLs handle per-framework facilitation variance via the framework definition files. Branching in the orchestrator body is a structural anti-pattern.
- No write operations of any kind. The orchestrator is read-only against `.context/brand/`. Zero-write is asserted in both Boundaries and What-Route-Does-NOT-Do.
- No surfacing of `check` or `foundation-impact` as default suggestions. The lazy-walk priority's six steps do not include them; they are user-initiated only.
- No sub-agent spawning. Single-voice main-thread for all of the orchestrator's work.

## Live-files-win override

If any quoted fact in this briefing disagrees with the live file when you read it, the live file is authoritative. Flag the divergence in your handoff. Specifically:

- If `.frameworks/discovery/routes/discovery/SKILL.md` has been edited since this briefing was written, that file's current structure wins for shape mirroring.
- If `.frameworks/brand/routes/init/SKILL.md` File 1 (framework registry) has a different shape than this briefing describes (different categories, different total_frameworks, different per-entry schema), the live init SKILL wins and the orchestrator's registry-shape validator must align with it.
- If `.context/praxis/specs/brand-creation-framework/spec.md` Routes section has been edited (route names changed, route arguments changed, etc.), the spec wins.
