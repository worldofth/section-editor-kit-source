# Generator Result — mwpr-1-1

## What was implemented

Three deterministic config-file edits were applied to close the ESLint leak into `.claude/parallel-worktrees/` and add defence-in-depth to the TypeScript compiler. In `eslint.config.js`, the `globalIgnores` call was extended with a third array element `'.claude/parallel-worktrees/**'` so ESLint no longer walks into sibling worktrees. In `tsconfig.app.json` and `tsconfig.node.json`, a top-level `"exclude"` key was added alongside the existing `"include"` key in each file, both containing the bare-glob string `.claude/parallel-worktrees/**`. This mirrors the convention already established by the vitest exclude in `vite.config.ts` (no leading `./`).

## Files changed

- `/data/projects/wp-component-editor/eslint.config.js` — Extended `globalIgnores` array with `'.claude/parallel-worktrees/**'` as the third element
- `/data/projects/wp-component-editor/tsconfig.app.json` — Added top-level `"exclude": [".claude/parallel-worktrees/**"]` after the `"include"` key
- `/data/projects/wp-component-editor/tsconfig.node.json` — Added top-level `"exclude": [".claude/parallel-worktrees/**"]` after the `"include"` key

## Deviations

None.

## Lessons applied

[]
