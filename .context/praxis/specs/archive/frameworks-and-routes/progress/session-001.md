# Session 001 — far-1-1: Framework Tree Migration

**Date:** 2026-04-21  
**Task:** far-1-1 — Build frameworks/praxis tree and copy framework-classified content with path rewrites  
**Status:** Passed  
**Complexity:** 4hr

## Overview

The far-1-1 task executed successfully in a single pass. The generator built the `frameworks/praxis/` directory tree by copying 48 framework-classified files from `.claude/` and applying systematic path-family rewrites to all copied files. The source `.claude/` content trees remain untouched — the migration is additive as specified.

## Execution Summary

### Generator Phase

The generator identified and copied 48 files organized into 12 subdirectories:

- **Templates** (27 files): Base pipelines (3), generator templates (9), evaluator templates (2), documentation templates (3), handoff templates (5), review templates (4), composition diagram (1)
- **References** (4 files): Communication style, manifest schema, handoff-index schema, task-folder schema
- **Docs** (4 files): Philosophy guide, getting-started, troubleshooting, skills-reference
- **Praxis Diagrams** (4 files): Task execution pipeline, orchestrator control flow, feedback loop, template composition flow
- **Scripts** (9 files): Worktree setup, cleanup, merge, registry, database, nginx, hosts, and WordPress setup scripts
- **Routes** (empty directory): Placeholder for Phase 2

All 48 files underwent path-family rewrite discipline: `.claude/specs/<name>` → `context/praxis/specs/<name>` (non-archive), `.claude/templates/<framework-path>` → `frameworks/praxis/templates/<framework-path>`, `.claude/scripts/` → `frameworks/praxis/scripts/`, `.claude/references/` → `frameworks/praxis/references/`, and `.claude/docs/` → `frameworks/praxis/docs/`. The generator applied three gotchas: (1) `composition-diagram.md` line 5 wording updated; (2) praxis diagram frontmatter `spec:` fields rewritten to `.claude/specs/archive/...`; (3) script internal `${MAIN_WORKTREE}/.claude/parallel-worktrees` paths preserved.

A comprehensive sweep table in the generator's handoff documents every file, every rewrite family applied, and every intentionally-preserved reference. The discovered surprise (`.claude/templates/scout/` directory containing only spec-context subdirectories) was examined and correctly skipped as out of scope per the manifest.

**Deviation noted:** The manifest Section F claimed 46 files as the authoritative count, but the explicit per-file enumeration in Sections A–E totals 48. The generator correctly identified this as an arithmetic error and built to the per-file enumeration (48 files, which is what the manifest's detailed scope enumerates). This was documented in the generator handoff under Deviations.

### Evaluator Phase

The evaluator ran six phases of validation, all passing:

**Phase 1 — Structural Verification:** All 13 expected directories present (no accidental project-bleed subdirs). File count matches the per-file enumeration (48). All destination paths verified against the manifest. `routes/` present and empty as expected.

**Phase 2 — Stale-Path Grep Sweep:** The primary sweep for `.claude/` references found one intentional hit: the host-layer prose in `skill-implementation.md` lines 33–34 describing Claude Code's YAML frontmatter discovery mechanism. This hit is documented in the generator's sweep table as intentionally preserved. All preserved references validated: `.claude/parallel-worktrees` in 4 scripts, `.claude/specs/archive/...` in 4 diagrams, `.claude/skills/` and `.claude/agents/` prose in `skill-implementation.md`, stale `.claude/worktrees/` comments in 2 scripts (pre-existing, no rewrite family covers them, flagged in sweep table).

**Phase 3 — Spot-Check Rewrite Correctness:** Selected files verified for correct path-family application. `composition-diagram.md` line 5 wording confirmed updated. `review-fix.md` confirmed byte-identical to source (no rewrites needed). Praxis diagram frontmatter `spec:` fields verified (e.g., `.claude/specs/praxis-v3` → `.claude/specs/archive/praxis-v3`).

**Phase 4 — `.claude/` Source Preservation:** The source `.claude/` content trees are completely untouched. Only expected task-folder artifacts appear in git diff (handoff index update, generator result, evaluator process reflection). Source spot-checks (composition-diagram.md, review-fix.md, task-execution-pipeline.md) all returned clean diffs.

**Phase 5 — Sweep-Table Audit:** The generator's sweep table contains 48 rows (one per file), matching the explicit manifest enumeration. All destination paths verified on disk. Rewrite families spot-checked. Preserved references column fully audited. Both documented deviations (file count 48 vs manifest claim of 46; templates/scout/ directory skipped) verified and justified.

**Phase 6 — Qualitative Review:** No unexpected modifications outside the task folder and the new `frameworks/` tree. Content integrity verified on spot-checked files. One observation noted: the Mermaid node label in `template-composition-flow.md` line 65 was updated from "skills, agents, templates, reference docs under .claude/" to "routes, templates, reference docs under frameworks/praxis/", reflecting the new architectural vocabulary. This is documented in the generator handoff as a documented judgement call, not a correctness failure.

**Overall verdict:** Pass. All phases pass. The migration is structurally complete: 48 files copied into the correct 13 directories, all stale-path sweep hits are documented intentional preserved references, source `.claude/` content trees are byte-identical to their pre-task state, and the sweep table is complete and verified.

## Lessons Applied

**`fix-all-errors`**: The generator applied this proactively throughout the migration. Every file with any `.claude/` reference was scanned and rewritten, not just the ones with obvious need. The Mermaid node label in `template-composition-flow.md` was caught this way — it wasn't covered by any explicit rewrite family but was a stale `.claude/` conceptual reference. The stale `.claude/worktrees/` comments in `worktree-merge.sh` and `worktree-wp-setup.sh` were identified and recorded rather than left implicit, enabling the evaluator to make an informed decision.

**`sweep-table-in-handoff`**: The generator's sweep table documents every file, every rewrite family applied, and every intentionally-preserved reference with explicit justification. The discovered surprise (`.claude/templates/scout/`) is recorded with decision and reasoning, making coverage auditable by structure. This comprehensive, line-by-line accountability enabled the evaluator to run high-confidence spot-checks.

## State After Completion

- `frameworks/praxis/` tree fully built with 48 files across 12 subdirectories
- All path rewrites applied per family discipline
- All intentionally-preserved `.claude/` references documented with justification
- Source `.claude/` content trees completely untouched
- Ready for Phase 2: Routes migration (far-2-1 pending)

## Next Steps

Phase 1 complete. Review task far-1-review is now available and unblocked. Phase 2 tasks (routes migration) depend on far-1-1 completion and will become unblocked after Phase 1 review passes.
