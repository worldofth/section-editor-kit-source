# Evaluator Result: qfb-2-1 (iteration 2)

## Iteration Context

This is the iteration-2 evaluation. The generator's iter-2 handoff (`generator-result-2.md`) claims a
targeted-fix iteration addressing both iter-1 findings: (1) undisclosed puppeteer optional-dependency
subtree + mis-attributed `ws` bump, (2) a stale subprocess-injection-sweep transcript. The wrapper's
executable code, test, and fixtures are claimed byte-identical to iter-1 except one added comment
block. I independently verified this claim (see "Structural-change check" below) before applying the
evaluator template's iteration>1 fast-path, and per the dispatch instructions I did NOT simply trust
the handoff — every claim below was re-derived from source, not read off the generator's prose.

**Structural-change check**: `git diff --stat -- package.json package-lock.json` = 2 files changed,
470 insertions, 28 deletions (package.json 4 lines, package-lock.json the rest). `scripts/design-floor.mjs`
is untracked (new in iter-1) so `git diff` shows nothing for it; direct Read confirmed the only addition
is a "Supply-chain note" comment block (new lines ~20-37) — the executable code (`execFile` import,
`runAgentBrowser`, `flattenVariant`, `loadDesignSystem`, `main`, every call-site array-literal) is
unchanged from iter-1. This confirms the targeted-fix / no-structural-change claim, so the iteration>1
fast-path applies: full Phase 2 (browser) battery and Phase 3 qualitative review are not re-run from
scratch; instead I re-verified the two specific iter-1 findings plus ran a proportionate live
regression check (below) given my own dependency-tree manipulation during verification.

## Mechanical Results

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: not-applicable
  browser: passed
  overall: passed
