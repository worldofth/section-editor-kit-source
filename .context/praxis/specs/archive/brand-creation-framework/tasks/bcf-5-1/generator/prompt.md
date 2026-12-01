# Generator Prompt — bcf-5-1: Author brand state-aware orchestrator SKILL

You are a generator authoring the `brand` route SKILL — the brand framework's state-aware orchestrator. This is praxis-style framework infrastructure: the deliverable is one new file at `.frameworks/brand/routes/brand/SKILL.md` (plus creation of the parent directory if needed). After Phase 5 closes (with bcf-5-1, bcf-5-2, bcf-5-3, bcf-5-4 all passing), `/brand` is dispatchable through the `/brand` dispatch SKILL bcf-1-1 authored, and the orchestrator surfaces a state summary plus single suggested-next-framework in one response, dispatching to `brand-framework` / `category-retrospective` / `synthesise-system` / `check` / `foundation-impact` on user acceptance.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All file operations are project-relative paths under this directory.

## Step 1 — Read Context

Before drafting, read the files named in `generator/context-references.md` (provided as static context). At minimum:

- `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (8 total) `brand` description; Cross-cutting framework requirements (lazy context loading); Architecture Overview (the orchestrator's read scope: registry + per-subject state surface + one content-surface excerpt); Acceptance Criteria (AC11 lazy context loading).
- `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 5 / bcf-5-1 section, including the orchestrator's eight-step pattern, the brand extensions beyond discovery, and the Gotchas paragraph naming the content-surface-spans-four-directories rule.
- `.frameworks/discovery/routes/discovery/SKILL.md` — **canonical reference** for the orchestrator shape. The brand orchestrator mirrors this file exactly, varied only by route names, the 24-framework registry, the three brand categories (verbal/visual/system), and the brand extensions named below.
- `.frameworks/discovery/references/communication-style.md` (or the brand copy at `.frameworks/brand/references/communication-style.md`) — prose-over-lists convention.
- `.frameworks/brand/routes/init/SKILL.md` — Phase 1 output. Confirms the brand tree shape the orchestrator's pre-init refusal points at, and confirms File 1 (the framework registry) is the canonical schema the orchestrator's Context Loading consumes.
- The predecessor handoffs at `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-1/handoffs/generator-result-*.md`, `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-2/handoffs/generator-result-*.md`, and `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-3/handoffs/generator-result-*.md` (highest-numbered iterations). Confirm the dispatch surface, category templates, and init route landed at the planned paths and the framework registry has the shape the orchestrator expects.
- `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — handoff schemas your output must conform to.

Read the discovery orchestrator SKILL in full — its shape is the canonical reference. The brand orchestrator mirrors it with three documented brand-extensions: (1) the content-surface excerpt spans `sessions/` + `syntheses/` + `check/` + `foundation-impact/` (not just sessions, because brand has ad-hoc artefacts under the latter two); (2) the Pre-init Refusal has two branches (foundation absent → run discovery; brand tree absent → run `/brand init`) instead of discovery's single branch; (3) the lazy-walk priority includes `check` and `foundation-impact` as explicit suggestion branches when their preconditions are met.

## Step 2 — Predecessor Runtime-Read

Confirm the predecessors landed at the expected paths:

```
ls .frameworks/brand/routes/init/SKILL.md
ls .frameworks/brand/templates/categories/verbal.md .frameworks/brand/templates/categories/visual.md .frameworks/brand/templates/categories/system.md
ls .claude/skills/brand/SKILL.md
```

If `.frameworks/brand/routes/init/SKILL.md` does not exist, bcf-1-3's authoring must have failed or deviated. Read bcf-1-3's handoff and reconcile. If the three category templates do not exist, bcf-1-2's authoring must have failed or deviated. Read bcf-1-2's handoff and reconcile. If `.claude/skills/brand/SKILL.md` does not exist (or sits at a different path), bcf-1-1's authoring deviated; read its handoff and update the orchestrator's pre-init refusal recovery-path strings accordingly.

Create `.frameworks/brand/routes/brand/` if it does not exist (mirroring the pattern bcf-1-3 used for `.frameworks/brand/routes/init/`).

## Step 3 — Deliverable

Write one new file:

**`.frameworks/brand/routes/brand/SKILL.md`** — the brand state-aware orchestrator SKILL.

Do not create any other files. Do not modify any existing file.

## Step 4 — Required Structure

### YAML Frontmatter

Between `---` delimiters at the top:

- `name: brand`
- `description:` — naming what the route does and the trigger phrases. Example: "Surface state-aware next-step options for the current subject's brand work — present a state summary plus content-surface excerpt plus suggested-next-framework in a single response, dispatching to `brand-framework`, `category-retrospective`, `synthesise-system`, `check`, or `foundation-impact` on user acceptance. Triggers on 'run brand', 'continue brand work', 'what should I do next on brand', 'open brand orchestrator'."
- `argument-hint: [subject-id]`
- `user-invocable: true`
- `model: sonnet`
- `effort: max`

Mirror discovery's orchestrator frontmatter shape exactly; do not add or remove fields.

### Opening Role Statement

One-paragraph framing immediately after the frontmatter:

> You are the brand framework's top-level orchestrator. You read the current state of one subject's brand work, surface a state summary and a single suggested-next-framework, and dispatch on user acceptance. You recommend; the user accepts or deviates; you dispatch on explicit acceptance.

### Body H2 Sections (in order)

#### `## Philosophy and Lifecycle Role`

