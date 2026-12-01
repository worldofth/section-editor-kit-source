# Generator Result — ffr-1-1 (iteration 2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict
`iterate` with a single blocking finding: `npm run lint` exited 1 because `astro build`
(its `astro sync` types step) emits generated type stubs under `playground/.astro/`
(`content.d.ts`, `types.d.ts`) that ESLint flat config lints — flat config does NOT read
`.gitignore`, so `playground/.gitignore` excluding `.astro/` from git had no effect on
ESLint's file discovery. The iter-1 deliverable is preserved at `generator-result-1.md`;
this handoff documents only the delta. All other Phase 1 checks (plugin build, astro
build, determinism-rule survival, token layer, static-subset fidelity, port pinning,
init/SKILL.md untouched, built-output contract) were verified GREEN by the iter-1
evaluator and were not reworked (see `evaluator-result-1.md` lines 51–62).

## What Was Fixed

### lint — Astro-generated type stubs under `playground/.astro/` were being linted

Fixed by adding the Astro generated-types cache directory to the ESLint `globalIgnores`
list in `/data/projects/wp-component-editor/eslint.config.js` (line 9), mirroring how
`dist` is already ignored. The generated `.d.ts` files were NOT hand-edited and no
per-file `eslint-disable` comments were added — those files are regenerated on every
`astro build`, so any in-file suppression would be wiped on the next build.

**Deviation from the evaluator's exact prescription (pattern form):** the evaluator
suggested the bare pattern `.astro` (mirroring the bare `dist`). I tested that literal
form first and it did NOT work — ESLint still linted `playground/.astro/*.d.ts`. Bare
`dist` matches `playground/dist/…` at any depth, but a bare leading-dot name (`.astro`)
is not matched the same way by ESLint 9's flat-config ignore resolver. I verified this
empirically via `ESLint#isPathIgnored`: with `.astro`, `playground/.astro/content.d.ts`
returned `ignored? false`; with `dist`, `playground/dist/index.html` returned
`ignored? true`. I then tested the explicit forms `.astro/**`, `**/.astro/**`,
`**/.astro`, and `playground/.astro/**` — all four returned `true`. I landed on
`**/.astro/**` (matches the `.astro` cache dir at any depth, unambiguous). The intent the
evaluator prescribed — "ignore the Astro generated-types directory so `eslint .` no longer
lints auto-generated stubs" — is fully satisfied; only the glob form differs from the
suggested literal because the literal did not match.

**Verification (same tree, in order):**
- `npm run design:build` → exit `0` (regenerated `playground/.astro/content.d.ts` +
  `types.d.ts`, timestamps 15:01, confirming the stubs were freshly re-emitted).
- `npm run lint` → exit `0` (was exit 1 in iter-1; the 6 errors across
  `content.d.ts` + `types.d.ts` are gone).
- Re-ran `npm run lint` standalone a second time → exit `0` (unmasked by any pipe).
- The generated `.d.ts` files remain untouched (not in `git status`; gitignored via
  `playground/.gitignore`).

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/eslint.config.js` | Line 9: `globalIgnores(['dist', 'site', …])` → `globalIgnores(['dist', '**/.astro/**', 'site', …])` — one entry added to ignore Astro's generated-types cache dir |

## No Changes to Other Files

The rest of the iter-1 deliverable is unchanged. All files created/modified in iter-1
(`package.json`, `package-lock.json`, `playground/astro.config.mjs`,
`playground/src/components/PlaceholderCard.astro`,
`playground/src/pages/website/placeholder-page/placeholder-variant.astro`,
`playground/.gitignore`) are exactly as described in `generator-result-1.md` lines 19–28.
No source, config, or infra file other than `eslint.config.js` was touched this iteration.

## Deviations

One, documented above under "What Was Fixed": the ignore glob is `**/.astro/**` rather
than the evaluator-suggested bare `.astro`, because the bare leading-dot form does not
match under ESLint 9 flat config (verified via `isPathIgnored`) whereas `**/.astro/**`
does. Functionally equivalent to the prescribed intent.

## Coordination notes

Unchanged from iter-1 — the `COORDINATION-NOTE (open)` for `init/SKILL.md` (Phase 7 /
ffr-7-1) and the built-output contract realities for ffr-1-2/1-3/1-4 carry forward
verbatim; see `generator-result-1.md` lines 75–91. No new cross-task surface was touched
this iteration. Note for downstream: `eslint.config.js`'s ignore list is a project-root
config file, not a playground-infra file — it carries no `DRIFT-GUARD` mirror obligation,
so this change does not add to the Phase 7 init-mirror lockstep.

## Lessons applied

- **`bundle-rebuild-precondition-for-typescript-regressions` (prescribed, weight 5).**
  Carry-forward unchanged from `generator-result-1.md` lines 93–95 for the browser-leg
  determinism proof. It also shaped the fix-verification order this iteration: because the
  `.astro/*.d.ts` stubs are a **build product** (emitted by `astro build`'s sync step),
  I re-ran `npm run design:build` BEFORE `npm run lint` so the ignore fix was validated
  against freshly-emitted stubs — confirming freshness on the built artefact (regenerated
  15:01) rather than trusting a possibly-stale `.astro/` from the iter-1 build. Linting a
  stale tree could have masked whether the ignore actually covers what the next build
  emits.
- **`test-failures-never-out-of-scope` (weight 5, from CLAUDE.md).** The lint failure was
  a task-introduced regression (no Astro → no `playground/.astro/` before this task), so
  it was fixed in scope as the blocking issue rather than passed through as "generated
  code, not mine."
