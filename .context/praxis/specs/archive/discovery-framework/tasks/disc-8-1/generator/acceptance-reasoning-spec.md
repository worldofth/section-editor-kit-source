# Acceptance Reasoning Spec — disc-8-1

The generator's `handoffs/generator-result-N.md` must include an **Acceptance Reasoning** section enumerating the contract elements below. The evaluator runs a two-pass audit (Phase A): Pass 1 reads this section and verifies it covers every element; Pass 2 independently re-reads the deliverable to confirm the handoff's claims hold structurally.

The Acceptance Reasoning section is not a summary. For each element, state the criterion, the verifiable location in the deliverable (file path + section heading + line range when stable), and the exact state on disk (counts, names, headings — not paraphrases). Boilerplate prose ("all elements present", "structure follows the pattern") is the failure mode the two-pass audit targets.

## Contract Elements (Ten)

1. **Frontmatter shape**. The SKILL.md carries YAML frontmatter with these fields and values:
   - `name: discovery`
   - `description: ` followed by a single-line description ending with a Triggers-on clause that names: `"run discovery"`, `"start discovery"`, `"what should I do next in discovery"`, `"continue discovery"`, `"open discovery"`. Variations are acceptable as long as the routes.md trigger phrases for the orchestrator entry are matched.
   - `argument-hint: [subject-id]` (the orchestrator accepts an optional subject id; if omitted it surfaces the list of active subjects and asks the user to choose).
   - `user-invocable: true`
   - `model: sonnet` (matches the global tasks index `default_model: sonnet` for disc-8-1)
   - `effort: max`

2. **Eight H2 element sections in the named order**. Run `rg -n "^## "` against the deliverable. Expect exactly eight H2 headings, in this order:
   - `## Philosophy and Lifecycle Role`
   - `## Context Loading on Startup`
   - `## Pre-init Refusal`
   - `## Phase-Gated Orchestration Flow`
   - `## The Three-Element Contract`
   - `## Per-Option Surfacing Notes`
   - `## Boundaries`
   - `## What This Route Does NOT Do`

   A ninth standalone H2 — particularly any element-level mandate hoisted out of its element (e.g., a "Recommend-Don't-Dispatch" or "Five Decision Options" H2 promoted to its own H2) — is the canonical drift trap that disc-6-1 iteration 1 hit. The handoff must state the H2 count is exactly 8 and name each.

3. **Three-phase structure under Element 4**. Element 4 (Phase-Gated Orchestration Flow) contains three H3 phase headings in this order:
   - `### Phase 1 — Subject Identify`
   - `### Phase 2 — State Aggregation`
   - `### Phase 3 — Surface Options and Wait`

   Each phase ends with an explicit user-approval gate sentence in the praxis create-spec convention — *"Wait for user to explicitly..."* — adapted for the orchestrator's hand-off semantics: Phase 3's gate reads *"wait for the user to choose an option and invoke the corresponding skill"* rather than *"wait for user approval to proceed to write"*, because the orchestrator does not write — it hands off to a sibling skill the user invokes explicitly. The handoff must cite the gate count (at least 3) and quote the Phase 3 gate sentence verbatim.

4. **Three H3 subsections under Element 5 (Three-Element Contract)**:
   - `### Element 1 — State Aggregation` — names the inputs aggregated (subjects directory, framework registry, sessions glob, syntheses, foundation, question ledger, optional preferences) and the per-category state vector produced (sessions count, has-synthesis flag, skipped-frameworks list).
   - `### Element 2 — Five Decision Options` — enumerates exactly five options with a per-option trigger condition (state predicate over the aggregated state vector) and a recommended skill (the sibling SKILL the user would invoke). The five options are: (1) continue an in-progress category (sessions exist for that category but no synthesis yet); (2) jump to a different category (no in-progress category, or user prefers a different one); (3) skip a framework with logged reason (user wants to pass over a framework not yet exercised); (4) run a category-retrospective (sessions exist for a category but no synthesis); (5) synthesise the foundation (all four categories have a synthesis and no foundation yet, or foundation regeneration is desired).
   - `### Element 3 — Recommend-Don't-Dispatch` — names the load-bearing semantic that distinguishes the orchestrator from a router. The orchestrator presents recommendations and waits for the user to invoke the sibling skill explicitly; it does not call other skills, does not auto-run anything, does not pass arguments to subordinate skills. The anti-pattern grep words are `auto-invoke`, `dispatch`, `auto-run`, `proceed automatically`; the discipline-naming words are `recommend`, `present options`, `wait for user choice`.

   The handoff must enumerate all three subsections (with their H3 headings) and state for each subsection a one-line summary of what it covers.

