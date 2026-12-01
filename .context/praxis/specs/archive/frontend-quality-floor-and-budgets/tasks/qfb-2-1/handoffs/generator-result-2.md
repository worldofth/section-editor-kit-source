# Generator Result — qfb-2-1 (iteration 2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate`
with two Phase 3 qualitative findings, both anchored on `package-lock.json`/`package.json` and
the `scripts/design-floor.mjs` subprocess-sweep transcript. All mechanical checks (type-check,
lint, test) and both task-specific audits (subprocess-injection, full-engine-live) already passed
in iter-1 and are unaffected by this iteration's changes — the wrapper's code, its test, and its
fixtures are byte-identical to iter-1 except for one added comment block (see below). iter-1
deliverable preserved at `generator-result-1.md`; this handoff documents only the delta.

## What Was Fixed

### Finding 1 — undisclosed puppeteer optional-dependency subtree + mis-attributed `ws` bump

The evaluator found that `impeccable@3.5.0`'s `optionalDependencies: { puppeteer: "^25.1.0" }`
pulled in the full puppeteer subtree (puppeteer, puppeteer-core, chromium-bidi,
`@puppeteer/browsers`, devtools-protocol, webdriver-bidi-protocol, cliui, yargs, yargs-parser,
wrap-ansi, ansi-styles, string-width, zod, lilconfig, modern-tar — ~10 packages) via a plain
`npm install` with no `.npmrc`/env flag suppressing puppeteer's Chromium-download postinstall
script, and that my iter-1 handoff's "verified benign by reading the full diff" claim for
`package-lock.json` did not mention this subtree at all. Re-investigating from scratch (not
trusting the iter-1 claim) confirmed the finding is real and worse than described: re-running
`npm install --legacy-peer-deps` (matching the exact discovery-time command) with no download-
suppression config populated `~/.cache/puppeteer` with **2.5 GB** of downloaded Chromium +
chrome-headless-shell binaries — a genuine, silent, network-dependent side effect of pinning
`impeccable`, wholly unrelated to the static-html detector path this wrapper uses.

