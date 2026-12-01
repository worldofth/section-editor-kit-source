# Human Decision — fr-4-review: Phase 4 (sitemap route)

This step pauses the pipeline for human review. It **adapts** `.context/praxis/templates/review/human-decision.md` — follow that template's three-gate structure (Decision 1: Code Findings; Decision 2: Lessons; Decision 3: Template Catalogue) verbatim, presenting the Phase 4 review report's findings at each gate and recording the human's verdicts. The only addition is the Phase-4 sidebar below, which must be resolved as part of Decision 1.

The orchestrator runs this step in the main conversation thread (not a subagent), reading the review report from the review step's handoff, presenting each decision gate in order, and writing the human's responses to the human-decision handoff. Do not compress the three decisions into one prompt — walk them sequentially.

---

## Phase-4 Sidebar: Conversational conformance + Behavioural-evidence + Portability + Schema-parity (resolve as part of Decision 1)

This sidebar is the Phase-4 analogue of fr-3-review's Phase-3 sidebar. It applies to THIS review because the sitemap route is the first conversational route and the first descent altitude every downstream route (`wireframe`, `design`, `library`) reads from.

The review report's Appendix A carries the conversational-archetype conformance + behavioural-evidence reconciliation, and Appendix B carries the portability sweep + sitemap.md schema-parity. Before issuing the Decision 1 verdict, the human resolves:

- **Conversational-archetype conformance**: accept Appendix A's confirmation that the SKILL is a phase-gated main-thread workshop with the verbatim gate sentence once per phase, the gate-collapse-forbidding preamble, and the single-voice / no-sub-agent-dispatch statement. A missing or collapsed gate, or a missing main-thread statement, routes to review-fix — the gates are what make mid-session close-and-resume possible.
- **Behavioural-evidence integrity** (`conversational-skill-validation-discipline`): accept Appendix A's three-layer reconciliation — the validation ran main-thread, the recorded excerpts are verbatim against the live sibling sources, the scenario waited at the first gate (no auto-dispatch), and the throwaway target tree was cleaned up. A fabricated quote (excerpt absent from its live source), a recorded auto-dispatch, or a lingering scaffold is a Critical finding that routes to review-fix — do not APPROVE with the validation void.
- **Portability**: accept Appendix B's verdict that `routes/sitemap/SKILL.md` carries zero subject/project identifiers and no baked-in literal target — subject/target are `{subject}`/`{target}` parameters. A real subject or a literal `website` baked into an instruction is a High finding routed to review-fix — the leak ships into every project that adopts the framework.
- **sitemap.md schema-parity**: accept Appendix B's per-key table confirming the SKILL's Element 4 byte-matches the fr-1-3 template + spec Data Models, and that the runtime-re-read embedding is present. A schema drift routes to review-fix — every downstream route (`wireframe` via `sitemap-ref`, `design`/`library` via the pin's `page`) reads the page ids the sitemap route writes, so a wrong schema propagates silently.

Do not APPROVE Phase 4 with the conversational conformance, the behavioural-evidence integrity, the portability sweep, or the schema-parity unresolved — any deferral would propagate uncorrected into every downstream route. State the chosen resolution explicitly in the Decision 1 response.

---

Proceed with Decision 1 (Code Findings, including the sidebar resolution), then Decision 2 (Lessons), then Decision 3 (Template Catalogue), per the base template's gate structure and response formats. After all three decisions, the orchestrator routes: REQUEST_CHANGES/BLOCK → review-fix then documentation; APPROVE → documentation.
