## Session 42 - 2026-03-19T14:00:00Z DEVIATION SESSION

### Task: pv2-8-2 - Execute the rename ceremony (.claude-new to .claude)
**Status**: passed
**Complexity**: 30min

### What was done

Executed the full cutover ceremony to replace `.claude/` (the v1 system) with `.claude-new/` (the v2 Praxis system). The operation followed a four-stage approach: preserve, rename, update references, and verify.

First, the coding agent preserved all items identified by the pv2-8-1 pre-cutover report that existed only in the old `.claude/` directory. This included application diagrams (`architecture/`, `preview/`, `README.md`), `settings.local.json`, the `docs/` directory with its 4 documentation files, and 17 historical spec folders from `.claude/specs/`. These were all copied into `.claude-new/` at their appropriate locations before the swap.

The atomic rename was then performed: `mv .claude .claude-old && mv .claude-new .claude`. The old system remains available as `.claude-old/` for reference, with an entry added to `.gitignore` to keep it out of version control.

After the rename, 142 files containing `.claude-new/` as operational path references were updated to use `.claude/` instead. A deliberate exception was made for 15 files that reference `.claude-new` as a historical proper noun in narrative text (not as an active filesystem path); these were left unchanged to preserve historical accuracy in progress sessions and review documents.

Finally, a smoke test verified that 8 key files exist at their expected `.claude/` paths, and confirmed zero remaining `.claude-new/` operational path references. All checks passed.

### Deviations from Plan

**Expected approach:**
The task brief assumed that the `praxis-v2` spec folder was already present in `.claude-new/specs/` and would be carried over naturally as part of the rename.

**Reality required:**
The `praxis-v2` spec folder did not exist in `.claude-new/specs/`. It had to be explicitly copied from `.claude/specs/praxis-v2/` into `.claude-new/specs/praxis-v2/` before the rename, since the smoke test (and all future operations) requires it to be present at `.claude/specs/praxis-v2/`.

**Why the deviation:**
The spec folder was being actively used and modified throughout the project, always under `.claude/specs/praxis-v2/`. It was never duplicated into `.claude-new/specs/` because it was the spec for the system being built, not a template or skill living in the new system.

**What assumption was wrong:**
The assumption that all necessary content would already be in `.claude-new/` before the rename. The praxis-v2 spec is a special case: it describes the system that `.claude-new/` became, but was never physically part of `.claude-new/`.

**What this teaches us:**
Self-referential content (a spec that describes the system it lives in) needs explicit handling during any filesystem reorganization. The spec was always logically part of the new system but physically resided in the old one.

**Impact on remaining tasks:**
None. The copy was clean (no overwrite conflict) and the smoke test confirmed everything is in the right place.

### Decisions Made
- Added `.claude-old` to `.gitignore` rather than deleting it immediately, preserving a safety net for the remaining Phase 8 tasks.
- Left 15 historical narrative references to `.claude-new` untouched. These appear in progress sessions and reviews where they describe past work. Rewriting history would undermine the documentary record.
- Used a single atomic rename (`mv .claude .claude-old && mv .claude-new .claude`) rather than incremental file moves, ensuring no intermediate state where either path is partially populated.

### Validations
- Smoke test: PASS (8 key files verified at `.claude/` paths)
- Path reference scan: PASS (0 remaining `.claude-new/` operational references)
- No automated test suite applies (this is infrastructure, not application code)

### Lessons Applied
`refactors-replace` -- Applied directly. The rename is a clean replacement: `.claude/` is the new v2 system, `.claude-old/` is a gitignored safety net only. All 142 operational path references were updated to `.claude/` in a single pass. No code attempts to use both paths simultaneously, and no dual-path fallback logic was introduced.

### Next action
- Continue with pv2-8-3 (archive completed specs) and pv2-8-4 (end-to-end pipeline verification in final `.claude/` location)

---