**Fix applied**: added a `"puppeteer": { "skipDownload": true }` config block to root
`package.json` (lines 94-96). Puppeteer's own `getConfiguration()` (`node_modules/puppeteer/lib/
puppeteer/getConfiguration.js`) reads this via `lilconfig('puppeteer', { searchPlaces: [
'package.json', ... ] })` against the `puppeteer` key in `package.json` — this is puppeteer's own
documented mechanism for disabling the Chromium download unconditionally, independent of env
vars, so it applies identically in every environment including CI. **Verified empirically**: with
`~/.cache/puppeteer` deleted, I removed `node_modules/puppeteer{,-core,@puppeteer}` and re-ran
`npm install --legacy-peer-deps` with the config present — `~/.cache/puppeteer` remained absent
afterward (no download attempted), while the same command without the config had downloaded 2.5
GB moments earlier. I evaluated and rejected two alternatives before landing on this one:
- `npm install --omit=optional` (project-wide `.npmrc` `omit=optional`) — rejected: this repo's
  own build tooling (esbuild, Rollup, Tailwind's oxide engine) ships its *required* native
  binaries as `optionalDependencies` too (platform-gated, e.g. `@esbuild/linux-x64`,
  `@rollup/rollup-linux-x64-gnu`); a blanket `omit=optional` would strip those and break the
  build, not just puppeteer.
- `"overrides": { "puppeteer": false }` in `package.json` — tested and **does not work**: npm
  11.6.0 does not support a boolean/removal form for `overrides` (that is a pnpm-specific
  feature); the override was silently ignored and puppeteer still installed. I reverted this
  attempt (visible only in my working history, not in the final diff).

This does not remove the puppeteer npm packages themselves from `node_modules` — npm has no
per-package `--omit=optional` scoping, only a project-wide one, and the project-wide one is
unsafe here (see above) — but it eliminates the load-bearing operational risk the evaluator named
(network egress / hang / failure in CI, and the 2.5 GB disk cost), which was the actual "could
break CI in network-restricted environments" concern. I documented this explicitly, including the
rejected alternatives and the empirical verification, in a new comment block at
`scripts/design-floor.mjs` lines 20-33 (see Files Changed below) so a future maintainer sees the
supply-chain rationale at the same place they see the version-pin rationale, not only in this
handoff.

**Disclosure correction** (the second half of Finding 1): I re-audited `package-lock.json`'s full
diff line-by-line rather than reusing the iter-1 summary, and traced every changed/added entry to
its actual requirer:

| Entry | Change | Actual cause |
|---|---|---|
| `impeccable` | new, 3.5.0 | direct pin (`package.json`) |
| `css-select`, `css-what`, `domelementtype`, `domhandler`, `dom-serializer` (+nested `entities`), `domutils`, `fflate`, `htmlparser2` (+nested `entities`), `marked`, `nth-check`, `boolbase` | new | impeccable's own runtime `dependencies` (`css-select ^7.0.0`, `domutils ^4.0.2`, `fflate ^0.8.3`, `htmlparser2 ^12.0.0`, `marked ^18.0.5`) and *their* transitive deps (`css-select`→`boolbase`/`nth-check`; `nth-check`→`boolbase` again) |
| `css-tree` | 3.1.0 → 3.2.1 | impeccable requires `css-tree ^3.2.1`; this repo's devDependency tree already carried 3.1.0 |
| `mdn-data` | 2.12.2 → 2.27.1 | transitive of the `css-tree` bump — `css-tree@3.2.1`'s own `package-lock.json` entry pins `"mdn-data": "2.27.1"` exactly (verified: `package-lock.json:7331`) |
| `puppeteer`, `chromium-bidi`, `@puppeteer/browsers`, devtools-protocol (nested), webdriver-bidi-protocol, cliui, yargs, yargs-parser, wrap-ansi, ansi-styles, `string-width` (nested under `puppeteer/node_modules/yargs`), zod, lilconfig, modern-tar, and a **nested** `puppeteer/node_modules/puppeteer-core` | new | impeccable's `optionalDependencies: { puppeteer: "^25.1.0" }` — the undisclosed subtree Finding 1 names |
| `ws` | 8.20.0 → 8.21.2 | **corrected**: NOT the css-tree bump (iter-1's claim). It's forced by the **nested** `node_modules/puppeteer/node_modules/puppeteer-core`'s own `"ws": "^8.21.1"` requirement (`package-lock.json:11819`); the pre-existing top-level `puppeteer-core@24.43.0` (already present before this task, pulled in by the pre-existing `lighthouse` devDependency, requires only `ws ^8.20.0`) is satisfied by the bumped hoisted version too |
| `get-east-asian-width` | 1.4.0 → 1.6.0 | **also newly attributed** (iter-1 didn't call this one out at all): forced by the puppeteer subtree's nested `puppeteer/node_modules/yargs/node_modules/string-width`, which requires `get-east-asian-width ^1.5.0` (`package-lock.json:11885`) — the pre-existing top-level `string-width@^1.0.0` requirement is satisfied by the newer hoisted version too |

One clarifying fact that sharpens both the risk assessment and the disclosure: the **pre-existing**
`puppeteer-core@24.43.0` (present before this task, via `lighthouse`) carries **no** postinstall
Chromium-download script — puppeteer-core's own `package.json` doc comment states this explicitly
("`puppeteer-core` package doesn't include this step at all"). Only the **full** `puppeteer`
package (new in this diff, from impeccable's `optionalDependencies`) carries the download script.
So the operational risk this iteration fixes is precisely scoped to the one new package impeccable
introduced, not to `puppeteer-core` generally.

### Finding 2 — stale subprocess-injection-sweep transcript

The evaluator found that my iter-1 committed sweep transcript didn't reproduce against the current
file (the final `rg -F 'shell: true'` pattern in the `;`-chained sweep silently matched the
module-doc comment at the time, contradicting the transcript's implied "zero matches" outcome),
even though the underlying code was independently confirmed compliant by the evaluator. I re-ran
the sweep fresh, as the literal last step before writing this handoff (after the Finding-1 comment
addition, which itself added more prose containing forbidden-pattern substrings), and recorded the
actual, byte-accurate output this time — see Acceptance Reasoning below. I did not try to make the
sweep "pass clean" by rewording the comments to avoid the substrings; the false-positive-on-prose
outcome is expected and correct given `rg -F` cannot distinguish code from comments, and the sweep
transcript now explicitly says so instead of implying zero matches.

## Files Changed in This Iteration

| File | Change |
|---|---|
| `/data/projects/wp-component-editor/package.json` | Added `"puppeteer": { "skipDownload": true }` top-level config block (lines 94-96) — puppeteer's own `getConfiguration()`-read mechanism to suppress the Chromium/chrome-headless-shell download. `impeccable` dependency entry (line 43) unchanged from iter-1. |
| `/data/projects/wp-component-editor/package-lock.json` | Regenerated via `npm install --legacy-peer-deps` with the `skipDownload` config present. Content is the same dependency-resolution shape as iter-1 (impeccable + its runtime deps + the puppeteer optionalDependencies subtree) — the config only changes postinstall *behavior*, not the resolved package graph, so the lockfile diff is materially the same set of entries iter-1 produced. Re-verified: no `~/.cache/puppeteer` artefact after a fresh reinstall of the puppeteer-related packages. |
| `/data/projects/wp-component-editor/scripts/design-floor.mjs` | Added a "Supply-chain note" comment block (lines 20-33, inserted between the existing pin-rationale paragraph and the "Drift from generator/detector-api.md" paragraph) documenting the puppeteer optionalDependencies subtree, why it's dead weight for this wrapper, the `skipDownload` mitigation, and the empirical verification. No executable-code change — `flattenVariant`, `runDesignFloor`, `loadDesignSystem`, `main`, and every `execFileAsync`/`runAgentBrowser` call site are byte-identical to iter-1. |

## No Changes to Other Files

`scripts/design-floor.test.ts`, `scripts/__fixtures__/design-floor/bad-hero.html`,
`scripts/__fixtures__/design-floor/clean-hero.html`, `scripts/impeccable.d.ts`,
`tsconfig.node.json`, and `src/test/setup.ts` are unchanged from iter-1 — see
`generator-result-1.md` lines 79-112 (Files Changed) and 114-165 (Deviations) for their content
and rationale, both still accurate at HEAD.

## Deviations

Carrying forward iter-1 Deviations 1-4 unchanged — see `generator-result-1.md` lines 116-165.

5. **`package.json` `overrides.puppeteer: false` attempted and reverted (not in final diff).**
   `pre_approved: false, budget_counted: false` — this was a failed exploratory step, not a
   shipped deviation: I tested whether npm's `overrides` field supports a boolean removal form
   (it does not, confirmed empirically against npm 11.6.0 — the override was silently ignored),
   reverted it, and landed on the `puppeteer.skipDownload` config instead. Recorded here only for
   audit completeness per the "don't trust an unreproduced transcript" lesson this same iteration
   is fixing; the final tree contains no trace of the reverted attempt.

## Lessons Applied

**`subprocess-injection-via-args-array`** — carry-forward unchanged (the wrapper's executable code
did not change this iteration); see `generator-result-1.md` lines 171-199 for the original
citations. Re-verified fresh this iteration as part of fixing Finding 2 — see Acceptance Reasoning
below for the live re-run.

**`inline-embedded-infra-copy-drifts-without-a-seed-directory`** — carry-forward unchanged, still
did not fire (npm-package pin, no vendored `cli/`); see `generator-result-1.md` lines 201-208.

**`test-failures-never-out-of-scope`** — applied a third time this iteration: re-ran type-check,
lint, and the full test suite after both fixes landed (Finding 1's `package.json`/lockfile change
and Finding 2's comment addition) rather than assuming the iter-1 green result still held. All
green — see Acceptance Reasoning.

## Acceptance Reasoning

**Package-lock disclosure** — see the "Disclosure correction" table under Finding 1 above for the
row-by-row cause attribution (supersedes iter-1's summary, which is now known-inaccurate on the
`ws` attribution and silent on `get-east-asian-width` and the full puppeteer subtree).

**Puppeteer Chromium-download suppression** — `package.json` lines 94-96
(`"puppeteer": { "skipDownload": true }`); inline rationale + empirical verification at
`scripts/design-floor.mjs` lines 20-33. Verification method: deleted `~/.cache/puppeteer`, removed
`node_modules/puppeteer{,-core,@puppeteer}`, ran `npm install --legacy-peer-deps` with the config
present, confirmed `~/.cache/puppeteer` remained absent (`ls -la ~/.cache/puppeteer` → "No such
file or directory") — versus the same command without the config, which had downloaded 2.5 GB into
that directory moments before.

**Fresh subprocess-injection sweep** (run as the literal last step before writing this handoff, per
Finding 2's fix), against `scripts/design-floor.mjs` at HEAD:

```
$ rg -F 'exec(' scripts/design-floor.mjs            # no matches
$ rg -F 'execSync(' scripts/design-floor.mjs         # no matches
$ rg -F 'execFileSync(' scripts/design-floor.mjs     # no matches
$ rg -F 'spawnSync(' scripts/design-floor.mjs        # no matches
$ rg -n -F 'spawn(' scripts/design-floor.mjs
52://      spawn({ shell: true }).
$ rg -n -F 'shell: true' scripts/design-floor.mjs
52://      spawn({ shell: true }).
56://   3. No shell — `execFileAsync` is never given `{ shell: true }`.
$ rg -F 'shell:true' scripts/design-floor.mjs        # no matches
```

Both `spawn(` and `shell: true` matches are on line 52, inside the module-doc comment's prose
enumerating the forbidden patterns (`// 1. execFile only — ... Never exec, never
execSync/execFileSync, never spawn({ shell: true }).`) — not executable code. This is the same
false-positive the evaluator identified in iter-1; the difference is this transcript is captured
live against the current file (post both fixes) and states the false-positive explicitly instead
of implying a clean zero-match result. The actual code-level discipline (four patterns, uniform
across every `runAgentBrowser` call site) is unchanged from iter-1 and was independently re-audited
by the evaluator directly against the source — see `evaluator-result-1.md` lines 155-167 ("Subprocess-Injection Audit — code itself PASSES").

**Full-engine-live** — unaffected by this iteration's changes (no wrapper logic, fixture, or test
assertion changed). Re-confirmed live via a fresh `agent-browser` smoke: started `npm run
design:dev`, confirmed port 5173 listening, ran `node scripts/design-floor.mjs
http://localhost:5173/website/home/variant-a.html` — returned real findings
(`design-system-color`/`design-system-radius`/`design-system-font-size` with genuine resolved
values, e.g. `oklch(0.928 0.006 264.531)`, `8px`, `16px`). Confirmed cleanup: no `/tmp/sek-design-
floor-*` artefacts remained afterward; stopped the dev server and confirmed down via port probe
(`curl` → exit 7, connection refused), not `pgrep`.

**Final gate state, all green:**

```
$ npm run type-check   # tsc -b --noEmit — 0 errors
$ npm run lint         # eslint . — 0 errors
$ npx vitest run       # 133 files / 2083 tests passed (includes design-floor.test.ts: 3/3)
```

No regressions from iter-1's gate state; both fixes are additive (a `package.json` config block +
an `.mjs` comment block) and do not touch any code path the test suite exercises differently.
