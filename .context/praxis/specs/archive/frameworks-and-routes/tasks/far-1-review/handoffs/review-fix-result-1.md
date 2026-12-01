# Review Fix: Phase 1

## Scope (from human-decision handoff)

- **Decision 1 (Code findings)**: REQUEST_CHANGES — three medium findings scoped for inline fix:
  - M1: Fix "46 files" references to "48" in `project-plan.md` (also "25 framework templates" → "27") and `file-manifest.md` Section F.
  - M2: Remove the empty `.claude/templates/scout/` directory (root-cause fix replacing rationale correction).
  - M3: Rewrite `.claude/worktrees/` → `.claude/parallel-worktrees/` in both `frameworks/praxis/scripts/` files AND backport the same fix to the two `.claude/scripts/` source files.
- **Decision 2 (Lessons)**: Skipped — neither `manifest-scope-as-authoritative` nor `preserve-byte-identical-or-document-change` added.
- **Decision 3 (Template catalogue)**: Skipped — evaluator template promotion and all other recommendations deferred.

## Complexity Assessment

All three fixes are inline edits to already-existing files with no new task creation or sub-phase warranted. M1 is two text substitutions; M2 is a directory deletion; M3 is four single-line edits across four shell scripts.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: Manifest Section F tally of 46 contradicts per-file enumeration of 48 | Medium | Fixed | Changed "46" → "48" in `project-plan.md` (two sites: template count "25 framework templates" → "27", file-count ~46 → ~48) and `file-manifest.md` Section F (two occurrences: tally sentence and `wc -l` assertion) |
| M2: `scout/` disposition rationale cites evidence that doesn't exist on disk | Medium | Fixed | Root-cause fix: removed the empty `.claude/templates/scout/` directory entirely (0 files confirmed before removal); eliminates future confusion |
| M3: Stale `.claude/worktrees/` comments survived byte-identical into scripts | Medium | Fixed | Rewrote `.claude/worktrees/` → `.claude/parallel-worktrees/` in `frameworks/praxis/scripts/worktree-merge.sh:7` and `frameworks/praxis/scripts/worktree-wp-setup.sh:52`; backported the same fix to `.claude/scripts/worktree-merge.sh:7` and `.claude/scripts/worktree-wp-setup.sh:52` |

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| L1: Mermaid node label update beyond pure path rewrite | Low | Human decision: skip; documented as intentional in generator handoff |
| L2: `.claude/` source preservation check discipline | Low | Reminder note only; no action for Phase 1 |
| L3: `rg --pcre2` flag missing from evaluator prompt sample command | Low | Human decision: defer with template catalogue recommendations |

## Lesson Changes Applied

None. Decision 2 skipped all lesson recommendations.

## Template Catalogue Changes Applied

None. Decision 3 skipped all template catalogue recommendations.

Composition diagram sync: not applicable — no template changes made.

## Files Changed

### M1 — File count corrections
- `/data/projects/wp-component-editor/.claude/specs/frameworks-and-routes/project-plan.md`
  - Line 41: "25 framework templates" → "27 framework templates"
  - Line 72: "~46 files" → "~48 files"
- `/data/projects/wp-component-editor/.claude/specs/frameworks-and-routes/tasks/far-1-1/generator/file-manifest.md`
  - Section F tally: "46 (27 templates...)" → "48 (27 templates...)"
  - Section F wc-l assertion: "should report `46`" → "should report `48`"

### M2 — Scout directory removal
- `/data/projects/wp-component-editor/.claude/templates/scout/` — removed entirely (was empty: 0 files, no subdirectories)

### M3 — Path rewrites in scripts
- `/data/projects/wp-component-editor/frameworks/praxis/scripts/worktree-merge.sh` line 7: `.claude/worktrees/<name>` → `.claude/parallel-worktrees/<name>`
- `/data/projects/wp-component-editor/frameworks/praxis/scripts/worktree-wp-setup.sh` line 52: `.claude/worktrees/` → `.claude/parallel-worktrees/`
- `/data/projects/wp-component-editor/.claude/scripts/worktree-merge.sh` line 7: `.claude/worktrees/<name>` → `.claude/parallel-worktrees/<name>` (backport)
- `/data/projects/wp-component-editor/.claude/scripts/worktree-wp-setup.sh` line 52: `.claude/worktrees/` → `.claude/parallel-worktrees/` (backport)

## Validation

### 1. Path-rewrite sweep (frameworks/praxis/ stale-path check)
```
rg -n "\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))" frameworks/praxis/ --pcre2
```
Result: **1 intentional hit** — `frameworks/praxis/templates/generator/skill-implementation.md:33: - **Skills** (`.claude/skills/`): ...`

Matches pre-fix state exactly. No regressions.

### 2. Repo-wide .claude/worktrees sweep
```
rg -n "\.claude/worktrees" (entire repo)
```
Result: **ZERO hits** — all four occurrences replaced.

### 3. Scout directory removal
```
ls .claude/templates/scout/ 2>/dev/null || echo "removed"
```
Result: **"removed"** — directory no longer exists.

### 4. .claude/ source diff check
```
git diff HEAD -- .claude/
```
Result: Shows exactly the three expected change categories:
- Two M3 backport edits (`.claude/scripts/worktree-merge.sh` line 7, `.claude/scripts/worktree-wp-setup.sh` line 52)
- Two M1 edits (`.claude/specs/frameworks-and-routes/project-plan.md`, `.claude/specs/frameworks-and-routes/tasks/far-1-1/generator/file-manifest.md`)
- Pre-existing task-folder artifact (`.claude/specs/frameworks-and-routes/tasks/far-1-review/handoffs/index.yaml` — written by review-agent pipeline, not by this fix step)
- Scout directory deletion is not reflected in git diff (it was an untracked directory)

No unexpected changes to any other `.claude/` content trees.

## Re-review Recommendation

**No, proceed** — all three findings were Medium severity (no Critical or High). The fixes are mechanical text edits with no structural changes. The path-rewrite sweep still returns exactly 1 intentional hit, confirming no regressions. Phase 2 can proceed.

## Suggested Commit Message

```
[far-1-review]: fix - Address Phase 1 review medium findings (M1/M2/M3)

- M1: Correct Phase 1 file count 46→48 in project-plan.md and
  file-manifest.md Section F; template tally 25→27 (matches actual
  enumeration of 3+9+2+3+5+4+1=27 framework templates).
- M2: Remove empty .claude/templates/scout/ directory (leftover from
  a previous spec; 0 files confirmed before deletion).
- M3: Rewrite stale .claude/worktrees/ → .claude/parallel-worktrees/
  in frameworks/praxis/scripts/worktree-merge.sh:7 and
  worktree-wp-setup.sh:52; backport to .claude/scripts/ sources for
  consistency.
```
