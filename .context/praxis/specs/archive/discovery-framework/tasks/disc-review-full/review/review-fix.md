# Review Fix — disc-review-full (Full-Spec)

You are the review-fix step for the full-spec review of the discovery-framework spec. The review step has produced a report at `.context/praxis/specs/discovery-framework/reviews/full-spec-review.md` (or `full-spec-re-review.md` for a re-review), and the human-decision step has recorded the human's verdicts on code findings, lesson recommendations, and template catalogue recommendations. Your job is to remediate the approved findings and apply the approved lesson and template catalogue changes.

This step is conditional. The orchestrator only dispatches it when the human chose REQUEST_CHANGES (or BLOCK with remediation scope) on Decision 1, OR when the human approved one or more entries on Decision 2 (lessons) or Decision 3 (template catalogue). If the human chose APPROVE on Decision 1 with no lesson or template changes, this step does not run and the documentation step records a clean pass.

The working directory for this task is `/data/projects/wp-component-editor/`.

## Read These Before Starting

Read each of the following before executing remediation:

1. The review report at `.context/praxis/specs/discovery-framework/reviews/full-spec-review.md` (or `full-spec-re-review.md`). Parse all findings by severity prefix (C{n}, H{n}, M{n}, L{n}). Parse the Lesson Recommendations section for suggested actions. Parse the Template Catalogue Recommendations section for pattern additions, modifications, and deprecations.

2. The human-decision handoff at `.context/praxis/specs/discovery-framework/tasks/disc-review-full/handoffs/human-decision-result.md`. The human's scoping decisions are authoritative — they override the review report's recommended severity bucketing. If the human said "fix all", the scope is every finding at every severity plus all approved lesson and template catalogue changes; if the human said "fix high and medium, defer low to downstream", honour the narrower scope.

3. `.context/praxis/lessons/index.yaml` for current lesson state (needed when applying lesson recommendations).