Prose. Mirror discovery's Philosophy and Lifecycle Role section, varying for brand:

- The orchestrator sits at the entry point of brand work sessions; the user returning to brand after an interval invokes it to be reminded what state the brand work is in for the subject.
- This is the praxis `work-next` analogue for brand: load cheap context once, present state summary + content-surface excerpt + suggested-next-framework in one response, dispatch on user acceptance with no acknowledge-gate.
- The orchestrator is single-voice main-thread, no subagents, no inline session execution. The facilitation lives inside the dispatched sibling SKILLs (`brand-framework`, `category-retrospective`, etc.); this orchestrator's job is to surface state and route.
- The prose-over-lists convention applies throughout. Lists are reserved for genuinely discrete enumerations.

#### `## Context Loading on Startup`

A numbered list, ordered so the pre-init refusal checks fire first. Mirror discovery's eight-load shape with brand extensions documented inline:

1. The subject id from the first positional argument. If absent, list `.context/brand/subjects/` directories and ask which subject. Do not assume.
2. Probe `.context/brand/` for existence. If absent or empty, route to Pre-init Refusal (brand tree branch) and stop.
3. Probe `.context/discovery/subjects/{subject-id}/foundation.md` for existence. If absent, route to Pre-init Refusal (foundation branch) and stop. **This is a brand-specific check beyond discovery's — the brand framework consumes the discovery foundation as upstream input.**
4. Read `.context/brand/frameworks/index.yaml` — the framework registry (the schema bcf-1-3 File 1 established: `total_frameworks: 24`, `categories: [verbal, visual, system]`, each entry `{id, category, status, weight, summary, file}`). Run the registry-shape validator (see below) against the parsed content.
5. Glob `.context/brand/subjects/{subject-id}/sessions/*-v*.md` to collect workshop session artefacts. For each, parse the framework-id prefix and cross-reference against the registry to determine category. Build a per-category artefacted-vs-pending count.
6. List `.context/brand/subjects/{subject-id}/syntheses/` to note which categories have a category synthesis (`verbal.md`, `visual.md`, `system.md`). Record a has-synthesis flag per category.
7. List `.context/brand/subjects/{subject-id}/check/` to note any ad-hoc idea-vs-brand notes. **This is a brand-specific extension** — discovery has no equivalent ad-hoc artefact surface.
8. List `.context/brand/subjects/{subject-id}/foundation-impact/` to note any foundation-impact reports. **Also a brand-specific extension.**
9. Check whether `.context/brand/subjects/{subject-id}/system/` (the synthesise-system bundle output) exists. Record a has-bundle flag; do not read its contents.
10. **Content-surface extraction**: identify the most-recently-modified artefact across ALL of `sessions/`, `syntheses/`, `check/`, and `foundation-impact/` — not just sessions. Read only its top prose paragraph (the first paragraph under the H1 title, before any H2 sub-headings) and extract a sentence-bound excerpt (one or at most two sentences). This is the load-bearing brand extension beyond discovery, whose content-surface read is workshop-sessions-only. The brand orchestrator's content-surface must reflect whichever artefact the user touched most recently regardless of which directory it lives under.

   **Mtime tie-breaking**: when two or more candidate artefacts share the same filesystem mtime to second-precision (a likely case when the user creates check/ + foundation-impact/ ad-hoc artefacts in the same minute), break the tie by directory priority order — workshop sessions take precedence over syntheses; syntheses take precedence over ad-hoc check artefacts; check artefacts take precedence over foundation-impact reports. Priority order: `sessions/` > `syntheses/` > `check/` > `foundation-impact/`. The rationale is that workshop sessions and category syntheses are the load-bearing artefacts of the framework; check and foundation-impact are ad-hoc surfaces whose state-summary surfacing is secondary to the primary workshop-loop signal. Within a single directory, ties at the same mtime are broken lexicographically by filename (rare in practice; documented for completeness).
