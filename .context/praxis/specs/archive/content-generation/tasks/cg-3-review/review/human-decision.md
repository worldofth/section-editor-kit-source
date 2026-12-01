# Human Decision — Phase 3 review (draft-de-AI loop)

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. Read the review report at `.context/praxis/specs/content-generation/reviews/phase-3-review.md` and present its three sections across three sequential decision points. Fill the placeholders below from the report. Complete all three before the pipeline proceeds. This is an in-pipeline human-decision gate — pause here and wait for the human's typed verdicts.

---

## Decision 1: Code Findings

Present the review report's Section 1 findings, grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

### Options

**APPROVE** — no code issues need fixing; the pipeline skips the review-fix step and proceeds to documentation. Use when findings are minor and can be deferred.

**REQUEST_CHANGES** — issues need fixing now; the pipeline runs review-fix. Use when High-severity findings exist, when a structural contract of the draft-de-AI loop is broken (e.g. the read-only reviewer framed as convention rather than construction, or the rationale trail leaking into the reviewer bundle), or when the review flagged a catalogue-registration or spec/assumption-log edit worth landing now. "Fix all" means every severity including Low — do not skip Lows unless the human explicitly scopes which severities to address.

**BLOCK** — a critical issue must be resolved immediately; mark the most relevant task `status: failed` in `tasks/index.yaml`. Use for architectural problems that undermine the spec's goals (e.g. the reviewer authored so it CAN edit the draft, which would destroy the "review never edits the draft" guarantee the whole design rests on; or the draft loop authored to mutate the immutable angle).

### Response format
- `APPROVE` — optionally with rationale
- `REQUEST_CHANGES` — optionally scoping which findings (e.g., "REQUEST_CHANGES: fix H1 and all mediums")
- `BLOCK` — with a brief explanation

---

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations:

- [list each recommendation, or "None"]

For each, respond `Approve` / `Modify (specify)` / `Skip`. If there are none, respond `No lesson recommendations — proceeding.`

Response format:
```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

---

## Decision 3: Template Catalogue

Present the review report's Section 3 template-catalogue recommendations:

- [list each recommendation, or "None"]

For each, respond `Approve` / `Modify (specify)` / `Skip`. If there are none, respond `No template recommendations — proceeding.`

Response format:
```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

Note for this phase: cg-3-2 was scoped to register `draft-de-ai.md` in `composition-diagram.md` inline, so a clean Phase 3 should carry NO outstanding Section 3 registration recommendation for it. If Section 3 nonetheless recommends adding or correcting that registration, it means the inline registration was missed or malformed and review-fix must land it. A Section 3 recommendation to finally land cg-2-1's still-deferred `translate-to-angle.md` registration (carry-forward debt from Phase 2) may also appear here.

---

## After all three decisions

Record the three verdicts to the human-decision handoff so review-fix and documentation can read them. The review-fix step runs whenever there is anything for it to apply — that is, whenever **Decision 1 is REQUEST_CHANGES or BLOCK, OR any Decision 2 / Decision 3 item is Approve or Modify**. It is skipped only when Decision 1 is APPROVE AND every Decision 2 / Decision 3 item is Skip (or there are none). The orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → review-fix performs code remediation for the approved findings (pass this handoff to review-fix so its scope is already decided; review-fix must honour the recorded decision rather than re-asking).
- **Any Decision 2 / Decision 3 Approve or Modify** → review-fix applies the lesson-index and template-catalogue edits inline. These edits are applied **even when Decision 1 is APPROVE and no code fixes run** — they are metadata/prompt edits, not code changes, and they must not be dropped. For this phase specifically, any approved `composition-diagram.md` registration edit (a missed/malformed `draft-de-ai.md` entry, or the deferred `translate-to-angle.md` entry) is such an edit: if the reviewer approves the code (Decision 1 APPROVE) but approves a Section 3 registration recommendation, review-fix still runs to land it, or the affected template is left unselectable by create-next-tasks.
- **Decision 1 APPROVE and all Decision 2 / Decision 3 items Skip (or none)** → skip review-fix entirely; proceed to documentation.

"Fix all" in any decision means every item in that category, regardless of severity or scope.
