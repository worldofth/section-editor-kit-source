# Documentation Result — ffr-1-1: Install Astro and scaffold the playground in build-then-serve mode

## Session Summary

**Session file**: `.context/praxis/specs/frontend-flow-restructure/progress/session-001.md`
**Session number**: 1
**Status**: passed
**Task ID**: ffr-1-1
**Timestamp**: 2026-08-17T15:10:00Z

## Changes Recorded

- Task status updated: `pending` → `passed`
- Progress index incremented: `total_sessions: 1`, `last_session: 1`
- One session entry added to progress index
- Assumption Validation Log (A1) updated with partial evidence
- One deviation recorded (non-budget-counted)
- Next task updated: `ffr-1-2`

## Task Status Transition

**From**: pending (failure_count: 0)
**To**: passed (failure_count: 0)
**Phase**: 1 (Astro Playground Foundation)
**Phase completion**: No — only ffr-1-1 is complete; ffr-1-2, ffr-1-3, ffr-1-4, ffr-1-review are still pending.

## Deviation Recorded

**Count**: 1 (non-budget-counted)

1. **ESLint glob pattern for Astro generated-types cache**
   - Type: validation_failure
   - Description: Used `**/.astro/**` instead of bare `.astro` because bare leading-dot names are not matched the same way by ESLint 9 flat config (verified empirically via `ESLint#isPathIgnored`). Functionally equivalent to evaluator's prescribed intent.
   - Pre-approved: false (runtime discovery in iteration 2)
   - Budget-counted: false (no scope expansion; a minor implementation detail with equivalent outcome)

**Meta-level update**: `current_count` remains 0 (no budget-counted deviations); `tasks_with_deviations` remains empty.

## Assumption Validation Log Update

**Row A1** ("Astro's static output + clean routes preserve the visual gate's guarantees with acceptable rework to the nav/floor/motion scripts"):

