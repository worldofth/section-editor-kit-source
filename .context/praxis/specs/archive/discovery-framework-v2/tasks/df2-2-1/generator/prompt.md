# Generator Prompt — df2-2-1: Rewrite discovery orchestrator SKILL

You are a generator rewriting the `discovery` orchestrator SKILL in place. This is praxis-framework markdown infrastructure work — the deliverable is the existing SKILL.md file at `.frameworks/discovery/routes/discovery/SKILL.md` rewritten to a state-summary-plus-suggested-next-framework shape that loads context once, presents in a single response, and dispatches on user acceptance without ceremonial gates.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All file operations are project-relative paths under this directory.

## Step 1 — Read Context

Before drafting, read the files named in `generator/context-references.md` (provided as static context). At minimum:

- `.context/praxis/specs/discovery-framework-v2/spec.md` — Requirements, Acceptance Criteria, Data Models sections.
- `.frameworks/discovery/routes/discovery/SKILL.md` — the v1 file being rewritten in place. Read it end-to-end.
- `.frameworks/discovery/routes/discovery-framework/SKILL.md` — the Phase 1 output; the orchestrator's dispatch target after the rewrite.
- `.frameworks/praxis/routes/work-next/SKILL.md` — the praxis analogue for load-once-then-suggest-then-dispatch.
- `.frameworks/discovery/references/communication-style.md` — prose-over-lists convention.
- `.context/discovery/subjects/wp-component-editor/sessions/cx-journey-v2.md` — example v1-format artefact showing the top-paragraph shape the content-surface extracts from.
- `.context/discovery/frameworks/index.yaml` — the load-bearing data structure the orchestrator walks.
- `.context/praxis/templates/handoff/generator-result.md` — handoff schema.
- `.context/praxis/templates/handoff/process-reflection.md` — process reflection schema.

Read the v1 orchestrator SKILL prose in full — do not skim. The deliverable's value depends on faithful preservation of v1 semantics where they survive (subject identification when the argument is absent; pre-init refusal; zero-write boundary; one-subject-per-invocation scope) and clean deletion where they don't (the Phase 2 acknowledge gate, the five-option menu, the Per-Option Surfacing Notes section, the question-ledger reads, the skip-with-reason content, references to the four deleted category SKILLs as dispatch targets).

Also read the praxis `work-next` SKILL — its load-once-then-suggest-then-dispatch shape is the structural reference for the rewrite. The new discovery orchestrator does not import or extend work-next; the analogy is at the pattern level, but the conventions transfer (single-response surfacing of state plus suggestion; user short-affirmatives plus explicit naming = dispatch; deviation = stay in suggestion state).

## Step 2 — Deliverable

Rewrite one existing file in place:

**`.frameworks/discovery/routes/discovery/SKILL.md`** — the v1 orchestrator, rewritten to the new lazy-walk-suggestion shape.

Do not create any new files. Do not modify any other file. The file already exists; use the Edit or Write tool to rewrite it.

## Step 3 — Required Structure

### YAML Frontmatter — Unchanged

The frontmatter block sits between `---` delimiters at the top of the file. Required fields with exact values — these match the v1 file and must not change:

- `name: discovery`
- `description:` — preserve the v1 description and trigger phrases. The description should still name the surfaces the orchestrator exposes (state-aware next-step options; the dispatch target now being the unified `discovery-framework` SKILL rather than the four deleted category SKILLs). Adapt the description text to reflect the v2 surface shape (state summary + suggestion + dispatch on acceptance) but keep the trigger-phrase list the user types ("run discovery", "start discovery", "what should I do next in discovery", "continue discovery", "open discovery") intact.
- `argument-hint: [subject-id]`
- `user-invocable: true`
- `model: sonnet` — do not change to `opus`. The rewrite is a structural reshape; the orchestrator's per-invocation cost is bounded by lazy context loading, so `sonnet` remains appropriate.
- `effort: max`

