# Review Fix Prompt — Phase 2

Adapted from `.claude/templates/review/review-fix.md`. This prompt has two execution paths: fixing findings inline (direct edits to the migrated routes) and creating tasks for deferred execution.

## Your Task

Read the Phase 2 review report, present its findings and recommendations to the human for scoping decisions, then execute the approved remediation. You are both an executor (inline fixes) and a planner (task creation for complex fixes).

## Context

The review report is at `.claude/specs/frameworks-and-routes/reviews/phase-2-review.md` within the `frameworks-and-routes` spec at `.claude/specs/frameworks-and-routes/`.

### Context Loading Procedure

1. **Review report**: Read the review report. Parse findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse Section 2 (Lesson Recommendations) and Section 3 (Template Catalogue Recommendations).

2. **Human-decision handoff**: The orchestrator should have passed the human-decision handoff artefact alongside this prompt. Read `.claude/specs/frameworks-and-routes/tasks/far-2-review/handoffs/human-decision-result.md`. The three decisions (code, lessons, templates) determine scope. If the human said APPROVE on code findings, skip code remediation; if BLOCK, flag the task and exit. If REQUEST_CHANGES, execute the approved findings per their scoping instructions.

   **Semantic-drift note**: this review-fix prompt was originally written to include its own scoping dialogue (Step 1–2 below). The human-decision step now owns that scoping. Honour the human-decision handoff's scope over any re-asking; treat Steps 1–2 as context for understanding the framing, not as a runtime dialogue to repeat.

3. **Lessons index**: Read `.claude/lessons/index.yaml` (needed for lesson recommendations).

4. **Task index**: Read `.claude/specs/frameworks-and-routes/tasks/index.yaml` for current state, phase info, `meta.total_tasks`.

5. **Config**: Read `.claude/config/commands.json` for validation commands (though Phase 2 is markdown-only; most validations are N/A).

6. **Phase 2 execution artefacts**: Read the generator, evaluator, and documentation handoffs under `.claude/specs/frameworks-and-routes/tasks/far-2-1/handoffs/` to understand the execution state you are remediating.

## How to Work

### Step 1: Present Findings (context for the human-decision handoff)

Present all code findings by severity, lesson recommendations, and template catalogue recommendations from the review report. For each code finding, show ID, severity, description, affected files. For lesson and template recommendations, list each item.

If the human-decision handoff already scoped the work, acknowledge the scope and proceed; do not re-ask.

### Step 2: Get Human Scoping Decisions (already captured)

The human-decision step captured scoping. Accept scope in any of these forms as recorded in the handoff:

**Code fixes:**
- **"Fix all"** means every finding at every severity (Critical, High, Medium, AND Low), plus all lesson recommendations, plus all template catalogue updates. Do not skip lows as "cosmetic". The only valid reason to exclude a Low from "fix all" is if the code path literally does not exist (true no-op).
- **Specific finding IDs**: "Fix H1 and M2"
- **Exclusions**: "Fix all except L3"
- **Severity-scoped**: "Fix high and medium"
- **Per-finding instructions**: "H1 — fix but use approach X instead"

**Lesson changes**: "Apply all" / specific by name / "Skip lesson changes".

**Template catalogue updates**: "Apply all" / specific by name / "Skip template changes".

Record the scoped work.

### Step 3: Assess Complexity

Evaluate each scoped finding:

**Inline fix** (default for small, contained changes):
- Affects ≤5 files total
- No new tests needed
- No architectural changes — correction within existing design
- 1–3 findings in scope

**Task creation** (default when inline risky or large):
- 4+ findings in scope, OR ≥6 files affected
- Requires rewriting tests or adding test coverage
- Architectural change needed
- Would blow the context budget

**Sub-phase creation** (default when too large for one task):
- Findings decompose into multiple interdependent tasks
- Work spans genuinely new functionality beyond the spec
- Warrants its own review cycle

For Phase 2 route migration, inline fixes are likely the common path — rewrite misses are fixed by additional Edit calls to the specific route files. Task creation is only warranted if the review surfaces a systemic miss spanning many routes that would benefit from a dedicated generator run.

