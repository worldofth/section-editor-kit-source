# Evaluator Result: qfb-4-1 (iteration 2)

# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: passed
  build: not-applicable
  browser: passed
  overall: passed

## Phase 1 — Mechanical Checks

- **type-check** (`npm run type-check`): exit 0, clean.
- **lint** (`npm run lint`): exit 0, clean.
- **test** (`npm run test --`): exit 0. `134 test files / 2106 tests` all passing, including
  `scripts/design-motion.test.ts (23 tests)` — 8 more than iteration 1's 15, matching the generator's
  claimed new determinism-envelope-escape helper coverage exactly.
- **build** / **php-test**: not in this task's `validations` array — `not-applicable`.

# Browser Checkpoints

browser_checkpoints:
  - description: "design:dev playground server up; throwaway asymmetric-motion fixture (playground/website/home/variant-motion-e2e-eval.html, deleted before handoff close) — an infinite header-scoped pulsing dot (1000ms) plus a finite 400ms ease-out load-triggered fade-in on <main>, the exact asymmetric shape iteration-1's evaluator reproduced — reachable at http://localhost:5173/website/home/variant-motion-e2e-eval.html"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-4-1/handoffs/screenshots/checkpoint-01-eval2-motion-fixture.png"
  - description: "node scripts/design-motion.mjs <variant-url> run end-to-end against the live asymmetric fixture: THE PRIOR HIGH FINDING IS RESOLVED — the manifest's animations array now contains BOTH the infinite pulsing dot (durationMs 1000, iterationCount 'infinite') AND the finite fade-in (durationMs 400, iterationCount 1), where iteration 1 silently dropped the finite one. animatedElementCount: 2, findings/capEvaluation/limitations all populated correctly (see manifest below)."
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-4-1/handoffs/screenshots/checkpoint-01-eval2-motion-fixture.png"
  - description: "Envelope-escape mechanism spot-check: curl -sI on the compiled playground.css confirms the bare URL returns Content-Type: text/javascript (Vite's dev CSS-as-JS-module transform) while the ?direct-suffixed URL returns Content-Type: text/css — the mechanism the handoff narrates is real, not just claimed. The live-fetched ?direct CSS text was matched against the exact DETERMINISM_RULE_RE from scripts/design-motion.mjs (run standalone in node) — matched successfully against the real compiled rule text."
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-4-1/handoffs/screenshots/checkpoint-01-eval2-motion-fixture.png"
  - description: "Manifest determinism live spot-check: ran the script twice against the same live URL (same asymmetric fixture), diffed the two JSON outputs byte-for-byte"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-4-1/handoffs/screenshots/checkpoint-01-eval2-motion-fixture.png"
  - description: "Reduced-motion probe regression check (Deviation 2's own named risk — the set-viewport-before-open reorder + dropped networkidle wait applied to BOTH capture passes): built a second throwaway fixture with a REAL @media (prefers-reduced-motion: reduce) rule collapsing an 800ms fade to 1ms. Primary (non-reduced) pass correctly reported durationMs: 800 (the real authored value, proving the two sequential `open` calls to the identical temp URL each trigger a genuine fresh navigation rather than a same-URL no-op); reducedMotionRespected correctly reported true."
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-4-1/handoffs/screenshots/checkpoint-01-eval2-motion-fixture.png"
  - description: "Cleanup: both throwaway fixtures deleted (git status --porcelain playground/ empty after each), no leftover .design-motion-capture-* temp files after either live run (ls sweep on playground/website/home/ found zero), dev server confirmed stopped by port probe (curl → exit 7 / connection refused, not by pgrep) after each of the two dev-server sessions"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-4-1/handoffs/screenshots/checkpoint-01-eval2-motion-fixture.png"