### Body H2 Sections (in order)

The SKILL body must contain the following H2 sections, in this order:

1. `## Philosophy and Lifecycle Role` — one or two paragraphs framing the orchestrator as the entry point for any discovery work session, running in the main conversation thread with a single voice (no subagent dispatch). The shape is praxis `work-next` analogue: load cheap context once, present state summary plus content-surface plus suggested-next-framework in one response, dispatch on user acceptance. The boundary is *recommend-then-dispatch*: the orchestrator surfaces a suggestion and dispatches when the user accepts; it does not auto-dispatch on inferred intent, and it does not refuse to dispatch after an explicit choice. Reference the prose-over-lists convention from `.frameworks/discovery/references/communication-style.md` as the applied style throughout.

2. `## Context Loading on Startup` — the ordered loads the orchestrator performs before presenting the state summary. The loads must be bounded by lazy context loading: nothing reads more than it needs to, no framework definition or question corpus is pre-loaded. The required loads:
   - The subject id from the first positional argument; if absent, list directories under `.context/discovery/subjects/` and ask the user to choose (do not assume a subject id).
   - Probe `.context/discovery/` for existence; route to Pre-init Refusal if missing or empty before consuming any user-input gate.
   - Read `.context/discovery/frameworks/index.yaml` (the framework registry).
   - Run the **registry-shape validator** against the parsed registry (see the new Element guidance below); refuse with a useful error if malformed.
   - Glob `.context/discovery/subjects/{subject-id}/sessions/*-v*.md` to collect session artefacts; cross-reference framework-id prefixes against the registry to build per-category sessions counts.
   - List `.context/discovery/subjects/{subject-id}/syntheses/` to note which categories have a synthesis document.
   - Check whether `.context/discovery/subjects/{subject-id}/foundation.md` exists; record the flag, do not read contents.
   - **Content-surface extraction**: identify the most-recently-modified artefact under `.context/discovery/subjects/{subject-id}/sessions/` and read only its top prose paragraph; extract a sentence-bound excerpt for the state summary. Single most-recent artefact, not per-category extraction.
   - Optionally read `.context/discovery/config/preferences.yaml` if present.

   The Context Loading must NOT read `question-ledger.yaml` (deleted in v2), must NOT pre-load any framework definition file at `.context/discovery/frameworks/{framework-id}.md`, and must NOT pre-load any question corpus at `.context/discovery/questions/{framework-id}/`. The framework SKILL loads those on dispatch; the orchestrator's read scope ends at the registry plus state surface plus single content-surface read.

3. `## Pre-init Refusal` — preserve the v1 single-branch refusal. Fires when `.context/discovery/` is missing or empty. The message names the init route as the recovery path and asserts zero state was modified. The single-branch shape is deliberate; do not add a second refusal branch (thin state is valid — a subject with zero sessions is a valid invocation, surfaced as the suggestion to start with the first registry-ordered framework).

4. `## Lazy-Walk Suggestion Flow` — this replaces v1's `## Phase-Gated Orchestration Flow`. **No `### Phase [0-9]+` H3s.** The flow is suggestion-driven, not phase-gated. The prose describes:
   - **Subject resolution** (Phase 1 of v1 survives in spirit — when the positional argument is absent, list available subjects and ask the user to choose; when present, confirm the subject directory exists or ask whether to proceed with subject-level state absent). This is a user-input gate only when the argument is missing or the directory is absent; when both are present, no gate fires here.
   - **Single-response surfacing**. State summary (per-category framework counts artefacted-vs-pending; per-category synthesis presence; foundation presence; one-line content-surface excerpt from the most-recently-modified artefact), suggested-next-framework from the lazy-walk priority, and the invitation to accept or deviate all arrive in the same orchestrator response. There is no acknowledge-gate between the state summary and the suggestion.
   - **Dispatch on acceptance**. Short affirmatives (yes, ok, go, proceed, sure) and explicit naming of the suggested framework or its id constitute acceptance — the orchestrator dispatches to `discovery-framework` with the resolved arguments. Deviation (the user names a different framework, category, or sibling route) keeps the orchestrator in the suggestion state and refreshes the suggestion to the user's deviation. Questions and refinement requests also keep the orchestrator in the suggestion state.
   - **Between-framework handoff**. On control return from a framework SKILL run, read the just-written artefact's top paragraph; present a one-line close summary (sentence-bound) followed by the next suggestion in the same response.

   The flow's load-bearing assertion is "no acknowledge-gate between state summary and suggestion" — the v1 Phase 2 gate is what is being deleted.