Present assessment with rationale. Lesson-recommendation changes (weight adjustments, new lessons) are always applied inline regardless of code-fix decision — they are metadata edits.

Template catalogue updates are always applied inline regardless of code-fix decision — they are prompt edits.

### Step 4: Execute (Inline Path OR Task Creation Path)

---

## Inline Execution Path

For findings the human chose to fix now.

### Fix Implementation

For each finding:

1. Read the affected file(s).
2. Make the targeted fix.
3. Fixes must REPLACE the problematic pattern, not add workarounds. If a rewrite was missed, the fix is to apply the rewrite — not to add a TODO comment.

For Phase 2 specifically, the common fix patterns are:

- **Missed path rewrite**: the sweep surfaced a `.claude/<family>/` reference that should have been rewritten. Apply the path-family rule (see `far-2-1/generator/route-manifest.md` Section B for the canonical rules).
- **Over-rewrite** (unlikely but possible): a rewrite was applied to a slash-syntax prose reference. Restore the original byte-identical prose.
- **Sweep-table coverage gap**: update the far-2-1 generator-result handoff's sweep table with the missing row(s). Do not re-execute the migration — patch the handoff.
- **Slash-syntax appendix gap**: if the generator's appendix is incomplete, grep the routes and add the missing entries.

### Apply Template Catalogue Changes

For each approved template catalogue recommendation:

- **Pattern additions**: add new subsection to `.claude/templates/composition-diagram.md` under the appropriate category. Describe: what the template contains, what patterns it embeds, kinds of tasks suited for, at least two concrete examples. For new template files, also write the template file itself (e.g., `.claude/templates/evaluator/migration.md` if Recommendation 1 from Phase 1 is now promoted).
- **Pattern modifications**: edit the existing pattern description. Replace the old description entirely — do not preserve both versions.
- **Pattern deprecations**: remove the pattern with a brief note explaining why.

After applying, verify consistency with related templates.

#### Update `.claude/templates/composition-diagram.md` for any template file change

`composition-diagram.md` is the catalogue that `create-next-task` reads. Any new/renamed/removed/materially-changed template file must be reflected there in the same review-fix pass — otherwise the change is dead code.

For **new template files**:
1. Add a descriptive subsection under the right category heading. The subsection must explain what the template contains, what patterns, what tasks suited for, and at least two concrete examples.
2. If the category previously held only one template, rewrite the heading from singular to plural and add selection guidance for when to pick each variant.
3. Add a one-line entry to the `Template Reference` list at the bottom, under the correct subsection.

For **renamed or moved template files**: update subsection heading and any prose referencing old path; update `Template Reference` entry; search for stale references elsewhere.

For **removed template files**: delete subsection; remove from `Template Reference`; rewrite the "Composition Example" if the removed template was cited.

For **material changes to an existing template's purpose or applicability**: update "Suited for" list, examples, any contrast in sibling selection guidance.

Verification checklist:
- Every file under `.claude/templates/` tracked in git has a subsection in `composition-diagram.md` or is a documented sub-component.
- Every subsection points to a file that exists.
- The `Template Reference` list and per-category subsections agree.

If you made template changes but decided no `composition-diagram.md` update was needed, state explicitly in the handoff that the catalogue was reviewed and unchanged, with reasoning.

### Validation

Phase 2 is markdown-only. Run the grep sweep as the primary validation:

```
rg -n --pcre2 "\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))" frameworks/praxis/routes/
rg -n "\.claude/parallel-worktrees" frameworks/praxis/routes/
```

Any hit must be documented in the sweep table as intentional OR must be further rewritten. Any parallel-worktrees hit must be in `work-next/` only, with count equal to source count.

If the fixes touched more than just `frameworks/praxis/routes/` (e.g., `.claude/templates/` for a template catalogue update), run `type-check`, `lint`, `test` per `.claude/config/commands.json` for completeness. Address any failures, including pre-existing ones (per the `fix-all-errors` lesson).

### Progress Documentation

