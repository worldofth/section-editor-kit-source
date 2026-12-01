# Human Decision — Phase 7 review (Cross-posting)

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. Read the review report at `.context/praxis/specs/content-generation/reviews/phase-7-review.md` and present its three sections across three sequential decision points. Fill the placeholders below from the report. Complete all three before the pipeline proceeds. This is an in-pipeline human-decision gate — pause here and wait for the human's typed verdicts.

---

## Decision 1: Code Findings

Present the review report's Section 1 findings, grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

### Options

**APPROVE** — no code issues need fixing; the pipeline skips the review-fix step and proceeds to documentation. Use when findings are minor and can be deferred.

**REQUEST_CHANGES** — issues need fixing now; the pipeline runs review-fix. Use when High-severity findings exist, when the manual-assist boundary is softened (an optional-post affordance, a scheduling hook), when the manifest is drifted into the marketing tree or confused with log-emit, when the template lists an off-calendar surface (docs, in-product, email) as a placement target, when the runtime-reread instruction for the live channel lanes is missing, when the template normalises or writes the derivative files' underscored fields, or when the review flagged a catalogue-registration edit worth landing now. "Fix all" means every severity including Low — do not skip Lows unless the human explicitly scopes which severities to address.

**BLOCK** — a critical issue must be resolved immediately; mark cg-7-1 `status: failed` in `tasks/index.yaml`. Use for problems that undermine the spec's goals — most acutely, a cross-posting template that authors a write into `.context/marketing/` (breaking log-emit's single-writer boundary) or an automated posting path to an external platform, which would break the manual-assist scope the phase exists to hold.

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

Note for this phase: cg-7-1 prescribed no lessons by design (a small single-deliverable manifest template with no matching risk pattern). Section 2 is therefore likely to record "no lessons prescribed" with the assessment of whether that was the right call. If the review recommends promoting one of the two light disciplines the generator embedded (the runtime re-read of the live editorial-calendar lanes, or the channel-name consistency check) into a first-class lesson because it has crossed from a one-off default into a repeatable pattern, that is a legitimate Section 2 recommendation to weigh here.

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

Note for this phase: cg-7-1 was scoped to register `cross-posting.md` in `composition-diagram.md` inline (a `## Generator Templates` H3 subsection + a `## Template Reference` list line — the generator-template shape, not the review-template prose shape), so a clean Phase 7 should carry NO outstanding Section 3 registration recommendation for it. If Section 3 nonetheless recommends adding or correcting that registration, it means the inline registration was missed or malformed and review-fix must land it — a template with no catalogue entry is unselectable by create-next-tasks.

Also note the AVL disposition: the review's Appendix B assesses that Phase 7 bears on none of A1–A5 directly and closes no AVL row (A1/A2/A4 stay Confirmed; A3/A5 stay Pending). Because this is the last phase review before the full-spec review, A3 and A5 reaching terminal status by spec close is the full-spec review's (`cg-review-full`) concern, not this phase's. Surface that here so you can confirm or override it; it does not require review-fix (it is an assumption-log disposition the documentation step records).

---

## After all three decisions

Record the three verdicts to the human-decision handoff so review-fix and documentation can read them. The review-fix step runs whenever there is anything for it to apply — that is, whenever **Decision 1 is REQUEST_CHANGES or BLOCK, OR any Decision 2 / Decision 3 item is Approve or Modify**. It is skipped only when Decision 1 is APPROVE AND every Decision 2 / Decision 3 item is Skip (or there are none). The orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → review-fix performs code remediation for the approved findings (pass this handoff to review-fix so its scope is already decided; review-fix must honour the recorded decision rather than re-asking).
- **Any Decision 2 / Decision 3 Approve or Modify** → review-fix applies the lesson-index and template-catalogue edits inline. These edits are applied **even when Decision 1 is APPROVE and no code fixes run** — they are metadata/prompt edits, not code changes, and they must not be dropped. For this phase specifically, any approved `composition-diagram.md` registration edit (a missed/malformed `cross-posting.md` generator-template entry) is such an edit: if the reviewer approves the code (Decision 1 APPROVE) but approves a Section 3 registration recommendation, review-fix still runs to land it, or the affected template is left unselectable by create-next-tasks.
- **Decision 1 APPROVE and all Decision 2 / Decision 3 items Skip (or none)** → skip review-fix entirely; proceed to documentation.

"Fix all" in any decision means every item in that category, regardless of severity or scope.