```

- **type-check** (`npm run type-check`): exit 0, empty output. Re-run fresh this iteration (not reused
  from the generator's self-report).
- **lint** (`npm run lint`): exit 0, empty output.
- **test** (`npm run test --`): exit 0. 133 files / 2083 tests passed, matching the generator's claim.
  `scripts/design-floor.test.ts` confirmed via `rg -n "design-floor" test.log` → `3 tests` passed,
  including the `low-contrast` full-engine-live assertion (`expect(ids).toContain('low-contrast')` at
  line 55, unchanged from iter-1).

## Independent Verification — Puppeteer `skipDownload` Mechanism (headline finding)

This is the load-bearing check per the dispatch instructions: does `"puppeteer": { "skipDownload": true }`
in root `package.json` actually prevent the Chromium download, mechanically, not just per the
generator's narrative?

1. **Traced the mechanism in source**, not the handoff's description of it:
   - `node_modules/puppeteer/lib/puppeteer/getConfiguration.js` — `getConfiguration()` runs
     `lilconfig('puppeteer', { searchPlaces: ['package.json', ...] }).search()`, spreads the found
     config's `puppeteer` key into `configuration`, then `configuration.skipDownload =
     getBooleanEnvVar('PUPPETEER_SKIP_DOWNLOAD') ?? configuration.skipDownload` — with no env var set,
     this resolves to `configuration.skipDownload = true` sourced directly from `package.json`'s
     `puppeteer.skipDownload` key. lilconfig's `search()` walks upward from cwd through parent
     directories, so this resolves correctly even when npm's postinstall cwd is
     `node_modules/puppeteer` rather than the project root.
   - `node_modules/puppeteer/lib/puppeteer/node/install.js` — `downloadBrowsers()`'s first branch:
     `if (configuration.skipDownload) { logPolitely(...); return; }` — an unconditional early return
     before any `install()`/network call for chrome, chrome-headless-shell, or firefox.
   This confirms the mechanism is real and matches the generator's description exactly — not merely a
   config field that some caller might or might not honor.

2. **Reproduced the generator's empirical test independently** (did not reuse their run): removed
   `node_modules/puppeteer{,-core,@puppeteer}` (confirmed absent via `ls` → exit 2), ran
   `npm install --legacy-peer-deps` fresh (with the `skipDownload` config already present in
   `package.json`, exit 0, 4s, 86 packages added), then checked `~/.cache/puppeteer` — still absent
   (`ls -la ~/.cache/puppeteer` → "No such file or directory"). `node_modules/puppeteer/lib/puppeteer/
   node/install.js` was present post-reinstall (proving the package itself installed and its
   postinstall ran), but no download artefact was ever written. This independently confirms the fix
   works, under a from-scratch removal/reinstall — not just re-reading the generator's transcript.

3. **Ran `npm audit` post-reinstall** as a side-verification: 38 pre-existing vulnerabilities (2 low,
   18 moderate, 17 high, 1 critical), none attributable to the puppeteer/chromium-bidi/yargs/
   devtools-protocol/webdriver-bidi-protocol subtree (checked by name — zero matches). All flagged
   packages are pre-existing build-tooling deps (vite, vitest, rollup, postcss, minimatch, js-yaml,
   etc.) unrelated to this task's diff. Not a new disclosure gap.

**Verdict on this finding: RESOLVED.** The mechanism is real, documented correctly, and independently
reproducible.

## Independent Verification — Corrected Disclosure Table

Re-derived every row of the generator's "Disclosure correction" table directly from
`package-lock.json` and `node_modules/impeccable/package.json`, not from the handoff's prose:

| Claim | Verification | Result |
|---|---|---|
| impeccable's own `optionalDependencies: { puppeteer: "^25.1.0" }` | `node_modules/impeccable/package.json` (parsed): `optionalDeps: {'puppeteer': '^25.1.0'}` | confirmed |
| `ws` 8.20.0→8.21.2 forced by nested `puppeteer/node_modules/puppeteer-core`'s `ws ^8.21.1`, NOT css-tree | `package-lock.json:11819` — `node_modules/puppeteer/node_modules/puppeteer-core` (v25.5.0, `optional: true`) has `"ws": "^8.21.1"`. Pre-existing top-level `node_modules/puppeteer-core` (v24.43.0, `dev: true`, pulled in by `lighthouse`) has `"ws": "^8.20.0"` (line 11713) — satisfied by the same hoisted bump. Hoisted `node_modules/ws` resolves to `8.21.2` (line 14083). | confirmed — matches corrected attribution exactly |
| `mdn-data` 2.12.2→2.27.1 forced by `css-tree@3.2.1`'s own pin | `package-lock.json:7325-7331` — `node_modules/css-tree` v3.2.1 has `"mdn-data": "2.27.1"` in its own `dependencies` block | confirmed |
| `get-east-asian-width` 1.4.0→1.6.0 forced by nested `puppeteer/yargs/string-width`'s `^1.5.0`, pre-existing top-level `string-width@7.2.0` only needs `^1.0.0` | `package-lock.json:11878-11885` — `puppeteer/node_modules/yargs/node_modules/string-width` requires `get-east-asian-width: "^1.5.0"`. Top-level `node_modules/string-width` (v7.2.0, line 12993-13001) requires only `^1.0.0`. Hoisted `node_modules/get-east-asian-width` resolves to `1.6.0` (line 8862). | confirmed — matches, including the newly-added attribution iter-1 omitted |
| pre-existing `puppeteer-core@24.43.0` carries no Chromium-download postinstall (only full `puppeteer` does) | `node_modules/puppeteer/install.mjs` doc comment: "`puppeteer-core` package doesn't include this step at all" | confirmed |

**Verdict on this finding: RESOLVED.** Every row of the corrected table checks out against the actual
lockfile content and installed package.json files — this is a materially more accurate disclosure than
iter-1's, not merely a differently-worded one.

## Subprocess-Injection Sweep — Re-Run Fresh (Finding 2 verification)

Ran the full `;`-chained sweep myself against the current `scripts/design-floor.mjs`, independent of
the generator's transcript:

```
$ rg -F 'exec(' scripts/design-floor.mjs            # exit=1 (no match)
$ rg -F 'execSync(' scripts/design-floor.mjs         # exit=1 (no match)
$ rg -F 'execFileSync(' scripts/design-floor.mjs     # exit=1 (no match)
$ rg -F 'spawnSync(' scripts/design-floor.mjs        # exit=1 (no match)
$ rg -F 'shell: true' scripts/design-floor.mjs       # exit=0 (2 matches)
$ rg -F 'shell:true' scripts/design-floor.mjs        # exit=1 (no match)
SWEEP_DONE exit=0
```

`rg -n -F 'shell: true'` locates both matches at lines 71 and 75 — confirmed by direct Read to be
inside the module-doc comment block (the "Subprocess discipline" prose starting at line 65), not
executable code — line numbers shifted down from iter-1's 52/56 by exactly the ~19 lines the new
Finding-1 comment block added above them, which is internally consistent with the generator's
explanation. The actual code-level discipline was re-confirmed structurally: single funnel point at
line 166 (`execFileAsync('agent-browser', args, { maxBuffer: MAX_BUFFER })`, no `shell` key), every
call site (lines 175, 176, 180, 181, 183) passes array literals, `execFile` imported once (line 83),
zero `Sync`-suffixed calls anywhere.

**Verdict on this finding: RESOLVED.** The recorded transcript now matches a live re-run byte-for-byte
in outcome (same two comment-line false-positives, correctly disclosed as such rather than implied
clean).

## Browser Checkpoints (Phase 2 — proportionate re-check, not full battery)

```yaml
browser_checkpoints:
  - description: "Live end-to-end wrapper run post-dependency-churn (regression check after my own puppeteer package removal/reinstall during verification)"
    status: passed
