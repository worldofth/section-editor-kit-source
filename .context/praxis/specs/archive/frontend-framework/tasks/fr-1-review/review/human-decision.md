# Human Decision — fr-1-review: Phase 1 (Skeleton & registration)

This step pauses the pipeline for human review. It **adapts** `.context/praxis/templates/review/human-decision.md` — follow that template's three-gate structure (Decision 1: Code Findings; Decision 2: Lessons; Decision 3: Template Catalogue) verbatim, presenting the Phase 1 review report's findings at each gate and recording the human's verdicts. The only addition is the Phase-1 sidebar below, which must be resolved as part of Decision 1.

The orchestrator runs this step in the main conversation thread (not a subagent), reading the review report from the review step's handoff, presenting each decision gate in order, and writing the human's responses to the human-decision handoff. Do not compress the three decisions into one prompt — walk them sequentially.

---

## Phase-1 Sidebar: Portability + Pin-Schema-Seed resolution (resolve as part of Decision 1)

This sidebar is the Phase-1 analogue of the base template's Closure-Phase live-regression sidebar. It applies to THIS review because Phase 1's two load-bearing invariants are established here and everything downstream builds on them: the `.frameworks/frontend/` tree's portability (the subject is a parameter — nothing in the portable tree may hardcode it) and the pin-schema seed (the pin templates are source 1 of the four-source parity set that fr-6-1, fr-7-1, and the Phase 7 audit reconcile against).

The review report's Appendix A carries the portability residue sweep and Appendix B carries the pin-schema parity seed audit. Before issuing the Decision 1 verdict, the human resolves both:

- **Portability**: accept Appendix A's per-file verdict that the portable `.frameworks/frontend/` deliverables carry zero subject/project identifiers (with fr-1-2's host dispatch skill and registry entry correctly excluded as project-local infrastructure). If Appendix A surfaced any residue in a portable deliverable, that is a High finding routed to review-fix — do not APPROVE with a live portability leak, because the leak would ship into every project that adopts the framework.
- **Pin-schema seed**: accept Appendix B's per-key parity table confirming the pin templates are byte-symmetric with spec Data Models and carry the canonical-source pin. If a key drifted (missing/renamed/added, hyphen-vs-underscore) or the canonical-source pin is absent, route it to review-fix — a wrong seed propagates silently into fr-6-1 and fr-7-1, and the Phase 7 parity audit inherits the drift.
- **A5**: if the templates are genuinely design-artefact-shaped (not the question-corpus shape), confirm advancing AVL row A5 to Confirmed as part of the Decision 1 rationale (the documentation step performs the edit).

Do not APPROVE Phase 1 with the portability sweep or the pin-schema-seed parity unresolved — either deferral would propagate uncorrected into every downstream phase. State the chosen resolution explicitly in the Decision 1 response.

---

Proceed with Decision 1 (Code Findings, including the sidebar resolution), then Decision 2 (Lessons), then Decision 3 (Template Catalogue), per the base template's gate structure and response formats. After all three decisions, the orchestrator routes: REQUEST_CHANGES/BLOCK → review-fix then documentation; APPROVE → documentation.
