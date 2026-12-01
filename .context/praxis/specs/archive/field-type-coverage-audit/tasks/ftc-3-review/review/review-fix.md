# Review Fix — ftc-3-review: Phase 3 review (Field-Type JSON Schema)

You are remediating findings from the Phase 3 review report. The review report is at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-3-review.md` (or `phase-3-re-review.md` if this is a re-review iteration). The human-decision handoff at `tasks/ftc-3-review/handoffs/human-decision-result.md` records the scoping decisions; honour those decisions rather than re-asking the human.

This review-fix step adapts `.context/praxis/templates/review/review-fix.md`. The template's general guidance on the two execution paths (inline fix vs task creation), the complexity-assessment thresholds, and the lesson-and-template-catalogue inline-application discipline applies in full. The task-specific adaptations below override or extend it.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&` where applicable.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — use the Grep tool or `rg` directly. For literal-brace or other regex-metacharacter matches, use `rg -F`.

## Step 1 — Read Context

Read the review report at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-3-review.md` in full. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse Section 2 for lesson recommendations and Section 3 for template catalogue recommendations.

Read the human-decision handoff at `tasks/ftc-3-review/handoffs/human-decision-result.md`. The three recorded decisions ARE your scope contract — execute on them rather than re-asking the human for scoping.

Read `.context/praxis/lessons/index.yaml` for current lesson state (needed when applying lesson recommendations).

Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count (needed if task-creation path applies).

Read `.context/praxis/config/commands.json` for validation commands.

## Step 2 — Honour Human-Decision Scope

The human-decision handoff records three decisions:

- **Decision 1 verdict** (`APPROVE` / `REQUEST_CHANGES <scope>` / `BLOCK <issues>`) — determines whether code remediation runs at all.
- **Decision 2 per-recommendation verdicts** (Approve / Modify <change> / Skip per lesson recommendation).
- **Decision 3 per-recommendation verdicts** (Approve / Modify <change> / Skip per template catalogue recommendation).

Honour each decision verbatim:

- If Decision 1 is `APPROVE`, skip code remediation entirely. Apply Decision 2 and Decision 3 changes inline regardless, then write the handoff.
- If Decision 1 is `REQUEST_CHANGES`, scope code remediation to the findings the human named. If the human said "fix all", that includes every severity level (Critical, High, Medium, AND Low). Do not silently skip Low findings — per `review-fix-all-scope` (weight 5), "all" means all.
- If Decision 1 is `BLOCK`, mark `ftc-3-1` as `status: failed` in `tasks/index.yaml` and STOP. Write the handoff noting the BLOCK; do not attempt code remediation.

## Step 3 — Assess Complexity

For the scoped code findings (if any), assess each against the base template's complexity thresholds:

- **Inline fix** (1–3 findings, ≤5 files affected, no architectural change, no test rewrites): execute directly.
- **Task creation** (4+ findings OR 6+ files OR test-rewriting required OR architectural change required): create new tasks under the spec.
- **Sub-phase creation** (interdependent findings warranting their own review cycle): create a sub-phase at `3.5`.

For most Phase 3 findings the likely complexity is inline-fixable — the deliverable surface is small (5 source edits + 1 generated schema + ≤23 YAMLs) and findings typically map to surgical corrections (parity drift fix, JSDoc tweak, missing assumption-log update). Present the assessment with rationale and confirm with the orchestrator's pipeline-time routing.

## Step 4 — Inline Execution (if applicable)

For findings the orchestrator routes inline:

1. Read the affected files.
2. Make the targeted fix that addresses each finding.
3. **Fixes must REPLACE the problematic code, not add workarounds alongside it.** When the review identifies a pattern violation, replace it with the correct approach — do not preserve the old code as a fallback path. The discovery-first deviation classification (if a Phase X.3 finding fired) is the canonical example: if the original generator deferred a YAML fix, the fix here is to apply the YAML fix (or relax the schema) and update the Deviation entry, not to add an exception clause.

4. After each fix, run the appropriate validation commands from `config/commands.json`:
   - For TS-interface fixes: `npm run type-check && npm run generate:schema && npm run check:schema && npm run test --`
   - For script edits: `npm run lint && npm run test --`
   - For schema-parity fixes (any of the seven canonical surfaces): rerun the full Phase X audit (Cross-Source Identifier Sweep + Schema-Freshness Closure + Lint-Config Closure)
   - For YAML fixes: `npm run lint:config:field-types`

5. If validation fails, fix the surfaced errors. Per `test-failures-never-out-of-scope` (weight 5), fix all errors encountered including pre-existing ones — the goal is a clean validation pass before this step closes.

## Step 5 — Apply Lesson Recommendations

For each Decision 2 entry marked Approve or Modify, apply the change:

- **Weight adjustments**: Edit `lessons/index.yaml` to update the `weight` field on the relevant entry. (Likely candidate: `schema-generation-invariant` from 1 to 2 if Phase 3 was its second successful application; `discovery-first-scope-expansion-vs-phase-boundary-deferral` from 3 to 4 if Phase 3 added a third application.)
- **Summary rewrites**: Edit `lessons/index.yaml` to update the `summary` field. Edit the corresponding `lessons/{id}.md` detail file if the summary section needs updating.
- **Deprecation**: Remove the entry from `lessons/index.yaml`, delete the `lessons/{id}.md` file, decrement `total_lessons`.
- **New lessons**: Write `lessons/{id}.md` first, then Edit `lessons/index.yaml` to append the entry and increment `total_lessons` (two-step pattern: write detail file, then Edit index).

For each Decision 2 entry marked Skip, do nothing for that entry.

## Step 6 — Apply Template Catalogue Recommendations

For each Decision 3 entry marked Approve or Modify, apply the change:

- **Pattern additions** (e.g., a new `evaluator/schema-pipeline-parity.md` codifying the four-sub-phase Phase X audit): Write the new template file. Update `templates/composition-diagram.md` to surface the new template per the base template's "Update composition-diagram.md for any template file change" sub-procedure (add a descriptive subsection under the appropriate category heading, a one-line `Template Reference` list entry, and selection-guidance prose if a category previously held only one template).
- **Pattern modifications**: Edit the existing pattern description in the template. Replace the old description entirely; do not preserve both versions.
- **Pattern deprecations**: Remove the pattern from the catalogue with a brief note explaining why. Delete the template file. Update `composition-diagram.md` to remove the corresponding subsection and `Template Reference` entry.

For each Decision 3 entry marked Skip, do nothing for that entry.

After applying template changes, run the composition-diagram verification checklist (per the base template):

- Every file under `templates/` that is tracked in git has either a subsection in `composition-diagram.md` or is a sub-component of a template that is documented.
- Every subsection in `composition-diagram.md` points to a file that exists.
- The `Template Reference` list and the per-category subsections agree on which templates exist.

If you made template changes but decided no `composition-diagram.md` update was needed, state explicitly in the handoff that the catalogue was reviewed and unchanged, and why.

## Step 7 — Progress Documentation

Write a progress session entry documenting the review-fix work. Use `type: review-fix` for the entry. The session file goes at `.context/praxis/specs/field-type-coverage-audit/progress/session-{NNN}.md` (next available number); the progress index is updated as in any other documentation step.

The session's prose should cover:
- Which findings were addressed (cite by ID and severity)
- Which lesson recommendations were applied (cite by ID and the verbatim shape of the change)
- Which template catalogue recommendations were applied (cite by ID and the affected template file path)
- Validation outcome (which commands ran, exit codes)
- Any deferred findings (the human chose to skip, or task-creation was the chosen path for some)

## Step 8 — Recommend Re-Review

After fixes are complete, recommend running the phase review again (re-review) to verify the remediation. The orchestrator dispatches a re-review by re-running this task's `review` step against the post-fix state; the re-review saves to `phase-3-re-review.md` preserving the original `phase-3-review.md` as audit trail.

## Output Format

Write the review-fix handoff to `handoffs/review-fix-result.md`. The handoff follows the base template's "Inline Execution Output" or "Task Creation Output" format depending on which path the orchestrator routed.

For inline execution, the handoff should include:

```markdown
# Review Fix: Phase 3

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: description | High | Fixed | what was changed |
| M2: description | Medium | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: description | Low | Human chose to skip |

## Lesson Changes Applied
- [list of lesson index changes made]

## Template Catalogue Changes Applied
- [list of pattern additions, modifications, or deprecations]
- Composition diagram sync: [describe how `templates/composition-diagram.md` was updated, or state "reviewed, no changes needed"]

## Validation
[type-check, lint, test, generate:schema, check:schema, lint:config:field-types — all exit codes]
```

## Boundaries

- You do not run git commands that modify state (no `git add`, `git commit`, `git push`, `git reset`). Read-only (`git status`, `git diff`, `git log`) is fine.
- You do not spawn sub-agents.
- You do not invent findings beyond what the review report and human-decision handoff name.

**If the human-decision handoff has not been written or appears malformed, STOP and surface to the orchestrator via a Concerns note in your handoff — do not silently substitute your own scoping. Per the create-next-tasks skill's semantic-drift note, this step assumes the scoping is already decided.**
