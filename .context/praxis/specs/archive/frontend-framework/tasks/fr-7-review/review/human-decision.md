# Human Decision — fr-7-review: Phase 7 (library route)

This step pauses the pipeline for human review. It **adapts** `.context/praxis/templates/review/human-decision.md` — follow that template's three-gate structure (Decision 1: Code Findings; Decision 2: Lessons; Decision 3: Template Catalogue) verbatim, presenting the Phase 7 review report's findings at each gate and recording the human's verdicts. The only addition is the Phase-7 sidebar below, which must be resolved as part of Decision 1.

The orchestrator runs this step in the main conversation thread (not a subagent), reading the review report from the review step's handoff, presenting each decision gate in order, and writing the human's responses to the human-decision handoff. Do not compress the three decisions into one prompt — walk them sequentially.

---

## Phase-7 Sidebar: Suggestion-archetype conformance + Four-way pin-schema parity + Portability (resolve as part of Decision 1)

This sidebar is the Phase-7 analogue of the fr-6-review sidebar. It applies to THIS review because the library route is the framework's second archetype and the **fourth and final** pin-schema parity source — the four-way audit the whole spec pointed at lands here, and a wrong archetype or a broken pin schema would surface only when a real brownfield reuse run fails.

The review report's Appendix A carries the suggestion-archetype conformance (the no-phase-gates inverse check) + the light-behavioural reconciliation, and Appendix B carries the standard portability sweep + the four-way pin-schema parity audit. Before issuing the Decision 1 verdict, the human resolves:

- **Suggestion-archetype conformance (no phase gates)**: accept Appendix A's confirmation that the SKILL is a suggestion-driven main-thread surface mirroring the brand orchestrator — single-response state-summary-plus-suggestion, recommend-don't-auto-dispatch plus its friction mirror, the pre-init hard-refusal vs empty-library soft-path distinction, the single-voice / no-sub-agent statement, and crucially **no `Wait for user…` phase gates** (this route is NOT gated). An actual gate sentence — the route drifted into the workshop archetype — routes to review-fix (remove the gate, restore the suggestion-driven shape).
- **Four-way pin-schema parity** (`cross-source-schema-parity`, weight 5): accept Appendix B's per-element four-source table confirming the library SKILL's pin-schema read contract byte-matches `pin-meta.yaml` + `pin-rationale.md` (all five keys with correct list-vs-scalar shapes and hyphenation) + the design SKILL's Element 4 + spec Data Models — the full four-of-four the spec's Acceptance Criteria require. Confirm the `page` field is named as the authoritative page-membership key, the four-source anchor sentence is present, the runtime-re-read is embedded, and the underscored-variant anti-grep is zero. A schema drift from any source routes to review-fix (fix the library SKILL, never the templates/Data Models/design SKILL) — this is the last parity source, so a wrong schema here breaks the brownfield reuse path and leaves the spec's byte-symmetry criterion unmet.
- **Portability (standard sweep)**: accept Appendix B's verdict that `routes/library/SKILL.md` carries zero subject/project-identity tokens, **zero infra references** (no `playground` / `design:dev` / `agent-browser` — unlike the design route, the library route drives none of that infra, so a hit IS a leak), and no baked literal target/page/pin-id. A real subject, an infra reference, or a baked literal routes to review-fix.

Do not APPROVE Phase 7 with the suggestion-archetype conformance, the four-way pin-schema parity, or the portability sweep unresolved — any deferral would leave the framework's final route mis-shaped or the spec's byte-symmetry acceptance criterion unmet going into the full-spec review. State the chosen resolution explicitly in the Decision 1 response.

---

Proceed with Decision 1 (Code Findings, including the sidebar resolution), then Decision 2 (Lessons), then Decision 3 (Template Catalogue), per the base template's gate structure and response formats. After all three decisions, the orchestrator routes: REQUEST_CHANGES/BLOCK → review-fix then documentation; APPROVE → documentation.
