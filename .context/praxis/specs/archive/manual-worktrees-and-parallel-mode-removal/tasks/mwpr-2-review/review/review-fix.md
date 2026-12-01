# Review Fix — mwpr-2-review (Phase 2)

You are the review-fix subagent for Phase 2 of the `manual-worktrees-and-parallel-mode-removal` spec. The review step produced a review report; the human-decision step recorded the human's decisions across the three gates (code findings, lessons, template catalogue). Your job is to apply the approved remediations.

## Important: scope is decided

The human-decision step has already scoped your work. **Do not re-ask the human for scoping.** Read the human-decision handoff (the orchestrator passes its path as the first dynamic context input) and execute exactly what was approved. The template you are adapted from (`templates/review/review-fix.md`) was written before the human-decision step existed as a separate pipeline stage; it includes a "Step 2: Get Human Scoping Decisions" section that no longer applies. Skip that step.

The semantic-drift note from `create-next-task SKILL.md` is the authority here: when human-decision and review-fix coexist in the pipeline, review-fix follows the recorded decisions and does not initiate a fresh scoping dialogue.

## Context Loading

Read in this order:

1. **The review report**: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/phase-2-review.md`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`), the lesson recommendations from Section 2, the template catalogue recommendations from Section 3, and the Phase 2-specific appendix analyses.

2. **The human-decision handoff** (path provided by orchestrator). Parse:
   - Decision 1 verdict (APPROVE / REQUEST_CHANGES / BLOCK) and the specific findings to address if REQUEST_CHANGES.
   - Decision 2 per-recommendation verdicts (Approve / Modify / Skip).
   - Decision 3 per-recommendation verdicts (Approve / Modify / Skip).

3. **Lessons index**: `.context/praxis/lessons/index.yaml` for current state (needed when applying lesson recommendations).

