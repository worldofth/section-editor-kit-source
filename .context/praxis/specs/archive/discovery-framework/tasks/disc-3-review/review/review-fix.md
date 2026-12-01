# Review Fix Prompt: disc-3-review

Instructions for remediating findings from the Phase 3 review report. You are both an executor (inline fixes) and a planner (task creation for complex fixes). This template has two execution paths: fixing findings inline (direct edits) and creating follow-on tasks for deferred execution.

## Your Task

Read the Phase 3 review report, read the human-decision handoff to determine scope, then execute the approved remediation. Apply code fixes, lesson-recommendation changes, and template-catalogue updates together in a single coordinated pass.

## Context

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Review report: `.context/praxis/specs/discovery-framework/reviews/phase-3-review.md`.
Spec: `discovery-framework` at `.context/praxis/specs/discovery-framework/`.

### Context Loading Procedure

1. **Review report** — Read `.context/praxis/specs/discovery-framework/reviews/phase-3-review.md`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse the Lesson Recommendations section and the Template Catalogue Recommendations section.

2. **Human-decision handoff** — Read the human-decision handoff at `.context/praxis/specs/discovery-framework/tasks/disc-3-review/handoffs/human-decision-result-*.md` (highest-numbered iteration). This is **authoritative for scope**. The handoff records three decisions:
   - Decision 1: which code findings the human approved for remediation (or "all", or specific IDs, or exclusions)
   - Decision 2: which lesson recommendations to apply
   - Decision 3: which template-catalogue recommendations to apply

   **Important semantic-drift note**: the review-fix template catalogue describes a "Step 1: Present findings / Step 2: Get Human Scoping Decisions" flow that assumes this step handles scoping itself. In this task's pipeline, scoping has already happened in the preceding human-decision step. Do NOT re-ask the human for scope. Read the human-decision handoff, treat its recorded decisions as authoritative, and proceed to Step 3 (Assess Complexity) directly.

3. **Lessons index** — Read `.context/praxis/lessons/index.yaml` for current lesson state (needed when applying lesson recommendations).

