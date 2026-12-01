# Human Decision — ffr-9-review (Phase 9)

This step pauses the pipeline for human review. The orchestrator reads the Phase 9 review report and presents its findings across three sequential decision gates. Complete all three before proceeding. This adapts `.context/praxis/templates/review/human-decision.md`; the three-gate structure is intact.

Phase 9 is a documentation/reconciliation phase (two diagram/spec-prose tasks, ffr-9-1 and ffr-9-2). Most findings, if any, will be Medium/Low reconciliation nits (a stale token left in a diagram or spec, a Closure Disposition acceptance-walk gap, a not-yet-flipped coordination note) rather than Critical/High code defects.

---

## Decision 1: Code Findings

Present the review report's findings grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

### Options

**APPROVE** — no findings need fixing now; the pipeline continues past review-fix. Use when the diagrams parse and read as the shipped shape, both specs are reconciled, the Closure Disposition is present and substantive, and any remaining findings are minor.

**REQUEST_CHANGES** — findings need fixing; the pipeline routes to review-fix. Use for a diagram that fails to parse or still shows a retired node, a surviving stale-model count in a governing spec, a Closure Disposition missing the reopen/reconciliation arc, or an un-flipped coordination note. "Fix all" means every severity — do not skip Lows unless you explicitly scope which to address.

**BLOCK** — a Phase-9 block is unlikely (no runtime/security surface). Reserve for a structural failure that undermines closure — e.g. the `active→completed` migration was performed prematurely, or the Data Models eight-key parity block was altered. Marks the most relevant task `status: failed`.

Reply `APPROVE` (optionally with rationale), `REQUEST_CHANGES: <which findings>`, or `BLOCK: <what must be resolved>`.

---

## Decision 2: Lessons

Present the review's Section 2 lesson recommendations, or "None". For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

Note for context: ffr-9-2 applied `spec-trajectory-decisions-in-spec-durable-records` (weight 3) and `cross-source-schema-parity` (weight 5); if the review recommends a weight adjustment or a sharpening based on this phase's application, decide it here.

---

## Decision 3: Template Catalogue

Present the review's Section 3 template-catalogue recommendations, or "None". For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

Note for context: ffr-9-1 surfaced a genuine catalogue gap — the advisory template `praxis-reference-or-template-authoring.md` disclaims Mermaid deliverables and there is no dedicated diagram-authoring generator template, so the mermaid-parse discipline had to be grafted from `general.md`. If the review recommends a new `generator/diagram-authoring.md` template (or a selection-guidance note pointing diagram tasks at the mermaid self-check), decide it here.

---

## After all three decisions

The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK → review-fix for code; Decision 2/3 Approve/Modify → review-fix applies lesson/catalogue edits. All three feed a single review-fix step. If review-fix touches either diagram, it must re-run the mermaid-cli parse before completing.
