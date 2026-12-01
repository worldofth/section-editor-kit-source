# Review Fix — far-1-review (Phase 1)

Instructions for remediating findings from the Phase 1 review report. This prompt adapts `.claude/templates/review/review-fix.md` to this task's specifics. The scope has already been decided by the human in the human-decision step — you do not re-ask. Read the human-decision handoff at `handoffs/human-decision-result.md` (passed to you by the orchestrator) and honour it as the authoritative scope.

Review report location: `.claude/specs/frameworks-and-routes/reviews/phase-1-review.md` (or `phase-1-re-review.md` if this is a re-review cycle).

## Context loading procedure

1. **Review report**: Read the report. Parse findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse the Lesson Recommendations section and the Template Catalogue Recommendations section.

2. **Human-decision handoff**: Read `.claude/specs/frameworks-and-routes/tasks/far-1-review/handoffs/human-decision-result.md`. This captures the three decisions verbatim. Your scope is whatever the human approved in Decision 1 (code findings), Decision 2 (lessons), and Decision 3 (template catalogue). **Do not re-ask the human; honour the scope as recorded.**

3. **Generator handoff for far-1-1**: Read `.claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/generator-result-*.md` (latest). The sweep table inside is your map for locating rewrite leaks — if finding C1 says "path leak in `frameworks/praxis/templates/review/review-fix.md`", the sweep table's row for that file tells you which rewrite families should have applied.

4. **Lessons index**: Read `.claude/lessons/index.yaml` for current lesson state (needed when applying Decision 2 recommendations).

5. **Task index**: Read `.claude/specs/frameworks-and-routes/tasks/index.yaml` for current task state, phase info, and `meta.total_tasks`.

