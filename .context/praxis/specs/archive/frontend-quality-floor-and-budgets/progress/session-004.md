## Session 4 - 2026-08-07 DOCUMENTATION SESSION

### Task: qfb-2-1 - Pin Impeccable detector + build the flatten-and-invoke floor wrapper
**Status**: passed
**Complexity**: 4hr
**Iterations**: 2 (generator iter-1 → evaluator iter-1 iterate, generator iter-2 → evaluator iter-2 pass)

### What was done

The wrapper and detector integration completed after one iterate cycle (generator iteration 1 produced the wrapper, evaluator found two findable issues, generator iteration 2 addressed both findings). The final deliverable includes:

- Pinned `impeccable@3.5.0` npm package (exact version match to verified checkout; deps installed into `node_modules/`)
- Wrapper script at `scripts/design-floor.mjs` implementing the flatten-and-invoke pattern: navigates to a variant URL via `agent-browser`, evaluates a hand-authored flatten script that reads computed styles via `getComputedStyle` and inlines them, writes the flattened HTML to a temp file, runs `detectHtml` with the parsed design-contract design-system, and returns findings unmodified
- Test fixtures: `bad-hero.html` (deliberately non-compliant, 770 bytes) and `clean-hero.html` (compliant, 628 bytes), both pre-flattened inline-style-only
- Module type shim `scripts/impeccable.d.ts` for the untyped npm package
- Vitest test at `scripts/design-floor.test.ts` (runs under `node` environment, confirms known-bad fixture fires the full detector engine via `low-contrast` assertion)
- Updated `src/test/setup.ts` with guard for Element-based polyfills (required for node-environment test execution)
- `package.json` config block suppressing Chromium download via `puppeteer.skipDownload` (iteration 2 fix)
- Updated `package-lock.json` with impeccable deps + optional-dependency puppeteer subtree (iteration 2 clarified disclosure)

All validation gates passed after iteration 2: type-check (0 errors), lint (0 errors), test (133 files / 2083 tests, including design-floor.test.ts 3/3).

Live agent-browser smoke confirmed end-to-end: wrapper returned real findings against playground variant-a.html (design-system-color, design-system-radius, design-system-font-size findings with genuine resolved CSS values like `oklch(0.928 0.006 264.531)`, `8px`, `6px`), proving the flatten step feeds the detector real resolved DOM.

### Deviations from Plan

**Iteration 1 findings, both addressed in iteration 2:**

The evaluator (iteration 1) surfaced two qualitative findings during Phase 3 review (mechanical checks and browser smoke both passed):

1. **Undisclosed puppeteer optional-dependency subtree in package-lock.json** — The handoff's Files-Changed summary claimed "verified benign by reading the full diff" but omitted that `impeccable@3.5.0`'s `optionalDependencies: { puppeteer: "^25.1.0" }` pulled in a full Chromium-download-capable subtree (~10 packages including `@puppeteer/browsers`, `devtools-protocol`, `webdriver-bidi-protocol`, etc.) and triggered a ~2.5 GB Chromium download to `~/.cache/puppeteer` post-install, a genuine operational risk in CI/network-restricted environments. Also misattributed the `ws` version bump: the bump was forced by nested `puppeteer/node_modules/puppeteer-core`'s own `ws ^8.21.1` requirement, not by the `css-tree` upgrade.

2. **Stale subprocess-injection-sweep transcript** — The committed sweep transcript in the generator's Lessons Applied section implied zero matches for the final `rg -F 'shell: true'` pattern, but re-running the sweep actually produced two matches in the module-doc comment (prose enumerating forbidden patterns, not executable code). The underlying code was confirmed compliant by independent evaluator audit; the issue was the recorded transcript not matching the live file state.

**Iteration 2 fixes:**

Finding 1 (undisclosed puppeteer footprint): Added `"puppeteer": { "skipDownload": true }` config block to root `package.json` (lines 94-96). This leverages puppeteer's own `getConfiguration()` mechanism (via `lilconfig` reading the `puppeteer` key from `package.json`) to suppress the Chromium/chrome-headless-shell postinstall download unconditionally across all environments. Empirically verified: with `~/.cache/puppeteer` deleted, removed `node_modules/puppeteer{,-core,@puppeteer}` and re-ran `npm install --legacy-peer-deps` with the config present — `~/.cache/puppeteer` remained absent afterward (no download attempted), whereas the same command without the config had downloaded 2.5 GB moments earlier. Rejected alternatives: `npm install --omit=optional` (project-wide, breaks required esbuild/Rollup native binary deps), `"overrides": { "puppeteer": false }` (npm 11.6.0 does not support boolean removal form, tested and failed).

Finding 2 (stale sweep transcript): Re-ran the sweep fresh as the literal last step before iter-2 handoff, captured the actual live output (two comment-line false-positives, now correctly disclosed as such rather than implied clean), and re-verified the underlying code discipline (single funnel point at line 166, every call site passes array literals, `execFile` imported once, zero `Sync` calls).

### Disposition Shifts

