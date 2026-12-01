# Documentation: psl-3-4a — Yoast bridge registers when YoastSEO.app becomes available, with Vitest cases and a live Yoast-active check

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-3-4a` in spec `public-source-launch`. Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md`, and if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead.

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run tests, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it.

## Task specifics

- **Session.** The next number is `last_session + 1` from `progress/index.yaml`. Write the `.md` first, then register it.
- **Origin.** This task was inserted at Phase 3 task creation (2026-11-26, maker-approved) for the `[psl-2-review → psl-3 task creation]` Yoast bridge note. Say so in the session.
- **What to record.** Yoast's readiness facts (version, file and line); the fix; the Vitest cases and mutants; the rebuild proof; the live evidence (registered on load and after reload, the render request, the edit-triggered request, the no-Yoast path, the plugin state before and after).
- **Lessons.** The task's `lessons` array is `[bundle-rebuild-precondition-for-typescript-regressions, module-store-subscribe-before-publish-effect-ordering, one-mutant-per-asserted-attribute, verify-framework-specifics-against-installed-source]`. Set `lessons_applied` with a one-line evidence pointer each.
- **Status and index.** Set `psl-3-4a` to `passed` or `failed` per `overall_status`. On pass, recompute `next_task` with the template's priority order: `psl-3-5` once `psl-3-4` has passed (it depends on both), else the first pending task whose dependencies are satisfied. `current_phase` stays `3`.
- **AVL (Step 3a).** No row flips here. Record that.
- **Coordination notes (Step 3d).** Run `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` and record each note's disposition as found. If the fix landed with its Vitest cases and the evaluator's live Yoast-active check passed, flip `COORDINATION-NOTE (open): [psl-2-review → psl-3 task creation] src/integrations/yoast/index.ts …` to `(closed: psl-3-4a)` at its source (`progress/session-015.md:91` at authoring; find it with the sweep), body unchanged; otherwise re-carry it with what remains. Emit a `[psl-3-4a → psl-3-5]` token carrying the generator's one-sentence changelog line, so psl-3-5's 1.0.1 entry names the fix. Re-carry every other open note addressed to a later task, citing its newest token; each token begins its line. Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count.
- **Diagrams (Step 4).** The task's `diagrams` array is `[architecture/wordpress-integration-bridge.md]`. psl-2-5 marked it `outdated` for pre-brand `wce` names. If the diagram shows the bridge's bootstrap (a feature-detect, the `YoastSEO:ready` wait), note in its `outdated` reason that the bootstrap now registers on readiness (psl-3-4a), with `/mermaid-diagram update-status <path> outdated "<existing reason>; bootstrap now registers when YoastSEO.app is ready (psl-3-4a)"`; if it does not show the bootstrap, no change. Do not run `mermaid-cli`. Record the decision.
- **Commit message.** `[psl-3-4a]: fix - Register the Yoast bridge when Yoast is ready`. Stage `src/integrations/yoast/index.ts`, `src/integrations/yoast/index.test.ts`, any diagram you changed, the spec's `tasks/index.yaml` and `progress/` files, and the whole task `handoffs/` directory (screenshots included); confirm against `git status --porcelain` (excluding `dist/`, `build/` and `test-results/`). Leave `Co-Authored-By` as the literal `{orchestrator will substitute}`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`; your handoff carries the commit message and staging list, and the orchestrator commits.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