4. **Task index** — Read `.context/praxis/specs/discovery-framework/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count.

5. **Composition diagram** — Read `.context/praxis/templates/composition-diagram.md` (needed when selecting templates for any follow-on tasks and when applying template-catalogue updates).

6. **Config** — Read `.context/praxis/config/commands.json` for validation commands.

## How to Work

### Step 1 — Acknowledge Scope from Human-Decision

Read the human-decision handoff's three decisions. Write them out at the top of your review-fix session as a scope acknowledgement:

- Code findings to fix: [list IDs from Decision 1, or "none (APPROVE)", or "all (REQUEST_CHANGES all)"]
- Lesson recommendations to apply: [list from Decision 2, or "none"]
- Template catalogue recommendations to apply: [list from Decision 3, or "none"]

If Decision 1 is APPROVE and Decisions 2 and 3 are also empty/skipped, the review-fix step is a no-op — record the no-op in your handoff and exit cleanly. The task still passes; the pipeline continues to documentation.

If Decision 1 is BLOCK, the pipeline should not have reached this step. If you find yourself here with a BLOCK decision, stop and flag — this is an orchestrator bug.

### Step 2 — Assess Complexity

For the scoped findings, recommend one of three paths. Use thresholds as defaults; the human has already made the fix-vs-defer call, so your job is execution-mode selection, not re-scoping.

**Inline fix** (default for small, contained changes):
- Scoped findings affect 5 or fewer files total
- No architectural changes needed
- 1-3 findings in scope
- Typical for Phase 3: portability leaks (find-and-replace in routes.md or init SKILL.md), framework-registry count fix (swap one integer, add one entry), trigger-phrase syncs (copy-edit a markdown bullet)

**Task creation** (default when inline would be risky or large):
- 4+ findings, or findings collectively affect 6+ files
- Architectural change (new abstractions, different flow)
- Unlikely for Phase 3 given its narrow scope

**Sub-phase creation** (default when work decomposes into multiple interdependent tasks):
- Unlikely for Phase 3; would apply only if the review surfaces a systemic init-route design issue that requires a fresh authoring pass

For Phase 3 findings, the **inline path is overwhelmingly likely**. The review's Phase 3-specific focus areas (F1-F6) all produce findings that are single-file edits or at most two-file edits. The one exception: if a no-fix-discipline violation (disc-3-2 left `.context/discovery/` on disk, or modified init's SKILL.md) is surfaced as Critical, the inline path still handles it — the fix is `rm -rf .context/discovery/` plus reverting any unauthorized edits to the init SKILL.md.

Present your assessment in the review-fix handoff: which path you chose and why. Proceed without re-asking the human (they have already scoped).

### Step 3 — Execute (Inline Path)

For each finding the human scoped for remediation:

1. Read the affected file(s)
2. Make the targeted fix
3. Fixes must REPLACE the problematic code, not add workarounds alongside it — when the review identifies a pattern violation or incorrect approach, replace with the correct approach; do not preserve old code as a fallback

Specific Phase 3 inline-fix examples:

- **Portability leak in init SKILL.md** (F2 High) — remove the leaking identifier; if the leak is in an inline scaffold body, update the scaffold body to use generic phrasing; if in prose, rewrite the sentence
- **Framework-count registry error** (F3 High) — edit the inline YAML code block under `### File 1 of 9` in the init SKILL.md to add the missing entry (likely `three-word-brief-voice` if Option A was not fully applied) and update `total_frameworks:` to 13
- **Trigger-phrase divergence** (routes.md vs SKILL.md, F6) — reconcile by editing whichever source was incorrect (usually routes.md's init entry since the SKILL.md frontmatter is the authoritative description)
- **Acceptance Reasoning drift** (F5 Medium-High) — this is unusual to fix after the fact because the deliverable (init SKILL.md) may already be correct and only the handoff was boilerplate. Option A: leave the deliverable alone, record a lesson that future generators should re-read their own Acceptance Reasoning against the file before handoff. Option B: if the handoff's drift masked a real structural gap in the file, fix the file and update the handoff in a review-fix commit.
- **No-fix-discipline violation** (F4 Critical) — run `rm -rf .context/discovery/` (if it persists), revert any unauthorized edits to `.frameworks/discovery/routes/init/SKILL.md` using `git restore`, and commit the cleanup

### Step 4 — Apply Lesson Changes

Apply Decision 2's approved lesson recommendations:

- **Weight adjustments** — Edit `.context/praxis/lessons/index.yaml` to update the `weight` field on the relevant entry. For example, promoting `three-layered-portability-discipline` from 3 to 4 because Phase 3 is the second consecutive framework-layer authoring phase it applied cleanly to.
- **Summary rewrites** — Edit `.context/praxis/lessons/index.yaml` `summary` field; edit the corresponding `.context/praxis/lessons/{id}.md` detail file's summary section if one exists.
- **Deprecations** — Remove the entry from `index.yaml`, delete the detail file, decrement `total_lessons`.
- **New lessons** — Write `.context/praxis/lessons/{id}.md` first, then edit `.context/praxis/lessons/index.yaml` to append the entry and increment `total_lessons`. Use the template at `.context/praxis/templates/lesson-detail.md` as the structural starting point. Categories are the closed set `platform | architecture | testing | process | react`.

### Step 5 — Apply Template Catalogue Changes

Apply Decision 3's approved template-catalogue recommendations:

- **Pattern additions** — Write new pattern descriptions to relevant template files, or create new sections in the catalogue as appropriate.
- **Pattern modifications** — Edit existing pattern descriptions. Replace old descriptions entirely; do not preserve both versions.
- **Pattern deprecations** — Remove patterns from the catalogue with a brief note in surrounding text explaining removal.

**Critical follow-up: update `.context/praxis/templates/composition-diagram.md`.** If any template file is created, renamed, or removed, OR if an existing template's purpose/applicability changes materially, `composition-diagram.md` must be updated in the same review-fix pass. See the `composition-diagram.md sync` subsection in `.context/praxis/templates/review/review-fix.md` for the detailed protocol. The gist:

- New template files get a subsection under the appropriate category heading (Generator Templates, Evaluator Templates, etc.) plus an entry in the `Template Reference` list.
- Renamed/moved files have their subsection heading and the `Template Reference` entry updated, and stale references elsewhere updated.
- Removed files have their subsection deleted and `Template Reference` entry removed.
- Material changes to existing templates update the "Suited for" and Examples lists plus selection-guidance prose in sibling subsections.

If you made template changes but decided `composition-diagram.md` needs no update, state that explicitly in your handoff with reasoning.

### Step 6 — Validation

Phase 3 has `validations: []` for all tasks. There are no runtime validation commands to re-run. However, after inline fixes to the init SKILL.md, you should:

- Re-run the portability grep against the updated files: `cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/` — expect zero hits
- Parse any modified inline YAML blocks to confirm syntactic validity
- Re-count the framework registry entries if a count-related fix was applied

Record the re-validation outcome in the review-fix handoff.

### Step 7 — Progress Documentation

The documentation step (downstream of review-fix) writes the progress session and updates the task index. Your review-fix handoff feeds that step; you do not write the session yourself.

### Step 8 — Recommend Re-Review

After fixes are complete, decide whether a re-review is needed:

- **Yes** — if findings were High or Critical severity and remediation touched the init SKILL.md or the audit deliverable; the review report may need updated verdicts against the fixed files. The re-review runs phase-3-re-review.md; the template supports it via the "Re-review scoping" clause.
- **No** — if findings were Low or Medium and remediation was cosmetic-only; re-review would burn cycles without changing verdicts.

Record your recommendation in the handoff.

## Output Format

### Inline Execution Output

Write your results to `handoffs/review-fix-result-{iteration}.md`. Structure:

```markdown
# Review Fix: Phase 3

## Scope Acknowledgement
- Code findings to fix: [from Decision 1]
- Lesson recommendations: [from Decision 2]
- Template catalogue recommendations: [from Decision 3]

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
- [list of lesson index changes made, e.g. weight adjustments, new lessons, deprecations]

## Template Catalogue Changes Applied
- [list of pattern additions, modifications, or deprecations made to template files]
- Composition diagram sync: [describe how `templates/composition-diagram.md` was updated, or state "reviewed, no changes needed" with reasoning]

## Re-Validation
- Portability grep: [zero hits / list hits if any remain]
- Inline YAML parseability: [all parse / failures if any]
- Registry count check: [total_frameworks matches actual entry count — yes/no]

## Re-Review Recommendation
- [Yes, because ... / No, because ...]
```

### No-Op Output (APPROVE with no lesson/template recommendations)

If Decision 1 was APPROVE and Decisions 2 and 3 were empty, write a minimal handoff:

```markdown
# Review Fix: Phase 3 (No-op)

Decision 1 was APPROVE. Decisions 2 and 3 had no recommendations to apply.
No review-fix actions were taken. The pipeline proceeds to documentation.
```

## Boundaries

- You do not modify `.claude/` or run any project-specific tooling.
- You do not re-run the review prompt's analysis. If you find the human's scope produces an outcome you disagree with, record the disagreement in your handoff; do not override.
- You do not stage or commit git changes. The orchestrator commits after documentation returns.
- You do not spawn sub-agents for fix execution unless Step 2's assessment explicitly recommends task creation AND the human's scoping decision supports it.

## On Retry

If this is a retry of review-fix, the previous attempt's changes are already on disk. Read the evaluator's findings (or the documentation step's failure reason) and apply targeted adjustments. Do not re-run the entire scope; the human's scoping decision has not changed.
