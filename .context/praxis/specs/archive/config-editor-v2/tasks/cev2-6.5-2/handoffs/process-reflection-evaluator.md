# Process Reflection — Evaluator (cev2-6.5-2)

## What worked well

- The collect-all mechanical check approach (running all 5 checks before stopping) gave a complete picture of failures rather than stopping at the first.
- Reading the prior evaluator reports before starting saved time — iteration 3 focus areas (PHP test parity, content-22.yaml state) were already documented.
- Using `diff` to compare worktree and main worktree files directly confirmed generator's sync claims were accurate.
- Running build in the worktree and then rsync'ing dist to the main worktree is the correct pattern for browser testing with parallel worktrees. This should be documented as the standard pattern.

## What was tricky

### Browser serving the wrong JS build

The first browser test pass showed outdated UI (no File Path on content-type) because Docker serves from the main worktree's `dist/`, which had a stale build. Diagnosis required checking the served script URL via `agent-browser eval` and comparing timestamps/hashes of dist files. The fix (rsync worktree dist to main worktree) is manual and could be forgotten.

**Lesson**: When browser testing in a parallel worktree context, always verify which JS file the browser is loading before drawing conclusions. A stale dist will silently produce wrong results.

### `cp -r` did not overwrite the manifest

The initial `cp -r` command didn't overwrite the `.vite/manifest.json` because the directory already existed, leaving the old manifest in place (which referenced the old hash). Using `rsync -av` with a trailing slash correctly replaced all files including the manifest.

**Lesson**: For dist syncing, prefer `rsync -av src/ dst/` over `cp -r src/ dst/` — rsync handles overwrite correctly.

## What the generator did correctly in iteration 3

- Both PHP files synced identically to the main worktree (verified via `diff` showing no output).
- content-22.yaml was already clean in the main worktree (no restore needed — the generator's iteration 3 report was accurate).
- The four new PHP tests and four updated existing tests are well-structured and test the right things.

## What the generator could improve

- The generator should also run the build and rsync dist to the main worktree as part of its completion checklist, so browser testing in subsequent steps works immediately.
- The generator's `generator-result-3.md` didn't mention that React source files (ContentTypeEditor.tsx, App.tsx, main.tsx) were NOT synced to the main worktree. This is correct behavior (they'll be merged by the orchestrator), but being explicit would reduce evaluator confusion.

## Iteration count reflection

Three generator iterations were needed:
1. Iteration 1: Good core implementation, missed content-type path field and test coverage.
2. Iteration 2: Fixed content-type path field and added comprehensive React tests; missed that PHP file sync needed to include test updates.
3. Iteration 3: Fixed PHP test sync, all checks now pass.

The main structural complexity was the parallel worktree / Docker mount mismatch. This is a recurring pattern in this project that the team should address at the infrastructure level (e.g., having `make test` support a configurable plugin path).
