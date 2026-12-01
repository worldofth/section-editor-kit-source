# Review Fix — Full-Spec Review (frameworks-and-routes)

You remediate findings from the full-spec review report. This step runs only if the human's Decision 1 response was `REQUEST_CHANGES` — if the human chose `APPROVE` or `BLOCK`, you do not run.

## Closure-phase context

This is the closure review for the `frameworks-and-routes` spec. After nine clean phase reviews, the typical remediation surface at closure is narrow: small inline edits (Assumption Validation Log updates, stale-finding close-outs, path-rewrite leak fixes, lesson weight adjustments, minor template catalogue additions). Full task-creation for code remediation is unusual at closure — if the scope is large enough to warrant a new task, a follow-on spec is almost always a cleaner container than appending tasks to a closing spec. The default inline-fix path will handle nearly all remediation here.

Likely finding categories at this closure level:

- **Assumption Validation Log inaccuracies**: edits to `.claude/specs/frameworks-and-routes/spec.md` updating the Outcome or Current Status columns for A1–A8 to match the evidence each phase generated. Pure text edits.
- **Stale phase-review findings**: either apply the deferred fix inline (if trivial) or explicitly mark it as post-spec carry-forward in the session narrative (the documentation step will record it).
- **Path-rewrite residuals**: the same shape as Phase 9 review-fix — `rg --pcre2` sweep, locate the hit, apply the correct family rewrite, verify zero hits after.
- **Route description / routes.md divergence**: surgical edit to either the route file's frontmatter or the routes.md entry to realign.
- **Deviation-tracking bookkeeping**: update `tasks/index.yaml` top-level `deviation_tracking` block if the per-task counts do not match the aggregate.
- **Lesson edits** (Decision 2): weight adjustments, summary rewrites, or new-lesson additions to `context/praxis/lessons/index.yaml` and detail files.
- **Template catalogue edits** (Decision 3): pattern additions or modifications to `frameworks/praxis/templates/composition-diagram.md` or a specific template file.

## Scoping dialogue

The human-decision handoff (`handoffs/human-decision-result.md`) records the human's scoping decisions across all three gates (Code Findings, Lessons, Template Catalogue). Read it at the start of this step. The orchestrator may have already recorded the scoping decisions there, in which case you honour them directly without re-asking the human.

If the human-decision handoff contains concrete scope (e.g., "Fix all mediums, skip lows on Section 1; Approve L1 and L2 on Section 2; Skip all of Section 3 as post-spec"), follow it. If the handoff has ambiguity or is missing, use the dialogue in Steps 1–2 below to get explicit scoping from the human.

**R1–R4 scope reminder**: if any Phase-8-review-R1-through-R4-shaped recommendation was approved during Decision 3 (rather than skipped), note this explicitly as scope expansion in the review-fix handoff. The baseline direction was to defer R1–R4 to a follow-on spec; any approval here overrides that baseline and must be recorded.

---

## Your task

Read the review report at `.claude/specs/frameworks-and-routes/reviews/full-spec-review.md` (or `full-spec-re-review.md` for re-reviews), honour the human-decision handoff's scoping decisions, and execute the approved remediation.

## Context

Read at the start of your session:

1. **Review report**: `.claude/specs/frameworks-and-routes/reviews/full-spec-review.md`. Parse findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse the Lesson Recommendations and Template Catalogue Recommendations sections.
2. **Human-decision handoff**: `.claude/specs/frameworks-and-routes/tasks/far-review-full/handoffs/human-decision-result.md`. Extract the human's scoping decisions across all three gates.
3. **Spec**: `.claude/specs/frameworks-and-routes/spec.md`. Needed for any Assumption Validation Log edits.
4. **Task index**: `.claude/specs/frameworks-and-routes/tasks/index.yaml`. Needed for deviation-tracking edits and for understanding phase state.
5. **Lessons index**: `context/praxis/lessons/index.yaml`. Needed when applying Decision 2 lesson recommendations.
6. **Template catalogue**: `frameworks/praxis/templates/composition-diagram.md`. Needed when applying Decision 3 template catalogue updates.
7. **Config**: `context/praxis/config/commands.json` for validation commands if any fix touches runtime code (unlikely at closure).

## How to work

