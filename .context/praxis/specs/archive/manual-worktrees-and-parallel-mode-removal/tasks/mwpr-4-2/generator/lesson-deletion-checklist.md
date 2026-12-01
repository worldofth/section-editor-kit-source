# Lesson Deletion Checklist

Four file touches. Two deletions, two edits. Apply in the order below to keep anchor sentences stable across edits.

## Touch 1 — Delete `.context/praxis/lessons/parallel-mode-debt.md`

**Verification before delete**: confirm the file exists and the H1 is `# Parallel Mode Debt` (or a heading clearly identifying it as the parallel-mode-debt lesson). If the H1 is something else, flag as a Deviation — do not delete a misnamed file.

**Command shape**:
```bash
ls /data/projects/wp-component-editor/.context/praxis/lessons/parallel-mode-debt.md
rm /data/projects/wp-component-editor/.context/praxis/lessons/parallel-mode-debt.md
ls /data/projects/wp-component-editor/.context/praxis/lessons/parallel-mode-debt.md  # expect: "No such file"
```

## Touch 2 — Delete `.context/praxis/lessons/worktree-test-sync.md`

**Verification before delete**: confirm the file exists and the content matches the parallel-mode-specific framing ("Docker mounts main, not the parallel worktree"). If the content has been re-scoped (e.g., a successor task rewrote it as a general PHP-test pattern unrelated to worktrees), flag as a Deviation.

**Command shape**:
```bash
ls /data/projects/wp-component-editor/.context/praxis/lessons/worktree-test-sync.md
rm /data/projects/wp-component-editor/.context/praxis/lessons/worktree-test-sync.md
ls /data/projects/wp-component-editor/.context/praxis/lessons/worktree-test-sync.md  # expect: "No such file"
```

## Touch 3 — Edit `.context/praxis/lessons/index.yaml` (three sub-edits)

The index.yaml at task-creation time has `total_lessons: 48` (line 1), the `worktree-test-sync` entry at lines 96-100, and the `parallel-mode-debt` entry at lines 162-166. Apply the edits in **reverse line order** (highest first) so earlier line numbers stay stable for subsequent Edits:

### Sub-edit 3a — Remove `parallel-mode-debt` entry (lines 162-166 + trailing blank)

**`old_string` anchor (verbatim)**:
```
  - id: parallel-mode-debt
    weight: 2
    category: platform
    summary: "Three parallel-mode debt items from the 2026-04-29 trial bundled together — vitest globs picking up worktree files (~Nx test multiplication), haiku doc agents ignoring pre-assigned session numbers and colliding on filenames, evaluator validation conflicting with worktree isolation. All preserved against future parallel-mode revival; sequential-only mode in force"
    file: parallel-mode-debt.md

```

**`new_string`**: empty (the entire entry block including the trailing blank line is removed; the next entry follows directly after the line where this entry began).

### Sub-edit 3b — Remove `worktree-test-sync` entry (lines 96-100 + trailing blank)

**`old_string` anchor (verbatim)**:
```
  - id: worktree-test-sync
    weight: 2
    category: testing
    summary: "When modifying PHP implementation files in the main worktree, update corresponding test files in the same worktree — Docker mounts main, not the parallel worktree"
    file: worktree-test-sync.md

```

**`new_string`**: empty.

### Sub-edit 3c — Decrement `total_lessons` from 48 to 46

**`old_string` anchor (verbatim — line 1)**:
```
total_lessons: 48
```

**`new_string`**:
```
total_lessons: 46
```

This is the last edit. Decrementing after the two entry removals keeps the anchor stable (the value `48` is unchanged in the file until the line-1 edit lands).

## Touch 4 — Edit `.frameworks/praxis/routes/audit/categories/lessons-compliance.md` at line 31

**Pre-validate** that the replacement (`fixture-isolation-for-round-trip-tests`) fits the "project-historical" framing:
```bash
cd /data/projects/wp-component-editor/ && rg -n 'fixture-isolation-for-round-trip-tests' .context/praxis/lessons/index.yaml
cd /data/projects/wp-component-editor/ && head -20 .context/praxis/lessons/fixture-isolation-for-round-trip-tests.md
```

Expected: the index.yaml grep returns 1-2 matches (the entry's `id:` and `file:` fields); the head of the detail file shows a project-historical origin story (cites a specific prior fixture-corruption-via-round-trip-test incident).

**`old_string` anchor (verbatim — line 31)**:
```
- **Project-historical (~5%)** — Lessons that cite a specific prior incident; verifying them requires history rather than pattern matching. Example: `parallel-mode-debt`.
```

**`new_string`**:
```
- **Project-historical (~5%)** — Lessons that cite a specific prior incident; verifying them requires history rather than pattern matching. Example: `fixture-isolation-for-round-trip-tests`.
```

## Post-edit verification

Run these commands and confirm the listed exit conditions:

1. `ls /data/projects/wp-component-editor/.context/praxis/lessons/parallel-mode-debt.md` — "No such file"
2. `ls /data/projects/wp-component-editor/.context/praxis/lessons/worktree-test-sync.md` — "No such file"
3. `cd /data/projects/wp-component-editor/ && rg -n '^total_lessons: 46$' .context/praxis/lessons/index.yaml` — 1 match (decrement landed)
4. `cd /data/projects/wp-component-editor/ && rg -c '^  - id:' .context/praxis/lessons/index.yaml` — 46 (entry count matches decremented total)
5. `cd /data/projects/wp-component-editor/ && rg 'parallel-mode-debt|worktree-test-sync' .context/praxis/lessons/index.yaml` — 0 matches
6. `cd /data/projects/wp-component-editor/ && rg 'parallel-mode-debt' .frameworks/praxis/routes/audit/categories/lessons-compliance.md` — 0 matches
7. `cd /data/projects/wp-component-editor/ && rg 'fixture-isolation-for-round-trip-tests' .frameworks/praxis/routes/audit/categories/lessons-compliance.md` — 1 match (replacement landed)
8. `cd /data/projects/wp-component-editor/ && rg 'parallel-mode-debt|worktree-test-sync' .frameworks/ .context/praxis/lessons/` — 0 matches in non-archive locations (cross-grep sanity)

Each of these MUST be cited in your Acceptance Reasoning. Each failed check is a finding.

The check at #8 is the canonical cross-grep gate — it confirms no residual references remain anywhere in the framework tree or the lessons corpus. If a non-zero result surfaces, identify the file and decide whether it is an archive location (acceptable — historical audit trail) or a live reference (must be fixed). The spec's Testing Strategy (Phase 4) frames this as "non-archive locations"; the generator handoff records the disposition of each location with a non-zero hit.
