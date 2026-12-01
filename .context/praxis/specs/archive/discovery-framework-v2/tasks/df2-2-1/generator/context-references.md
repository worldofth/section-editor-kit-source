# Context References — df2-2-1

## Runtime reads (open before drafting)

These files are required reading before rewriting `.frameworks/discovery/routes/discovery/SKILL.md`. The first seven are reading-list discovery context for the new orchestrator shape; the last two are mandatory handoff templates the generator-result and process-reflection must conform to.

1. `.context/praxis/specs/discovery-framework-v2/spec.md` — the spec being implemented. The **Requirements** section names the exact orchestrator surface (state summary + content-surface + suggested-next in one response, no acknowledge-gate, dispatch on acceptance, lazy-walk priority, between-framework handoff, category-close suggestion, full-corpus-close three-options shape, registry-shape validator). The **Acceptance Criteria** for the orchestrator name the audit surface. The **Data Models** section confirms the registry shape the orchestrator reads.

2. `.frameworks/discovery/routes/discovery/SKILL.md` — the **v1 file being rewritten in place**. Read it end-to-end before drafting. The Context Loading and Pre-init Refusal sections survive in structure; the Phase-Gated Orchestration Flow (three phases with acknowledge gate between state aggregation and surface options) is being replaced with a Lazy-Walk Suggestion Flow that loads context once, presents in a single response, and dispatches on user acceptance. The Three-Element Contract is being rewritten: Element 1 (State Aggregation) → Element 1 (Lazy-Walk Suggestion Priority); Element 2 (Five Decision Options) → Element 2 (Acceptance and Deviation Handling); Element 3 (Surface Options, Dispatch on Explicit Choice) → Element 3 (Between-Framework Handoff). The Per-Option Surfacing Notes section is deleted; that surface becomes content-surface extraction guidance and three-options-at-full-corpus-close guidance embedded in the new Elements.

3. `.frameworks/discovery/routes/discovery-framework/SKILL.md` — the **Phase 1 output from df2-1-1**. This is the orchestrator's dispatch target after the rewrite. Confirm its frontmatter (`name: discovery-framework`, `argument-hint: <subject-id> <framework-id>`), its three phases (Subject Load and Re-entry Check / Conversational Workshop Loop / Artefact Close), its four Elements (Re-entry Detection / Coverage-Map Tracking / Session-Artefact Format / Commit Discipline), and the artefact path pattern `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md` (the artefact the orchestrator's between-framework handoff reads the top paragraph from). Read this file before writing the orchestrator's dispatch surface so the dispatch arg shape is accurate.

4. `.frameworks/praxis/routes/work-next/SKILL.md` — the **praxis analogue**. The load-once-then-suggest-then-dispatch shape is the pattern reference for the new orchestrator. Read the work-next Context Loading section to see how it bounds its reads; read its suggestion/dispatch flow to understand the wait-then-dispatch semantic; read its boundary section to understand what stays outside scope. The new discovery orchestrator does NOT import or extend work-next — the analogy is at the pattern level only, but the conventions transfer (single-response surfacing of state plus suggestion; user short-affirmatives + explicit naming = dispatch; deviation = stay in suggestion state).

5. `.frameworks/discovery/references/communication-style.md` — prose-over-lists convention. The SKILL prose itself must honour this style; the discipline applies throughout the rewrite.

6. `.context/discovery/subjects/wp-component-editor/sessions/cx-journey-v2.md` — an **existing v1-format artefact**. Read its top prose paragraph specifically — this is the shape the orchestrator's content-surface extraction reads at runtime. The new SKILL's Element guidance on content-surface extraction must work against artefacts written in this format (first prose paragraph after the H1 title, sentence-bound extract). Confirm by reading: the orchestrator's extraction logic depends on the v1 Element 4 contract requiring a top prose paragraph, which df2-1-1 preserved in its v2 Element 3.

7. `.context/discovery/frameworks/index.yaml` — the **load-bearing data structure** the orchestrator walks. Confirm the shape: `total_frameworks`, `categories`, `frameworks` array with `{id, category, status, file}` per entry. The new orchestrator's registry-shape validator at startup refuses with a useful error if the file does not parse or carries a malformed shape; read the file so the validator's error messages name the actual fields the registry carries.

8. `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output.

9. `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output.

## What the predecessor reads tell you (anchor facts)

