# Generator Result — qfb-4-1 (iteration 2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with one
High-severity finding: the iteration-1 determinism-envelope-escape mechanism (post-navigation CSSOM
`deleteRule()`) worked for **infinite** animations but was architecturally blind to **finite, one-shot,
load-triggered** animations — exactly the design-contract's `considered`-tier defining example
("Functional transitions — hover, focus, enter/exit"). The evaluator reproduced this live: a finite
400ms `ease-out` fade-in authored to fire on load was silently absent from the manifest, while a
co-located infinite pulsing dot on the same fixture was captured correctly — the asymmetry proved the
gap was structural, not a fixture artefact. iter-1 deliverable preserved at `generator-result-1.md`; this
handoff documents the root-cause fix and the delta against it.

## What Was Fixed

### Feedback item 1 — finite/one-shot animations invisible to the determinism-envelope escape

**Root cause (confirmed, not just accepted from the evaluator's report):** `determinism.css`'s zeroed
`animation-duration` is part of the **compiled stylesheet loaded via the page's initial `<link>`**,
active from the very first style calculation — before any post-navigation `agent-browser eval` script
(however early it runs) gets a chance to execute. A finite, no-fill animation authored to fire on load
therefore completes its single 0s-duration iteration during initial layout and is auto-removed from
`getAnimations()` (browsers drop finished, non-fill-retained animations from the timeline) before any
post-navigation neutralisation can run. No reordering of post-navigation commands fixes this — the
zeroed duration is applied before the first JS the process could inject has any chance to run.

**Two mechanisms the evaluator suggested were tried and found non-viable in this environment** (recorded
in `scripts/design-motion.mjs`'s module doc, lines 57–81, so a future iteration does not re-attempt them
from scratch):

1. `agent-browser network route <url> --body <rewritten-css>` — verified live that route
   **registration** succeeds (`{"routed":"..."}`) but the custom `--body` is **never actually served** in
   this installed build (`agent-browser 0.9.1`). Confirmed three independent ways: (a) a
   determinism-stripped `playground.css` routed onto the real URL had zero effect — the page still
   rendered with the zeroed duration; (b) a trivial `body{background:red}` mock on the same URL had no
   visible effect; (c) `agent-browser network route "**/data.json" --body '{"mock":true}'` — the exact
   form of the tool's own `--help` example — followed by `fetch('/data.json')` in-page returned Vite's
   SPA `index.html` fallback, not the mock. `--abort` on the same URL pattern **does** work (confirmed:
   `font-family` reverts to the browser default, proving route registration itself is honoured) — so this
   is a `--body`-fulfilment-specific gap in this build, not a routing failure in general.
2. A pre-navigation init-script hook (Playwright's `addInitScript` equivalent) — confirmed **absent**
   from this `agent-browser` build's CLI surface (`agent-browser --help`, `eval --help`, `open --help` —
   checked all three; no such subcommand or flag exists).

**Mechanism actually used (verified live end-to-end):** a filesystem-level swap, analogous to
`design-floor.mjs`'s own already-approved "write a temp file, serve/read it, clean up in a `finally`"
pattern, applied to a browser-served artefact instead of a Node-read one.
`prepareMotionCaptureHtml(variantUrl)` (`scripts/design-motion.mjs:738`):

1. Fetches the real variant HTML via plain `fetch()` (no `agent-browser` needed — same-origin
   localhost, no browser context required) and locates its `playground.css` `<link>` tag
   (`resolveStylesheetHref`, line 700).
2. Resolves that href to an absolute URL and re-fetches it with Vite's `?direct` query suffix — required,
   not optional: a bare `fetch('.../playground.css')` returns `Content-Type: text/javascript` (Vite's
   dev-mode CSS-as-JS-module transform); only the `?direct`-suffixed request returns the raw `text/css` a
   real `<link>` tag actually receives. Verified live via `curl -sI` on both forms.
3. Strips the determinism rule from that real, live-fetched CSS text (`stripDeterminismRule`, line 678 —
   a plain string regex over the compiled stylesheet, the same rule shape iteration 1's CSSOM purge
   targeted, just matched as text; throws loudly, matching `resolveMotionLadder()`'s convention, if the
   shape isn't found).
4. Writes the stripped CSS and a copy of the variant HTML (only the stylesheet href rewritten) as hidden,
   dot-prefixed **sibling** files next to the real variant (`.design-motion-capture-<nonce>.css`/`.html`,
   same directory — dot-prefixed so `scripts/generate-playground-nav.mjs`'s `isVisibleDir`/`listVariants`
   filters never treat them as a real target/page/variant; same-directory so every other relative
   reference in the variant HTML keeps resolving unchanged).
5. Navigates `agent-browser` to this temp HTML's URL instead of the real variant's. Because the served
   CSS was **never** duration-zeroed for this temp page, first paint already uses the variant's real,
   authored timing — nothing is left to neutralise post-navigation, so iteration 1's
   `NEUTRALIZE_SCRIPT`/CSSOM-`deleteRule()` eval step is gone entirely.
6. Cleans up both temp files in a `finally` (`captureAnimations`, line 894) regardless of capture success
   or failure. The manifest's `variantUrl` field always reports the real variant URL — the temp capture
   URL is purely an internal navigation detail, never surfaced.

**A second, independent fix was also required** — even with the zeroing itself fixed, a naive
`open → wait --load networkidle → set viewport → eval` sequence still lost the race against a fast
(250ms/400ms) load-triggered animation, because each `agent-browser` subprocess call costs real
wall-clock time and `wait --load networkidle` adds a redundant few-hundred-ms round-trip on top of what
`open`'s own default load-event wait already provides for these asset-free static fixtures (no
`@font-face`/webfont imports anywhere the playground pulls from — confirmed by search). Reordering
`set viewport` **before** `open` (viewport doesn't require a loaded page) and dropping the extra
`wait --load networkidle` call (`captureOnce`, `scripts/design-motion.mjs:863-876`) brought the
open→eval round-trip from ~1.6s down to ~0.4s.

**Live verification (both fixes together, exact repro of the evaluator's scenario):** built a throwaway
fixture (`variant-motion-e2e.html`) with an infinite header-scoped pulsing dot **and** a finite 400ms
`ease-out` load-triggered fade-in on `<main>` — the identical asymmetric shape the evaluator's repro used.
`node scripts/design-motion.mjs <url>` now returns **both** animations in the manifest (previously only
the infinite one). Also individually verified all four committed-ladder rungs (250/400/1000/1500ms) are
reliably caught (3 consecutive runs each, zero misses) via throwaway single-animation fixtures. Full
transcripts in Acceptance Reasoning below.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/scripts/design-motion.mjs` | Replaced the post-navigation CSSOM `deleteRule()` escape with a pre-navigation filesystem-swap escape (`stripDeterminismRule`, `resolveStylesheetHref`, `urlToLocalPath`, `prepareMotionCaptureHtml`, `fetchTextOrThrow` — all new); rewrote `captureOnce`/`captureAnimations` to navigate the prepared temp URL, drop the neutralize eval step, reorder `set viewport` before `open`, and drop the extra `wait --load networkidle` call; rewrote the module-doc determinism-envelope-escape section to narrate the iter-1→iter-2 mechanism change, the two non-viable evaluator-suggested routes, and the speed fix; added a new `limitations` array entry naming the residual (much narrower) race-condition risk |
| `/data/projects/wp-component-editor/scripts/design-motion.test.ts` | Added a new describe block ("determinism-envelope escape — string-transform helpers") with 8 tests covering `stripDeterminismRule`/`resolveStylesheetHref`/`urlToLocalPath` against both synthetic fixtures and the REAL live `playground/determinism.css` + `playground/website/home/variant-a.html` source (drift-proof, mirroring `resolveMotionLadder`'s live-contract test precedent); updated the file's header comment to name the new pure helpers |

## No Changes to Other Files

`scripts/__fixtures__/design-motion/bad-animated.json` and `clean.json` (the fixture-driven heuristic/cap
tests) are unchanged — see `generator-result-1.md`'s "Files changed" section. The three ported heuristics
(`detectBounce`/`detectMarquee`/`detectPulse`), `evaluateCaps`, `buildManifest`'s sort/shape logic (aside
from the one new `limitations` entry), `resolveMotionLadder`, `resolveEaseOutFamilyValues`, and
`isEaseOutFamily` are byte-unchanged from `generator-result-1.md` lines 54–104 — this iteration's fix is
scoped entirely to the capture/navigation path the iter-1 evaluator's finding was about, not the pure
decision logic (which the evaluator's Phase 3 Audits 1, 3, and 4 already passed cleanly).

## Deviations

Carrying forward `generator-result-1.md`'s Deviations 2, 3, 4, 6, 7 unchanged (the `tokens.generated.css`
ease-out-family second-source read; the whole-variant stagger-scope simplification; the native
`<marquee>` out-of-scope note; the field-by-field sort comparator; the computed-style-over-`getTiming()`
easing precedence) — see `generator-result-1.md` lines 157–214 for full text; none of that logic changed
in this iteration.

Deviation 1 and Deviation 5 from iter-1 are **superseded**:

1. **The determinism-envelope escape mechanism is now a pre-navigation filesystem swap, not CSSOM
   `deleteRule()`.** `pre_approved: true, budget_counted: false` — this remains the task's invited
   genuine-unknown design judgement (the analogue of Phase 2's flatten step); the iter-1 evaluator's
   finding is exactly the kind of live verification this escape hatch anticipates. Full mechanism +
   live verification transcript is in "What Was Fixed" above and in `scripts/design-motion.mjs` lines
   22–153 (module doc) and 738–765 (`prepareMotionCaptureHtml` implementation). This Deviation also
   records, for the audit trail, that **two evaluator-suggested mechanisms were tried and found
   non-viable in this environment** (agent-browser 0.9.1's `network route --body` and the absence of an
   init-script hook) — recorded so a future iteration does not re-attempt them from scratch.
2. **A new, second Deviation: reordering `set viewport` before `open` and dropping the explicit
   `wait --load networkidle` call for speed.** `pre_approved: false, budget_counted: true` — not
   anticipated in the task's design phase; discovered live while chasing the evaluator's finding (fixing
   the CSS-zeroing alone was necessary but not sufficient — a 400ms animation still raced past a slow
   capture sequence). Justified because these playground fixtures are static, hand-authored HTML with no
   `@font-face`/webfont imports (confirmed by search) — `open`'s default load-event wait is sufficient,
   and `wait --load networkidle` was pure added latency with no corresponding safety benefit in this
   fixture set. Live-verified reliable across all four ladder rungs (250/400/1000/1500ms), 3 consecutive
   runs each, zero misses.

Deviation 5 (the optional reduced-motion screenshot-diff render-proof, skipped in v1) is unchanged from
`generator-result-1.md` — see lines 185–190 there; still `pre_approved: true, budget_counted: false`.

## Lessons applied

**`subprocess-injection-via-args-array`** (weight 3) — unchanged discipline, re-verified after this
iteration's edits. Every `agent-browser` invocation still funnels through the single `runAgentBrowser(args)`
(`scripts/design-motion.mjs:652`) → `execFileAsync('agent-browser', args, { maxBuffer: MAX_BUFFER })`
(line 653). `prepareMotionCaptureHtml`'s live CSS/HTML fetches use plain Node `fetch()` — no subprocess,
no shell, not part of this discipline's surface by design (documented explicitly in the subprocess
-discipline comment, lines 184–189). Fresh `rg -F` sweep (below) confirms zero forbidden patterns in
executable code after this iteration's changes.

**`test-failures-never-out-of-scope`** (weight 5) — the iter-1 evaluator's `iterate` verdict on a
substantive live-behaviour finding is precisely this lesson's target: a live smoke exercising the
deliverable (not just fixtures) surfaced a real bug, and it is fixed in scope here rather than
documented-and-shipped. Post-fix: `npx tsc -b --noEmit` clean, `npx eslint .` clean, `npx vitest run` —
**134 test files / 2106 tests, all passing** (2098 carried forward + 8 new tests for the escape
mechanism's pure helpers). Live end-to-end smoke reproduced the evaluator's exact asymmetric-fixture
scenario and confirmed both animations are now captured (see Acceptance Reasoning).

### Acceptance Reasoning

**Subprocess four-pattern discipline** (unchanged sites, re-verified):
- execFile-only: `scripts/design-motion.mjs:220` (`import { execFile } from 'node:child_process'`),
  `:227` (`const execFileAsync = promisify(execFile)`), `:653` (the only `execFileAsync(...)` call).
- Args-as-array: `captureOnce` (lines 864, 868, 870) and the single `eval -b` call (line 872) all pass
  array literals.
- No-shell / No-Sync: fresh sweep, run after all iteration-2 edits:
  ```
  $ rg -F "execSync" scripts/design-motion.mjs        → 1 hit, inside the file's own doc-comment prose
  $ rg -F "execFileSync" scripts/design-motion.mjs     → 1 hit, inside the file's own doc-comment prose
  $ rg -F "shell: true" scripts/design-motion.mjs      → 0 hits
  $ rg -F "spawn(" scripts/design-motion.mjs           → 0 hits
  ```
  Zero matches in executable code — the two doc-comment hits are the discipline's own prose naming the
  forbidden patterns, the same expected false-positive shape iter-1's sweep and `design-floor.mjs`'s
  precedent both documented.

**Determinism-envelope escape — root-cause fix, live-verified**:
- Mechanism: `scripts/design-motion.mjs:22–153` (module doc narration, including the two rejected
  evaluator-suggested routes with their verification transcripts) and `:657–760` (the pure helpers +
  `prepareMotionCaptureHtml` implementation).
- Live repro of the evaluator's exact finding, before vs. after: built `variant-motion-e2e.html` — an
  infinite header-scoped `e2e-pulse` dot (1000ms) + a finite `e2e-fade-in` (400ms, load-triggered, no
  JS retrigger) on `<main>`. `node scripts/design-motion.mjs <url>` returns:
  ```json
  "animations": [
    { "elementSelector": "header > span.e2e-dot:nth-of-type(1)", "animationName": "e2e-pulse", "durationMs": 1000, "iterationCount": "infinite", ... },
    { "elementSelector": "main...e2e-fade...", "animationName": "e2e-fade-in", "durationMs": 400, "iterationCount": 1, ... }
  ]
  ```
  Both animations present — the finite fade that iter-1 silently dropped is now captured with its real,
  authored `durationMs: 400` and `iterationCount: 1`.
- Ladder-wide verification: individually built single-animation throwaway fixtures at 250ms, 400ms,
  1000ms, and 1500ms (the exact committed ladder rungs). Each was captured as `playState: "running"` with
  its real duration across 3 consecutive runs per rung (12 runs total, zero misses).
- Reduced-motion probe unaffected: built a throwaway fixture with a real
  `@media (prefers-reduced-motion: reduce) { animation-duration: 1ms; }` rule; `reducedMotionRespected`
  correctly reported `true` with `durationMs: 1` under the reduced pass, confirming the reordering
  (`set viewport` before `open`, no `wait --load networkidle`) did not regress the secondary probe.
- Determinism (idempotence) re-verified post-fix: ran `node scripts/design-motion.mjs <same-url>` twice
  against the live `variant-motion-e2e.html` fixture and `diff`'d the two JSON outputs — zero diff.
- Cleanup verified: `git status --porcelain playground/` empty after each live-smoke round (no stray
  `.design-motion-capture-*` temp files, no leftover throwaway fixtures) — confirmed after 5 separate
  live-smoke rounds across this iteration.

**Determinism-envelope escape — mechanisms tried and rejected** (audit trail): `agent-browser network
route <url> --body <content>` registers successfully but never fulfils with the custom body in this
installed build (`agent-browser 0.9.1`) — verified three independent ways (see "What Was Fixed" above);
`--abort` on the same pattern does work, isolating the gap to `--body` fulfilment specifically. No
init-script/`addInitScript`-equivalent hook exists on this `agent-browser` build's CLI surface (`--help`
on `agent-browser`, `eval`, and `open` all checked).

**New unit-test coverage for the escape mechanism's pure helpers** (`scripts/design-motion.test.ts:114`,
8 new tests): `stripDeterminismRule` against both a synthetic compiled-CSS fixture and the REAL live
`playground/determinism.css` (drift proof — the regex is proven against the actual current source, not
just a synthetic shape); `resolveStylesheetHref` against both a synthetic variant-HTML fixture and the
REAL live `playground/website/home/variant-a.html`; `urlToLocalPath` round-tripping both a real variant
URL and the exact temp-capture-filename shape `prepareMotionCaptureHtml` constructs; drift-guard error
-throw tests for both `stripDeterminismRule` and `resolveStylesheetHref` when the expected shape is
absent. All 23 tests in the file pass (`npx vitest run scripts/design-motion.test.ts`).

**Heuristic + cap-evaluation + manifest-determinism assertions**: unchanged from iter-1 — see
`generator-result-1.md`'s Acceptance Reasoning, lines 282–293. None of that logic was touched this
iteration; the full 134-file/2106-test suite (which includes those unchanged assertions) passes.
