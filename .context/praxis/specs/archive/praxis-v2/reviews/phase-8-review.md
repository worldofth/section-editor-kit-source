# Phase 8 Review: Consolidation and Cutover

## Summary

Phase 8 executed the final cutover from the parallel `.claude-new/` build directory to the production `.claude/` path, archived 18 completed specs, wrote system documentation, and cleaned up the backup directory. The work was overwhelmingly mechanical (renames, moves, path reference updates) with two substantive discoveries fixed in-flight: stale lesson weights caught during pre-cutover verification (pv2-8-1) and a lost `active.yaml` entry caught during e2e verification (pv2-8-4). The system is structurally sound and self-consistent at its final location.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/pre-cutover-report.md` | +257 (new) | WARN |
| `.claude/specs/praxis-v2/e2e-verification-report.md` | +159 (new) | WARN |
| `.claude/README.md` | +108/-3 (rewrite) | PASS |
| `.claude/specs/active.yaml` | restored praxis-v2 entry | PASS |
| `.claude/specs/completed.yaml` | +57 (18 entries) | PASS |
| `.claude/docs/getting-started.md` | +2 (deprecation notice) | PASS |
| `.claude/docs/skills-reference.md` | +2 (deprecation notice) | PASS |
| `.claude/docs/troubleshooting.md` | +2 (deprecation notice) | PASS |
| `.claude/lessons/index.yaml` | fixed 2 weights | PASS |
| `.claude/templates/tasks-index.yaml` | +1 (folder field) | PASS |
| `.gitignore` | -2 (removed .claude-old entry) | PASS |
| `.claude/templates/progress.md` | -158 (deleted) | PASS |
| ~1440 files | renames from .claude-new to .claude | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Pre-cutover report has nonsensical self-references after rename**
**Severity**: Medium
**File(s)**: `.claude/pre-cutover-report.md`
**Description**: The pre-cutover report was written when the system lived at `.claude-new/` and the old system at `.claude/`. During the rename ceremony (pv2-8-2), the 142-file path reference update changed `.claude-new/` to `.claude/` in this report too. The result is sentences like "The following skills exist in `.claude/` but NOT in `.claude/`" (line 34), "Exists in `.claude/templates/` but not in `.claude/templates/`" (line 97), and "Identical between .claude/ and .claude/" (line 109). The report is now internally incoherent -- every comparative statement between the old and new directories reads as a comparison of a directory with itself.
**Recommendation**: This report is a historical artifact of pv2-8-1 and will not be consulted operationally. Two options: (a) add a note at the top explaining the path rewriting and that `.claude/` in comparative contexts originally meant `.claude-new/`, or (b) move it into the spec's progress directory where it is clearly scoped as a historical document. Option (a) is simpler and preserves it as an accessible reference.

**M2: `total_tasks: 34` in tasks/index.yaml is incorrect**
**Severity**: Medium
**File(s)**: `.claude/specs/praxis-v2/tasks/index.yaml` (line 6)
**Description**: The meta field `total_tasks: 34` does not match the actual count. There are 38 task entries total (35 passed + 3 superseded). If the intent is to count non-superseded tasks, the value should be 35. If the intent is all entries, it should be 38. The e2e verification report correctly observes "38 task entries" but characterizes this as a minor metadata discrepancy. Session-046 also narrates "34 tasks across 8 phases" which perpetuates the inaccuracy.
**Recommendation**: Update `total_tasks` to 38 (total entries) since that is what a reader counting `- id:` lines would find. The superseded count (3) is derivable from status fields and does not need a separate metadata entry.

### Low

**L1: `current_phase: 1` is stale**
**Severity**: Low
**File(s)**: `.claude/specs/praxis-v2/tasks/index.yaml` (line 3)
**Description**: The `current_phase` field was set to 1 at creation and never updated. All 8 phases are complete. No skills read this field (confirmed by grep of `.claude/skills/`), so this has zero operational impact, but it is misleading if a human reads the index.
**Recommendation**: Update to `current_phase: 8` or remove the field entirely since the spec is about to be moved to completed status.

**L2: E2E report undercounts review templates (3 vs 4)**
**Severity**: Low
**File(s)**: `.claude/specs/praxis-v2/e2e-verification-report.md` (line 98)
**Description**: The template library section reports "Review | 3 | PASS" but the `templates/review/` directory contains 4 files: `phase-review.md`, `full-spec-review.md`, `review-fix.md`, and `human-decision.md`. The `human-decision.md` template was not counted. The total template count (34) is also off by 1 as a result. The composition diagram's inventory section (lines 245-247) also lists only 3 review templates, omitting `human-decision.md` from the individual listing despite referencing it in the pipeline description (line 224).
**Recommendation**: No action needed on the e2e report (historical artifact). If the composition diagram is updated in the future, add `human-decision.md` to the review template inventory for completeness.

**L3: Pre-cutover report location is unconventional**
**Severity**: Low
**File(s)**: `.claude/pre-cutover-report.md`
**Description**: The pre-cutover report sits at the top level of `.claude/` rather than inside the spec directory at `.claude/specs/praxis-v2/`. All other spec artifacts (e2e report, reviews, progress sessions) live under the spec path. This report is the only spec-specific artifact at the `.claude/` root.
**Recommendation**: Move to `.claude/specs/praxis-v2/pre-cutover-report.md` for consistency. Alternatively, leave it where it is with the rationale that it describes the state of `.claude/` itself and is not strictly a spec artifact.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| active.yaml paths resolve | PASS | Both `section-selector-enhancement` and `praxis-v2` directories exist |
| completed.yaml paths resolve | PASS | All 18 archive directories exist at their declared paths |
| No stale .claude-new/ operational refs | PASS | Zero references outside historical narrative in praxis-v2 spec |
| No stale .claude-old/ references | PASS | Directory removed, gitignore entry removed, no references remain |
| Application diagrams preserved | PASS | 5 architecture + 2 preview diagrams + README.md all present |
| settings.local.json preserved | PASS | Exists at `.claude/settings.local.json` |
| v1 docs deprecation notices | PASS | 3 of 4 docs have notices; philosophy-guide.md correctly left untouched |
| README.md references all 5 praxis diagrams | PASS | All 5 referenced by name in context |
| README.md references composition diagram | PASS | Referenced in Templates section and Quick Reference |
| CLAUDE.md minimal and correct | PASS | Points to commands.json, active.yaml, completed.yaml |
| Lessons index consistent | PASS | 17 entries, 17 .md files, weights corrected in pv2-8-1 |
| Pipeline execution | NOT TESTED | Structural verification only -- execution requires human invocation of `/work-next` |

## What's Good

1. **The active.yaml regression catch was excellent.** The rename ceremony silently overwrote active.yaml with a version missing the praxis-v2 entry. The e2e verification task (pv2-8-4) caught and fixed this immediately. Without the explicit verification step, this would have been a subtle operational failure discovered much later.

2. **Historical narrative preservation was handled thoughtfully.** The decision to leave 15 `.claude-new` references in progress sessions and reviews untouched (rather than rewriting them to `.claude/`) preserves the documentary record. These are clearly historical contexts, not operational paths.

3. **The deprecation-over-deletion approach for v1 docs is sound.** Adding a redirect notice at the top of each file is lightweight, non-destructive, and gives downstream readers a clear path to current documentation. Leaving `philosophy-guide.md` untouched because its content transcends the v1/v2 boundary shows good judgment.

4. **The README is well-written and structurally complete.** It covers all major system components, references all diagrams by name in context (not just as a list), and serves as a genuine architectural overview rather than a template inventory.

5. **The e2e verification report's honest "NOT TESTED" for pipeline execution** follows the `out-of-scope-validation` lesson correctly. Marking structural verification as PASS and execution as explicitly untested is far more useful than a hedged "pass with caveat."

## Lesson Recommendations

### Prescribed vs Applied Analysis

**pv2-8-1** prescribed `fix-all-errors`. The session reports fixing two stale lesson weights immediately upon discovery. The git diff confirms the weight changes in `lessons/index.yaml`. Lesson correctly applied.

**pv2-8-2** prescribed `refactors-replace`. The session reports a clean replacement with no dual-path logic. The rename was atomic (`mv .claude .claude-old && mv .claude-new .claude`) and `.claude-old` was kept only as a gitignored safety net, not as an active fallback. Lesson correctly applied.

**pv2-8-4** prescribed `acceptance-criteria` and `out-of-scope-validation`. Both are reflected in the e2e report's explicit distinction between structural verification (PASS) and pipeline execution (NOT TESTED / FAIL). Code evidence confirms no inflated claims of validation coverage. Lessons correctly applied.

No discrepancies between prescribed lessons and actual behavior.

### Suggested Actions

No lesson changes recommended for Phase 8. The prescribed lessons were appropriate and correctly applied across all tasks.

## Cutover-Specific Assessment

### Cutover Completeness
The rename was clean. All expected content was preserved: 14 skills, 34 templates (including the composition diagram), 9 worktree scripts, 17 lessons, 4 reference docs, 5 praxis diagrams, 7 application diagrams, `settings.local.json`, 4 v1 docs, 18 archived specs, and the 2 active specs. No operational content was lost.

### Metadata Discrepancy (total_tasks)
The e2e report notes `total_tasks: 34` vs 38 actual entries and calls it non-blocking because no code reads `total_tasks` for logic decisions. This is correct -- the field is informational metadata. However, it should still be corrected to avoid confusion for human readers. See finding M2.

### Pipeline Execution Gap
The e2e report correctly flags that pipeline execution has never been tested from the final `.claude/` location. All prior pipeline tests ran from `.claude-new/`. Since the paths were updated and structural verification passed, execution should work. But "should work" is not "tested." This is an acceptable gap for Phase 8 sign-off because: (a) the structural verification is thorough, (b) the path update was mechanical and comprehensive, and (c) the first real pipeline execution will happen naturally when the user runs `/work-next` on the next feature task. There is no way for a coding agent to test this -- it requires conversational orchestration.

### V1 Doc Handling
The deprecation approach is appropriate. Deleting the v1 docs would remove content that some users may still reference. The deprecation notices are clear and point to the canonical README. The `philosophy-guide.md` exception is well-reasoned.

## Recommendation: APPROVE

The cutover is structurally complete and self-consistent. The two medium findings (M1: pre-cutover report self-references, M2: total_tasks count) are documentation inaccuracies in artifacts that are effectively historical once the spec closes. Neither affects operational behavior. The two low findings (L1: stale current_phase, L2: template count) are minor metadata issues.

The pipeline execution gap is a structural limitation of what a coding agent can verify, not an oversight. It will be naturally resolved on the next `/work-next` invocation.

All six Phase 8 tasks were executed cleanly with appropriate lesson application and one well-documented deviation (self-referential spec copy in pv2-8-2). The praxis-v2 system is ready for production use.