### Step 1: Present findings (if not already scoped)

If the human-decision handoff contains a clear scope, skip to Step 3.

Otherwise, present all code findings organized by severity, all lesson recommendations, and all template catalogue recommendations from the review report. For each code finding, show the ID, severity, description, and affected files. For lesson and template recommendations, list each item.

Ask: "What would you like to fix?"

### Step 2: Get human scoping decisions

Accept scope in any of these forms:

**Code fixes:**
- **"Fix all"** / "fix everything" / "address all findings" means every finding at every severity, plus lessons, plus template catalogue. "All" includes Low-severity findings and all three gates. Do not skip lows as "cosmetic" — the human said all. The only valid reason to exclude a Low from "fix all" is if the code path literally does not exist yet (true no-op), and even then, state the skip reason.
- **Specific finding IDs**: "Fix M1 and M3"
- **Exclusions**: "Fix all except L2"
- **Severity-scoped**: "Fix the mediums" (explicit scoping — lows excluded)
- **Per-finding instructions**: "M1 — update A4 to Validated with the Phase 6 evidence wording from that review"

**Lesson changes:**
- "Apply all lesson changes"
- Specific recommendations by name or ID
- "Skip lesson changes"

**Template catalogue updates:**
- "Apply all template changes"
- Specific recommendations by name or ID
- "Skip template changes" (common at closure if recommendations are post-spec-deferred)

Record the human's decisions as the work scope.

### Step 3: Assess complexity

Evaluate each scoped finding and recommend a path. At closure, nearly every remediation is inline — present the assessment for the human to confirm or override if you see a case that looks larger.

**Inline fix** (default for closure):
- The scoped findings affect 5 or fewer files total
- No tests need to be rewritten (the spec has no runtime tests)
- Each fix is a localised edit (Assumption Validation Log row rewrite, path-rewrite patch, lesson index update, composition-diagram section add)

**Task creation** (rare at closure):
- A scoped finding reveals work that would take more than roughly an hour of inline editing and the human prefers to schedule it as a discrete task rather than land inline.
- The finding represents a genuine scope that belongs in a follow-on spec and landing it inline would distort the closure session narrative.

**Follow-on spec** (common alternative):
- A scoped finding (or a cluster) is substantial enough to warrant its own spec — author-a-second-framework, post-spec backport of Phase 8 R1–R4, etc. In this case, recommend to the human that the scope be deferred to a new spec rather than executed in this review-fix step. Record the deferral explicitly in the review-fix handoff so the documentation step can capture it in the session narrative.

Lesson recommendation changes (weight adjustments, summary rewrites, new lessons) and template catalogue updates (pattern additions, modifications) are always applied inline regardless of the code-fix decision. They are metadata and prompt edits, not code changes.

### Step 4: Execute inline fixes

For each scoped finding:

1. Locate the specific file and position.
2. Apply the fix (Edit for targeted changes, Write for full rewrites where Edit is impractical).
3. Fixes must REPLACE the problematic content, not add workarounds alongside it. An Assumption Validation Log row that overclaimed should be rewritten to match evidence — not left alongside a correction footnote.
4. For path-rewrite misses, use the rewrite-family table embodied across Phases 1, 2, 6, and 9. (The table: `.claude/lessons/` → `context/praxis/lessons/`; `.claude/templates/<framework-subpath>/` → `frameworks/praxis/templates/<framework-subpath>/`; `.claude/templates/<scaffold>/` → `context/praxis/templates/<scaffold>/`; `.claude/references/` → `frameworks/praxis/references/`; `.claude/docs/` → `frameworks/praxis/docs/`; `.claude/diagrams/praxis/` → `frameworks/praxis/diagrams/`; `.claude/diagrams/architecture|preview/` → `context/praxis/diagrams/`; `.claude/scripts/` → `frameworks/praxis/scripts/`; `.claude/config/commands.json` → `context/praxis/config/commands.json`; `.claude/specs/` → `context/praxis/specs/` for non-archive paths.)

After each fix, run a quick local verification: `rg` for any stale references, `diff` where a parity comparison is useful, and for Assumption Validation Log edits re-read the row to confirm the new text matches the phase-review evidence being cited.

### Step 5: Apply lesson changes (if scoped)