5. `## The Three-Element Contract` — three Elements (count preserved from v1, content rewritten). Each appears as its own H3 section beneath this H2.

   - `### Element 1 — Lazy-Walk Suggestion Priority` — walks the registry in priority order, surfacing the first match per the priority list:
     1. **Re-entry candidates** — frameworks the user has just closed and may want to deepen via `v{n+1}`. Only surface in contextually obvious cases: the framework that just produced an artefact carries follow-up signal in its `re-entry-markers` field or `session-retrospective-notes` field.
     2. **Next-pending framework in the current category** by registry order. Current category is inferred from the most-recently-modified artefact's framework-id (cross-referenced against the registry).
     3. **First framework of the next category** by registry order. Used when the current category is complete (all frameworks artefacted) but other categories still have pending frameworks.
     4. **`category-retrospective`** when a category's frameworks are all artefacted (the just-closed category becomes the argument).
     5. **`synthesise-foundation`** when all four syntheses are present.
     6. **Three-options shape at full corpus close** — when all 13 artefacts plus 4 syntheses plus foundation are present, the orchestrator surfaces three options: regenerate the foundation (`synthesise-foundation` invocation), deepen a framework via `v{n+1}` re-entry (`discovery-framework` invocation with a chosen framework-id), or open a new subject (init or external subject creation). The orchestrator presents but does NOT auto-dispatch.

     The lazy-walk produces exactly one suggestion (or the three-options shape at full close). It does not surface a five-option menu of all candidate next steps.

   - `### Element 2 — Acceptance and Deviation Handling` — defines the dispatch semantics:
     - **Acceptance** includes short affirmatives (yes, ok, go, proceed, sure) and explicit naming of the suggested framework or its id. On acceptance, the orchestrator dispatches as `/discovery discovery-framework {subject-id} {framework-id}` (or `/discovery category-retrospective {subject-id} {category}` / `/discovery synthesise-foundation {subject-id}` when the lazy-walk produced one of those sibling-route suggestions).
     - **Deviation** includes the user naming a different framework, category, or sibling route (`category-retrospective`, `synthesise-foundation`, `review-questions`). The orchestrator refreshes the suggestion to honour the user's named deviation and waits again for acceptance.
     - **Questions and refinement requests** keep the orchestrator in the suggestion state without dispatching. The user asking "why ikigai first?" or "what would deepening cx-journey look like?" does not constitute acceptance; the orchestrator responds informationally and re-surfaces the suggestion.
     - The dispatch boundary mirrors the v1 *recommend-then-dispatch* discipline: never auto-dispatch on inferred intent (the dispatcher anti-pattern); never refuse to dispatch after explicit acceptance (the friction anti-pattern). Both anti-patterns are ready failure modes and must be explicitly excluded in the prose.

   - `### Element 3 — Between-Framework Handoff` — defines the control-return shape:
     - On return from a framework SKILL run, read the just-written artefact's top prose paragraph from `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md` and extract a one-line close summary (sentence-bound).
     - Present the close summary followed by the next suggestion (computed by Element 1's lazy-walk against the updated state) in the same orchestrator response.
     - **Category-close** — when the just-written artefact was the last pending framework in its category, the next suggestion is `category-retrospective` with the closing category as argument. The orchestrator suggests; it does not auto-dispatch.
     - **Full-corpus-close** — when the just-written artefact completes the 13-artefact corpus (and the four syntheses plus foundation are already present), the next surface is the three-options shape per Element 1's step 6.

6. `## Boundaries` — adapt the v1 Boundaries section. Preserve: main-thread single-voice operation (no subagent dispatch); zero-write boundary (the orchestrator writes no file under any path); one-subject-per-invocation scope; communication style following prose-over-lists. Update/delete: the v1 "three phase gates are required" paragraph is replaced by "the no-acknowledge-gate-between-state-summary-and-suggestion discipline" — state summary and suggestion arrive in the same response. The "Phase 3 wait must not be collapsed" prose becomes "acceptance is wait-then-dispatch; the orchestrator dispatches on explicit acceptance without ceremony, and stays in the suggestion state on deviation/questions". The list of read-scope surfaces is updated to drop the question-ledger and add the content-surface extraction read.

7. `## What This Route Does NOT Do` — adapt the v1 section. Preserve: does not run init; does not write any file; does not modify session artefacts/syntheses/foundation/registry/question corpus; does not synthesise across subjects; does not run validation commands; does not guess the subject id when absent; does not assume the chosen sibling skill will succeed. Update: the v1 "does not run any session, retrospective, review-questions, or synthesis routine on its own" prose is updated to reflect the new dispatch shape — the orchestrator dispatches to `discovery-framework` (the unified per-framework SKILL from df2-1-1) for framework sessions; it does not run framework sessions inline. The v1 "does not invoke any sibling skill on inferred intent" assertion is preserved. **Add**: does not surface a five-option menu (the v1 surface is replaced by the lazy-walk's single suggestion plus the three-options-at-full-corpus-close shape); does not read the question-ledger (the surface is deleted in v2); does not log skips or read a skip-log (skip-with-reason is deleted; the orchestrator filters registry entries by `status: active` only).

### Deliberate Deletions — Must Not Appear

The new orchestrator SKILL must NOT carry any of these v1 surfaces. The evaluator will grep for them; their presence is a finding.

- No acknowledge-gate between the state summary and the suggestion. The v1 Phase 2 gate sentence (`State summary presented. Wait for the user to acknowledge or ask questions, then proceed to Phase 3.`) is deleted.
- No `### Phase [0-9]+` H3 headings anywhere in the body. The new flow is suggestion-driven, not phase-gated. (Section headings like "Lazy-Walk Suggestion Flow" and "Three-Element Contract" are H2 and survive; no H3 under them carries a `Phase N` label.)
- No `## Per-Option Surfacing Notes` H2 section. The five per-option surfacing paragraphs are replaced by content-surface extraction guidance and three-options-at-full-corpus-close guidance embedded inside the new Elements.
- No "Five Decision Options" prose or any equivalent five-item menu enumeration of next-step options. The new shape surfaces a single lazy-walk suggestion (or the three-options shape at full corpus close).
- No `question-ledger` references — neither as a Context Loading read nor as a state-vector field nor as an option surface. The surface is deleted in v2.
- No `skip-log`, `skipped-frameworks`, `Skip-with-Reason`, or `skipped-with-reason` content. The skip-with-reason surface is deleted; the v1 Option 3 prose is deleted; the v1 Context Loading step naming the `skipped-with-reason` status branch is deleted.
- No `multi-framework` references.
- No references to `discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging` as dispatch targets. The four category SKILLs are being deleted in Phase 5; the new dispatch target is `discovery-framework`. (Mentioning the four names in historical context — e.g., a Boundaries paragraph noting "the v1 four category SKILLs are replaced by the unified discovery-framework SKILL" — is acceptable if it appears at all; but the prose must never instruct the user to invoke any of the four deleted SKILL names.)
- No subagent dispatch language. The orchestrator runs single-voice in the main thread.

## Step 4 — Apply the Prescribed Lessons

The task's `lessons` array prescribes two lessons:

### Lesson 1 — `conversational-vs-autonomous` (weight 4, platform)

Apply by embedding the discipline structurally:
- The Philosophy and Lifecycle Role section must explicitly state the orchestrator runs as a single-voice main-thread orchestrator, dialoguing directly with the user, not via subagent dispatch.
- The Boundaries section must explicitly state "does not spawn sub-agents" (mirror the v1 phrasing).
- The What This Route Does NOT Do section must explicitly state the orchestrator dispatches to sibling routes (specifically `discovery-framework`, `category-retrospective`, `synthesise-foundation`) but does not run their work itself and does not auto-dispatch on inferred intent.

Do not copy the lesson verbatim. The discipline is realised through structure (main-thread single-voice operation; no subagent prose; explicit Boundaries assertion).

### Lesson 2 — `deterministic-dispatch-vs-dynamic-execution` (weight 3, platform)

Apply by maintaining the dispatch-vs-execution boundary explicitly in the SKILL prose:
- The slash-command dispatch surface at `.claude/skills/discovery.md` is the deterministic layer that resolves `/discovery <route> [args]` to the appropriate `.frameworks/discovery/routes/<route>/SKILL.md`. **It is untouched by this spec.** The new orchestrator's prose must not describe modifying any `.claude/` file.
- The orchestrator's route-execution logic (the dynamic layer) is what changes — the new lazy-walk + acceptance/deviation + between-framework-handoff shape is dynamic execution inside this SKILL.
- When the orchestrator dispatches to the framework SKILL, it does so via standard slash-command invocation (`/discovery discovery-framework {subject-id} {framework-id}`), not via inline invocation. The dispatch boundary is the slash-command surface; the orchestrator does not import, extend, or inline-call the framework SKILL.
- The Boundaries section must name this boundary explicitly: the slash-command dispatch layer is deterministic and untouched; route-execution logic in this SKILL is the dynamic layer being rewritten.

In your handoff's "Lessons applied" section, enumerate both lessons by id (`conversational-vs-autonomous` and `deterministic-dispatch-vs-dynamic-execution`) and cite the specific sections of the rewritten SKILL where each discipline is embedded.

## Step 5 — Style and Self-Containment

- Honour the prose-over-lists convention from `.frameworks/discovery/references/communication-style.md`. Use complete sentences and paragraphs; reserve bullet lists for genuinely enumerable surfaces (the Context Loading ordered loads; the lazy-walk priority steps in Element 1; the three-options shape at full corpus close; the dispatch-target-when-accepted invocation forms).
- The SKILL file must be **self-contained**: it cannot rely on context that might not be present at runtime. If it references other files (the framework registry, the discovery-framework SKILL, the praxis work-next analogue), it must instruct the SKILL's runtime to read them at the appropriate step, not assume their contents.
- After writing, re-read the file and confirm it makes sense on its own. Cross-check that the deliberate deletions are absent and the required structure is present.
- The rewrite is **in-place** — the existing file's frontmatter survives (with the description adapted to reflect the v2 surface); the body is rewritten. Use the Write tool to replace the file's contents entirely after reading the v1 version end-to-end.

## Common Mistakes to Avoid

These three gotchas are surfaced from the project-plan's Phase 2 risk analysis. Each names a specific failure mode that is easy to slip into when adapting the v1 prose under time pressure. Read them before drafting, not after.

**Gotcha 1 — The dispatch boundary must remain explicit.** The orchestrator does not invoke the framework SKILL inline. When the user accepts a suggestion, the orchestrator dispatches as a standard slash-command invocation — `/discovery discovery-framework {subject-id} {framework-id}` — not as an inline function call into the framework SKILL's logic. The `deterministic-dispatch-vs-dynamic-execution` lesson is the framing: the slash-command surface at `.claude/skills/discovery.md` is the deterministic dispatch layer (untouched in this spec); the route-execution logic in this SKILL is the dynamic layer (being rewritten). If your prose suggests the orchestrator "calls" or "runs" the framework SKILL inline, the boundary has collapsed — rephrase to "dispatches via" or "invokes via the slash-command surface".

**Gotcha 2 — The Phase 3 dispatcher anti-pattern from v1 must not creep back under the new shape.** The orchestrator dispatches only on **explicit** user acceptance, even when the suggestion is "obvious." Short affirmatives (yes, ok, go, proceed, sure) and explicit naming of the suggested framework or id count as acceptance; ambiguous acknowledgements that do not reference any framework do not. The acceptance/deviation discipline in Element 2 replaces the v1 explicit-choice gate but preserves the same semantic — refusing to auto-dispatch on inferred intent. The mirror anti-pattern (refusing to dispatch after explicit acceptance) is equally a failure; both must be named explicitly in Element 2's prose.

**Gotcha 3 — Lessons must be embedded structurally, not copied verbatim.** The two prescribed lessons (`conversational-vs-autonomous` and `deterministic-dispatch-vs-dynamic-execution`) realise their discipline through the SKILL's *structure*: main-thread single-voice operation, explicit Boundaries "does not spawn sub-agents" assertion, explicit naming of `.claude/skills/discovery.md` as the untouched deterministic layer. Do not quote the lesson text in the SKILL prose; embed the lesson's discipline in the structure. The evaluator's Phase Q sub-checks will verify the structural embedding, not look for lesson-verbatim text.

## Step 6 — Verify Before Handing Off

Before writing your handoff:

1. Run `rg -n '^## ' .frameworks/discovery/routes/discovery/SKILL.md` and confirm the seven required H2 sections appear in order: Philosophy and Lifecycle Role / Context Loading on Startup / Pre-init Refusal / Lazy-Walk Suggestion Flow / The Three-Element Contract / Boundaries / What This Route Does NOT Do.
2. Run `rg -nE '^### (Phase|Element) [0-9]+' .frameworks/discovery/routes/discovery/SKILL.md` and confirm: **zero `Phase N` H3s** (the new flow is suggestion-driven, not phase-gated); exactly three Element H3s under The Three-Element Contract — Element 1 (Lazy-Walk Suggestion Priority), Element 2 (Acceptance and Deviation Handling), Element 3 (Between-Framework Handoff).
3. Run `rg -n 'Per-Option Surfacing Notes' .frameworks/discovery/routes/discovery/SKILL.md` and confirm zero hits.
4. Run `rg -F 'question-ledger' .frameworks/discovery/routes/discovery/SKILL.md` and confirm zero hits.
5. Run `rg -F 'skip-log' .frameworks/discovery/routes/discovery/SKILL.md` and confirm zero hits.
6. Run `rg -F 'skipped-frameworks' .frameworks/discovery/routes/discovery/SKILL.md` and confirm zero hits.
7. Run `rg -F 'Skip-with-Reason' .frameworks/discovery/routes/discovery/SKILL.md` and confirm zero hits.
8. Run `rg -F 'skipped-with-reason' .frameworks/discovery/routes/discovery/SKILL.md` and confirm zero hits.
9. Run `rg -F 'multi-framework' .frameworks/discovery/routes/discovery/SKILL.md` and confirm zero hits.
10. Run `rg -F 'Five Decision Options' .frameworks/discovery/routes/discovery/SKILL.md` and confirm zero hits.
11. Run `rg -nF 'Invoke `discovery-identity' .frameworks/discovery/routes/discovery/SKILL.md` and similar for `discovery-positioning`, `discovery-audience`, `discovery-messaging` — confirm zero hits for each. (The four names may appear in historical context paragraphs but never as a dispatch instruction the user is told to invoke.)
12. Run `rg -F 'discovery-framework' .frameworks/discovery/routes/discovery/SKILL.md` and confirm the new dispatch target is named (one or more hits — the orchestrator now dispatches into the unified per-framework SKILL).
13. Run `rg -nF 'work-next' .frameworks/discovery/routes/discovery/SKILL.md` and confirm at least one reference to the praxis work-next analogue (acceptable in Philosophy and Lifecycle Role; the analogy is at the pattern level).
14. Run `rg -nF '.claude/skills/discovery.md' .frameworks/discovery/routes/discovery/SKILL.md` and confirm at least one reference (the `deterministic-dispatch-vs-dynamic-execution` lesson's structural realisation — the slash-command surface is named as the untouched deterministic layer).
15. Run `rg -F 'Wait for the user to acknowledge' .frameworks/discovery/routes/discovery/SKILL.md` and confirm zero hits (the v1 Phase 2 acknowledge gate sentence must be absent).
16. Run `ls .frameworks/discovery/routes/discovery-framework/SKILL.md .context/discovery/frameworks/index.yaml .frameworks/praxis/routes/work-next/SKILL.md .context/discovery/subjects/wp-component-editor/sessions/cx-journey-v2.md` — confirm each predecessor reference path exists, since the SKILL prose references them.
17. Re-read the rewritten SKILL one final time end-to-end. Check the new Three-Element Contract is the lazy-walk priority + acceptance/deviation + between-framework handoff shape (not the v1 state aggregation + five options + surface-and-dispatch shape). Check the frontmatter `name: discovery` and `model: sonnet` are unchanged.

If any verification fails, fix the cause before publishing the handoff.

## Step 7 — Write Generator-Result Handoff

Write your handoff to `handoffs/generator-result-{N}.md` (the orchestrator supplies `{N}`) following the schema at `.context/praxis/templates/handoff/generator-result.md`. Required content:

1. **What was implemented** — the rewritten orchestrator SKILL, the new H2 spine, the new Three-Element Contract, the deliberate deletions applied.
2. **Files changed** — one entry: `.frameworks/discovery/routes/discovery/SKILL.md` (modified — in-place rewrite).
3. **Deviations** — any deviation from this prompt's structure, with rationale.
4. **Lessons applied** — enumerate both prescribed lessons by id (`conversational-vs-autonomous` and `deterministic-dispatch-vs-dynamic-execution`) and cite the specific sections where each discipline is embedded.
5. **Acceptance Reasoning** (enumerable) — for each Acceptance Criterion the spec names for Phase 2's orchestrator clause (loads registry + per-subject state surface + single most-recently-modified-artefact content-surface in Context Loading; presents state summary + content-surface excerpt + suggested-next-framework in one response with no acknowledge-gate; dispatches on user short-affirmative or explicit naming; routes around the suggestion when the user names a different framework/category/sibling route; presents a one-line close summary plus next suggestion on control return; suggests `category-retrospective` at category-close not auto-dispatch; suggests `synthesise-foundation` when all four syntheses are present; surfaces three-options shape at full corpus close; refuses with a useful error message when the registry is structurally malformed), name the specific section of the rewritten SKILL that satisfies the criterion. Pre-publish: run `rg -c` against each numeric claim in this section (heading count, element count) and confirm the file's actual count matches your prose.

After completing the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed Edit/Read/Bash calls, retries, paths that were hard to locate. Do not describe what you implemented.

## Boundaries

You do not run tests or validation checks beyond the per-deliverable greps named in Step 6. A separate evaluator handles structural assessment.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git diff`, `git status`, or `git log` to understand state.

You do not modify any file other than the rewritten `.frameworks/discovery/routes/discovery/SKILL.md`. Phases 3–6 of this spec touch the per-category guidance files, the sweep targets, the init SKILL, the routes.md catalogue, and the test subjects — none of those are in scope for this task. The slash-command dispatch surface at `.claude/skills/discovery.md` is explicitly untouched (the `deterministic-dispatch-vs-dynamic-execution` lesson's structural assertion).

You do not spawn sub-agents. This is a leaf-level generator dispatch.
