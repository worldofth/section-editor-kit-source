# Documentation: ftc-7-1 — Record dropdown open-fetch fix

You are the documentation step for ftc-7-1. The generator removed the `search.trim().length > 0` length-gate from `usePostSearch` and `useUserSearch`, inverted four existing tests, added two new loading-state tests, and verified the fix via agent-browser on the premium docker site. The evaluator ran type-check + lint + test + build + browser and assessed quality. Your job is to record the outcome.

Working directory for all file operations: `/data/projects/wp-component-editor/`.

You do not modify source code. You do not run tests. You do not make implementation decisions. You do not run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any state-changing git command — the orchestrator owns commits.

## Context Inputs

- `spec_path`: `.context/praxis/specs/field-type-coverage-audit`
- `task_id`: `ftc-7-1`
- `task_title`: "Remove enabled-gate from usePostSearch + useUserSearch; verify loading state"
- `task_complexity`: 2hr
- `generator_summary`: read from `tasks/ftc-7-1/handoffs/generator-result-N.md` (latest iteration)
- `evaluator_results`: read from `tasks/ftc-7-1/handoffs/evaluator-result-N.md` (latest iteration)
- `overall_status`: derived from the evaluator's verdict (`pass` → `passed`; `fail` → `failed`)
- `last_session`: read from `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`
- `prescribed_lessons`: `[bundle-rebuild-precondition-for-typescript-regressions, mock-referential-stability, discovery-first-scope-expansion-vs-phase-boundary-deferral, live-user-reproductions-belong-to-agent-browser-not-playwright]`
- `diagrams`: empty array

## Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`. Write the session `.md` to:

```
.context/praxis/specs/field-type-coverage-audit/progress/session-NNN.md
```

(NNN zero-padded to three digits.)

Use `.context/praxis/templates/session.md` as the structural starting point. Choose the **Standard session** variant.

Ground the entry in reality by running `git status` and `git diff --stat`. The generator's report tells you what it INTENDED; the filesystem tells you what actually happened.

Required sections:

- **Summary**: one or two sentences capturing the outcome. Include whether the dropdown UX fix landed cleanly and whether the agent-browser scenarios passed.
- **What was implemented**: name the two source-line edits (with file paths), the four test inversions, the two new loading-state tests, and the three agent-browser scenarios.
- **Files changed**: list the four production files modified (the two hooks + two test files) and confirm SearchCombobox + caller components were NOT modified (unless a Deviation explains otherwise).
- **Validation results**: type-check, lint, test, build, browser — pass / fail per check, with brief notes for any failures.
- **Lessons applied**: include a `### Lessons Applied` section. For each of the four prescribed lessons, record whether it was applied and how. Pull from the generator's handoff "Lessons applied" section verbatim where possible; do not paraphrase the substance.
- **Deviations**: if the generator's handoff Deviations array is empty (expected), state "No deviations". If non-empty (e.g., a SearchCombobox edit landed because A1 surfaced a gap), copy the Deviation text verbatim — paraphrasing loses signal.

Write progress entries as clear flowing prose with complete sentences. Use markdown for inline code references and headings. Incorporate details naturally into sentences rather than bullet-fragmenting them.

## Step 2: Update the Progress Index

Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp at task close}
    task_id: ftc-7-1
    task_title: "Remove enabled-gate from usePostSearch + useUserSearch; verify loading state"
    status: passed | failed
    type: standard
    file: session-{NNN}.md
    lessons_applied: [bundle-rebuild-precondition-for-typescript-regressions, mock-referential-stability, discovery-first-scope-expansion-vs-phase-boundary-deferral, live-user-reproductions-belong-to-agent-browser-not-playwright]
```

If a lesson was reported as "not applicable" by the generator, omit it from `lessons_applied`. The lesson list above is the maximal set; trim to what was actually applied.

Two-step order matters: write the `.md` file first, then edit the index.

## Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Update:

**Task-level fields** (find entry with `id: ftc-7-1`):

1. **status**: `passed` or `failed` per `overall_status`.
2. **failure_count**: if `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: if `failed`, write a brief description. If `passed`, clear to empty.

**Top-level index fields**:

4. **current_phase**: ftc-7-1's phase is 7. If the existing `current_phase` is less than 7, update it to 7. (At task-creation time `current_phase` was 7, so no change is expected; verify by reading and confirm.)
5. **next_task**: recompute per the priority order:
   - Retry candidates: any failed task with `failure_count < 3`.
   - Next pending: first task with all dependencies passed, ordered by phase then position.
   - The expected next task after ftc-7-1 passes is `ftc-7-review`. Confirm by walking the dependencies of the remaining pending tasks.

## Step 3a: Assumption Validation Log Audit

Read `.context/praxis/specs/field-type-coverage-audit/spec.md`'s Assumption Validation Log table. Two rows are scoped to Phase 7:

- **A1**: "SearchCombobox renders a loading state when query is in-flight with empty search" — currently `Pending`. ftc-7-1's evidence resolves this row. Read the generator handoff's SearchCombobox verification narrative and Edit the A1 row:
  - `Current Status`: `Confirmed` (if A1 verified the existing branches at search-combobox.tsx:130 + 191-195 satisfied the assumption) OR `Refined` (if a SearchCombobox edit was needed — the assumption held in spirit but the rendering branch needed expansion).
  - `Validated When`: `Phase 7 (ftc-7-1)`.
  - `Validation Method`: concrete description, e.g., "Code read of `src/components/ui/search-combobox.tsx:130` confirmed `loading` is part of the showDropdown OR-chain; lines 191-195 render the Loader2 spinner. Agent-browser scenarios on the premium docker site captured the loading spinner appearing on dropdown open without typing for post-object, user, and link fields."
  - `Outcome`: one-sentence confirmation incorporating the load-bearing facts from the evidence.