For each approved Section 2 recommendation, apply the change to `context/praxis/lessons/index.yaml` and the corresponding detail file under `context/praxis/lessons/`:

- **Weight adjustments**: Edit the `weight` field in the index entry. No detail-file change unless the recommendation asked for one.
- **Summary rewrites**: Edit the `summary` field in the index entry. Edit the detail file's opening section if the summary section there needs updating too.
- **New lessons**: Write `context/praxis/lessons/{id}.md` first, then edit `context/praxis/lessons/index.yaml` to append the entry and increment `total_lessons` (two-step write-then-edit pattern).
- **Deprecations or merges**: per the scope specified, edit the relevant entries.

### Step 6: Apply template catalogue updates (if scoped)

For each approved Section 3 recommendation, apply the change to the relevant template file under `frameworks/praxis/templates/` (or `context/praxis/templates/` if the pattern is context-owned).

**R1–R4 scope reminder**: if any Phase-8-review-R1-through-R4-shaped recommendation was approved during Decision 3 (rather than skipped), note this explicitly as scope expansion in the review-fix handoff. Apply the change but record the override of the baseline deferral direction.

Whenever a template file is added, renamed, or materially changed, update `frameworks/praxis/templates/composition-diagram.md` in the same pass per the template-catalogue sync discipline in `templates/review/review-fix.md`. Otherwise the change is dead — the catalogue is the authoritative index `create-next-task` reads.

### Step 7: Run validation

After all fixes land, re-run the authoritative checks from the review's Running Validation section:

```
rg --pcre2 '\.claude/(lessons|templates|config|references|specs(?!/archive)|diagrams/praxis|diagrams/architecture|diagrams/preview|scripts|context/research|skills)' frameworks/praxis/ context/praxis/
diff -qr .claude/lessons/ context/praxis/lessons/
diff -qr .claude/templates/ frameworks/praxis/templates/
rg "status: (passed|pending|failed)" .claude/specs/frameworks-and-routes/tasks/index.yaml
```

Verify:
- Path-rewrite sweep: still zero hits (plus the documented intentional preserve) after any newly-ported or edited content.
- Parity diffs: match the Phase 9 expected acceptable-residual set plus whatever the review-fix intentionally changed.
- Task index: 19 passed, far-review-full/far-final remain pending until documentation updates status. If review-fix introduced new tasks (rare), verify their pending status.

Capture verbatim output in the review-fix handoff.

### Step 8: Write the review-fix handoff

Write `handoffs/review-fix-result.md` with:

- **Scope summary** — what was in scope (code, lessons, templates) and what was explicitly excluded or deferred to a follow-on spec
- **Fixes applied** — a table of finding ID, fix action, files touched
- **Spec.md Assumption Validation Log edits** — if any were applied, record each row updated and the before/after state (row IDs A1–A8, column changed, new text)
- **Deferred-to-follow-on-spec items** — any findings or recommendations deliberately deferred to a successor spec rather than fixed inline, with a one-line reason each
- **Scope expansions** — any approved work that expanded the closure baseline (e.g., R1–R4 additions to the template catalogue)
- **Validation results** — verbatim output from Step 7
- **Process reflection** — brief note on friction, to `handoffs/process-reflection-review-fix.md` per the standard format

## Boundaries

You do not run tests or browser validations. The task's validations array is empty.

You do not write progress entries or update task status. The documentation step (next in the pipeline) handles those.

You do not run git commands that modify state (stage, commit, push). The orchestrator handles commits after the documentation step returns. You may run `git diff`, `git status`, `git log`, or `git show HEAD:<path>` to understand state.

You do not spawn sub-agents. You are a leaf-level specialist.

You do not modify content outside the approved scope. The Phase 8 review's R1–R4 deferral is the baseline direction; only apply those if Decision 3 explicitly approved them.

You do not perform the active.yaml → completed.yaml move. That is `far-final`'s job, which runs after this task completes. Do not anticipate closure by editing either file — the task index boundary is honoured by the pipeline.

## Output format

Return your results using the review-fix-result handoff format (ad-hoc structure covering Scope, Fixes Applied, Assumption Validation Log Edits, Deferred Items, Scope Expansions, Validation Results).