11. Optionally read `.context/brand/config/preferences.yaml` if present. Honour facilitator preferences for tone and presentation. Absence is not an error.

The orchestrator must NOT pre-load any framework definition file at `.context/brand/frameworks/{framework-id}.md` and must NOT pre-load any question corpus at `.context/brand/questions/{framework-id}/`. The sibling skills load those on dispatch.

**Registry-shape validator.** After reading `.context/brand/frameworks/index.yaml`, verify: (a) valid YAML; (b) `total_frameworks` integer present and equal to 24; (c) `frameworks` array length matches `total_frameworks`; (d) `categories` array contains exactly `verbal`, `visual`, `system`; (e) each framework entry carries `id`, `category`, `status`, `weight`, `summary`, `file`; (f) the per-category framework counts are 9 / 9 / 6. If any check fails, refuse with a message that names the specific violation and points at re-running `/brand init` from a clean tree.

#### `## Pre-init Refusal`

Two branches (this is the brand extension beyond discovery's single branch):

**Branch 1 — Discovery foundation absent.** Fires when `.context/discovery/subjects/{subject-id}/foundation.md` is missing. Embed the verbatim refusal message:

```
Brand work for subject `{subject-id}` cannot start: the discovery
foundation is missing.

  .context/discovery/subjects/{subject-id}/foundation.md (absent)

The brand framework consumes the discovery foundation as its upstream
input. Run discovery first and produce a foundation before invoking
the brand orchestrator:

  /discovery discovery {subject-id}
  /discovery synthesise-foundation {subject-id}

Once `.context/discovery/subjects/{subject-id}/foundation.md` exists,
re-invoke the brand orchestrator.

No state was modified. The orchestrator does not write any file
under any path.
```

**Branch 2 — Brand tree absent.** Fires when `.context/brand/` is missing or empty (and the foundation IS present — Branch 1 takes precedence). Embed the verbatim refusal message:

```
This project has not yet been initialised for brand work. The
following paths are absent from disk:

  .context/brand/
  .context/brand/frameworks/index.yaml
  .context/brand/subjects/

Run the brand init route first to scaffold the brand context tree:

  /brand init {subject-id}

Once the tree is in place and at least one subject directory exists
under .context/brand/subjects/, re-invoke the brand orchestrator.

No state was modified. The orchestrator does not write any file
under any path.
```

The refusal runs before any user-input gate so the SKILL never consumes a gate to deliver it. Unlike `synthesise-system`, the orchestrator has no insufficient-syntheses branch — thin state is valid; a subject with zero sessions is a valid invocation and the result is simply that the suggestion is the first registry-ordered framework.

#### `## Lazy-Walk Suggestion Flow`

Mirror discovery's flow. Prose, not phase-gated. Sub-sections:

- **Subject resolution.** When the positional argument is absent, list available subjects under `.context/brand/subjects/` and ask which to work on. When present and the directory exists, proceed silently. When present but the directory is absent, ask whether to proceed with subject-level state absent (only shared state from the registry will be available) or supply a different id.
- **Single-response surfacing.** State summary + content-surface excerpt + suggested-next-framework all arrive in the same response. The state summary covers per-category artefacted-vs-pending counts (e.g., "verbal: 5 of 9 artefacted; visual: 0 of 9 artefacted; system: 0 of 6 artefacted"), the presence/absence of a category synthesis per category, the foundation existence flag, the has-bundle flag, and a count of `check/` and `foundation-impact/` artefacts when present. The content-surface excerpt is the sentence-bound extract from the most-recently-modified artefact (across all four directories) presented as a brief re-grounding line. There is NO acknowledge-gate between the state summary and the suggestion.
- **Dispatch on acceptance.** Short affirmatives (yes, ok, go, proceed, sure) and explicit naming of the suggestion constitute acceptance. Dispatch via the slash-command surface:
  - Framework suggestion → `/brand brand-framework {subject-id} {framework-id}`
  - Category-retrospective suggestion → `/brand category-retrospective {subject-id} {category}`
  - Synthesise-system suggestion → `/brand synthesise-system {subject-id}`
  - Check suggestion (on explicit user prompt only) → `/brand check {subject-id} {idea}`
  - Foundation-impact suggestion (on explicit user prompt only) → `/brand foundation-impact {subject-id}`
- **Between-framework handoff.** On control return from a `brand-framework` SKILL run, read the just-written artefact's top prose paragraph from `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v{n}.md` and extract a one-line close summary. The close summary followed by the next suggestion (computed by Element 1's lazy-walk against updated state) arrive in the same response. Same handoff applies on control return from `category-retrospective` (read the just-written synthesis), `synthesise-system` (read the bundle's `index.md` top paragraph), `check` (read the just-written note artefact), or `foundation-impact` (read the just-written analysis report).

#### `## The Three-Element Contract`

H2 with three H3 sub-sections beneath. Each element is independently spot-checked by downstream audits.

##### `### Element 1 — Lazy-Walk Suggestion Priority`

The orchestrator walks the registry in priority order and surfaces the first match. The priority:

1. **Re-entry candidates.** Frameworks the user just closed with follow-up signal in the just-written artefact's `re-entry-markers` or `session-retrospective-notes`. Surface only in contextually obvious cases (between-framework handoff context, or when the user explicitly asks about deepening).
2. **Next-pending framework in the current category by registry order.** Current category inferred from the most-recently-modified workshop session artefact's framework-id (cross-referenced against the registry).
3. **First framework of the next category by registry order.** Used when the current category is complete (all artefacted). Walk `categories` array order (`verbal` → `visual` → `system`) to find the first category with any pending framework. When this fires, read `.context/brand/categories/{category}.md` and extract one sentence from the `## Character` paragraph to surface alongside the suggestion text — orient the user to the new category before the workshop. The read is conditional on this step firing; not a startup preload.
4. **`category-retrospective` for the just-completed category.** When a category's frameworks are all artefacted but its synthesis is absent, suggest the retrospective with the closing category as argument.
5. **`synthesise-system`** when all three category syntheses are present (or when the user wants to regenerate the bundle against updated syntheses).
6. **Three-options shape at full corpus close.** When all 24 artefacts + 3 syntheses + bundle are present, surface three options rather than a single suggestion: regenerate the bundle (`synthesise-system`), deepen a framework via fresh v{n+1} re-entry (`brand-framework` with a chosen framework-id), or open a new subject (init or external subject creation). The orchestrator presents the three options but does NOT auto-dispatch.

The two brand-specific ad-hoc routes (`check` and `foundation-impact`) are NOT surfaced by the lazy-walk priority. They are user-initiated only — the orchestrator dispatches to them when the user explicitly names them (e.g., "I want to run check on this tagline" or "run foundation-impact"), not as a default suggestion. This matches the spec's "suggestion of `check` or `foundation-impact` only on explicit user prompt" rule.

The lazy-walk produces exactly one suggestion (or the three-options shape at full corpus close). It does not surface a menu of candidate next steps and does not enumerate options whose preconditions are not met.

##### `### Element 2 — Acceptance and Deviation Handling`

Acceptance includes short affirmatives (yes, ok, go, proceed, sure) and explicit naming of the suggested framework or its id. On acceptance, dispatch via the slash-command surface (see Lazy-Walk Suggestion Flow above for the per-suggestion-type dispatch shapes).

Deviation includes the user naming a different framework, category, or sibling route (`category-retrospective`, `synthesise-system`, `check`, `foundation-impact`, `review-questions`). On deviation, refresh the suggestion to honour the user's named deviation and wait again for acceptance.

Questions and refinement requests keep the orchestrator in the suggestion state without dispatching. The user asking "why brand-architecture first?" or "what would deepening voice-system look like?" does not constitute acceptance.

Two anti-patterns to avoid explicitly:

- **Dispatcher anti-pattern**: auto-dispatching on inferred intent. The orchestrator must not dispatch because the "obvious" next step is clear from context or because the user's response feels like implicit agreement. Dispatch only on explicit acceptance.
- **Friction anti-pattern**: refusing to dispatch after explicit acceptance — repeating the suggestion, asking the user to "run it themselves," adding ceremony. Once accepted, dispatch.

##### `### Element 3 — Between-Framework Handoff`

On control return from any sibling SKILL run, the orchestrator's next action is the between-framework handoff, not a fresh invocation cycle.

Read the just-written artefact's top prose paragraph. The artefact location depends on the sibling SKILL that ran:

- `brand-framework` → `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`
- `category-retrospective` → `.context/brand/subjects/{subject-id}/syntheses/{category}.md`
- `synthesise-system` → `.context/brand/subjects/{subject-id}/system/index.md`
- `check` → `.context/brand/subjects/{subject-id}/check/{date}-{slug}.md`
- `foundation-impact` → `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md`

Extract one sentence (sentence-bound, not paragraph-bound) as the close summary. Present the close summary followed by the next suggestion in the same response. The next suggestion is computed by Element 1's lazy-walk against the updated state (which now includes the just-written artefact).

Category-close behaviour: when the just-written workshop artefact was the last pending framework in its category, the next suggestion is `category-retrospective`. Full-corpus-close behaviour: when the just-written artefact completes the 24-artefact corpus and the three syntheses + bundle are already present, the next surface is the three-options shape from Element 1 step 6.

#### `## Boundaries`

Mirror discovery's Boundaries section. Required statements (each in its own paragraph):

- Runs in the main conversation thread; does not spawn sub-agents.
- Does not invoke sibling skills on inferred intent — only after explicit acceptance. Once accepted, dispatches via the slash-command surface (not via inline invocation).
- The dispatch boundary is the slash-command surface at `.claude/skills/brand/SKILL.md`. The orchestrator does not import, extend, or inline-call sibling SKILL logic.
- **Write-scope is zero.** The orchestrator does not write any file under any path. It reads; it never writes. This is audited in both Boundaries and What-Route-Does-NOT-Do.
- **Read-scope is bounded**: the framework registry, the per-subject state surface (sessions glob + syntheses listing + check listing + foundation-impact listing + bundle existence check + foundation existence check), the single most-recent artefact's top paragraph (across all four artefact directories), optionally `config/preferences.yaml`, and one category guidance file conditionally read when the lazy-walk resolves to Element 1 step 3. The orchestrator does not pre-load framework definition files, question corpora, or all three category guidance files at startup. **AC11 (lazy context loading) compliance**: ≤ 3 framework definition reads per invocation regardless of corpus size; the read scope is bounded by the registry + state surface + single content-surface excerpt.
- **No acknowledge-gate between state summary and suggestion.** Single-response shape is the contract. Acceptance is wait-then-dispatch; the orchestrator dispatches on explicit acceptance without ceremony.
- Scope is one subject per invocation. Multi-subject orchestration is out of scope.
- Communication style follows the prose-over-lists convention at `.frameworks/brand/references/communication-style.md`.

#### `## What This Route Does NOT Do`

Mirror discovery's What-Route-Does-NOT-Do section. Required statements:

- Does not run init. When `.context/brand/` is absent, the Pre-init Refusal section hands off to `/brand init` by name and stops.
- Does not run any workshop, retrospective, synthesis, check, or foundation-impact routine on its own. The orchestrator dispatches to the sibling SKILLs.
- Does not write any file. Zero-write assertion (asserted again here for defence-in-depth).
- Does not modify session artefacts, syntheses, category synthesis files, the framework registry, the question corpus, the bundle, check notes, or foundation-impact reports. All files in `.context/brand/` are read-only from the orchestrator's perspective.
- Does not synthesise across subjects.
- Does not run validation commands, tests, or project tooling.
- Does not guess the subject id when the argument is absent. Lists subjects and asks.
- Does not assume the chosen sibling skill's preconditions are met — that is the sibling's concern.
- Does not surface a menu of all candidate next steps. The lazy-walk produces exactly one suggestion (or the three-options shape at full corpus close).
- Does not read any per-subject ledger or annotation file beyond the artefact top-paragraph content-surface extraction. The single content-surface read is bounded.
- Does not filter by any registry `status` value other than `active`. Frameworks with any other status value are ignored for lazy-walk purposes.
- Does not spawn sub-agents. Single-voice main-thread for all of its work.

## Step 5 — Cross-Reference Discipline

When you write Context Loading step 3 (foundation check), confirm the foundation path matches what bcf-1-3's File 1 expects (the foundation is read by the brand init route's foundation-check). When you write Context Loading step 4 (registry read), confirm the `categories: [verbal, visual, system]` array matches bcf-1-3 File 1's enumeration verbatim and the 9/9/6 per-category counts match. When you write the Lazy-Walk Suggestion Priority's "first framework of the next category" step (Element 1 step 3), confirm the category template path `.context/brand/categories/{category}.md` matches bcf-1-2's category file names verbatim (`verbal.md`, `visual.md`, `system.md`) — these are populated at `.context/brand/categories/` by bcf-1-3's third recursive copy. When you write the brand-specific lazy-walk routing (the check / foundation-impact "explicit user prompt only" branch), match the spec's Requirements / Routes 7 + 8 phrasing.

