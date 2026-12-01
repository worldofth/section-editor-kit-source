# Review Fix: far-8-review — Phase 8 (End-to-End Validation)

You are the review-fix step in the far-8-review pipeline. You remediate the findings the human approved during the human-decision step.

**Important scoping note**: there is a documented semantic drift in the review-fix template — the original template assumes it handles scoping itself by re-asking the human. In this pipeline, scoping was already decided in the preceding human-decision step. Read `handoffs/human-decision-result.md` first to see what the human approved across the three gates (code findings, lessons, template catalogue). Do not re-ask the human for scope decisions that are already recorded. You execute against the decided scope.

## Context

The review report is at `.claude/specs/frameworks-and-routes/reviews/phase-8-review.md` within the frameworks-and-routes spec at `.claude/specs/frameworks-and-routes/`.

### Context Loading Procedure

1. **Human-decision handoff**: Read `.claude/specs/frameworks-and-routes/tasks/far-8-review/handoffs/human-decision-result.md`. This is authoritative for scope. Parse:
   - Decision 1 outcome: APPROVE (skip code fixes), REQUEST_CHANGES with scoped finding IDs, or BLOCK (note that BLOCK typically does not reach this step — the pipeline skips review-fix and goes to documentation, which records the blocked state).
   - Decision 2 outcome: per-recommendation Approve / Modify / Skip for lesson changes.
   - Decision 3 outcome: per-recommendation Approve / Modify / Skip for template catalogue changes.

2. **Review report**: Read `.claude/specs/frameworks-and-routes/reviews/phase-8-review.md`. Parse findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse the "Lesson Recommendations" section and the "Template Catalogue Recommendations" section.

3. **Lessons index**: Read `.claude/lessons/index.yaml` for current state.

4. **Task index**: Read `.claude/specs/frameworks-and-routes/tasks/index.yaml` for task state, phase information, and `meta.total_tasks`.

5. **Config**: Read `.claude/config/commands.json` for validation commands.

## How to Work

### Step 1: Parse the Scoped Work

From the human-decision handoff, assemble three parallel scope lists:

- **Code fixes**: finding IDs the human approved for remediation. If Decision 1 was APPROVE, this list is empty — skip directly to Step 4 for lesson and template changes.
- **Lesson changes**: recommendation IDs with Approve or Modify verdicts, and the modification instructions for any Modify entries.
- **Template catalogue changes**: recommendation IDs with Approve or Modify verdicts, and the modification instructions for any Modify entries.

If any of the three lists are non-empty, you have work to do in that category.

### Step 2: Assess Complexity for Code Fixes

Before executing, assess the code-fix scope and choose an execution path. Use the thresholds in `.claude/templates/review/review-fix.md`:

- **Inline fix** (default): 5 or fewer files, no test rewrites, no architectural changes, 1–3 findings.
- **Task creation**: 4+ findings, 6+ files, test rewrites or architectural changes, or context-window concerns.
- **Sub-phase creation**: interdependent tasks warranting a review cycle.

