# Human Decision — fr-5-review: Phase 5 (wireframe route)

This step pauses the pipeline for human review. It **adapts** `.context/praxis/templates/review/human-decision.md` — follow that template's three-gate structure (Decision 1: Code Findings; Decision 2: Lessons; Decision 3: Template Catalogue) verbatim, presenting the Phase 5 review report's findings at each gate and recording the human's verdicts. The only addition is the Phase-5 sidebar below, which must be resolved as part of Decision 1.

The orchestrator runs this step in the main conversation thread (not a subagent), reading the review report from the review step's handoff, presenting each decision gate in order, and writing the human's responses to the human-decision handoff. Do not compress the three decisions into one prompt — walk them sequentially.

---

## Phase-5 Sidebar: Conversational conformance + Taste-free discipline + Behavioural-evidence + Portability + Schema-parity (resolve as part of Decision 1)

This sidebar is the Phase-5 analogue of fr-4-review's Phase-4 sidebar. It applies to THIS review because the wireframe route is the second descent altitude — the `design` route (Phase 6) fans HTML variants out from the page-scaffold sections it produces, so a broken content-first discipline or a wrong wireframe schema propagates into every design pin.

The review report's Appendix A carries the conversational-archetype conformance (including the content-before-layout gate and the taste-free discipline) + behavioural-evidence reconciliation, and Appendix B carries the portability sweep + two-template wireframe schema-parity. Before issuing the Decision 1 verdict, the human resolves:

- **Conversational-archetype conformance + the two-stage gate**: accept Appendix A's confirmation that the SKILL is a phase-gated main-thread workshop with the verbatim gate sentence once per phase, the gate-collapse-forbidding preamble, the single-voice / no-sub-agent-dispatch statement, AND the content-before-layout gate (the taste-free content stage closes before the layout stage opens). A missing or collapsed gate — especially a missing content-before-layout gate — or a missing main-thread statement routes to review-fix.
- **Taste-free content-first discipline**: accept that Element 3 carries the "no colour/type/layout in the content stage, if it starts looking designed stop" rule and that the recorded content-stage response honours it (no layout/colour). A SKILL that lets design bleed into the content stage, or a recorded content stage specifying layout/colour, routes to review-fix — this is the discipline that separates wireframe from design.
- **Behavioural-evidence integrity** (`conversational-skill-validation-discipline`): accept Appendix A's three-layer reconciliation — the validation ran main-thread, the recorded excerpts are verbatim against the live sibling sources, the scenario waited at the content gate (no auto-dispatch), and the throwaway fixture was cleaned up. A fabricated quote, a recorded auto-dispatch, or a lingering scaffold is a Critical finding that routes to review-fix — do not APPROVE with the validation void.
- **Portability**: accept Appendix B's verdict that `routes/wireframe/SKILL.md` carries zero subject/project identifiers and no baked-in literal target/page — subject/target/page are `{subject}`/`{target}`/`{page}` parameters. A real subject or a literal `website` baked into an instruction is a High finding routed to review-fix.
- **wireframe schema-parity (two templates)**: accept Appendix B's per-key table confirming the SKILL's Element 4 byte-matches BOTH the fr-1-3 `priority-guide.md` and `page-scaffold.md` templates + spec Data Models, that the `page` id equals `sitemap-ref`, and that the runtime-re-read embedding is present. A schema drift from either template routes to review-fix — every downstream design pin cites the `page` id the wireframe route writes, so a wrong schema propagates silently.

Do not APPROVE Phase 5 with the conversational conformance, the taste-free discipline, the behavioural-evidence integrity, the portability sweep, or the schema-parity unresolved — any deferral would propagate uncorrected into the `design` and `library` routes. State the chosen resolution explicitly in the Decision 1 response.

---

Proceed with Decision 1 (Code Findings, including the sidebar resolution), then Decision 2 (Lessons), then Decision 3 (Template Catalogue), per the base template's gate structure and response formats. After all three decisions, the orchestrator routes: REQUEST_CHANGES/BLOCK → review-fix then documentation; APPROVE → documentation.
