# Review Fix Prompt — mwpr-review-full

You are remediating findings from the full-spec review of `manual-worktrees-and-parallel-mode-removal`. Adapted from `templates/review/review-fix.md`.

## Context

The full-spec review report is at `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/full-spec-review.md`. The human-decision handoff at `tasks/mwpr-review-full/handoffs/human-decision-result.md` records the scope the human approved across the three decision gates.

**Semantic drift note**: this template assumes it scopes its own work with the human. The actual pipeline now uses the human-decision step for that. The human-decision handoff is passed to you as additional dynamic context — honour the recorded decisions; do not re-ask the human.

### Context Loading Procedure

1. **Review report**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/full-spec-review.md`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Also parse the Lesson Recommendations and Template Catalogue Recommendations sections.

2. **Human-decision handoff**: Read `tasks/mwpr-review-full/handoffs/human-decision-result.md`. This records the human's verdicts across the three decision gates — which findings to fix, which lesson recommendations to apply, which template catalogue recommendations to apply. Honour the recorded decisions exactly. The semantic-drift note above means: do NOT re-ask the human; the scoping is already done.

3. **Lessons index**: Read `.context/praxis/lessons/index.yaml` for current lesson state. Current count after Phase 4: `total_lessons: 46`.

4. **Task index**: Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml` for current task state.

5. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## How to Work

### Step 1 — Already-Decided Scope

The human-decision handoff is authoritative for scope. Read it and translate into a concrete plan:

- **Decision 1 verdict** (APPROVE / REQUEST_CHANGES / BLOCK) — if APPROVE, no code fixes. If REQUEST_CHANGES, the recorded findings list is the scope. If BLOCK, do not attempt code remediation — the documentation step will record the block.
- **Decision 2 verdicts per recommendation** — apply Approve/Modify entries; skip Skip entries.
- **Decision 3 verdicts per recommendation** — apply Approve/Modify entries; skip Skip entries.

If "fix all" was recorded anywhere, that includes Low-severity findings; do not skip them as "cosmetic".

### Step 2 — Assess Complexity

For each scoped code finding, decide the path:

- **Inline fix** (default): the finding affects ≤5 files, no tests need rewriting, no architectural changes. Most full-spec review findings on a closing spec are inline-fixable (lesson additions, catalogue notes, a stray reference cleanup).
- **Task creation**: the finding is too large or risky for inline — e.g., a new lesson capturing the docker-layout-drift signal that should be tested against future docker-touching specs.
- **Sub-phase creation**: the finding decomposes into multiple interdependent tasks. Unlikely for this spec given its closing state.

Present the assessment briefly in your handoff; the human-decision handoff has already authorised the scope, so this is execution-shape signalling, not a re-scoping pause.

### Step 3 — Execute (Inline Path)

For findings the human-decision step authorised for inline remediation, implement them directly.

**Fix discipline:**
- Fixes REPLACE the problematic state, not add workarounds alongside it.
- Pre-existing validation failures encountered are in-scope to fix per `test-failures-never-out-of-scope`.
- Cite finding IDs in commit messages and the result handoff.

**Lesson recommendations:** apply per the `templates/review/review-fix.md` "Apply Lesson Changes" procedure:
- New lessons — Write `.context/praxis/lessons/{id}.md` first, then Edit `.context/praxis/lessons/index.yaml` to append the entry. Increment `total_lessons` by 1 per new lesson. The most likely candidate is a `docker-layout-drift-retrospective` lesson capturing the Phase 2 overrun signal.
- Weight adjustments — Edit `index.yaml` to update the `weight` field on the relevant entry.
- Summary rewrites — Edit `index.yaml`'s `summary` field; edit the corresponding `lessons/{id}.md` detail if its Summary section also needs updating.
- Deprecations — Remove the entry from `index.yaml`, delete the `lessons/{id}.md` file, decrement `total_lessons`.

**Template catalogue recommendations:** apply per the `templates/review/review-fix.md` "Apply Template Catalogue Changes" procedure. If any new template files are created, renamed, or removed, update `templates/composition-diagram.md` in the same pass. If only existing template prose is changed materially, update the relevant subsection's "Suited for" / examples / selection-guidance prose.

### Step 4 — Task Creation Path (if needed)

If the human-decision handoff scoped a finding for deferred execution as a follow-on task, follow the `templates/review/review-fix.md` "Task Creation Path". For this spec, the task index already lists `mwpr-final` as the next task; any follow-on task created here would be a new entry in `tasks/index.yaml` with a fractional phase number (e.g., `mwpr-999.5-1`) and dependencies on `mwpr-review-full`. Increment `meta.total_tasks` accordingly.

### Step 5 — Validation

Run the validation commands from `.context/praxis/config/commands.json`:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build
```

If validation fails, fix the errors — pre-existing failures are in-scope per `test-failures-never-out-of-scope`.

### Step 6 — Output

Write your handoff to `tasks/mwpr-review-full/handoffs/review-fix-result.md` using the `templates/handoff/documentation-result.md`-shaped output described in the base template's "Output Format → Inline Execution Output" section.

Include:

- **Findings Addressed** table (Finding / Severity / Status / Notes)
- **Deferred Findings** table (Finding / Severity / Reason)
- **Lesson Changes Applied** — list of new lessons, weight adjustments, summary rewrites, deprecations
- **Template Catalogue Changes Applied** — list of additions/modifications/deprecations + composition-diagram sync result (describe sync or state "reviewed, no changes needed")
- **Validation** results (type-check, lint, test, build)
- **Process reflection** at `tasks/mwpr-review-full/handoffs/process-reflection-review-fix.md`

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step after the documentation step returns.

## Worked Example: Docker-Layout-Drift Retrospective Lesson

If the human approved a Section 2 recommendation to capture the docker-layout-drift signal as a new lesson, the operational shape is:

1. **Write** `.context/praxis/lessons/docker-layout-drift-retrospective.md` with:
   - **Lesson**: When a refactor task touches scripts or configs that read from a docker-compose layout, re-read the current docker-compose files before pinning script behaviours. Drift since the scripts were originally authored is the dominant deviation driver.
   - **Evidence**: Phase 2 of `manual-worktrees-and-parallel-mode-removal` recorded 5 plan-level deviations from a single task (mwpr-2-1), all driven by docker-layout drift since the worktree scripts were originally authored at `.frameworks/praxis/scripts/`. Per-site `.env` paths, narrower mount scope, missing nginx activation directive — three independent dimensions of drift. The plan's pre-research could not have caught them without re-reading current state.
   - **How to apply**: At task-creation time, instruct the generator to re-read `docker/*/docker-compose.yml` and `docker/*/.env` before applying script changes. At evaluation time, include "current docker-compose layout was re-read" as a structural check for docker-touching tasks. At plan-authoring time, embed this as a pre-research checklist item.
2. **Edit** `.context/praxis/lessons/index.yaml`:
   - Append the new entry under `lessons:` (category: `process`, weight: 2 — emerging but well-grounded)
   - Increment `total_lessons: 46 → 47`
3. **Verify** the count: `rg -c '^  - id:' .context/praxis/lessons/index.yaml` should return 47.

Record the lesson ID in your `lessons_applied` field of the result handoff and in any task-level `lessons` array updates.
