# Phase 5 Human-Decision Script

This is the script the orchestrator reads when it runs the human-decision step of the Phase 5 review pipeline in the main conversation thread (not a subagent). The decision step has three sequential decision gates corresponding to the three sections of the review report: Code Findings (Section 1), Lesson Recommendations (Section 2), and Template Catalogue Recommendations (Section 3).

## Inputs

The orchestrator reads `handoffs/review-result-{iteration}.md` (the Phase 5 reviewer's report). The orchestrator presents each decision gate to the human in sequence, fills in the report's findings under each gate's placeholder, and records the human's decision verbatim in `handoffs/human-decision-result.md`.

## Working directory

`/data/projects/wp-component-editor/`

## Decision Gate Structure

Present each gate to the human as a separate prompt. Wait for the human's response before proceeding to the next gate.

---

## Decision 1: Code Findings

Present:

```
The Phase 5 reviewer's Section 1 findings:

[List each finding in severity order: Critical, High, Medium, Low.
Each finding's heading, file:line citation, and one-paragraph description.
Use the C1/H1/M1/L1 prefix-and-number scheme from the report.]

How would you like to proceed on the code findings?

- APPROVE — All findings are acceptable; Phase 5 ships as-is. Proceed to Decision 2.
- REQUEST_CHANGES — Specific findings must be addressed via review-fix. Name which findings (by ID) should be fixed.
- BLOCK — A finding is severe enough to halt Phase 5; the implementation tasks need to be re-done or significantly reworked. Name the blocking finding and the rationale.
```

### BLOCK criteria (Phase 5 specific)

The BLOCK verdict is reserved for findings whose remediation requires more than a review-fix scope:

- **A real Phase 5 sweep miss** — a deleted SKILL name (`discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging`) surviving in a file outside `.frameworks/discovery/routes.md` AFTER df2-5-3 has landed. This is Critical because the four directories are gone permanently and the dangling reference becomes a permanent surface in the surviving routes.
- **An out-of-scope edit that touches the existing session artefacts** under `.context/discovery/subjects/` — historical record was modified.
- **A structural break in `routes.md`** — sections collapsed, route-link bullets miscounted, or the H2 hierarchy damaged.
- **A consumer-side reference to a deleted SKILL name surviving in a surviving SKILL file** — would re-introduce the v1 four-SKILL pattern by reference even though the deletion landed.

### REQUEST_CHANGES criteria

REQUEST_CHANGES is appropriate for findings whose remediation fits within a single review-fix iteration:

- **Init SKILL count-arithmetic drift** — Step 2 directory count, Step 3 prose count, Step 4b table row count, Step 5 success report count don't all agree on the new shape (7 directories, 8 inline files, 3 copy operations, 4 category guidance files).
- **Trigger-phrase coverage gap** in the discovery orchestrator's H3 entry — fewer than 3 category-themed words OR fewer than 3 framework-id aliases present.
- **Missing positional-args note** in the discovery-framework H3 entry — the `{subject-id} {framework-id}` argument shape is absent.
- **Awkward Status paragraph rewrite** — the v2 framing reads disconnected from the surviving sections.
- **Incomplete A6 Assumption Validation Log advancement** — row still "Pending" or verdict recorded without grounded evidence.

Pure scope-containment findings without remediation steps (e.g., "Phase 5 should have re-authored the four category SKILLs") fall under BLOCK or "explicit human decision to defer" — the four directories' deletion is the deliberate scope decision.

---

## Decision 2: Lesson Recommendations

Present:

```
The Phase 5 reviewer's Section 2 recommendations:

[List the reviewer's lesson recommendations from Section 2.
Each recommendation: lesson id, proposed change (new / sharpening / deprecation), rationale.]

How would you like to proceed on the lesson recommendations?

- APPROVE all — All recommendations land as proposed.
- APPROVE some — Name which recommendations to land; the rest are dropped.
- MODIFY — Name which recommendations to land with what modifications.
- SKIP all — No lesson changes from Phase 5.
```

### Default expectation

The default expected outcome for Decision 2 is "no new lessons recommended" or "skip all" — Phase 5's tasks each carried lessons or empty arrays appropriate to their type:

- df2-5-1: empty `lessons` array; Verbatim-Anchor Pattern is template-level discipline (skill-implementation.md), not a lesson.
- df2-5-2: `[refactors-replace]` — the prescribed lesson; the Deletion-List-as-Authorisation-Contract framing was the application.
- df2-5-3: empty `lessons` array; same template-level discipline as df2-5-1.

No novel pattern surfaced from Phase 5's work that would warrant a new lesson. If the reviewer recommends one, decide based on whether the pattern repeats across phases or remains Phase 5-specific.

---

## Decision 3: Template Catalogue Recommendations

Present:

```
The Phase 5 reviewer's Section 3 recommendations:

[List the reviewer's template catalogue recommendations from Section 3.
Each recommendation: template path, proposed change (addition / modification / selection-guidance update), rationale.]

How would you like to proceed on the template catalogue recommendations?

- APPROVE all — All recommendations land as proposed.
- APPROVE some — Name which to land; the rest are dropped.
- MODIFY — Name which to land with what modifications.
- SKIP all — No template catalogue changes from Phase 5.
```

### Default expectation

The default expected outcome for Decision 3 is "no specific recommendations" or "skip all" — the templates Phase 5 used (`skill-implementation.md`, `refactor.md`, `prompt-markdown-only.md`, `phase-review.md`) are all codified at the catalogue level. The default-skip Phase Po rationale recurrence (now at 12 consecutive applications including Phase 5's three tasks) may warrant a tighter codification note in `prompt-markdown-only.md`, but this is informational rather than mandatory.

---

## Routing

After all three decisions are recorded, the orchestrator routes:

- **All three APPROVE / SKIP** → review pipeline proceeds to documentation step. Documentation advances `current_phase` 5 → 6 and `next_task` → `df2-6-1`.
- **Decision 1 = REQUEST_CHANGES** → review pipeline runs review-fix step against the named findings. Documentation step runs after review-fix lands. On successful review-fix landing, current_phase advances; on review-fix failure (e.g., the fix introduces a new finding), the orchestrator surfaces this and holds at Phase 5.
- **Decision 1 = BLOCK** → review-fix does NOT run. The implementation tasks need to be re-done or significantly reworked. The orchestrator records the BLOCK verdict and surfaces for human direction; current_phase stays at 5.

The Decision 2 and Decision 3 outcomes feed into the lessons-index and templates-catalogue edits respectively; those land as part of the documentation step's commit (or as a separate commit if the documentation step author judges them separable).

---

## What You Do NOT Do

This is a main-thread orchestration script. The orchestrator does not modify code, does not run validations, does not spawn subagents. It reads the reviewer's report, presents the three gates to the human, and routes based on the human's decisions.