```

Rationale for scope: the wrapper's executable code is byte-identical to iter-1 (confirmed under
"Structural-change check" above), and iter-1's evaluator already ran the full live battery (flatten
verification, bad-variant fundamentals check, cleanup, screenshots) against that same code and passed
it. Per the evaluator template's iteration>1 fast-path, re-running that full battery against unchanged
code is not warranted. However, because my own verification of the `skipDownload` fix required
removing and reinstalling the puppeteer package subtree, I ran one live end-to-end smoke to rule out
any regression from that dependency churn:

- Started `npm run design:dev` (backgrounded), confirmed port 5173 listening (`curl` → 200) within 1s.
- Ran `node scripts/design-floor.mjs http://localhost:5173/website/home/variant-a.html` directly
  (exit 0) — returned a valid findings array with real resolved values (`oklch(0.928 0.006 264.531)`,
  `rgb(0, 0, 0)`, `8px`, `6px`, `16px`, `24px`) across `design-system-color` (×2), `design-system-radius`
  (×2), `design-system-font-size` (×2), `nested-cards` (×2) — proving the flatten step, the explicit
  `designSystem` injection (`loadDesignSystem()` resolving `.context/frontend/subjects/
  wp-component-editor/design-contract.md`), and the `detectHtml` call all still function correctly
  after the dependency-tree changes.
- Cleanup: `ls /tmp/sek-design-floor-*` → "no matches found" (temp flattened-DOM file correctly
  removed). Stopped the dev server (`pkill -f "vite --config playground/vite.config.ts"`), confirmed
  down via port probe (`curl` → exit 7, connection refused — not `pgrep`).
- No throwaway playground subtree was created for this proportionate check (none was needed — reused
  the existing `variant-a.html`), so no cleanup was required there.
- Final `git status --porcelain` after this session shows only the pre-existing generator changes —
  no residue from my verification activity.

No new screenshots were captured — not load-bearing for this proportionate regression check (the
contract under test is a JSON findings array, and iter-1's evaluator already captured the two required
checkpoint screenshots for the full battery, still valid at
`handoffs/screenshots/checkpoint-01-variant-a-source.png` and
`handoffs/screenshots/checkpoint-02-bad-variant-source.png`).

## Two Task-Specific Audits (carried forward, unaffected by this iteration's diff)

**Subprocess-Injection Audit** — PASSES, re-confirmed live this iteration (see sweep re-run above and
structural funnel-point re-check). Unchanged from iter-1's independent code-level confirmation.

**Full-Engine-Live Audit** — PASSES, re-confirmed this iteration via the live regression smoke above
(real `design-system-*` findings with genuine resolved CSS values) plus the fresh `npm run test --`
run confirming `scripts/design-floor.test.ts`'s `low-contrast` assertion (line 55) is present and
green. `impeccable` still resolves from `node_modules/impeccable` (npm package, version pin `3.5.0`
unchanged) with all six runtime deps present. No `cli/` vendoring; `inline-embedded-infra-copy-
drifts-without-a-seed-directory` correctly not-fired.

## Qualitative Feedback

None. Both iter-1 findings are resolved and independently verified against source, not merely re-read
from the generator's handoff. No new issues surfaced during this iteration's review.

## Verdict

```yaml
verdict: pass
iteration: 2
```

All mechanical checks are green (re-run fresh, not reused). The headline finding — the undisclosed
puppeteer/Chromium optionalDependencies footprint — is genuinely fixed: `puppeteer.skipDownload` in
`package.json` is a real, documented puppeteer mechanism, independently verified by tracing the source
(`getConfiguration.js` + `install.js`) and by an independent from-scratch removal/reinstall reproducing
the "no download attempted" outcome. The corrected dependency-attribution table is accurate — every row
independently re-derived from the actual `package-lock.json` content and `node_modules/impeccable/
package.json`, not accepted on the handoff's say-so. The subprocess-injection-sweep transcript now
reproduces live. Both task-specific audits pass. This is a clean pass — no `next_step` needed.
