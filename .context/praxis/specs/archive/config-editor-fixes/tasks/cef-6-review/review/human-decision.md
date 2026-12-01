# Human Decision: cef-6-review — Phase 6 (Two-tab field editor UX)

This step pauses the pipeline for the human. The orchestrator runs in the main conversation thread, presents the review report's findings inline, and walks through three sequential decision points. The human's responses are captured into the human-decision handoff.

Read the review report at `.claude/specs/config-editor-fixes/reviews/phase-6-review.md` (or `phase-6-re-review.md` on re-review) before presenting. The structure follows the standard three-section format from `.claude/templates/review/phase-review.md`.

---

## Decision 1: Code Findings

Present the review's Code Findings section inline, grouped by severity.

For Phase 6, "code findings" include the `COMMON_OPTION_HANDLES` constant, the partition logic in ComponentBody / TopLevelFields / (possibly) a small shared component, the co-located test file, and the browser-evidenced tab UX. Severity calibration:

- **Critical** — data-loss introduced by the render change (extremely unlikely given Phase 6's render-only scope), a crash under any common-options field-type editor, a regression that breaks Phase 1–5 fixes, a security issue
- **High** — the partition fails to render for a common-options field-type (Options tab missing), a tab/tabs/sections field-type editor incorrectly renders a Content/Options split (violating implicit grouping), the Scenario F round-trip committed mutations to a shipped fixture (Phase 5 incident recurrence), portal-container-radix not verified at a portalled site
- **Medium** — a special-case branch for tab/tabs/sections was added as a safety net (works but undermines implicit-grouping discipline), the partition landed at the wrong component layer but still functions, a new utility file was introduced for the partition (premature-abstraction), handle-accuracy issue (e.g., four handles instead of five), a shared helper component was introduced without concrete duplication evidence
- **Low** — tab labels hardcoded without i18n hook (spec does not require it; Low), minor optimisation opportunities, style preferences, documentation improvements, test assertions could be tighter

Present:

- **Critical** — [list verbatim, or "None"]
- **High** — [list verbatim, or "None"]
- **Medium** — [list verbatim, or "None"]
- **Low** — [list verbatim, or "None"]

### Options

**APPROVE** — Both Phase 6 tasks accepted as-is. Phase 6 passes.

Use when:
- No Critical or High findings exist
- cef-6-1's constant matches the YAML truth (5 handles, exact spelling)
- cef-6-2's partition is data-driven (no `config.type === 'tab'/'tabs'/'sections'` special-case)
- Both acceptance-criteria halves covered by browser scenarios (positive + negative)
- Scenario F used a cloned/stashed fixture, not a shipped one
- No new utility files for the partition

**REQUEST_CHANGES** — Issues need fixing. Review-fix runs to remediate.

Use when:
- A handle-accuracy issue in cef-6-1's constant (wrong spelling, wrong count)
- A tab/tabs/sections special-case branch was added and should be removed
- The partition landed at the wrong integration site and should be relocated
- A premature utility file was introduced and should be inlined
- Scenario F used a shipped fixture directly and needs to be rerun against a cloned path (fixture can be restored separately if it was corrupted)
- The adornment nested-tabs UX was not verified in browser evidence and a re-verification is needed

Note: "Fix all" means every severity. Medium findings about architectural discipline (implicit grouping, premature abstraction) are especially worth fixing because they set the pattern for future maintenance.

**BLOCK** — Critical issue forces a stop. cef-6-1 or cef-6-2 is marked `failed`.

Use when:
- A render regression breaks any field-type editor beyond the Phase 6 scope (e.g., a repeater or compound field stops rendering)
- Scenario F committed mutations to a shipped fixture that have already been committed upstream and cannot be cleanly reverted without a separate remediation
- The partition logic produced an incorrect partition (e.g., non-common handles routed to Options, or common handles remaining in Content) in a way that broke field editing

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optional rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1 and M2; skip L1")
- `BLOCK` — with explanation

---

## Decision 2: Lessons

Present the review's Lesson Alignment Findings + Lesson Catalogue Recommendations.

For Phase 6, the prescribed lessons to verify are `portal-container-radix` (applied to Radix Tabs usage) and `premature-abstraction` (applied to resisting a partition-utility file). The review should have assessed whether each lesson was applied with concrete evidence — either a documented verification step or a code path not taken because of the lesson.

Candidate new lesson: **"Implicit grouping beats explicit layout-type fencing"** — if the review surfaces that the generator resisted a tab/tabs/sections special-case and the architectural restraint is worth codifying. Weight discussion for existing lessons unlikely in this phase.

### Options

**APPROVE LESSON CHANGES** — All lesson catalogue changes the review recommended are accepted.

**APPROVE SOME** — Cherry-pick: accept specific recommendations, reject others.

**REJECT LESSON CHANGES** — No catalogue changes made. The prescribed lessons' evidence is accepted as-is even if thin.

### Response Format (Decision 2)

Reply with one of:
- `APPROVE LESSON CHANGES` — accept all
- `APPROVE SOME` — specify which (e.g., "add new lesson 'implicit-grouping-beats-explicit-fencing'; skip weight change on premature-abstraction")
- `REJECT LESSON CHANGES` — nothing changes in the lesson catalogue

---

## Decision 3: Template Catalogue

Present the review's Template Evolution Analysis section.

For Phase 6, the existing `templates/generator/react-component.md` covered this work shape without obvious gaps. The review may or may not propose changes. Common outcomes:

- "No catalogue change needed" — Phase 6 fit an existing template well; human can APPROVE TEMPLATE CHANGES with the empty set
- "Add a subsection to react-component.md" — a minor adaptation to cover partition-style render tasks (e.g., "consuming a predecessor's exported constant"); easy scope for review-fix
- "Propose a new template variant" — unlikely but possible if the review argues the pattern is distinct enough

### Options

**APPROVE TEMPLATE CHANGES** — Accept all proposed changes.

**APPROVE SOME** — Cherry-pick.

**REJECT TEMPLATE CHANGES** — No catalogue changes; existing templates stand.

**SPAWN STANDALONE TASK** — Scope the template update out of this review-fix and into a separate task. Use when the proposed change is larger than "tweak a paragraph" and deserves its own sweep.

### Response Format (Decision 3)

Reply with one of:
- `APPROVE TEMPLATE CHANGES` — accept all
- `APPROVE SOME` — specify which
- `REJECT TEMPLATE CHANGES` — nothing changes
- `SPAWN STANDALONE TASK` — specify the task shape

---

## Emitting the Handoff

After all three decisions are captured, write the human-decision handoff to `.claude/specs/config-editor-fixes/tasks/cef-6-review/handoffs/human-decision-result-{N}.md` (N = iteration).

Include:

- **Decision 1** — verdict (APPROVE / REQUEST_CHANGES / BLOCK) + scoping notes
- **Decision 2** — lesson decision + specifics
- **Decision 3** — template decision + specifics
- **Routing** — what the orchestrator should do next:
  - On APPROVE everything: skip `review-fix`, run `documentation` to close out the review task
  - On any REQUEST_CHANGES: pass the handoff to `review-fix` as dynamic context so the sub-agent honours the scoping rather than re-asking
  - On BLOCK: mark the appropriate task(s) as `failed` and do not advance
  - On SPAWN STANDALONE TASK: emit the task specification for the orchestrator to hand to `/create-next-task`