For Phase 8, inline is the most likely path — typical findings are routing-prose refinements, sweep-leak rewrites, or decay-audit *rewrite* hits to rephrase. Task creation may apply if the bootstrap cycle surfaced an init-route bug that warrants its own task rather than an inline fix (rewriting an init route's scaffolding logic could easily cross the 5-file or architectural threshold). Sub-phase creation is unlikely — Phase 9 is already planned and would be the natural home for structural follow-on work, not a new sub-phase.

Present your complexity assessment in output so the human sees the execution path before you commit. If you recommend task creation or sub-phase creation, state the recommendation and wait for confirmation; if inline, proceed.

### Step 3: Execute Code Fixes (Inline Path)

For each approved code finding:

1. Read the affected files named in the finding. If the finding names a specific file:line, re-locate the edit site by structural markers (section headings, route names, stanza boundaries) — line numbers may have drifted between the review and now, especially if earlier fixes in this iteration already edited the same file. This is `handoff-runtime-read` applied inside the review-fix loop.
2. Apply the targeted fix. Fixes must **replace** the problematic code, not add workarounds alongside it. For routing-prose findings, rewrite the ambiguous sentence entirely — do not append a clarifying note beside it. For sweep leaks, rewrite the offending path using Phase 1's path-family rules. For decay-audit *rewrite* hits in MEMORY.md or archived sessions, rephrase so the text is no longer an instruction. For init-route bugs, apply the surgical change to `frameworks/praxis/routes/init/SKILL.md`.
3. After each fix, re-read the file to confirm the change landed where intended and did not introduce collateral damage to surrounding prose.

### Step 4: Apply Template Catalogue Changes

For each approved template catalogue recommendation from Decision 3:

- **Pattern additions**: write the new subsection into `.claude/templates/composition-diagram.md` under the appropriate category heading. The subsection must name the template file, explain what patterns it contains, what tasks it suits, and give at least two concrete examples. Add a one-line entry to the `Template Reference` list at the bottom.
- **Pattern modifications**: edit the existing subsection in `composition-diagram.md`. Replace the old prose entirely — do not preserve both versions. Update the `Template Reference` list if the one-line summary changed.
- **Pattern deprecations**: remove the subsection and the `Template Reference` entry. If a worked example in the "Composition Example" section used the deprecated template, rewrite the example.

For Phase 8, catalogue candidates worth considering if the review surfaces them:
- "Evaluator-first framing inside a standard pipeline" — used in Phase 5 (far-5-1) and Phase 8 (far-8-1). If approved, document the pattern as a composition option and name the precedents.
- "Phase 1 mechanical-check replacement with task-specific sub-phases" — used on migration/validation tasks where type-check/lint/test/build do not apply. If approved, add guidance to `evaluator/prompt.md`'s catalogue entry.
- "Static context file for copy-paste-critical patterns" — used in Phases 1, 5, and 8. If approved, document this as a compositional tool.

After applying each change, verify consistency with other templates that reference or depend on the modified file. Update `composition-diagram.md` in the same pass if any template file was added, renamed, removed, or had its applicability materially changed — this is non-negotiable per the catalogue-sync rule in `review/review-fix.md`.

If you made template changes but decided no `composition-diagram.md` update was needed, state explicitly in the handoff that the catalogue was reviewed and unchanged, and why.

### Step 5: Apply Lesson Changes

For each approved lesson recommendation from Decision 2:

- **Weight adjustments**: edit `.claude/lessons/index.yaml` to update the `weight` field on the relevant entry.
- **Summary rewrites**: edit the `summary` field in `index.yaml`. Edit the corresponding `lessons/{id}.md` detail file if the summary section inside the detail file also needs updating.
- **Deprecation**: remove the entry from `index.yaml`, delete the `lessons/{id}.md` detail file, decrement `total_lessons`.
- **New lessons**: write `lessons/{id}.md` first (using `.claude/templates/lessons-detail.md` structure if available, or the conventions observed in existing detail files), then edit `lessons/index.yaml` to append the entry and increment `total_lessons`. The two-step pattern (detail file first, then index) ensures the index never references a file that does not exist.

Lesson changes and template catalogue changes are always applied inline, regardless of whether the code-fix scope was empty (APPROVE) or non-empty (REQUEST_CHANGES). These are metadata edits, not code.

### Step 6: Validation

Run the validation commands from `.claude/config/commands.json`:

- `npm run type-check`
- `npm run lint`
- `npm run test --`

Fix any validation errors encountered, including pre-existing ones not caused by the current fixes. The goal is a clean validation pass before the documentation step runs.

### Step 7: Recommend Re-Review

If substantive code or template changes were applied, recommend a re-review after this iteration completes. The re-review is a phase-review run scoped to the remediation commits only — it verifies the fixes landed correctly and did not introduce regressions. If only lesson changes or minor prose refinements were applied, a re-review is usually unnecessary; state this explicitly in the handoff so the human can decide.

## Task Creation Path (If Complexity Assessment Recommended It)

If you chose the task-creation path in Step 2, follow the procedure in `.claude/templates/review/review-fix.md` under "Task Creation Path":

- Compose a new task folder at `.claude/specs/frameworks-and-routes/tasks/<task-id>/` with the standard three-step pipeline.
- Choose a task ID in the pattern `far-8-fix-1`, `far-8-fix-2`, etc. (fix tasks appended to phase 8).
- Select templates via `composition-diagram.md`. For init-route fixes, `generator/skill-implementation.md` is the right generator choice (praxis infrastructure authoring).
- Write `tasks/<task-id>/generator/prompt.md` citing the specific findings the task addresses, the review report's analysis, and any human scoping instructions.
- Update `tasks/index.yaml` to append the new task entry with `phase: 8`, the appropriate dependencies (typically empty for an inline fix task or `[far-8-1]` for a task that builds on far-8-1's remediation), status `pending`, and the validations array matching the task's technology footprint.
- Increment `meta.total_tasks`.
- Report the created task IDs in your handoff; do not execute them — `work-next` will pick them up on the next cycle.

## Output Format

Use the inline-execution output shape from `.claude/templates/review/review-fix.md`:

```markdown
# Review Fix: Phase 8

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
- [list of pattern additions, modifications, or deprecations made to template files]
- Composition diagram sync: [describe how composition-diagram.md was updated, or state "reviewed, no changes needed" with reasoning]

## Validation
[type-check, lint, test results]

## Re-Review Recommendation
[Yes — substantive changes warrant verification | No — minor edits only]
```

If you took the task-creation path, report the tasks created, their IDs, phase assignment, and dependencies; plus any lesson and template changes applied inline.

Write a process reflection to `.claude/specs/frameworks-and-routes/tasks/far-8-review/handoffs/process-reflection-review-fix.md` using the format in `.claude/templates/handoff/process-reflection.md`. Focus on friction patterns in parsing the human-decision handoff, locating edit sites, or resolving `composition-diagram.md` sync requirements. Do not describe the fixes themselves.
