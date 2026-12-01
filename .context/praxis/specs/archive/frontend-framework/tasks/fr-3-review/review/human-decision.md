# Human Decision — fr-3-review: Phase 3 (init route)

This step pauses the pipeline for human review. It **adapts** `.context/praxis/templates/review/human-decision.md` — follow that template's three-gate structure (Decision 1: Code Findings; Decision 2: Lessons; Decision 3: Template Catalogue) verbatim, presenting the Phase 3 review report's findings at each gate and recording the human's verdicts. The only addition is the Phase-3 sidebar below, which must be resolved as part of Decision 1.

The orchestrator runs this step in the main conversation thread (not a subagent), reading the review report from the review step's handoff, presenting each decision gate in order, and writing the human's responses to the human-decision handoff. Do not compress the three decisions into one prompt — walk them sequentially.

---

## Phase-3 Sidebar: Portability + Scaffold-Parity/Idempotence resolution (resolve as part of Decision 1)

This sidebar is the Phase-3 analogue of the base template's Closure-Phase live-regression sidebar (and mirrors fr-1-review's Phase-1 sidebar). It applies to THIS review because Phase 3's load-bearing invariants gate every route that writes into the `.context/frontend/` state `init` scaffolds:

The review report's Appendix A carries the portability residue sweep and Appendix B carries the scaffold-parity & idempotence audit. Before issuing the Decision 1 verdict, the human resolves:

- **Portability**: accept Appendix A's verdict that `routes/init/SKILL.md` carries zero subject/project identifiers and no baked-in literal target — the scaffolded file bodies use `{subject}`/`{target}` parameters. If Appendix A surfaced a real subject or a literal `website` baked into a scaffold instruction, that is a High finding routed to review-fix — do not APPROVE with a live portability leak, because the leak ships into every project that adopts the framework.
- **Scaffold-parity**: accept Appendix B's per-path table confirming the scaffolded `.context/frontend/` + `playground/{target}/` layout byte-matches spec Data Models. A path drift (a scaffolded path Data Models does not name, an omitted Data Models path, a name mismatch) routes to review-fix — every downstream route reads/writes the layout `init` establishes, so a wrong scaffold propagates silently.
- **Idempotence**: accept Appendix B's verdict that the idempotence-refusal block is present and non-clobbering, and that the shared Phase-2 infra is handled without duplication/overwrite. A missing or clobbering refusal is a High finding — a second `init` run must never destroy existing work.
- **Playground-instantiation decision**: confirm the generator's recorded resolution (whether `init` lays down the shared infra when absent vs assumes Phase 2 committed it) is defensible for both the dogfooding project and a fresh adopter, and is actually reflected in the SKILL body rather than only claimed in the handoff.

Do not APPROVE Phase 3 with the portability sweep, the scaffold-parity, or the idempotence contract unresolved — either deferral would propagate uncorrected into every downstream route. State the chosen resolution explicitly in the Decision 1 response.

---

Proceed with Decision 1 (Code Findings, including the sidebar resolution), then Decision 2 (Lessons), then Decision 3 (Template Catalogue), per the base template's gate structure and response formats. After all three decisions, the orchestrator routes: REQUEST_CHANGES/BLOCK → review-fix then documentation; APPROVE → documentation.
