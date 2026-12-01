# Generator Result — ds-3-1 (iter-2)

## Iteration Context

This is iter-2 after the iter-1 evaluator returned verdict `iterate` with one
blocking failure; everything else passed. iter-1 deliverable is preserved at
`generator-result-1.md`; this handoff documents only the delta. The blocking
failure: docs-site type-check reported 6 `TS7053` implicit-'any' index errors in
`generate.test.ts` (lines 96, 128, 141, 174, 178, 182) because
`computeFragments`/`generateFromSchema` returned local `const {} ` objects with
no index signature, so the test's string-literal indexing tripped
`noImplicitAny` (docs-site tsconfig extends `astro/tsconfigs/strict`). vitest
does not type-check, which is why iter-1's green `npm test` hid it. The evaluator
also flagged an infrastructure gap: docs-site had no `typescript`/`@astrojs/check`
and no type-check script, so the surface was only reachable via the root `tsc`
out-of-band.

## What Was Fixed

### F1 — 6× TS7053 implicit-'any' index errors in generate.test.ts

Fixed at the source (no test edit, no tsconfig loosening) by adding JSDoc
`@returns {Record<string, string>}` to the two exported functions the test
indexes, in `src/lib/field-reference/generate.mjs`:

- `computeFragments` (the JSDoc block above line 219)
- `generateFromSchema` (the JSDoc block above its definition)

`allowJs` (inherited from `astro/tsconfigs/strict`) picks up the JSDoc return
type, so the returned object is now typed `Record<string, string>` and the
string-literal indexing in the test type-checks cleanly. All 6 errors clear.
Verified the gate genuinely covers the `.ts` test by temporarily removing one
`@returns` and re-running `astro check` — it reproduced the exact TS7053 errors
(3 shown before the fix was restored), confirming the type-check is real and not
a false green.

### F2 — Infrastructure gap: no first-class, reproducible type-check in docs-site

Added a self-contained type-check to the isolated docs-site sub-package (no root
`package.json`/`package-lock.json` changes — confirmed untouched via
`git status`):

- `docs-site/package.json`: added devDependencies `@astrojs/check` (`^0.9.0`)
  and `typescript` (`^5.6.0`), and a `"type-check": "astro check"` script.
- Ran `cd docs-site && npm install` (added 175 packages, self-contained to
  `docs-site/node_modules` + `docs-site/package-lock.json`).

`astro check` is the Astro-idiomatic type gate: it runs `astro sync` (regenerates
content types), then type-checks all project files including `.ts` (11 files),
so this covers the test file that hid the regression. `npm run type-check` now
reproduces the gate in-package.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/docs-site/src/lib/field-reference/generate.mjs` | F1: added `@returns {Record<string, string>}` JSDoc to `computeFragments` and `generateFromSchema` |
| `/data/projects/wp-component-editor/docs-site/package.json` | F2: added `@astrojs/check` + `typescript` devDeps and `type-check` script |
| `/data/projects/wp-component-editor/docs-site/package-lock.json` | F2: lockfile update from `npm install` of the two devDeps (self-contained to docs-site) |

## No Changes to Other Files

The rest of the iter-1 deliverable is unchanged: the integration
(`integration.mjs`), the freshness guard (`scripts/check-field-reference.mjs`),
the test file itself (`generate.test.ts` — NOT edited; the fix was at the source),
the 43 `_generated/*.mdx` fragments, and the `astro.config.mjs` integration
wiring. See `generator-result-1.md` "Files changed" for the full baseline. The
fragment bytes are unchanged (idempotence re-confirmed below), so no fragment was
re-emitted with different content by this iteration.

## Acceptance / re-verification (this iteration)

1. **Type-check**: `cd docs-site && npm run type-check` → `Result (11 files): 0
   errors, 0 warnings, 0 hints`. The 6 TS7053 errors are gone.
2. **Test**: `cd docs-site && npm test` → 16 tests pass (2 files).
3. **Build**: `cd docs-site && npm run build` → exit 0, 34 pages, integration
   logged `emitted 43 field-type fragment(s)`.
4. **Idempotence**: second generator run → sha256 of the fragment tree
   byte-identical (empty diff).
5. **Freshness gate**: exit 0 clean → perturb `tab.mdx` → exit 1 → regenerate →
   exit 0.
6. **git status** (docs-site, excluding gitignored `node_modules/`/`dist/`):
   `M astro.config.mjs`, `M package.json`, `M package-lock.json`, and the
   untracked `scripts/` + `src/lib/field-reference/` trees. Root `package.json`
   and `package-lock.json` untouched.

## Lessons Applied

- **`test-failures-never-out-of-scope`** (weight 5) — newly load-bearing this
  iteration: a type-check gate was red (6 errors); rather than caveat it, fixed
  it at the source AND stood up a reproducible first-class `type-check` script so
  the gate can never again be a hidden out-of-band surface. Green is green.
- **`verify-framework-specifics-against-installed-source`** — verified the type
  gate empirically by reintroducing the regression and confirming `astro check`
  catches the exact TS7053 errors, rather than trusting that the JSDoc fix
  "should" work.
- iter-1 lessons (`schema-generation-invariant`,
  `enumerate-then-reconcile-for-completeness-contracts`,
  `astro-underscore-prefix-excludes-pages-routing`, `spec-assumption-verification`)
  carry forward unchanged — see `generator-result-1.md` "Lessons applied". The
  idempotence and completeness properties they anchor were re-confirmed above and
  are unaffected by this iteration's JSDoc + tooling changes.
