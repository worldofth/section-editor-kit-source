# Human Decision: cef-2-review (Phase 2)

This is NOT a subagent step. The orchestrator runs this script in the main conversation thread, reading the Phase 2 review report and presenting it to the human across three sequential decision gates. All three decisions feed into a single review-fix step.

This prompt adapts [.claude/templates/review/human-decision.md](.claude/templates/review/human-decision.md) verbatim — the three-gate structure (code findings, lessons, template catalogue) stays intact. Phase 2 is a small fixture-extension phase with no unusual decisions; the orchestrator fills in the placeholders below from `.claude/specs/config-editor-fixes/reviews/phase-2-review.md` at run time.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Findings from the review report:**

- **Critical** — [list critical findings from Section 1, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. Skip the review-fix step, go to documentation.

Use when no critical or high-severity findings exist, the showcase contains all three planned additions in correct shape, the dev mirror was untouched, and the overall quality meets your standards. Phase 2 is small enough that a clean APPROVE is the expected outcome.

**REQUEST_CHANGES** — Issues need fixing. Proceed to review-fix.

Use when high-severity findings exist that should be addressed now (e.g., the dev mirror was modified, the children block uses handle strings instead of inline section objects, a planned addition is missing), pattern inconsistencies need correction before Phase 3 audits the round-trip, or scope creep landed (transformer or field-type YAML edits that should not have shipped in this phase).

Note: "Fix all" in this spec means every severity level including Low. The `review-fix-all-scope` lesson is load-bearing here — do not skip low-severity findings unless you explicitly scope the fixes.

**BLOCK** — Critical issues must be resolved before the phase can close. Mark `cef-2-1` as `status: failed` in the tasks index.

Use when the dev mirror was modified despite the explicit project policy (signals a process failure that needs investigation, not just a fix), when the showcase additions are structurally invalid in a way `lint-config` did not catch (signals lint/schema drift), or when Phase 3 cannot proceed because the showcase is now in a worse state than it started.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1 and all mediums")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments, summary rewrites, deprecations, or merges.

**Recommendations from the review report:**

- [list each recommendation from Section 2, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

cef-2-1 had no prescribed lessons, so Decision 2 will most often be a no-op.

**Candidate lessons (approve only with real evidence, not hypothetical):**

- **Out-of-scope-mirror trap** — when two fixtures share a name, generators may default to mirroring edits. Approve only if the trap actually fired and was caught during Phase 2 execution.
- **Validation-array drift after policy change** — when a project-wide policy deprecates a fixture path, every task whose validations reference the dead path needs updating. Approve only if the situation is likely to recur within this spec or the next.

Skip candidate lessons the review proposes purely on theoretical grounds. The lessons system gains its value from real, repeated incidents — over-collecting noise dilutes the index.

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new patterns, modifications to existing patterns, or deprecations.

**Recommendations from the review report:**

- [list each recommendation from Section 3, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

A plausible template-catalogue note from Phase 2 is whether `evaluator/prompt.md` should grow a documented "scope-containment hard gate" pattern when the task touches a fixture with a sibling mirror. If recurring across phases, a small catalogue entry may be warranted; otherwise the per-task adaptation already in cef-2-1's evaluator prompt is sufficient.

---

## After All Three Decisions

Once the human has responded to all three gates, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers the review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope, per `review-fix-all-scope`.

Write the consolidated decisions to `handoffs/human-decision-result.md` so the review-fix step and the documentation step both see the same scoping record.