5. **Pre-init Refusal with the three structural message elements**. Element 3 of the SKILL.md carries the Pre-init Refusal H2. The branch fires when `.context/discovery/` is missing or empty. The refusal message preserves three elements: (i) what is missing on disk (specific paths named); (ii) recovery path (run `init discovery` first); (iii) explicit no-write assertion. The orchestrator does not write under any circumstance, so the no-write assertion is doubly anchored — once in Pre-init Refusal and once in Boundaries.

   Unlike synthesise-foundation, the orchestrator has no insufficient-syntheses second branch — it gracefully degrades when state is thin (the Five Decision Options section names which options surface in low-state subjects), so a second refusal branch would over-constrain. The handoff must confirm the single-branch shape and quote the three structural message elements verbatim from the deliverable.

6. **Per-Option Surfacing Notes (five paragraphs)**. Element 6 (Per-Option Surfacing Notes) carries one paragraph per decision option — five paragraphs total. Each paragraph is option-specific (not boilerplate) and names: the state predicate the option fires on, the prose form the orchestrator surfaces in, the recommended sibling skill, and any caveat (e.g., for "skip a framework with logged reason", the orchestrator must remind the user that skip-with-reason logs to the framework registry and is not silently undoable).

   Generic prose ("present this option when the state suggests it") is the failure mode the two-pass audit targets. The handoff must state for each of the five paragraphs which decision option it covers and one specific phrase that marks it option-specific (e.g., "ikigai/dharma/golden-circle/archetypes" for the identity continue-category paragraph, "framework registry skip-log entry" for the skip-with-reason paragraph).

7. **Boundaries write-scope and read-scope**. Element 7 (Boundaries) names the orchestrator's mode of operation explicitly:
   - **Write-scope: zero**. The orchestrator does not write any file. Not `foundation.md`, not session artefacts, not syntheses, not the question ledger, not the framework registry. It does not edit `.frameworks/` or `.claude/`.
   - **Read-scope**: the per-subject state surface (sessions, syntheses, foundation, question ledger) plus the shared state surface (framework registry, optionally config/preferences.yaml).
   - **Operation**: main conversation thread; no sub-agent dispatch; recommend-don't-dispatch semantic.

   The handoff must quote the zero-write assertion verbatim from Boundaries.

8. **Routes.md trigger-phrase alignment**. The orchestrator's frontmatter description trigger phrases must align with the routes.md entry for the discovery orchestrator at `.frameworks/discovery/routes.md`. The expected trigger phrases (from the routes.md Status paragraph and the Workshop section's discovery entry, both authored by disc-7-2's predecessors) include `"run discovery"`, `"start discovery"`, `"what should I do next in discovery"`, `"continue discovery"`, `"open discovery"`. Verbatim alignment is required; the handoff must list the trigger phrases in the SKILL.md frontmatter and confirm each appears in the routes.md entry.

9. **Three-layered portability discipline confirmatory grep clean**. The deliverable lives under `.frameworks/` and must ship across projects. Run `rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app"` against the SKILL.md. Expected: zero hits. The handoff must state the grep was run and report zero hits.

10. **Self-containment and communication-style adherence**. Every external file reference in the SKILL.md (e.g., `.context/discovery/subjects/`, `.frameworks/discovery/routes/category-retrospective/SKILL.md`) is accompanied by a runtime-load instruction or appears in a context-discovery list — the SKILL must not assume it can read a file that the runtime does not explicitly load. The deliverable follows the prose-over-lists convention from `.frameworks/discovery/references/communication-style.md`: structured lists are reserved for genuinely discrete enumerations (the eight-H2 element list, the five decision options, file-path enumerations in Boundaries); flow content is prose paragraphs.

   The handoff must confirm both properties: every external file reference has a runtime-load directive or is part of a Context Loading enumerable list; the prose-over-lists convention holds for flow content.

## Pass 2 verification anchors

For each element above, the evaluator's Pass 2 will independently verify by:

- Running `rg` for the H2 / H3 / gate counts and headings
- Running the portability grep
- Reading the deliverable's Element 5 subsections to confirm exactly five decision options
- Reading the deliverable's Boundaries section for the zero-write assertion verbatim
- Cross-referencing the SKILL.md trigger phrases against `.frameworks/discovery/routes.md`'s discovery orchestrator entry

A handoff that produces plausible-sounding reasoning but omits or misstates a contract element fails Pass 1. A handoff that survives Pass 1 but whose claims do not hold against the file in Pass 2 fails Pass 2 with a contradiction finding.