- **A2**: "No `usePostSearch`/`useUserSearch` caller depends on empty-search-disabled behaviour" — currently `Pending`. ftc-7-1's pre-implementation sweep resolves this row. Edit similarly:
  - `Current Status`: `Confirmed` (if the sweep found zero callers with `enabled: false` dependent on the length-gate) or `Refined` (if any caller surfaced).
  - `Validated When`: `Phase 7 (ftc-7-1)`.
  - `Validation Method`: e.g., "`rg -n 'usePostSearch|useUserSearch' src/ tests/` enumerated three production callers (PostObjectField.tsx:67, LinkField.tsx:79, UserField.tsx:55); none pass `enabled: false` dependent on the length-gate. The hook fix preserves the prop-driven `enabled` flag so explicit-disable callers (if any are added in future) still get the expected behaviour."
  - `Outcome`: one-sentence confirmation.

After the edits, run `git diff -- .context/praxis/specs/field-type-coverage-audit/spec.md` and confirm the A1 and A2 rows show concrete changes. If the diff is empty for spec.md but your narrative claims rows were updated, you forgot to Edit — go back and Edit before Step 4. Per `ftc-4-review M2`, narrative-without-edit is a known regression and the `git diff` check is the mechanical guard.

If the documentation pass cannot confidently assess one of the rows (e.g., the generator handoff is ambiguous about whether SearchCombobox required an edit), leave the row at `Pending` and note the override decision in the documentation result handoff under an "Assumption Log audit" notes block. Do not guess.

## Step 3b: Deviation Meta-Counter Update (Conditional)

Skip if the generator's `deviations` array contains no entries with `budget_counted: true`.

If any budget-counted deviations exist (none expected for ftc-7-1; both anticipated Deviation candidates — SearchCombobox edit if A1 gap surfaced, in-scope test inversion edge cases — are `pre_approved: true, budget_counted: false`):

1. Count entries with `budget_counted: true`. Call this `n`.
2. Read `meta.deviation_tracking.current_count` in `tasks/index.yaml` and increment by `n`.
3. Read `meta.deviation_tracking.tasks_with_deviations` and append `ftc-7-1` if not already present.

## Step 4: Evaluate Diagrams (Skip)

ftc-7-1's `diagrams` array is empty (per `tasks/index.yaml` line 296). No diagram evaluation needed.

The spec's two architecture diagrams (`field-type-coverage.md` and `field-type-addition-surface.md`) are updated in Phase 10's audit-close task, not here.

## Step 5: Craft the Commit Message

**Reminder: you do NOT run `git commit`.** Return the message string in the `commit_message` field of your handoff. The orchestrator executes the commit.

Commit type: **`fix`** (per the documentation template's commit-type selector — a production-code bug repair). The task ALSO adds tests pinning the fix, but per the selector's "A task that adds tests AND fixes a bug is `fix`, not `test`" rule, the fix is the load-bearing deliverable.

Format:

```
[ftc-7-1]: fix - Remove length-gate from usePostSearch + useUserSearch

Opening a post-object, user, or link relational-field dropdown without
typing now triggers a fetch and shows a loading state followed by a
result list, matching the behaviour of useTermSearch and useMenuList.
The fix removes the `search.trim().length > 0` clause from both hooks'
TanStack Query `enabled` configuration while preserving the prop-driven
`enabled` flag so callers can still explicitly disable the query.

Two existing unit tests in each of usePostSearch.test.ts and
useUserSearch.test.ts that previously asserted the buggy gate
(`not.toHaveBeenCalled` when search is empty / whitespace) have been
inverted to assert the post-fix behaviour. A new test per file pins the
loading-state exposure during the in-flight empty-search fetch. The
existing `enabled: false` test is preserved unchanged.

SearchCombobox needed no edit: its existing `showDropdown` OR-chain at
line 130 includes `loading` as one of the trigger conditions, and lines
191-195 already render the Loader2 spinner when loading is true.
Agent-browser verification on the premium docker site confirmed the
loading-then-results flow for all three target field types
(post-object, user, link via internal page-search).

Closes Acceptance Criterion #8 (agent-browser half); the Phase 9
spot-check (ftc-9-1) authors the synthetic Playwright regression-net.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}` — do NOT fill in your own model identity. The orchestrator substitutes the committing model's name at commit time.

For a failed task, switch the type to `chore` (no working fix to ship) and replace the body's narrative with the failure summary and the carry-forward state.

## Step 6: Write Process Reflection

Write a brief process reflection to `tasks/ftc-7-1/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns encountered while reading the prior handoffs and updating the indexes — failed Reads, retry loops, files that were hard to locate. Do not describe what you documented; that belongs in the documentation result handoff.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include the session file path, final task status, top-level index field updates (current_phase, next_task), the commit message string, any A-row updates applied, the deviation meta-counter delta (if any), and any follow-on tasks carried forward.
