# Session 2 — far-1-review: Phase 1 Review Fix

**Task:** far-1-review (Phase 1 review — framework tree)  
**Type:** review-fix  
**Status:** passed  
**Timestamp:** 2026-04-21T15:20:00Z

## Summary

Phase 1 review passed with REQUEST_CHANGES verdict. Three medium findings were scoped for remediation (M1/M2/M3), all mechanical text edits and directory deletion. The review-fix step applied all three findings cleanly. No re-review required — Phase 1 is now clean and Phase 2 (routes migration) can proceed.

## Review findings

### Critical (0)

None.

### High (0)

None.

### Medium (3)

**M1 — File-count mismatch in manifest**  
Status: Fixed. Updated `project-plan.md` Phase 1 section: "25 framework templates" → "27 framework templates" (line 41); "~46 files" → "~48 files" (line 72). Updated `file-manifest.md` Section F: tally "46" → "48" and wc-l assertion "should report `46`" → "should report `48`".

**M2 — `.claude/templates/scout/` disposition rationale cites evidence that doesn't exist**  
Status: Fixed via root-cause approach. The directory `.claude/templates/scout/` was empty (0 files confirmed) and is a leftover from a previous spec. Removed it entirely rather than correcting the rationale. This eliminates future confusion and makes the "skip" decision obviously correct.

**M3 — Stale `.claude/worktrees/` comments in scripts**  
Status: Fixed. Rewrote `.claude/worktrees/` → `.claude/parallel-worktrees/` in four shell scripts:
- `frameworks/praxis/scripts/worktree-merge.sh` line 7
- `frameworks/praxis/scripts/worktree-wp-setup.sh` line 52
- `.claude/scripts/worktree-merge.sh` line 7 (backport to source)
- `.claude/scripts/worktree-wp-setup.sh` line 52 (backport to source)

All four occurrences replaced; repo-wide sweep confirmed zero remaining hits.

### Low (3)

**L1 — Mermaid node-label terminology update**  
Status: Deferred by human decision. Documented as intentional in generator handoff; no action required.

**L2 — `.claude/` source preservation check discipline**  
Status: Deferred. Noted as reminder for future phase reviews; no action for Phase 1.

**L3 — `rg --pcre2` flag missing from evaluator prompt sample command**  
Status: Deferred. Part of template catalogue recommendations skipped by human decision.

## Human decisions

**Decision 1 (Code findings):** REQUEST_CHANGES. Human approved all three medium findings for remediation (M1/M2/M3) with specific instructions: M1 text fixes, M2 root-cause directory removal, M3 path rewrites with backport to sources. Deferred all low findings.

**Decision 2 (Lesson recommendations):** Skipped. Neither `manifest-scope-as-authoritative` nor `preserve-byte-identical-or-document-change` added to lessons catalogue.

**Decision 3 (Template catalogue recommendations):** Skipped. Evaluator template promotion and other catalogue updates (low-cost items 4–5 and bigger items 1–3) deferred — may be revisited after Phase 8 retrospective or in a dedicated follow-up spec.

## Remediation applied

### M1 — File count corrections

Updated two files with aggregate count fixes matching the authoritative per-file enumeration (27 framework templates, 48 files total):

- `/data/projects/wp-component-editor/.claude/specs/frameworks-and-routes/project-plan.md`
  - Line 41: "25 framework templates" → "27 framework templates"
  - Line 72: "~46 files" → "~48 files"

- `/data/projects/wp-component-editor/.claude/specs/frameworks-and-routes/tasks/far-1-1/generator/file-manifest.md`
  - Section F tally: "46 (27 templates...)" → "48 (27 templates...)"
  - Section F assertion: "should report `46`" → "should report `48`"

### M2 — Scout directory removal

Removed `/data/projects/wp-component-editor/.claude/templates/scout/` entirely. Directory was empty (0 files, no subdirectories); confirmed via `find` and `ls` before deletion. This is the root-cause fix per human-decision handoff, eliminating the discrepancy between recorded evidence and actual disk state.

### M3 — Path rewrites in scripts

Rewrote all occurrences of `.claude/worktrees/` to `.claude/parallel-worktrees/` across four shell scripts:

- `frameworks/praxis/scripts/worktree-merge.sh` line 7: `<name>` reference
- `frameworks/praxis/scripts/worktree-wp-setup.sh` line 52: directory-only reference
- `.claude/scripts/worktree-merge.sh` line 7: source backport to ensure consistency
- `.claude/scripts/worktree-wp-setup.sh` line 52: source backport to ensure consistency

The `.claude/worktrees/` directory path has been superseded by `.claude/parallel-worktrees/` per project memory (feedback on worktree management patterns). No remaining references in the entire repo.

## Deferrals

**L1 (Low):** Mermaid node-label documentation change deferred by human decision. Documented as intentional in generator handoff; low priority.

**L2 (Low):** `.claude/` source preservation discipline noted for future phase reviews. No action for Phase 1.

**L3 (Low):** `rg --pcre2` template catalogue fix included in broader catalogue recommendations deferred. May be revisited after Phase 8 retrospective.

**Lesson catalogue additions:** Both candidates (`manifest-scope-as-authoritative`, `preserve-byte-identical-or-document-change`) skipped by human decision. May be reconsidered at Phase 999 or in a follow-up spec.

**Template catalogue recommendations:** All five items (4 low-cost mechanical fixes, 3 bigger codification efforts) deferred by human decision. May be revisited after Phase 8 retrospective or as a follow-up spec.

## Follow-on tasks suggested

None. The review-fix step identified no unresolved findings or follow-on work; all three medium findings were mechanical and landed cleanly.

## Lessons applied

None. The review-fix step did not cite any lessons as influencing its approach; it executed the three mechanical fixes prescribed by human decision.

## Validation

### Path-rewrite sweep (frameworks/praxis/ stale-path check)

Command: `rg -n "\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))" frameworks/praxis/ --pcre2`

Result: **1 intentional hit** — `frameworks/praxis/templates/generator/skill-implementation.md:33` (host-layer prose reference to `.claude/skills/`). Matches pre-fix state exactly; no regressions introduced.

### Repo-wide `.claude/worktrees` sweep

Command: `rg -n "\.claude/worktrees" (entire repo)`

Result: **ZERO hits** — all four occurrences successfully replaced with `.claude/parallel-worktrees/`.

### Scout directory removal verification

Command: `ls .claude/templates/scout/ 2>/dev/null || echo "removed"`

Result: **"removed"** — directory no longer exists on disk.

### `.claude/` source tree diff check

Command: `git diff HEAD -- .claude/`

Result: Shows exactly the expected three change categories:
- Two M3 backport edits (`.claude/scripts/worktree-merge.sh` line 7, `.claude/scripts/worktree-wp-setup.sh` line 52)
- Two M1 text edits (`.claude/specs/frameworks-and-routes/project-plan.md`, `.claude/specs/frameworks-and-routes/tasks/far-1-1/generator/file-manifest.md`)
- Pre-existing task-folder artifact (review-agent pipeline output, not this fix step)

No unexpected changes to any other `.claude/` content trees (`.claude/templates/`, `.claude/references/`, `.claude/docs/`, `.claude/diagrams/praxis/`, etc.).

## Diagram assessment

The phase-1-review task itself does not carry a diagrams array. The review-fix remediation (M1/M2/M3) did not modify any praxis diagrams — only text in planning/manifest documents and shell script comments. No diagram content describing pipelines was altered. Conclusion: **no diagram action required**.
