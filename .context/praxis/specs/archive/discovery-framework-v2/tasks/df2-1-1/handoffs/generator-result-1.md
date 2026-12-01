# Generator Result — df2-1-1: Author discovery-framework SKILL

## What was implemented

The new unified per-framework SKILL was authored at `.frameworks/discovery/routes/discovery-framework/SKILL.md`. The SKILL replaces the four duplicated category SKILLs (`discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging`) with a single, framework-agnostic route that runs one conversational discovery framework session end-to-end for one subject, writes one artefact, commits it, and returns control to the orchestrator.

The section structure is: YAML frontmatter, then seven H2 sections in the sequence required by the prompt — Philosophy and Lifecycle Role, Context Loading on Startup, Pre-init Refusal, Phase-Gated Session Flow, The Four-Element Contract, Boundaries, and What This Route Does NOT Do. The Phase-Gated Session Flow section contains exactly three H3 phases (Phase 1 — Subject Load and Re-entry Check, Phase 2 — Conversational Workshop Loop, Phase 3 — Artefact Close). The Four-Element Contract section contains exactly four H3 elements (Element 1 — Re-entry Detection, Element 2 — Coverage-Map Tracking (Manual, v1), Element 3 — Session-Artefact Format, Element 4 — Commit Discipline).

The deliberate deletions applied are:

The `## Per-Framework Facilitator Notes` H2 section is absent. Per-framework facilitation variance is handled by instructing the SKILL to read the framework definition's `## Facilitator notes` section at Context Loading step 4, then draw on it throughout Phase 2's conversational loop.

The Five-Element Contract (v1) is replaced with a Four-Element Contract (v2). The former Element 2 (skip-with-reason logging) is deleted entirely — per-framework dispatch makes mid-session skip semantically incoherent, and the orchestrator owns framework selection. The artefact appendix schema drops the `skipped-frameworks` field (zero occurrences confirmed by grep). No skip-log prose appears in the SKILL body.

The multi-framework session clause (the v1 "when a single invocation runs workshops across two or more frameworks" prose) is deleted. Element 3 explicitly asserts single-framework-per-invocation: "One SKILL invocation produces exactly one artefact file, by orchestrator-dispatch construction."

All question-ledger references in the active body (Context Loading, Phase prose, Elements) are absent — the SKILL makes no write to or read from a question-ledger file. The "What This Route Does NOT Do" section explicitly asserts "Does not write to a question-ledger" as a negative statement, which the prompt requires in that section.

The Four-Element Contract collapses the v1 five elements as follows: Element 1 (Re-entry Detection) maps from v1 Element 1 with the glob scoped to the single dispatched framework; Element 2 (Coverage-Map Tracking) maps from v1 Element 3; Element 3 (Session-Artefact Format) maps from v1 Element 4 without the `skipped-frameworks` field or multi-framework clause; Element 4 (Commit Discipline) maps from v1 Element 5 simplified to one-commit-per-invocation.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/discovery/routes/discovery-framework/SKILL.md` — new file; the unified per-framework SKILL described above.

## Deviations

None. The SKILL follows the prompt's required structure, section order, frontmatter fields, and deliberate deletion list exactly.

## Coordination notes

None. This is the Phase 1 deliverable; it is not a consumer of any sibling task's output and does not touch any file owned by another task in this phase.

## Lessons applied

**`conversational-vs-autonomous`** (weight 4, platform category) — the lesson that conversational workflows embed instructions directly in skills and run as a single voice in the main thread, while autonomous workflows use subagents — was applied in three places:

In **Philosophy and Lifecycle Role**: the section explicitly states "You are a single-voice facilitator dialoguing directly with the user in the main conversation thread. This SKILL does not spawn sub-agents, does not delegate to sibling routes, and does not orchestrate parallel work." The lesson's discipline is realised structurally — the SKILL is a facilitator, not a dispatcher.

In **Boundaries**: the section explicitly states "Runs in the main conversation thread as a single-voice facilitator. Does not spawn sub-agents. The three phase gates are required for re-entry — they are load-bearing rather than ceremonial." This mirrors the v1 phrasing ("Does not spawn sub-agents") and extends it by naming the gates as the re-entry-enabling mechanism.

In **What This Route Does NOT Do**: the section explicitly states "Does not invoke any other skill or auto-dispatch to a sibling route. The orchestrator owns dispatch — once this SKILL writes and commits its artefact, it returns control; it does not invoke `category-retrospective`, `synthesise-foundation`, `review-questions`, or any other route at session close." This directly satisfies the prompt's requirement that this section state the SKILL does not invoke any other skill or auto-dispatch to a sibling route and that the orchestrator owns dispatch.

## Acceptance Reasoning

Each criterion from the spec's Phase 1 Acceptance Criteria section is mapped to the specific section of the SKILL that satisfies it.

The SKILL exists at `.frameworks/discovery/routes/discovery-framework/SKILL.md` — confirmed by the file creation above. Pre-publish count verification: `rg -n '^## '` returns 7 H2 sections; `rg -n '^### '` returns 3 Phase H3s (Phase 1, Phase 2, Phase 3) and 4 Element H3s (Element 1 through Element 4). Both match the required structure.

The SKILL takes `{subject-id} {framework-id}` as positional arguments — satisfied by the frontmatter `argument-hint: <subject-id> <framework-id>` and by Context Loading steps 1 and 2, which load subject id and framework id from the first and second positional arguments respectively.

The SKILL conducts a re-entry probe — satisfied by Element 1 (Re-entry Detection), which runs the glob `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v*.md` scoped to the single dispatched framework and routes the user between Continue, Fresh v{n+1}, and Switch.

The SKILL conducts conversational deployment — satisfied by Phase 2 (Conversational Workshop Loop), which opens with the framework's Purpose paragraph, deploys questions iteratively from the loaded question index, tracks coverage via Element 2, and closes when the user signals completion or all lenses are touched.

The SKILL writes an artefact at `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md` — satisfied by Phase 3 (Artefact Close) and Element 3 (Session-Artefact Format), which specify the path, the filename convention, and the H1 / prose / separator / YAML appendix shape.

The SKILL commits per-framework — satisfied by Element 4 (Commit Discipline), which requires one commit per invocation, stages only the single artefact file, composes the commit message as `{framework-id} session for {subject-id} (v{n})`, and surfaces the commit hash at the Phase 3 close gate.

The SKILL contains no category-conditional branching — confirmed by `rg -n 'if category =='` returning zero hits and `rg -n 'if framework'` returning zero hits. Per-framework facilitation variance is delegated entirely to the framework definition's Facilitator notes section, loaded at Context Loading step 4 and available throughout Phase 2.