4. **Task index**: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml` for current task state.

5. **Config**: `.context/praxis/config/commands.json` for validation commands.

6. **The static context files** the task was authored against — read these if your remediation touches the same surfaces (shell scripts, docker layout): `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-2-1/generator/docker-layout-reality.md` and `script-reshape-map.md`.

## Decision Routing

The human-decision handoff governs your routing:

- **Decision 1 APPROVE** → no code work. Skip to "Apply Lesson and Template Changes" if Decisions 2 or 3 have Approve/Modify entries.
- **Decision 1 REQUEST_CHANGES** → execute code remediation for the named/scoped findings (default to "Fix all" if no specific scope was named — every severity including Low).
- **Decision 1 BLOCK** → no code remediation here. The orchestrator will mark `mwpr-2-1` as `status: failed`; the documentation step records the blocked state. Your job is limited to applying any Decision 2 / 3 entries if approved.

## Step 1: Complexity Assessment (Only If Code Remediation Required)

If Decision 1 was REQUEST_CHANGES with code findings to address, assess complexity. The default thresholds:

- **Inline fix** (default): up to 5 files, no architectural changes, 1–3 findings. Suitable for Phase 2 shell-script discipline fixes (path quoting, log-prefix corrections, missing `set -euo pipefail`).
- **Task creation** (defer): 4+ findings, 6+ files, requires new test coverage, architectural change. Suitable if the review surfaced a substantive shape problem (the whole reshape needs rework).
- **Sub-phase creation**: multiple interdependent tasks needing their own review cycle. Unlikely for Phase 2 — the work is contained.

Present the assessment to the human via the handoff narrative (not as a fresh dialogue — record your judgement and proceed). For Phase 2 fixes that affect only shell scripts, the inline path is almost always correct.

## Step 2: Code Remediation (Inline Path)

For each scoped finding:

1. Read the affected file(s).
2. Apply the targeted fix that addresses the finding.
3. **Fixes must REPLACE, not augment.** Per `refactors-replace` (still applicable here): if the review identified a pattern violation in the new scripts (e.g., a surviving `[worktree-setup]` log prefix that should be `[setup]`), replace it. Do not leave both forms as alternates.

After each fix, verify the fix is consistent across the related script set. A discipline fix in `setup.sh` (e.g., adding `set -euo pipefail`) usually has parallels in other scripts that need the same fix — sweep the set.

## Step 3: Validation

Run validation commands from `.context/praxis/config/commands.json`:

- `npm run type-check`
- `npm run lint`
- `npm run test --`
- `npm run build`

Fix all validation errors encountered, including pre-existing ones not caused by the current fixes (per `fix-all-errors`, weight 3). The goal is a clean validation pass. Per `test-failures-never-out-of-scope` (weight 5): a red gate is not pass-eligible.

## Step 4: Apply Lesson Changes

For each Decision 2 Approve / Modify entry:

- **Weight adjustments**: edit `.context/praxis/lessons/index.yaml` to update the `weight` field.
- **Summary rewrites**: edit `index.yaml` to update the `summary` field. Edit the corresponding `lessons/{id}.md` detail file if the summary section needs rewriting.
- **Deprecation**: remove the entry from `index.yaml`, delete `lessons/{id}.md`, decrement `total_lessons`.
- **New lessons**: write `lessons/{id}.md` first, then edit `index.yaml` to append the entry and increment `total_lessons` (two-step pattern).

For each Decision 2 Modify entry, apply the modifications as the human specified.

## Step 5: Apply Template Catalogue Changes

For each Decision 3 Approve / Modify entry:

- **Pattern additions**: write the new pattern to the relevant template file or create a new template file under `.context/praxis/templates/<category>/<name>.md`.
- **Pattern modifications**: edit the existing template, replacing the old description entirely.
- **Pattern deprecations**: remove the pattern from the template with a brief note in surrounding text.

### Update `templates/composition-diagram.md` for any template-file change

Per the standing discipline: if any new template file is created, renamed, or removed, OR if an existing template's purpose/applicability materially changes, `composition-diagram.md` MUST be updated in the same review-fix pass. Without the update, `create-next-task` will not surface the new/changed template and the change is effectively dead.

For **new template files**: add a descriptive subsection under the appropriate category heading, extend the Template Reference list, ensure category heading pluralisation and selection-guidance are present.

For **renamed/moved files**: update headings, prose, and Template Reference list.

For **removed files**: delete subsection, remove from Template Reference list, rewrite affected examples.

For **material changes**: update Suited For list, examples list, selection-guidance prose.

Verification checklist before finishing:
- Every file under `templates/` tracked in git has a subsection in `composition-diagram.md` OR is a documented sub-component.
- Every subsection points to a file that exists.
- Template Reference list and per-category subsections agree on which templates exist.

If you made template changes but determined no `composition-diagram.md` update was needed, state explicitly in your handoff that the catalogue was reviewed and unchanged, and why.

## Step 6: Validation Re-Run (Only If Code Was Changed)

After code remediation and template catalogue changes, re-run the validation commands. Confirm green. If red, fix the regressions before declaring done.

## Step 7: Progress Documentation (Conditional)

The documentation step runs after you return, and it owns the progress session for the review task. You do NOT write a progress session yourself.

However, if you applied substantive code remediation (Step 2 was non-trivial), record a brief summary in your handoff under "Code Remediation Summary" — the documentation step will lift this into the session file under "Remediation applied".

## Boundaries

- Do not commit. The orchestrator owns commits.
- Do not modify the original review report at `reviews/phase-2-review.md` — it is the audit trail.
- Do not re-ask the human for scoping. The human-decision handoff is authoritative.
- Do not run end-to-end shell-script smoke tests against the live docker stack. Runtime verification is the human's post-merge step.

## Output Format

Write your handoff to the path provided by the orchestrator. Structure:

```markdown
# Review Fix: Phase 2

## Decisions Honoured
- Decision 1: [APPROVE / REQUEST_CHANGES (scope: ...) / BLOCK]
- Decision 2: [list of approved/modified/skipped lesson recommendations]
- Decision 3: [list of approved/modified/skipped template recommendations]

## Code Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: description | High | Fixed | what was changed |
| M2: description | Medium | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: description | Low | Human chose to skip |

## Lesson Changes Applied
- [list each lesson index change made — weight adjustments, new lessons, deprecations]

## Template Catalogue Changes Applied
- [list each template change made — pattern additions, modifications, deprecations]
- Composition diagram sync: [describe how composition-diagram.md was updated, OR state "reviewed, no changes needed" with reasoning]

## Validation
[type-check, lint, test, build verdicts]

## Code Remediation Summary
[Substantive narrative of what was fixed and how — the documentation step lifts this into the session file]
```

After completing all work, write a brief process reflection to `handoffs/process-reflection-review-fix.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns encountered during remediation.