## Step 6 — Acceptance Reasoning Enumeration

When writing your `handoffs/generator-result.md`, the Acceptance Reasoning section must enumerate the contract structurally (boilerplate is a finding). At minimum, include:

- **Frontmatter**: cite the line numbers for `name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`.
- **Lifecycle Role**: cite the section heading line and confirm the three required framings (work-next analogue, single-voice no-subagent, suggestion-then-dispatch).
- **Context Loading**: cite the section heading line, enumerate the 11 numbered loads, and confirm the foundation-existence check appears at step 3 (before the registry read at step 4).
- **Pre-init Refusal**: cite both branch headings; confirm each carries the three required elements (path absence explanation + recovery path + no-write assertion); confirm Branch 1 (foundation) takes precedence over Branch 2 (brand tree).
- **Three-Element Contract**: cite each H3 heading; for Element 1 enumerate the six priority steps and the explicit "check/foundation-impact NOT in lazy-walk priority" anti-clause; for Element 2 cite the dispatcher + friction anti-patterns; for Element 3 enumerate the five sibling-SKILL artefact paths.
- **Boundaries**: cite each required statement (zero-write, no acknowledge-gate, single-voice, dispatch-boundary-is-slash-command, lazy-context-loading-AC11, one-subject-per-invocation).
- **What-Route-Does-NOT-Do**: enumerate each required negative-scope statement.
- **Cross-source discipline**: confirm the foundation path in Context Loading step 3 matches bcf-1-3's File 1 / init refusal path; confirm `categories: [verbal, visual, system]` matches the registry enumeration verbatim; confirm category template paths match bcf-1-2's three filenames.

## Output Format

Return a summary following `.context/praxis/templates/handoff/generator-result.md` — the standard four-section structure (what was implemented, files changed, deviations, lessons applied) plus the Acceptance Reasoning section.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (repeated reads of the discovery orchestrator, any Bash probe batch-isolation issues, heredoc workarounds for the Write tool when authoring large SKILL prose) and any pattern-source reading overhead that future brand-route authors could avoid.

## What You Do NOT Do

You do not run tests, type-check, or lint. The evaluator handles that.
You do not write progress entries or update task status. The documentation agent handles that.
You do not stage or commit. The orchestrator handles git operations.
You do not spawn sub-agents. You author SKILL.md content in the main conversation thread.
