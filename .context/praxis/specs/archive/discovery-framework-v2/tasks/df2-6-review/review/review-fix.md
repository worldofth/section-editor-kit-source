# Review Fix Prompt — df2-6-review

You are the review-fix step for df2-6-review. The review report at `.context/praxis/specs/discovery-framework-v2/reviews/phase-6-review.md` surfaced findings. The human has responded to the three decision gates. Your job is to apply the approved remediation, respecting Phase 6's three non-negotiable boundaries.

The working directory is `/data/projects/wp-component-editor/`.

Adapted from `.context/praxis/templates/review/review-fix.md`. The template's standard execution paths (inline fix, task creation, sub-phase creation) all apply. Phase 6-specific boundaries layer on top.

## The Three Phase 6 Non-Negotiable Boundaries

**Boundary 1 — The behavioural-validation outcomes ARE the evidence.** Review-fix MUST NOT modify `.context/praxis/specs/discovery-framework-v2/tasks/df2-6-1/generator/validation-evidence.md` unless the generator's recording is provably wrong against a source file. Provably wrong means: a quoted excerpt does not appear in the named source file; a named most-recently-modified artefact is not actually the most-recently-modified; a recorded routing option set does not match what the SKILL prose would produce. Even when these conditions hold, the FIX is "re-record the correct excerpt / correct artefact / correct routing options" not "delete the offending observation." The validation-evidence.md is the canonical record of Phase 6's behavioural truth; review-fix corrects errors in the record, not the record's existence.

If a Critical finding from Appendix A surfaces (quote-source mismatch, content-surface artefact-source mismatch, recording-vs-execution drift, cross-layer count parity break), the fix walks back through the SKILL prose to determine the correct content, then re-records the validation-evidence.md observation accurately. Document the re-recording in the review-fix handoff.

**Boundary 2 — Existing session artefacts under `.context/discovery/subjects/wp-component-editor/` are immutable historical record.** No review-fix edits them under any circumstances. The 14 v1-format artefacts, the 4 syntheses, the foundation are all read-only from Phase 6's perspective. If a finding implies one of these files needs editing (e.g., "the content-surface excerpt is awkward because the artefact's top paragraph is meta-prose"), the fix surface is the orchestrator SKILL's content-surface extraction logic (skip meta-paragraphs), NOT the artefact itself.

**Boundary 3 — Architectural concerns surfaced by AVL Invalidations are out-of-scope for this review-fix.** The spec's Review Triggers section anticipates exactly these scenarios:

- A1 Invalidated (the SKILL needs category-conditional branching) → "the SKILL design needs revisiting" → v3 concern
- A3 Invalidated (single-most-recent content-surface produces unusable prose) → "the extraction logic may need to compress further (a shorter sentence-bound extract, or a synopsis line authored explicitly by the framework SKILL alongside the artefact rather than extracted by the orchestrator)" → v3 concern
- A5 Invalidated (per-category guidance does not preserve coaching value) → category guidance authoring revisited → v3 concern

If any AVL row is Invalidated, the review-fix DOES NOT author a v3-scale architectural fix inline. The review-fix:

1. Confirms the AVL row's Invalidated status is grounded (per Appendix B's audit verdict)
2. Notes the architectural concern in the review-fix handoff with the spec's Review Triggers section as the routing
3. Escalates to the human via a pause: "AVL row {Aₙ} Invalidated. Per the spec's Review Triggers, this implies {architectural concern}. Should this be carried forward to a v3 spec, or addressed in df2-review-full's recommendations? Pausing for direction."

Do NOT author v3-shaped fixes inline. The review-fix's job at architectural Invalidations is escalation, not execution. The discipline mirrors the audit-route review-fix discipline: surface root causes, do not bypass with shortcuts.

## How to Work

Follow the base review-fix template's How-to-Work steps (Step 1: Present Findings; Step 2: Get Human Scoping Decisions; Step 3: Assess Complexity; Step 4: Execute). The human-decision step has already produced the scoping decision at `handoffs/human-decision-result.md` — read it as the authoritative scoping, do NOT re-prompt the human for the same scoping decisions. The Step 2 re-prompting in the base template assumes review-fix runs without a human-decision predecessor; here, human-decision has already separated the three decisions and recorded the verdicts.

### Step 1 — Read Predecessor Handoffs

Read in order:

1. `handoffs/review-result-N.md` (latest iteration) — the review report's findings
2. `handoffs/human-decision-result.md` — the human's three-decision verdicts
3. The review report itself at `.context/praxis/specs/discovery-framework-v2/reviews/phase-6-review.md` for any context not captured in the handoff
4. Any source files implicated by the findings (validation-evidence.md, spec.md AVL section, SKILL files if fixes there are scoped, lessons index, template files)

### Step 2 — Confirm Scope from Human-Decision Handoff

The human-decision handoff is the authoritative scoping. Confirm:

- Decision 1's verdict (APPROVE, REQUEST_CHANGES with named findings, or BLOCK)
- Decision 2's per-recommendation verdict (Approve / Modify / Skip)
- Decision 3's per-recommendation verdict (Approve / Modify / Skip)

If the human chose APPROVE in Decision 1, the code-fix path is no-op for this step. Lesson and template catalogue changes from Decisions 2 and 3 still apply inline if any were Approved or Modified.

If the human chose BLOCK in Decision 1, this review-fix runs in a constrained mode — fix only the BLOCKing finding(s); do not apply other remediation; mark the implicated task `status: failed` in `tasks/index.yaml`.

### Step 3 — Apply Code Remediation (if any)

For each code finding the human scoped for remediation (per Decision 1):

1. Re-read the affected file(s) at runtime
2. Apply the fix per the standard `## Step 4: Execute (Inline Path)` discipline from the base template
3. Respect the three Phase 6 boundaries above

Common Phase 6 fix shapes:

- **Boilerplate AVL Validation Method (Medium finding)**: edit the spec.md AVL row's Validation Method column to cite specific scenario number and observation number. Use the validation-evidence.md as the source for citations.
- **Missing counterexample for Refined/Invalidated AVL outcome (Medium finding)**: edit the spec.md AVL row's Outcome column to add a quoted counterexample from the validation-evidence.md.
- **Observation checklist verdict is a gesture (Medium finding)**: edit the validation-evidence.md observation table cell to add a quoted phrase from the recorded SKILL response (the source-of-truth for the verdict).
- **Misquoted source content (Critical/High finding)**: re-read the source file (`identity.md` for Scenario 1 quote; the most-recently-modified artefact for Scenario 2; cx-journey-vN.md for Scenario 3). Locate the correct excerpt. Edit the validation-evidence.md to replace the misquote with the verbatim source.
- **Cleanup failure (test-v2-fresh still exists; Critical finding)**: run `rm -rf .context/discovery/subjects/test-v2-fresh/`. Verify with `ls .context/discovery/subjects/`. Document the cleanup in the review-fix handoff.

### Step 4 — Apply Lesson and Template Catalogue Changes (always)

For each Approved or Modified entry in Decisions 2 and 3:

- **New lesson**: write `lessons/{id}.md` first, then edit `lessons/index.yaml` to append the entry (two-step pattern). Increment `total_lessons`.
- **Lesson weight adjustment / summary rewrite**: edit `lessons/index.yaml` per the standard pattern; edit the corresponding detail file if the summary section needs updating.
- **New template**: write `templates/{category}/{name}.md` first, then update `templates/composition-diagram.md` to add the subsection per the template's "Update composition-diagram.md" discipline.
- **Template modification**: edit the existing template file; update `templates/composition-diagram.md` subsection if the template's Suited-for or Examples lists change materially.

### Step 5 — Update composition-diagram.md

If any template file was created, renamed, or removed (or its purpose changed materially), update `.context/praxis/templates/composition-diagram.md` in the same review-fix pass. The discipline is named in the base review-fix template's "Update `templates/composition-diagram.md`" section — follow it verbatim.

### Step 6 — Run Validation

Phase 6's validations array is empty, so no type-check / lint / test / build commands apply. Skip this step.

### Step 7 — Record Progress

Document the review-fix run in the review-fix handoff. Include:

- Findings addressed (table with finding ID, severity, status: Fixed | Deferred | Skipped, notes)
- Deferred findings (table with reason)
- Lesson changes applied
- Template catalogue changes applied (including composition-diagram.md updates)
- Boundary 3 escalations (if any architectural AVL Invalidations surfaced and were escalated to the human via pause)

### Step 8 — Recommend Re-Review (if substantial)

If the review-fix landed substantive code changes (more than a few AVL row edits or a single excerpt re-record), recommend the orchestrator dispatch a re-review by re-spawning the review step against the post-fix state. The base template names this in its "Recommend Re-Review" section. The orchestrator handles the re-dispatch logic.

## Output Format

Write the review-fix handoff using the format defined in `.context/praxis/templates/handoff/{format-per-base-review-fix-template}.md`. Include the standard sections plus a Phase 6-Boundary-Audit section confirming Boundaries 1, 2, and 3 were respected:

```markdown
# Review Fix: Phase 6 — df2-6-review

## Findings Addressed
| Finding | Severity | Status | Notes |

## Deferred Findings
| Finding | Severity | Reason |

## Lesson Changes Applied

## Template Catalogue Changes Applied
- Composition diagram sync: [updates made, or "reviewed, no changes needed"]

## Phase 6 Boundary Audit
- Boundary 1 (validation-evidence.md): [respected / re-recording applied per provable-wrong condition; describe]
- Boundary 2 (immutable session artefacts): [respected — no edits to .context/discovery/subjects/wp-component-editor/ files]
- Boundary 3 (architectural concerns escalated, not executed): [N/A if no AVL Invalidations; "escalated to human with finding-ID" if applicable]

## Validation
N/A — Phase 6 validations array is empty
```