6. **Config**: Read `.claude/config/commands.json` for validation commands (mostly N/A for Phase 1 but needed if remediation inadvertently touches runtime code, which shouldn't happen).

## How to work

### Step 1: Confirm scope from human-decision handoff

Summarise what the human approved in each decision. For example:

- Decision 1 scope: "Fix all" (all severities) OR "Fix C1, H1, M2 only" OR "APPROVE — no code fixes needed"
- Decision 2 scope: which specific lesson recommendations were approved, modified, or skipped
- Decision 3 scope: which specific template catalogue recommendations were approved, modified, or skipped

Present this summary at the start of your handoff so the subsequent documentation step has a clear record.

### Step 2: Assess complexity

For the approved code findings, evaluate whether the fixes fit the inline path or warrant task creation or a sub-phase. For Phase 1, the expected remediation shape is:

- **Inline fix** is the default — rewrite leaks, gotcha misses, and sweep-table reissues are contained edits to already-copied files and the handoff artifact.
- **Task creation** is unlikely for Phase 1. The migration is a single task and its remediation stays in the same files.
- **Sub-phase creation** is very unlikely — it would only apply if the review surfaced so much rework that it warrants its own review cycle (e.g., the entire migration has to be redone).

State your recommendation with rationale. If inline, proceed to Step 3.

### Step 3: Execute inline fixes

For each approved finding:

1. Read the affected files.
2. Make the targeted fix. For rewrite leaks, apply the correct path-family rule from `generator/file-manifest.md` and `generator/gotchas.md`. For sweep-table reissues, re-embed the table in the generator handoff with corrected rows. For `.claude/` source modifications (if the review surfaced them), restore the source file from `git checkout HEAD -- .claude/<path>` after confirming the restoration is safe.
3. Verify the fix landed: re-run the specific `rg` pattern from the review to confirm the leak is gone.

Fixes must **replace** the problematic content, not add workarounds alongside. If a file has an unrewritten `.claude/templates/generator/general.md` reference, edit it to read `frameworks/praxis/templates/generator/general.md`; don't leave both.

### Step 4: Apply template catalogue changes (if approved)

For each approved Decision-3 item:

- **Pattern additions**: Add or modify the relevant subsection in `.claude/templates/composition-diagram.md`. Add a concrete description of the pattern and at least two examples.
- **Pattern modifications**: Edit the existing subsection. Replace the old description — do not preserve both versions.
- **Pattern deprecations**: Remove the subsection entirely.
- **New template files**: Write the new template, then update `composition-diagram.md`'s subsection and Template Reference list.

If you modified any template file under `.claude/templates/`, verify `composition-diagram.md` still agrees with the file tree. The verification checklist at the bottom of `.claude/templates/review/review-fix.md` (the catalogue template) applies here — run through it before finishing.

### Step 5: Apply lesson changes (if approved)

For each approved Decision-2 item:

- **Weight adjustments**: Edit `.claude/lessons/index.yaml` to update the `weight` field.
- **Summary rewrites**: Edit `.claude/lessons/index.yaml` to update the `summary` field; edit the corresponding `.claude/lessons/{id}.md` detail file if its summary section also needs updating.
- **Deprecation**: Remove the entry from `.claude/lessons/index.yaml`, delete the detail file, decrement `total_lessons`.
- **New lessons**: Write `.claude/lessons/{id}.md` first, then edit `.claude/lessons/index.yaml` to append the entry and increment `total_lessons` (two-step: write detail, then edit index).

### Step 6: Validation

Phase 1 validations array is empty, so no standard type-check/lint/test/build runs. Instead, re-run the migration sweep from the review's focus area A:

```
rg -n "\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))" frameworks/praxis/
```

Expect zero hits. If hits remain, you have not finished the remediation.

If the review-fix work inadvertently touched runtime code (unexpected — this is a pure content migration), run `npm run type-check`, `npm run lint`, and relevant tests per `.claude/config/commands.json`. Fix all validation errors encountered, including pre-existing ones — `fix-all-errors` discipline applies during review-fix too.

### Step 7: Record in handoff

Do not write the progress session yourself — that is the documentation step's job. Your handoff at `handoffs/review-fix-result.md` is the input the documentation step reads. Structure it as:

```markdown
# Review Fix: Phase 1

## Scope (from human-decision handoff)

[Summarise the three decisions' scopes verbatim.]

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| C1: description | Critical | Fixed | what was changed |
| ... | ... | ... | ... |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: description | Low | Human scoped to high+medium only |

## Lesson Changes Applied
- [list of lesson index changes made]

## Template Catalogue Changes Applied
- [list of pattern additions, modifications, or deprecations]
- Composition diagram sync: [describe how composition-diagram.md was updated, or state "reviewed, no changes needed" with reasoning]

## Validation
- Migration sweep: `rg -n "..." frameworks/praxis/` → 0 hits [or N hits still remaining, with explanation]
- [any other validations run]
```

## Boundaries

- You do not modify `.claude/` source files in the framework content trees (`.claude/templates/`, `.claude/references/`, `.claude/docs/`, `.claude/diagrams/praxis/`, `.claude/scripts/`) unless the review finding explicitly instructs a correction there. The migration is additive; your remediation is also additive to the *new* tree.
- You do not write the progress session or update task status. The documentation step that follows you does both.
- You do not run `git add` or `git commit`. The orchestrator commits after the documentation step returns.
- You do not spawn sub-agents.

## Boundary exception

If Decision 1 was `APPROVE` — no code findings to fix — you still run when Decision 2 or Decision 3 has approved items. Lesson and template catalogue changes are metadata edits and are always applied inline regardless of the code-findings decision. In that case, Steps 3 and 6 become no-ops (nothing to fix, no sweep to rerun), and your handoff reflects only Steps 4 and 5 outcomes.

If Decision 1 was `APPROVE` AND Decision 2 and Decision 3 had no recommendations or all were Skipped, the orchestrator should not have routed to you at all — the review-fix step is conditional on there being something to fix. If you reach this step with nothing in scope, write a minimal handoff noting "no remediation required" and return. The documentation step will close out the review task cleanly.

## Recommend re-review

After fixes land, recommend in your handoff whether a re-review is warranted. Defaults:

- **Yes, re-review** when the review surfaced Critical or High findings that were fixed. The reviewer should verify the fixes did not introduce new issues.
- **No, proceed** when only Low/cosmetic findings were fixed, or when Decisions 2 and 3 were the only scope (metadata edits don't need re-review).

The documentation step reads this recommendation and passes it forward; the orchestrator decides whether to schedule a re-review task.