Record a progress session documenting what was fixed, which findings were addressed, and the validation outcome. Use `type: review-fix` for the progress index entry.

### Apply Lesson Changes

For each approved lesson recommendation:

- **Weight adjustments**: Edit `.claude/lessons/index.yaml` to update `weight` on the relevant entry.
- **Summary rewrites**: Edit `.claude/lessons/index.yaml` `summary` field. Edit the corresponding `.claude/lessons/{id}.md` detail file if needed.
- **Deprecation**: Remove entry from `.claude/lessons/index.yaml`, delete `.claude/lessons/{id}.md`, decrement `total_lessons`.
- **New lessons**: Write `.claude/lessons/{id}.md` first, then edit `.claude/lessons/index.yaml` to append entry and increment `total_lessons`.

### Recommend Re-Review

After fixes, recommend running a Phase 2 re-review if the remediation was non-trivial. Small touch-ups (e.g., one missed rewrite, one sweep-table row addition) don't warrant a re-review; broader remediation (e.g., a systemic miss across multiple routes) does.

---

## Task Creation Path

For findings the human chose to defer to tasks.

### Template Selection

Read `.claude/templates/composition-diagram.md` to select templates:

- **Generator**: Match the fix type. For Phase 2-flavoured follow-ups (additional route rewrites, sweep-table extensions), `generator/coordinated-fix.md` is the reuse target. For template catalogue work, `generator/skill-implementation.md`.
- **Evaluator**: `evaluator/prompt.md` — internally determines which checks to run.
- **Documentation**: `documentation/standard.md` — autonomously applies deviation format if generator reports one.

### Compose Task Folders

Create a complete task folder under `.claude/specs/frameworks-and-routes/tasks/{task-id}/`:

```
{task-id}/
  index.yaml
  manifest.yaml
  generator/prompt.md
  evaluator/prompt.md
  documentation/prompt.md
  handoffs/
```

Write `index.yaml` per `.claude/references/task-folder-schema.md`, `manifest.yaml` per `.claude/references/manifest-schema.md`. Pre-fill step prompts with the specific finding context.

Write a `tasks/{task-id}.md` task-context file with:
- Review finding ID(s) and description
- Review analysis
- Any human instructions
- Files to examine, patterns to follow

### Update Task Index

Append each task to `.claude/specs/frameworks-and-routes/tasks/index.yaml`:

```yaml
  - id: {task-id}
    title: "Fix: {description}"
    phase: 2
    folder: tasks/{task-id}/
    status: pending
    complexity: {estimate}
    dependencies: [far-2-1]
    validations: []   # for markdown-only; populate if code
    requires_human_review: false
    failure_count: 0
    last_failure_reason:
    diagrams: []
    deviations: []
    lessons: []
```

Increment `meta.total_tasks`.

### Sub-Phase Creation

If findings warrant a sub-phase (multiple interdependent tasks), use fractional phase `2.5`. Task IDs: `far-2.5-1`, `far-2.5-2`, etc., with `far-2.5-review` at the end. Add `phase: 2.5` entry to `meta.phases`.

### Apply Lesson and Template Changes

Even when code fixes are deferred, lesson and template catalogue changes are always applied inline (metadata, not code).

### Narrate

Report created tasks, IDs, descriptions, phase.

---

## Output Format

### Inline Execution Output

The handoff is the code changes + progress session at `.claude/specs/frameworks-and-routes/progress/session-{NNN}.md`, plus a review-fix-result handoff at `handoffs/review-fix-result.md` with:

```markdown
# Review Fix: Phase 2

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
- [list of lesson index changes]

## Template Catalogue Changes Applied
- [list of pattern additions, modifications, or deprecations]
- Composition diagram sync: [describe updates, or state "reviewed, no changes needed" with reasoning]

## Validation
[grep sweep output, type-check/lint/test results if applicable]
```

### Task Creation Output

Report:
- Number of tasks created
- Task IDs and titles
- Phase assignment
- Whether sub-phases were created
- Lesson changes applied (inline regardless)
- Template catalogue changes applied (inline regardless)