Manifest captured from the asymmetric repro fixture (both animations now present — this is the direct
resolution of iteration 1's High finding):

```json
{
  "variantUrl": "http://localhost:5173/website/home/variant-motion-e2e-eval.html",
  "animations": [
    {
      "elementSelector": "header > span.eval2-dot:nth-of-type(1)",
      "animationName": "eval2-pulse",
      "durationMs": 1000,
      "easing": "ease-out",
      "iterationCount": "infinite",
      "keyframeSummary": "opacity"
    },
    {
      "elementSelector": "main.bg-surface.border.border-gray-200.eval2-fade.max-w-2xl.mx-auto.p-6.rounded-lg.text-on-surface",
      "animationName": "eval2-fade-in",
      "durationMs": 400,
      "easing": "ease-out",
      "iterationCount": 1,
      "keyframeSummary": "opacity"
    }
  ],
  "animatedElementCount": 2,
  "longestDurationMs": 1000,
  "infiniteCount": 1,
  "reducedMotionRespected": false,
  "findings": [
    {
      "antipattern": "pulsing-dot",
      "severity": "error",
      "elementSelector": "header > span.eval2-dot:nth-of-type(1)",
      "snippet": "header > span.eval2-dot:nth-of-type(1) — 8x8px dot with infinite \"eval2-pulse\" animation in header/nav"
    }
  ],
  "capEvaluation": {
    "ladderDurationCeilingMs": 1500,
    "overLadderDurations": [],
    "offLadderEasings": [],
    "offLadderStaggers": [],
    "orchestrationCounts": { "animatedElementCount": 2, "infiniteCount": 1, "longestDurationMs": 1000 }
  }
}
```

# Verdict
verdict: pass
iteration: 2

## Four Task-Specific Audits (Phase 3)

### 1. Subprocess-Injection Audit — PASS

Bundled sweep (`;`-chained, self-signalling):

```
$ rg -F 'exec(' scripts/design-motion.mjs        → 2 hits, both re.exec( on a regex iterator
                                                     (not child_process.exec)
$ rg -F 'execSync(' scripts/design-motion.mjs    → 0 hits
$ rg -F 'execFileSync(' scripts/design-motion.mjs → 0 hits
$ rg -F 'spawnSync(' scripts/design-motion.mjs   → 0 hits
$ rg -F 'shell: true' scripts/design-motion.mjs  → 2 hits, both in the file's own doc-comment
                                                     prose naming the forbidden pattern
$ rg -F 'shell:true' scripts/design-motion.mjs   → 0 hits
SWEEP_DONE
```

Every subprocess call still funnels through the single `runAgentBrowser(args)` (line 652) →
`execFileAsync('agent-browser', args, { maxBuffer: MAX_BUFFER })` (line 653) — `execFile` via
`promisify`, never `exec`/`execSync`/`execFileSync`/`spawn({shell:true})`. All call sites
(`captureOnce`, lines 872/876/878/880) pass array literals. `prepareMotionCaptureHtml`'s new live
CSS/HTML reads use plain Node `fetch()` — no subprocess, explicitly outside this discipline's surface
by design (documented in the subprocess-discipline comment, lines 184-203) and correctly so: `fetch`
against same-origin `localhost` carries no shell-injection surface. No partial application; clean.

### 2. Determinism-Envelope-Escape Audit — PASS (prior High finding resolved)

- **(a) No `set media reduced-motion` in the primary capture path**: confirmed. The sole call site
  (`scripts/design-motion.mjs:876`) is gated behind `if (reducedMotion)` inside `captureOnce`, and
  `captureAnimations` (lines 894-904) calls `captureOnce(prepared.captureUrl, { reducedMotion: false })`
  first for the descriptors that feed the manifest's substantive facts, only setting `reducedMotion: true`
  for the second, separate `reducedMotionRespected`-probe pass. The `rg -F 'reduced-motion'` sweep (16
  hits) is entirely doc-comment prose plus this one correctly-gated call site — re-confirmed after the
  iteration-2 rewrite.
- **(b) determinism.css neutralisation mechanism is real and matches the handoff's stated choice**: the
  mechanism changed structurally this iteration — a pre-navigation filesystem swap
  (`prepareMotionCaptureHtml`, lines 738-768) replaces iteration 1's post-navigation CSSOM
  `deleteRule()`. Verified independently, not just read: (1) `curl -sI` on `http://localhost:5173/playground.css`
  returns `Content-Type: text/javascript` (Vite's dev CSS-as-JS-module transform) while
  `http://localhost:5173/playground.css?direct` returns `Content-Type: text/css` — the `?direct`
  mechanism the module doc claims is real, not asserted-only. (2) Fetched the live `?direct` CSS and
  ran the exact `DETERMINISM_RULE_RE` from the source file against it standalone in `node -e` — matched,
  confirming the regex targets the real compiled rule text, not just the synthetic test fixture. (3) The
  script does NOT edit `playground/determinism.css` or `playground.css` on disk — confirmed via
  `git status --porcelain playground/` showing zero modification to either file after two full live-smoke
  rounds; only the two throwaway fixture files (both deleted before handoff close) and, transiently
  during each run, the dot-prefixed temp capture files (confirmed absent after each run completes,
  cleaned up in the `finally` at `captureAnimations` line 901).
- **(c) Behavioural proof — non-empty inventory for an animated variant, AND the specific asymmetric
  finite/infinite scenario iteration 1 flagged**: satisfied twofold. First, the direct repro of
  iteration-1's exact finding: the asymmetric fixture (infinite pulse + finite 400ms load-triggered
  fade) now returns BOTH animations in the manifest (see the JSON above) — iteration 1 silently dropped
  the finite one; iteration 2 does not. Second, a targeted regression check on the specific mechanism
  that fixed it: the reduced-motion probe (Deviation 2's own named risk area — the reorder applies to
  BOTH `captureOnce` invocations) was independently re-verified with a fresh fixture carrying a real
  `@media (prefers-reduced-motion: reduce)` rule; the primary pass correctly read the real 800ms
  duration and the probe pass correctly reported `reducedMotionRespected: true`, confirming the two
  sequential `open` calls to the identical temp URL each trigger a genuine fresh navigation (not a
  same-URL no-op that would silently return stale first-pass state).

This audit's iteration-1 finding is resolved. The root-cause narrative in the module doc (lines 22-153)
is unusually thorough — it documents not just what was fixed but the two evaluator-suggested alternatives
that were tried and found non-viable (`network route --body` not fulfilling custom bodies in this
`agent-browser` build; no init-script hook on the CLI surface), which is good practice for a future
iteration not re-attempting dead ends. I did not independently re-verify those two negative claims (they
are not on the acceptance-critical path — the chosen mechanism is what needed live verification, and it
got it, from both the generator and this evaluator pass).

### 3. Heuristic-Port-Fidelity Audit — PASS (unchanged from iteration 1)

Re-read the three detectors (`detectBounce` line 387, `detectMarquee` line 407, `detectPulse` line 432)
against `checks.mjs`/`detect-text.mjs` and confirmed byte-identical logic to what iteration 1's evaluator
already validated line-by-line (bounce's `y1/y2` outside `[-0.1, 1.1]` + name regex; marquee's `>= 20%`
X-travel + single-sample scale/opacity exclusion; pulse's 2-16px + `isRoundRadius` `>=40%`/`>=999px`/
`>=0.4*min(w,h)` gate + header/nav severity promotion). The generator's claim that this logic is
byte-unchanged this iteration is correct — confirmed by direct read, not just trusted from the handoff.
No new divergence introduced by the capture-path rewrite (the detectors consume the same descriptor
shape either way).

### 4. Deterministic-Manifest + Cap-Evaluation Audit — PASS

- **(a) Byte-stability**: re-ran `node scripts/design-motion.mjs <same-url>` twice against the live
  asymmetric fixture and diffed the two JSON outputs — zero diff, confirming idempotence beyond the
  fixture-driven test-suite proof. `npx vitest run scripts/design-motion.test.ts` — 23/23 passing.
- **(b) Heuristics fire on tripping fixture, silent on clean**: unchanged fixtures
  (`scripts/__fixtures__/design-motion/bad-animated.json` / `clean.json`), unchanged assertions, still
  green.
- **(c) Cap-evaluation reads the live numeric ladder, not a frozen/qualitative source**: re-confirmed
  `resolveMotionLadder`'s regex (line 493-513, byte-unchanged from iteration 1) against a fresh direct
  read of `.context/frontend/subjects/wp-component-editor/design-contract.md:73`
  (`"...(250/400/1000/1500ms, ease-out family, staggers 25-150ms)..."`) — matches. `evaluateCaps`'s
  returned object (both the test suite and my two live manifests above) has no `level` key and contains
  none of `restrained`/`considered`/`maxed`.

Also confirmed: the pure evaluation functions remain exported and testable without a browser (the two
new escape-mechanism helpers, `stripDeterminismRule`/`resolveStylesheetHref`/`urlToLocalPath`, are
likewise pure and exported, tested against both synthetic fixtures and the REAL live
`playground/determinism.css` + `playground/website/home/variant-a.html` — a genuine drift-guard, not
just a synthetic-shape assertion); the manifest surfaces the real inventory (verified: 2 animations for
a 2-animation fixture, not a hardcoded subset); the `limitations` array carries a new, honestly-worded
entry naming the residual (now much narrower) race-condition risk exactly as iteration 1's evaluator
suggested as a fallback; the fixtures are small and credential-free; the script remains a clean
importable contract (`runDesignMotion(variantUrl)`) for qfb-4-2 to call without a rewrite.

## Summary

Iteration 1's sole High finding — finite/one-shot load-triggered animations were structurally invisible
to the capture pass because `determinism.css`'s zeroed duration is baked into the compiled stylesheet
active from first paint, before any post-navigation neutralisation script could run — is fixed at the
root cause, not patched around it. The new mechanism (pre-navigation filesystem swap serving a
determinism-stripped CSS copy, replacing the post-navigation CSSOM `deleteRule()` approach) was verified
independently in this pass: the `?direct` Content-Type distinction is real, the strip regex matches the
real compiled CSS text, the exact asymmetric fixture that exposed iteration 1's bug now captures both
animations, the manifest remains byte-stable across repeated runs, and the accompanying speed fix (viewport-before-open, dropped `wait --load networkidle`) does not regress the reduced-motion probe — a
targeted follow-up check I ran given it was the one part of the fix not previously exercised by the
generator's own asymmetric-fixture repro. All four task-specific audits pass. Verdict: pass.
