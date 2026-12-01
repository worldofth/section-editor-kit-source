# Generator Prompt — mwpr-1-1

You are a generator implementing three small, deterministic config-file edits that close the ESLint leak into `.claude/parallel-worktrees/` and add defence-in-depth to the TypeScript compiler.

Working directory: `/data/projects/wp-component-editor/`.

## What This Task Does

Praxis currently leaves `.claude/parallel-worktrees/<id>/` visible to `eslint` (it walks into the sibling worktree at `wt-discovery` and reports its lint failures as if they belonged to main). `vite.config.ts` already excludes that path from vitest; `tsconfig.*.json` covers it incidentally via `include` whitelists but does not state the invariant explicitly. This task makes the exclusion explicit and consistent across three config files.

The three edits are deterministic — you do not get to choose alternative shapes. The acceptance gate is a `rg` sweep on the three files and a clean `npm run lint && npm run type-check`.

## The Three Edits

### Edit 1 — `eslint.config.js`

Find the line:

```js
  globalIgnores(['dist', 'site']),
```

Replace it with:

```js
  globalIgnores(['dist', 'site', '.claude/parallel-worktrees/**']),
```

The new entry MUST be the third element of the array, MUST use the bare-glob form `.claude/parallel-worktrees/**` (no leading `./`, trailing `/**` for recursive descent), and MUST be a single-quoted string to match the existing two entries.

### Edit 2 — `tsconfig.app.json`

Add a top-level `"exclude"` key alongside the existing `"compilerOptions"` and `"include"` keys. The current file ends with:

```json
  "include": ["src", "vite-plugins/feature-flags.d.ts"]
}
```

Make it end with:

```json
  "include": ["src", "vite-plugins/feature-flags.d.ts"],
  "exclude": [".claude/parallel-worktrees/**"]
}
```

The exclude entry MUST be the bare-glob string `.claude/parallel-worktrees/**`. Do not add a comment. Do not reorder existing keys. Do not touch `compilerOptions` or `include`.

### Edit 3 — `tsconfig.node.json`

Identical shape to Edit 2 against the second tsconfig file. The current file ends with:

```json
  "include": ["vite.config.ts", "scripts/*.test.ts", "vite-plugins/**/*.ts"]
}
```

Make it end with:

```json
  "include": ["vite.config.ts", "scripts/*.test.ts", "vite-plugins/**/*.ts"],
  "exclude": [".claude/parallel-worktrees/**"]
}
```

Same constraints as Edit 2.

## Pattern Reference

The bare-glob convention (`.claude/parallel-worktrees/**` with no leading `./`) is the project pattern. The canonical existing example is in `vite.config.ts` around line 128 — the vitest exclude there uses the same form. Read that single line as your reference, then mirror it. Do NOT introduce a leading `./` — it would diverge from the project convention even though both forms match the same paths.

## Acceptance Self-Checks

Before declaring the task complete, run all three checks from the working directory and confirm each returns the expected output:

```bash
rg -n '\.claude/parallel-worktrees' eslint.config.js tsconfig.app.json tsconfig.node.json
```

Expected output: exactly three matches, one per file, each containing the bare-glob string `.claude/parallel-worktrees/**` (no leading `./`).

```bash
npm run lint 2>&1 | rg 'parallel-worktrees' || echo "CLEAN"
```

Expected output: `CLEAN` (lint runs with no output mentioning the excluded path).

```bash
npm run type-check 2>&1 | rg 'parallel-worktrees' || echo "CLEAN"
```

Expected output: `CLEAN`.

If any of the three checks does not match the expected output, fix the edit and re-run. Do not declare success until all three are satisfied.

## Boundaries

- **No other files.** Do not touch `vite.config.ts` (it already excludes the path correctly), do not touch `eslint.config.js` apart from the `globalIgnores` line, do not touch `compilerOptions` or `include` in either tsconfig.
- **No new files.** This task does not introduce new lint configs, new tsconfig variants, or new docs.
- **No package.json changes.** `npm` scripts are unaffected.
- **No reformatting.** Leave existing whitespace and quote styles untouched outside the three named edits.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config — invoking `grep` or `grep -E` from Bash fails or hangs. Always use the Grep tool, or call `rg` directly. Glob filtering is `-g '*.ext'`, not `--include=`. For literal braces or other regex metacharacters use `rg -F`.

## Output Format

When you finish, return a summary following the generator result handoff format at `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — restate the three edits in one paragraph.
2. **Files changed** — list `eslint.config.js`, `tsconfig.app.json`, `tsconfig.node.json` with the one-line description for each.
3. **Deviations** — none expected. If you deviated, state what and why; otherwise write "No deviations".
4. **Lessons applied** — empty (`[]`); no lessons are prescribed for this task.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Edit/Read/Bash calls, retries, anything that needed more than one attempt. Do not describe what you implemented — that belongs in the generator-result.