**Reinforced patterns:**
- `subprocess-injection-via-args-array` confirmed correctly applied: single funnel point, array-literal call sites, no shell:true, no Sync variants throughout
- `test-failures-never-out-of-scope` applied twice: `npm install` ERESOLVE fixed in-scope (iter-1), `Element is not defined` crash in setup.ts fixed in-scope with a minimal guard (iter-1)
- `inline-embedded-infra-copy-drifts-without-a-seed-directory` correctly NOT fired: npm-package path chosen over vendoring, no inline copy to drift

**Challenged patterns:**
- Transaction-by-disclosure assumption: handoff prose claiming "verified benign by reading the full diff" does not substitute for accurate diff accounting; the puppeteer subtree was real and necessary to name, and the `ws` attribution was genuinely wrong. Lesson: re-read the diff directly rather than re-using an unverified handoff claim.

**New patterns emerged:**
- Puppeteer's postinstall-script side effect (Chromium download) is suppressible via config, not only env vars — this mechanism is worth documenting inline at the pin site for future maintainers
- Module-doc prose containing forbidden-pattern substrings creates false-positives on text-based sweeps; the sweep itself is valid (the patterns do not appear in executable code) but the transcript must explicitly call out the false-positive locations rather than implying clean

### Validations

- **Type-check**: PASS (`tsc -b --noEmit` — 0 errors, rerun fresh after iter-2 changes)
- **Lint**: PASS (`eslint .` — 0 errors)
- **Test**: PASS (133 files / 2083 tests; `scripts/design-floor.test.ts` confirmed 3/3 green)
- **Browser**: PASS (live agent-browser smoke: wrapper executed end-to-end against playground variant, returned real findings with genuine resolved CSS values; temp files cleaned up correctly; server confirmed down via port probe not pgrep)

### Lessons Applied

`subprocess-injection-via-args-array` — Applied at the wrapper's single subprocess funnel point (`scripts/design-floor.mjs:166`). Every `agent-browser` invocation (open / wait / set viewport / set media / eval) routes through one helper `runAgentBrowser(args)`, enforcing uniform four-pattern discipline: execFile only, args as array, no shell, no Sync (confirmed via live sweep in iter-2).

`inline-embedded-infra-copy-drifts-without-a-seed-directory` — Did not fire, by design. Pinned the published npm package (`package.json` `"impeccable": "3.5.0"`) rather than vendoring `cli/`, so there is no inline-embedded infra copy to drift. The npm-package path was preferred per the task prompt and was viable: the published version matches the verified local checkout byte-for-byte.

`test-failures-never-out-of-scope` — Applied twice. First, the `npm install` `ERESOLVE` failure on the pre-existing `@types/node` peer conflict was fixed in-scope (iter-1) using `--legacy-peer-deps` alongside the impeccable pin, rather than edited or deferred. Second, the `Element is not defined` crash in the shared test setup (surfaced only because this task's test needs `node`-environment Vitest, a shape this repo had never exercised before) was fixed in-scope (iter-1) with a minimal `typeof Element !== 'undefined'` guard around the four `Element.prototype.*` polyfill blocks, behavior-preserving for every existing jsdom-environment test.

### Assumption Validation Log Audit

Read `spec.md` confirmed presence of the Assumption Validation Log at lines 46-56 (three rows: A1, A2, A4; A3/A5/A6 rows present but address later phases). This task is the FIRST live-detector exercise of the borrow-and-flatten mechanism.

**A1** (The flatten step reliably feeds rendered DOM across arbitrary variants): This phase produced genuine partial evidence. The evaluator's live browser smoke proved the flatten mechanism independently: (a) opened the raw source page, confirmed zero inline styles (utility classes only); (b) reconstructed the wrapper's exact FLATTEN_SCRIPT byte-for-byte and ran it via `agent-browser eval`; (c) inspected the returned outerHTML — every element carried fully-resolved inline `style="color: rgb(...); background-color: rgba(...); ..."` attributes, zero `var(` matches. The detector received this flattened DOM and returned real contrast-ratio findings (`1.4:1 (need 3:1)`, `1.4:1 (need 4.5:1)`) against a throwaway low-contrast variant, proving the A1 flatten mechanism feeds the detector real resolved values. This is partial evidence (one variant's rendered-on-demand flatten path confirmed live, not a full cross-variant certification) — recorded with `Validated When: Phase 2 (qfb-2-1) — partial` and `Current Status` left at `Pending` (not overclaimed to Confirmed).

**A4** (The single-file dual-audience contract coexists with the detector's YAML-subset parser): This phase reinforced the Phase 1 finding beyond the parser round-trip. The evaluator independently traced the detector's `normalizeDesignSystem` code path and confirmed the parser correctly ingests the design-system object built by `parseDesignFrontmatter` + `normalizeDesignSystem`. The live smoke proved the design-system injection resolved correctly: the findings included multiple `design-system-*` drift detections with correctly-parsed role values (e.g., `8px` for a `rounded` binding), proving the contract frontmatter and the detector's parser coexist correctly under real execution. Status remains `Pending` (Phase 1's round-trip was also partial; full A4 close is a Phase 2 review-trigger concern per the spec's stated contemplative pause after Phase 2).

### Coordination Notes

None. Both iter-1 evaluator findings were resolved by iter-2 fixes within this task's edit scope.

### Next action

Task qfb-2-1 passes. Dependent task qfb-2-2 (Wire the detector floor into the design-route Phase 3 gate) is now eligible and should be scheduled next.