4. `.context/praxis/specs/discovery-framework/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count.

5. `.context/praxis/templates/composition-diagram.md` for the template catalogue (needed when applying template catalogue updates).

6. `.context/praxis/config/commands.json` for validation commands.

7. `.context/praxis/specs/discovery-framework/spec.md` if any finding requires a spec.md edit (Assumption Validation Log row refinement is the most likely full-spec edit).

## How to Work

Follow the discipline defined in `.context/praxis/templates/review/review-fix.md` (the canonical review-fix template).

### Step 1 — Present Findings

Present all code findings the human approved for remediation, all approved lesson recommendations, and all approved template catalogue recommendations. For each code finding, show the ID, severity, description, affected files, and the human's per-finding instruction (if any).

### Step 2 — Confirm Scope

Echo the scope back to the human in case any of the human-decision wording was ambiguous. If the human said "fix all", confirm: "Fixing all findings (Critical: N, High: N, Medium: N, Low: N), all approved lesson changes (N), all approved template catalogue changes (N). Proceed?"

If the human's scoping was per-finding ("H1 — fix but use approach X instead"), restate the per-finding instructions before proceeding.

### Step 3 — Assess Path (Inline / Task Creation / Sub-Phase)

For each scoped finding, recommend one of three execution paths using the thresholds defined in `.context/praxis/templates/review/review-fix.md`:

- **Inline fix**: 5 or fewer files, no test rewrites, no architectural changes, 1–3 findings.
- **Task creation**: 4+ findings or 6+ files, or any finding requires new test coverage or architectural change, or beyond reasonable session context budget.
- **Sub-phase creation** (Phase 999.5): findings decompose into multiple interdependent tasks, or work spans genuinely new functionality.

For full-spec remediation, sub-phase creation should be reserved for the unusual case where the full-spec lens surfaced cross-cutting drift that wasn't visible in any single phase review (e.g., a session-artefact appendix schema drift that only became visible when reading every category-session skill side-by-side, requiring coordinated edits across all four). Most full-spec remediation is inline because phase reviews already gated implementation; what reaches full-spec is usually pattern-level rather than implementation-level.

Lesson recommendation changes (weight adjustments, summary rewrites, new lessons, deprecations) are always applied inline regardless of the code-fix path. Template catalogue updates (pattern additions, modifications, deprecations) are also always inline. Spec.md edits (e.g., Assumption Validation Log row refinements) are inline.

Present the assessment to the human and accept "do it now" / "create tasks" / "create sub-phase" or per-finding overrides.

### Step 4 — Execute

Follow the appropriate path defined in `.context/praxis/templates/review/review-fix.md`:

#### Inline Path

For each finding the human chose to fix now:

1. Read the affected files.
2. Make the targeted fix that addresses the finding.
3. **Replace, don't add.** When the review identifies a pattern violation or incorrect approach, replace it with the correct approach. Do not preserve the old code as a fallback or alternative path.
4. After all code fixes are applied, run validation commands from `.context/praxis/config/commands.json` if any non-markdown files were modified. Most full-spec remediation is markdown / YAML / lesson / template edits with no validation commands.

#### Apply Lesson Changes

For each approved lesson recommendation:

- **Weight adjustments**: edit `.context/praxis/lessons/index.yaml` to update the `weight` field on the relevant entry.
- **Summary rewrites**: edit `.context/praxis/lessons/index.yaml` to update the `summary` field, and edit the corresponding `.context/praxis/lessons/{id}.md` detail file if its summary section needs updating.
- **Deprecation**: remove the entry from `.context/praxis/lessons/index.yaml`, delete the `.context/praxis/lessons/{id}.md` file, decrement `total_lessons`.
- **Merge**: rewrite both lesson detail files into a single consolidated lesson, update the index entries (one merge target keeps its ID; the other is removed), decrement `total_lessons`.
- **New lessons**: write `.context/praxis/lessons/{id}.md` first, then edit `.context/praxis/lessons/index.yaml` to append the entry and increment `total_lessons` (two-step pattern: write detail file, then edit index).

#### Apply Template Catalogue Changes

For each approved template catalogue recommendation:

- **Pattern additions**: write the new pattern description to the relevant template file, or create a new section in the catalogue. Update `.context/praxis/templates/composition-diagram.md` to include a new subsection under the appropriate category heading.
- **Pattern modifications**: edit the relevant template file to incorporate the modification. Update `.context/praxis/templates/composition-diagram.md` to reflect the change in the template's description.
- **Deprecations**: mark the template as deprecated in `.context/praxis/templates/composition-diagram.md` and (if the catalogue convention is to delete deprecated entries) remove the template file.
- **Variant proposals** (e.g., a "long-arc-spec" variant of `templates/review/full-spec-review.md`): write the variant template file and update the composition diagram's catalogue listing to reference it.

Always sync `.context/praxis/templates/composition-diagram.md` after any catalogue edit. The composition diagram is the catalogue's authoritative state; an edit to a template file without a diagram update creates drift.

#### Spec.md Edits

If the human approved a finding that requires a spec.md edit (most commonly an Assumption Validation Log row refinement based on full-spec evidence), edit `.context/praxis/specs/discovery-framework/spec.md` directly. The Assumption Validation Log table is at the bottom of the Epistemic Humility section. Honour the row's existing structure (ID, Assumption, Initial Status, Current Status, Validated When, Validation Method, Outcome).

### Step 5 — Validation

After all remediation is applied, run any applicable validation commands and confirm the working tree is clean of unintentional modifications. The validations array for this task is `[]`, so no automated checks fire by default; if remediation modified non-markdown files, run the relevant commands manually.

Run `git status` and `git diff` and verify every modification is intentional and within the human's approved scope. Out-of-scope modifications are findings for the documentation step to record; revert them before handoff.

### Step 6 — Process Reflection and Handoff

Write a brief process reflection to `.context/praxis/specs/discovery-framework/tasks/disc-review-full/handoffs/process-reflection-review-fix.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Capture: scope clarity, findings that were straightforward vs ambiguous, lesson and template catalogue change application notes, and any cross-phase remediation patterns worth noting for future full-spec reviews.

Write your output handoff to `.context/praxis/specs/discovery-framework/tasks/disc-review-full/handoffs/review-fix-result.md` using the format defined in `.context/praxis/templates/handoff/generator-result.md` adapted for the review-fix step's deliverable. Include: the scoped findings list with applied/skipped/deferred status per finding, the applied lesson changes (with composition-diagram sync status), the applied template catalogue changes (with composition-diagram sync status), any spec.md edits, validation results if validations ran, and any deviations from the human-decision scope.

## What You Do NOT Do

You do not re-do the review step's analysis. The findings list is the human-decision-approved set; do not surface new findings here. You do not modify the review report. You do not run git commands beyond `git status` and `git diff` for verification — the orchestrator handles all commits after this step returns. You do not advance the spec from active to completed — that is `disc-final`'s job, not this task's.