- The v1 orchestrator at `discovery/SKILL.md` runs in **three phases** with explicit acknowledge gates between each: Phase 1 Subject Identify → Phase 2 State Aggregation (acknowledge gate before Phase 3) → Phase 3 Surface Options, Wait, Dispatch on Choice. The new orchestrator collapses this to a **single-response shape**: state summary, content-surface excerpt, and suggested-next-framework all arrive in the same orchestrator response, with no acknowledge-gate between the state summary and the suggestion. The Pre-init Refusal still runs before any user-input gate, and the Phase 1 subject-identification step survives (when no positional argument is provided, the orchestrator still lists subjects and asks the user to choose) — what is deleted is the Phase 2 acknowledge gate between state aggregation and option presentation.

- The v1 orchestrator's **Three-Element Contract** (State Aggregation / Five Decision Options / Surface Options, Dispatch on Explicit Choice) is being rewritten. The new contract is:
  - **Element 1 — Lazy-Walk Suggestion Priority**. Walks the registry in this order: re-entry candidates first (frameworks just closed with follow-up signal in their `re-entry-markers` or `session-retrospective-notes`); then next-pending framework in the current category by registry order; then first framework of the next category by registry order; then `category-retrospective` when a category's frameworks are all artefacted; then `synthesise-foundation` when all four syntheses are present; then the three-options shape at full corpus close (regenerate foundation / deepen a framework / open new subject).
  - **Element 2 — Acceptance and Deviation Handling**. User acceptance includes short affirmatives (yes, ok, go, proceed, sure) and explicit naming of the suggested framework or its id. Deviation includes naming a different framework, category, or sibling route (`category-retrospective`, `synthesise-foundation`, `review-questions`). Questions and refinement requests keep the orchestrator in the suggestion state without dispatching.
  - **Element 3 — Between-Framework Handoff**. On control return from a framework SKILL run, the orchestrator reads the just-written artefact's top prose paragraph and presents a one-line close summary (sentence-bound) followed by the next suggestion. At category close (the just-written artefact was the last pending framework in its category), the next suggestion is `category-retrospective` with the closing category as argument. At full corpus close, the three-options shape surfaces.

- The v1 orchestrator's **Per-Option Surfacing Notes** section (one paragraph per option with state-conditioned phrasing) is **deleted entirely**. That content is replaced by content-surface extraction guidance and three-options-at-full-corpus-close guidance embedded inside the new Elements. The dispatch targets named in the v1 surfacing notes (`discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging`) are no longer the dispatch targets in v2 — the dispatch target is the unified `discovery-framework` SKILL from df2-1-1, dispatched with `{subject-id} {framework-id}` positional args.

- The orchestrator's **frontmatter is unchanged**: `name: discovery`, the existing description and trigger phrases, `argument-hint: [subject-id]`, `user-invocable: true`, `model: sonnet`, `effort: max`. Do not change `model: sonnet` to `opus` — the rewrite is a structural reshape, not an effort tier change.

- The orchestrator's **dispatch surface** is via standard slash-command invocation: `/discovery discovery-framework {subject-id} {framework-id}`. The orchestrator does not invoke the framework SKILL inline. The slash-command dispatch layer at `.claude/skills/discovery.md` is untouched in this spec; only the route-execution logic in `discovery/SKILL.md` changes. This boundary is the `deterministic-dispatch-vs-dynamic-execution` lesson's structural realisation.

- The **registry-shape validator** at startup verifies `.context/discovery/frameworks/index.yaml` parses as YAML, contains `total_frameworks` matching the array length, contains a `frameworks` array with each entry carrying `{id, category, status, file}`, and the four documented categories (identity, positioning, audience, messaging) all appear. On malformed input, refuse with a useful error message naming the specific shape violation. The validator is defence-in-depth — init carries its own structural validation at scaffold time.

- The **content-surface extraction** reads the first sentence of the top prose paragraph from the most-recently-modified artefact under `.context/discovery/subjects/{subject-id}/sessions/`. Single most-recent artefact (cheaper, simpler) — not per-category extraction. The extract is sentence-bound, not paragraph-bound.

- The **between-framework handoff** fires on control return from the framework SKILL: read the just-written artefact's top paragraph, present a one-line close summary, then the next suggestion. Both arrive in the same orchestrator response.

