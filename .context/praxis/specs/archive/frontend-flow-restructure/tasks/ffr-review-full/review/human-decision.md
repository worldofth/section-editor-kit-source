# Human Decision — ffr-review-full (Full-Spec Review)

This step pauses the pipeline for human review. The orchestrator reads the full-spec review report (`.context/praxis/specs/frontend-flow-restructure/reviews/full-spec-review.md`) and presents its findings across three sequential decision gates. Complete all three before proceeding. This adapts `.context/praxis/templates/review/human-decision.md`; the three-gate structure is intact.

This is the terminal review gate for the spec. On APPROVE (or successful REQUEST_CHANGES remediation), the pipeline advances to `ffr-final`, which performs the `active.yaml → completed.yaml` migration and closes the spec. This review does NOT itself close the spec.

Most findings, if any, will be closure-time reconciliation nits (a stale token, an AVL citation gap, a coordination note) rather than Critical/High code defects — Phases 1–9 each passed their own phase review. The genuinely load-bearing checks are the four appendices: the full-gate run at HEAD (A), the six-source pin-schema parity re-grep (B), the Astro determinism evidence (C), and the diagram/closure-boundary sweep (D).

---

## Decision 1: Code Findings

Present the review report's findings grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

### Options

**APPROVE** — no findings need fixing now; the pipeline continues past review-fix to `ffr-final`. Use when the full gate is green at HEAD, the six-source parity re-grep is clean, the diagrams parse and read as the shipped shape, the Closure Disposition is present and substantive, the spec is still correctly in `active.yaml`, and any remaining findings are minor and deferrable.

**REQUEST_CHANGES** — findings need fixing; the pipeline routes to review-fix, then re-review, then `ffr-final`. Use for a gate failure at HEAD that traces to spec work, a surviving six-source parity drift, a diagram that fails to parse or shows a retired node, a Closure Disposition missing the reopen/reconciliation arc, or an un-flipped coordination note. "Fix all" means every severity — do not skip Lows unless you explicitly scope which to address.

**BLOCK** — reserve for a fundamental problem that undermines the spec's goals: the six-source pin-schema parity is actually broken (the join key diverges across sources), a mechanical gate fails at HEAD because of spec work and cannot be quickly remediated, or the `active → completed` migration was somehow performed prematurely. Marks the most relevant task `status: failed`.

Reply `APPROVE` (optionally with rationale), `REQUEST_CHANGES: <which findings>`, or `BLOCK: <what must be resolved>`.

### Live-Regression Closure Verification — N/A for this spec

The base human-decision template carries a "Closure-Phase Sidebar: Live-Regression Closure Verification" that applies only when the spec under review contains live-site reproduction work — tasks whose acceptance criterion was "validate against named live-site post(s) with DO-NOT-REVERT markers" and whose browser gate was `agent-browser` against a live docker site.

**That condition is not met here.** This spec's browser validations (Phases 1, 2, 5, 6) were `agent-browser` road-tests against the **localhost Astro playground** (`design:build` + `design:preview`) using throwaway subject trees that were cleaned up at end of task — not live-site named posts with DO-NOT-REVERT markers. There is therefore no deferred live-verification to resolve at this gate. Record this N/A disposition explicitly in the Decision 1 rationale (e.g., "Decision 1 APPROVE — live-regression sidebar N/A: this spec's browser gate was agent-browser against the localhost Astro playground with throwaway trees, not live-site posts") so the audit trail is closed rather than silently skipped. If you want independent runtime confirmation, Appendix C's optional live re-capture (a build + byte-identical `agent-browser` screenshot) is the closest analogue and can be run here.

---

## Decision 2: Lessons

Present the review's Section 2 lesson recommendations, or "None". For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

Note for context: this spec prescribed and applied a broad lesson set across nine phases — notably `cross-source-schema-parity` (weight 5, applied at Phases 3/6/9), `spec-trajectory-decisions-in-spec-durable-records` (weight 3, Phase 9), `conversational-skill-validation-discipline` (Phases 5/6), `bundle-rebuild-precondition-for-typescript-regressions` (Phase 1), and `handoff-runtime-read`. If the full-spec view surfaces a weight adjustment or a new cross-phase lesson (e.g., an Astro-substrate-migration pattern, or the recurring pre-Phase-7 ad-hoc-altitude-directory shape), decide it here.

---

## Decision 3: Template Catalogue

Present the review's Section 3 template-catalogue recommendations, or "None". For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

Note for context: the ffr-9-review review-fix already authored `generator/diagram-authoring.md` and registered it in `composition-diagram.md` (closing the diagram-authoring catalogue gap surfaced at Phase 9). If the full-spec view surfaces a further catalogue gap — for example a `generator/praxis-route-update.md` sharpening for the recurring substrate-change frontmatter-override pattern seen across Phases 5/6/7, or a cross-source-schema-parity briefing refinement from the six-source audit — decide it here.

---

## After all three decisions

The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK → review-fix for code; Decision 2/3 Approve/Modify → review-fix applies lesson/catalogue edits. All three feed a single review-fix step. A review-fix that touches source or scripts must re-run the affected gate; one that touches a diagram must re-run the mermaid-cli parse; it must NOT perform the `active → completed` migration (that is `ffr-final`'s job). On a clean APPROVE (or after successful remediation and re-review), the next task is `ffr-final`.