- **Current Status**: Pending (unchanged — partial evidence does not support full Confirmed)
- **Validated When**: Phase 1 (ffr-1-1) — partial
- **Validation Method**: Build-then-serve model with `astro build` + `astro preview`; byte-identical captures confirmed via agent-browser (md5 `19daed96b31056bf1a933463ea338439`); `--sek-color-primary` token layer verified at first paint; determinism rule preserved in built CSS (verified via stripDeterminismRule); zero `<script>` tags in built output
- **Outcome**: Build-then-serve determinism proven byte-identical on the placeholder page; token layer and determinism rule preserved. Floor/motion/nav-script rework (A1's full scope) remains for ffr-1-2/1-3/1-4. Partial evidence recorded; status stays Pending — not overclaimed.

**Rationale for partial-evidence disposition**: This is the first exercise of A1. The task proves the token layer and determinism half (build-then-serve model, byte-identical screenshots, determinism rule survival, token layer at first paint), but the nav/floor/motion script rework (the other half of A1's scope) is not touched — that lands in ffr-1-2/1-3/1-4. Recording the grounded partial evidence while keeping status at Pending avoids both overclaiming to Confirmed and silently skipping the row.

## Coordination Notes

An open coordination note from the generator's work (ffr-1-1) must be carried forward and acted on in Phase 7:

```
COORDINATION-NOTE (open): [ffr-1-1] .frameworks/frontend/routes/init/SKILL.md — The four playground infra files (vite.config.ts, playground.css, determinism.css, generate-playground-nav.mjs) and the placeholder variant carry DRIFT-GUARD comments stating they are mirrored inline in init/SKILL.md (Step 3, Files 1–5) with no automated sync. This task changed the real playground infra (retired plain-Vite dev server, added astro.config.mjs + src/ Astro project + .gitignore, rewrote design:* scripts) but did NOT touch the init/SKILL.md mirrors — that lockstep update is Phase 7 (ffr-7-1), deferred because init-route rework is out of this task's scope. (deferred: init route mirrors are outside this task's edit boundary; Phase 7 owns the drift-guard reconciliation)
```

This note must be surfaced at the Phase 7 / ffr-7-1 review gate and resolved during the ffr-7-1 init-mirror lockstep.

## Commit Message

```
[ffr-1-1]: feat - Install Astro playground with build-then-serve model and byte-identical determinism proof

Migrated playground render surface from plain-Vite static HTML to Astro, preserving every guarantee the visual gate depends on: direct-URL addressability, --sek-* token injection at first paint, determinism for byte-identical captures (md5 19daed96b31056bf1a933463ea338439), and zero-client-JS static HTML output.

Key decisions: Astro 6.4.8 (not latest) to share hoisted Vite 7; build.format: 'file' for .html naming; tailwindcss({ optimize: false }) to preserve determinism rule in built CSS; astro preview port 5173 pinned. Generator iteration 2 fixed ESLint lint failure (added **/.astro/** to globalIgnores) that iter-1 evaluator had flagged.

Minor deviation: ESLint glob pattern is **/.astro/** not bare .astro (empirically verified; functionally equivalent). No budget-counted deviations. All Phase 1 and Phase 2 validations green. Next task: ffr-1-2 (rework generate-playground-nav.mjs).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

## Files Changed Summary

**Modified files** (via git status):
- `eslint.config.js` — added `**/.astro/**` to globalIgnores (line 9)
- `package.json` — added `astro@6.4.8`, rewrote `design:*` scripts to build-then-serve
- `package-lock.json` — dependency tree updated (astro 6.4.8 + transitives; Vite 7.3.1 → 7.3.6)

**New files created**:
- `playground/astro.config.mjs` — Astro build-then-serve config (load-bearing decisions pinned)
- `playground/src/components/PlaceholderCard.astro` — slot-primitive component
- `playground/src/pages/website/placeholder-page/placeholder-variant.astro` — placeholder page
- `playground/.gitignore` — excludes dist/, .astro/, node_modules/

**Index files updated**:
- `.context/praxis/specs/frontend-flow-restructure/tasks/index.yaml` — ffr-1-1 status: passed; deviation recorded; next_task: ffr-1-2
- `.context/praxis/specs/frontend-flow-restructure/progress/index.yaml` — session-001 registered
- `.context/praxis/specs/frontend-flow-restructure/spec.md` — A1 row updated with partial evidence

## Diagram Evaluation

**Diagrams to evaluate**: None (task's `diagrams` array is empty per task index).

## Browser Evidence

Screenshots captured during Phase 2 (iter-2 evaluator, first browser run):
- `handoffs/screenshots/checkpoint-01-determinism-capture-1.png` — Direct-URL navigation to built route; button computed background rgb(72, 100, 85) = #486455 = --sek-color-primary
- `handoffs/screenshots/checkpoint-02-determinism-capture-2.png` — Same page re-captured; byte-identical md5 19daed96b31056bf1a933463ea338439 confirms determinism

## Built-Output Contract for Successors

The generator's handoff (generator-result-1.md lines 34–46) documents the concrete built-output path shape that ffr-1-2/1-3/1-4 depend on:

| Layer | Path / form |
|---|---|
| Source page | `playground/src/pages/<target>/<page>/<variant>.astro` |
| Source component | `playground/src/components/*.astro` |
| Built page | `playground/dist/<target>/<page>/<variant>.html` (via `build.format: 'file'`) |
| Served URL | `http://localhost:5173/<target>/<page>/<variant>.html` (via `astro preview`) |
| Compiled stylesheet | `playground/dist/_astro/<entry>.<hash>.css` |
| First-paint link in built HTML | `<link rel="stylesheet" href="/_astro/<entry>.<hash>.css">` |

Five realities the successors must account for (generator-result-1 lines 81–91):
1. **ffr-1-4 (design-motion.mjs)**: Built HTML links `/_astro/<name>.<hash>.css`, not `…/playground.css`; match generically or via `_astro` href.
2. **ffr-1-4 (design-motion.mjs)**: Preview server serves CSS as `text/css` directly; drop `?direct` suffix in prepareMotionCaptureHtml.
3. **ffr-1-4 (design-motion.mjs)**: Point `PLAYGROUND_DIR` at `playground/dist` for served-root constant (sibling writes).
4. **ffr-1-2 (generate-playground-nav.mjs)**: Scan `dist/` instead of `playground/`; `<target>/<page>/<variant>.html` shape preserved.
5. **ffr-7-1 (Phase 7)**: Inert `playground/vite.config.ts` + retired `playground/website/placeholder-page/placeholder-variant.html` remain on disk; remove both with init-mirror lockstep.

## Next Steps

1. **ffr-1-2** (Rework `scripts/generate-playground-nav.mjs` for the built-output model and altitude nesting) — Unblocked; all dependencies met.
2. **Phase 7 coordination**: The `COORDINATION-NOTE (open)` for `init/SKILL.md` must be resolved during ffr-7-1 (init-mirror lockstep).

## Documentation Completeness

- ✓ Progress session written (session-001.md)
- ✓ Progress index updated (total_sessions, last_session, sessions array)
- ✓ Task status updated (pending → passed)
- ✓ Deviations recorded (1 non-budget-counted)
- ✓ Assumption Validation Log A1 updated (partial evidence, status remains Pending)
- ✓ Coordination notes surfaced and documented
- ✓ Commit message drafted
- ✓ Process reflection written (process-reflection-documentation.md)
- ✓ All file changes grounded in git status and git diff
