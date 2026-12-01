# Review Fix Prompt: disc-4-review

Instructions for remediating findings from the Phase 4 review report. You are both an executor (inline fixes) and a planner (task creation for complex fixes). This template has two execution paths: fixing findings inline (direct edits) and creating follow-on tasks for deferred execution.

## Your Task

Read the Phase 4 review report, read the human-decision handoff to determine scope, then execute the approved remediation. Apply code fixes, lesson-recommendation changes, and template-catalogue updates together in a single coordinated pass.

## Context

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Review report: `.context/praxis/specs/discovery-framework/reviews/phase-4-review.md`.
Spec: `discovery-framework` at `.context/praxis/specs/discovery-framework/`.

### Context Loading Procedure

1. **Review report** — Read `.context/praxis/specs/discovery-framework/reviews/phase-4-review.md`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse the Lesson Recommendations section and the Template Catalogue Recommendations section.

2. **Human-decision handoff** — Read the human-decision handoff at `.context/praxis/specs/discovery-framework/tasks/disc-4-review/handoffs/human-decision-result-*.md` (highest-numbered iteration). This is **authoritative for scope**. The handoff records three decisions:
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

For the scoped findings, recommend one of three paths.

**Inline fix** (default for small, contained changes):
- Scoped findings affect 3 or fewer files total
- No architectural changes needed
- 1-5 findings in scope
- Typical for Phase 4: missing Boundaries statement (add paragraph to SKILL.md), phase-gate collapse (re-insert gate language at one transition), schema inconsistency with init output (align the SKILL.md element to init's schema), facilitator-notes contradiction (reconcile against framework-detail file), v1-coverage-rule missing future-direction marker (add the single sentence to Element 3)

**Task creation** (default when inline would be risky or large):
- 6+ findings, or findings collectively affect 4+ files
- Architectural change (e.g., the SKILL.md's session-loop shape is fundamentally wrong and needs re-authoring — would normally be BLOCK rather than REQUEST_CHANGES, but a bounded re-author as a follow-on task is possible)
- Rare for Phase 4 given its two-task scope

**Sub-phase creation** (default when work decomposes into multiple interdependent tasks):
- Unlikely for Phase 4

For Phase 4 findings, the **inline path is the likely default**. The findings tend to be one-paragraph additions or small section reconciliations against pattern sources. The one exception: if the SKILL.md's phase-gating is collapsed into an autonomous pipeline, inline patches are insufficient; a bounded re-author as a follow-on task preserves signal.

Present your assessment in the review-fix handoff: which path you chose and why. Proceed without re-asking the human (they have already scoped).

### Step 3 — Execute (Inline Path)

For each finding the human scoped for remediation:

1. Read the affected file(s)
2. Make the targeted fix
3. Fixes must REPLACE the problematic code, not add workarounds alongside it — when the review identifies a pattern violation or incorrect approach, replace with the correct approach; do not preserve old code as a fallback

Specific Phase 4 inline-fix examples:

- **Missing main-thread / no-sub-agent Boundaries statement** (F1 High) — add an explicit paragraph to the SKILL.md's Boundaries section naming main-thread operation, no sub-agent spawning, and phase gates as required for re-entry. Pattern this on the Boundaries section in `.frameworks/praxis/routes/create-spec/SKILL.md`.
- **Phase-gate collapse** (F1 High) — the missing gate's transition needs a "wait for user approval" (or equivalent) line inserted at the end of the affected phase. Identify the specific transition from the review report, read the SKILL.md context, insert the gate language, re-run F1's gate-count grep to confirm four matches.
- **Contract-element missing as structural section** (F3 High) — the element exists as passing prose mention but not as a distinct structural section. Add the missing H2 or H3 section with the schema documented (refer to disc-4-1's context-references.md for the authoritative four-element contract). Update the SKILL.md's internal cross-references if any.
- **Unparseable Element 4 appendix shape** (F3 High, sometimes Critical) — the documented YAML appendix schema does not parse or is self-inconsistent. Fix the schema (correct YAML indentation, fix a key name, reconcile an example field shape against the key declaration). Verify by piping the example block to `python3 -c "import yaml,sys; yaml.safe_load(sys.stdin)"`.
- **Schema inconsistency between SKILL.md and init output** (F3 High) — the SKILL.md documents loading a field that init does not produce, or uses a different field name. Align the SKILL.md to init's actual output (read `.frameworks/discovery/routes/init/SKILL.md` to see the authoritative schema). Do NOT patch init.
- **v1-coverage-rule missing future-direction marker** (F3 Medium) — add an explicit sentence to Element 3 naming CAT-style algorithmic selection as future direction and deferred in v1.
- **Facilitator-notes contradiction** (F3 Medium) — re-read the framework-detail file at `.frameworks/discovery/templates/frameworks/{framework-id}.md` and reconcile the SKILL.md's paragraph against it. Prefer the detail file where they diverge (it is the single source of truth).
- **Portability leak** (F2 High) — remove the leaking identifier; if the leak is in a code-block example, use a generic placeholder; if in prose, rewrite the sentence. Re-run the portability grep to confirm zero hits.
- **No-fix-discipline violation** (F4 Critical) — run `rm -rf .context/discovery/` (if it persists from disc-4-2's simulation), revert any unauthorized edits to `.frameworks/discovery/routes/discovery-identity/SKILL.md` or `.frameworks/discovery/routes/init/SKILL.md` using `git restore`, commit the cleanup.
- **Audit fabrication of live-facilitation coverage** (Critical) — rewrite the disc-4-2 findings.md to remove the fabricated narrative, add the named "Live facilitation not exercisable autonomously" observation to the out-of-scope section if missing, adjust the Summary and per-unit verdict table to reflect honest coverage. This is a substantial re-author of parts of findings.md; may warrant task-creation path rather than inline.

### Step 4 — Apply Lesson Changes

Apply Decision 2's approved lesson recommendations:

- **Weight adjustments** — Edit `.context/praxis/lessons/index.yaml` to update the `weight` field. For example, promoting `conversational-vs-autonomous` from 4 to 5 if Phase 4's application on a novel conversational-workshop skill (not create-spec / work-next / etc.) demonstrated it cleanly.
- **Summary rewrites** — Edit the `summary` field in index.yaml and the corresponding detail file's summary section.
- **Deprecations** — Remove the entry, delete the detail file, decrement `total_lessons`.
- **New lessons** — Write `.context/praxis/lessons/{id}.md` first, then edit `index.yaml` to append the entry and increment `total_lessons`. Categories are the closed set `platform | architecture | testing | process | react`.

### Step 5 — Apply Template Catalogue Changes

Apply Decision 3's approved template-catalogue recommendations:

- **Pattern additions** — Write new pattern descriptions. A likely Phase 4 candidate: a new `generator/session-skill.md` template capturing the conversational-skill shape (phased dialogue + state loading + contract-elements enumeration + Boundaries section for main-thread operation) that Phase 5 can use directly without re-combining create-spec and pause patterns. If approved, author the new template file, add it to `composition-diagram.md`, and note it as the suited-for option for the Phase 5 tasks.
- **Pattern modifications** — Edit existing pattern descriptions. Replace old descriptions entirely; do not preserve both versions.
- **Pattern deprecations** — Remove patterns from the catalogue with a brief note in surrounding text explaining removal.

**Critical follow-up: update `.context/praxis/templates/composition-diagram.md`.** If any template file is created, renamed, or removed, OR if an existing template's purpose/applicability changes materially, `composition-diagram.md` must be updated in the same review-fix pass. The gist:

- New template files get a subsection under the appropriate category heading (Generator Templates, Evaluator Templates, etc.) plus an entry in the `Template Reference` list.
- Renamed/moved files have their subsection heading and the `Template Reference` entry updated, and stale references elsewhere updated.
- Removed files have their subsection deleted and `Template Reference` entry removed.
- Material changes to existing templates update the "Suited for" and Examples lists plus selection-guidance prose in sibling subsections.

If you made template changes but decided `composition-diagram.md` needs no update, state that explicitly in your handoff with reasoning.

### Step 6 — Validation

Phase 4 has `validations: []` for all tasks. There are no runtime validation commands to re-run. However, after inline fixes to discovery-identity's SKILL.md or the disc-4-2 findings, you should:

- Re-run the portability grep against the updated files: `cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/routes/discovery-identity/SKILL.md .context/praxis/specs/discovery-framework/tasks/disc-4-2/generator/findings.md` — expect zero hits (or informational only in findings.md's header)
- Re-run F1's phase-gate grep: `cd /data/projects/wp-component-editor/ && rg -in "wait for user|user approval|before moving|before proceeding|confirm before|ready to proceed" .frameworks/discovery/routes/discovery-identity/SKILL.md` — expect at least four matches
- Re-run F1's main-thread check: `cd /data/projects/wp-component-editor/ && rg -in "main conversation|main-thread|does not spawn|no sub-agent|no subagent" .frameworks/discovery/routes/discovery-identity/SKILL.md` — expect at least one match
- Parse any modified inline YAML blocks to confirm syntactic validity
- Confirm `.context/discovery/` does not exist on disk

Record the re-validation outcome in the review-fix handoff.

### Step 7 — Progress Documentation

The documentation step (downstream of review-fix) writes the progress session and updates the task index. Your review-fix handoff feeds that step; you do not write the session yourself.

### Step 8 — Recommend Re-Review

After fixes are complete, decide whether a re-review is needed:

- **Yes** — if findings were High or Critical severity and remediation touched the discovery-identity SKILL.md or the disc-4-2 findings deliverable; the review report may need updated verdicts against the fixed files, especially the F6 Phase 5 replication readiness verdict
- **No** — if findings were Low or Medium and remediation was cosmetic-only; re-review would burn cycles without changing verdicts

Record your recommendation in the handoff.

## Output Format

### Inline Execution Output

Write your results to `handoffs/review-fix-result-{iteration}.md`. Structure:

```markdown
# Review Fix: Phase 4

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
- Phase-gate count: [4 matches / count if differs]
- Main-thread check: [at least 1 match / count if absent]
- Inline YAML parseability: [all parse / failures if any]
- Working-tree cleanliness: [.context/discovery/ absent / present]

## Re-Review Recommendation
- [Yes, because ... / No, because ...]
```

### No-Op Output (APPROVE with no lesson/template recommendations)

If Decision 1 was APPROVE and Decisions 2 and 3 were empty, write a minimal handoff:

```markdown
# Review Fix: Phase 4 (No-op)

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
