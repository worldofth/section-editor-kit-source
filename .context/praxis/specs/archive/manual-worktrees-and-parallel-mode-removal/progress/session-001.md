## Session 1 - 2026-05-13T15:22:00Z

### Task: mwpr-1-1 - Add .claude/parallel-worktrees/** to ESLint globalIgnores and tsconfig excludes

**Status**: passed
**Complexity**: 15min

### What was done

Three deterministic config edits were applied to close the ESLint tool-leak into `.claude/parallel-worktrees/` and add explicit defence-in-depth to the TypeScript compiler:

- `eslint.config.js` (line 9): Extended `globalIgnores()` call with a third array element `'.claude/parallel-worktrees/**'`, following the single-quoted convention of surrounding entries.
- `tsconfig.app.json` (lines 33-34): Added top-level `"exclude": [".claude/parallel-worktrees/**"]` after the `"include"` key, using the bare-glob form matching the project's vitest convention in `vite.config.ts:128`.
- `tsconfig.node.json` (lines 26-27): Added identical `"exclude"` key with the same bare-glob value.

All three edits use the bare-glob form `.claude/parallel-worktrees/**` (no leading `./`, matching `vite.config.ts:128`). JSON files use JSON double-quote syntax; ESLint entry uses single quotes for consistency with surrounding array elements. No reformatting or incidental edits across any file.

### Validations

- **Type-check**: PASS — `npm run type-check` exited 0 with no output mentioning `.claude/parallel-worktrees/`.
- **Lint**: PASS — `npm run lint` exited 0 with no output mentioning `.claude/parallel-worktrees/`, closing the empirically observed 2-error 1-warning leak from the `wt-discovery/` sibling worktree.

### Structural verification

Grep sweep confirmed exactly three matches, one per file:

```
tsconfig.node.json:27:  "exclude": [".claude/parallel-worktrees/**"]
eslint.config.js:9:  globalIgnores(['dist', 'site', '.claude/parallel-worktrees/**']),
tsconfig.app.json:34:  "exclude": [".claude/parallel-worktrees/**"]
```

Git diff shows one hunk per file: single-line replacement in `eslint.config.js`; two-line addition (trailing comma + `"exclude"` key) in each tsconfig file. No duplicate entries. JSON syntax valid (confirmed by `npm run type-check`). JS syntax valid (confirmed by `npm run lint`). Surface containment verified—source file changes limited to the three named config files.

### Qualitative review

Convention adherence confirmed: all three entries use the bare-glob form matching `vite.config.ts:128`. ESLint entry single-quoted (matching surrounding array elements `'dist'` and `'site'`). JSON entries double-quoted (required by JSON syntax). No whitespace churn, no comment changes, no incidental edits outside touched lines. The explicit `exclude` in the tsconfig files mirrors the include-whitelist approach already present, providing defence-in-depth as documented in the spec's epistemic section.

### Next action

Task mwpr-1-1 is complete. The next task is mwpr-1-review (Phase 1 review), which depends on this task's passing status.