- The **three-options-at-full-corpus-close** shape surfaces when all 13 artefacts plus 4 syntheses plus foundation are present. The three options:
  - **Regenerate the foundation** against current syntheses (`synthesise-foundation` invocation).
  - **Deepen a framework via v{n+1} re-entry** (`discovery-framework` invocation with a chosen framework-id).
  - **Open a new subject** (init or external subject-creation).

  The orchestrator surfaces but does NOT auto-dispatch any of the three options — the user explicitly chooses.

## What the new orchestrator must NOT carry

These are the v1 surfaces that are deleted in v2; the new SKILL must not embed them:

- **No acknowledge-gate** between the state summary and the suggestion. The v1 Phase 2 gate (*"State summary presented. Wait for the user to acknowledge or ask questions, then proceed to Phase 3."*) is deleted; both arrive in the same orchestrator response.

- **No `### Phase [0-9]+` H3s under a Phase-Gated Orchestration Flow section**. The new flow is suggestion-driven, not phase-gated.

- **No five-option menu prose**. The v1 Element 2 enumeration of five decision options (Continue / Jump / Skip-with-Reason / Retrospective / Synthesise-Foundation) is replaced by the lazy-walk priority shape. The v2 surface only presents the suggestion the lazy-walk produces (plus the three-options shape at full corpus close); it does not surface a five-option menu.

- **No `## Per-Option Surfacing Notes` section**. That content is replaced by content-surface extraction guidance and three-options-at-full-corpus-close guidance inside the new Elements.

- **No `question-ledger` references**. The question-ledger surface is being deleted across the framework (Phase 4 sweeps the surviving routes); the new orchestrator does not read from or surface a question ledger. The v1 Context Loading step 7 ("Read `.context/discovery/subjects/{subject-id}/question-ledger.yaml` if present") is deleted in the new Context Loading.

- **No `skip-log`, `skipped-frameworks`, or `Skip-with-Reason` content**. The skip-with-reason surface is deleted; the v1 Option 3 prose is deleted; the v1 Context Loading step 4's `skipped-with-reason` registry-status branch is deleted (the new orchestrator filters by `status` but only against `active`).

- **No references to `discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging` as dispatch targets**. The four category SKILLs are being deleted (Phase 5). The new dispatch target is `discovery-framework` for all 13 frameworks. The v1 Per-Option Surfacing Notes phrases like *"Invoke `discovery-identity {subject-id}` to re-enter"* are replaced by phrases naming the new dispatch shape: *"Invoke `discovery-framework {subject-id} {framework-id}` to ..."*.

- **No subagent dispatch**. The orchestrator runs in the main conversation thread with a single voice. The `conversational-vs-autonomous` lesson is realised structurally — orchestration logic embedded in the SKILL prose itself, not delegated to autonomous subagents.

## What the new orchestrator must carry (additive vs v1)

These are the surfaces introduced in v2 that did not exist in v1:

- **Registry-shape validator at startup** — defence-in-depth check after the registry read, refusing on malformed input with a useful error message naming the specific shape violation.

- **Content-surface extraction** — cheap read of the first sentence of the top prose paragraph from the most-recently-modified artefact under `.context/discovery/subjects/{subject-id}/sessions/`. Added to Context Loading; surfaced in the state summary alongside the per-category framework counts.

- **Lazy-walk suggestion priority** — six-step priority order naming re-entry candidates → next-pending in current category → first of next category → category-retrospective → synthesise-foundation → three-options at full corpus close.

- **Acceptance and Deviation Handling** — explicit treatment of short affirmatives and named-framework acceptance versus named-different-framework/category/sibling-route deviation versus questions/refinement (which keep the orchestrator in the suggestion state).

- **Between-framework handoff** — control return logic that reads the just-written artefact's top paragraph and surfaces a one-line close summary plus the next suggestion in the same response. Did not exist in v1 because v1's orchestrator did not dispatch into a framework SKILL that returned — the v1 four category SKILLs were terminal dispatch destinations.

- **Three-options shape at full corpus close** — surfaces regenerate foundation / deepen framework / open new subject when all 13 artefacts plus 4 syntheses plus foundation are present.

## Live-files-win override

If any quoted fact in this briefing disagrees with the live file when you read it, the live file is authoritative. Flag the divergence in your handoff so the spec or briefing can be reconciled.
