# Motion-manifest API — distilled contract for `scripts/design-motion.mjs`

This is the verified, distilled reference for the motion-measurement pass: the `getAnimations()`
manifest shape, the `agent-browser eval` form, the determinism-envelope escape, the three heuristics
to port, and the `getAnimations()` blind spots. It is a guide — read the live sources named below at
runtime; they are authoritative.

## What the pass is (and is not)

The motion pass is a **pure `agent-browser eval` + JSON manifest + in-JS heuristic evaluation**. Unlike
the Phase-2 detector floor (`scripts/design-floor.mjs`), it does **not** import an external detector,
does **not** invoke `detectHtml`, and does **not** write a flattened-DOM temp file. There is no
deps-pinned engine and therefore no "full-engine-live" concern. The bounce/marquee/pulse heuristics
are **re-implemented in this script** (ported from Impeccable's source-text matchers to
rendered-computed matching), not called from a package.

What it shares with `design-floor.mjs`: it drives `agent-browser` via a single `execFile` funnel under
the four-pattern subprocess discipline, and it is a clean URL-in → JSON-out importable contract so
qfb-4-2 can wire it as a call, not a rewrite.

## The determinism-envelope escape (the load-bearing design decision)

`playground/playground.css:7` imports `determinism.css` **unconditionally**, and
`determinism.css` applies to `*, *::before, *::after` (NOT gated behind `prefers-reduced-motion`):

```
animation-duration: 0s !important; animation-delay: 0s !important;
transition-duration: 0s !important; transition-delay: 0s !important;
scroll-behavior: auto !important;
```

`scripts/design-floor.mjs` deliberately runs **inside** this envelope and additionally calls
`agent-browser set media reduced-motion` — correct for a static floor that reads computed colour/size,
wrong for measuring motion. The motion pass is the **inverse**: it must run **outside** the envelope so
animations actually run and `getAnimations()` returns non-empty.

Two things follow, and both are yours to design and record as a deviation (this is Phase 4's genuine
unknown, the analogue of Phase 2's flatten step):

1. **Do not** call `set media reduced-motion` in the motion pass.
2. **Neutralise `determinism.css`.** Because it is `@import`ed unconditionally with `!important`, you
   must override it. Candidate mechanisms (pick and justify one; verify it live before finalising):
   - Inject an override `<style>` via `agent-browser eval` that re-enables motion (e.g. set
     `animation-duration`/`transition-duration` back to `revert`/`initial` with `!important`, or
     remove the `determinism.css` `<link>`/`<style>` node) **before** triggering the moment and
     reading `getAnimations()`.
   - Serve/navigate the variant under a stylesheet set that does not include `determinism.css`.

   The override-`<style>` injection is the lower-friction path (no serve-time change; symmetrical with
   how `design-floor.mjs` already injects an eval payload) — but confirm empirically that after the
   override, a known-animated element reports a running animation via `getAnimations()`.

Note the header comment of `determinism.css` documents the tool-side half of the envelope
(`set viewport 1280 800` + `set media reduced-motion`); the motion pass keeps the fixed viewport for
stable geometry but drops the reduced-motion + duration-zeroing half.

## The manifest shape (per variant)

Emit a deterministic JSON object. The spec's Data Models names the inventory; a good shape:

```json
{
  "variantUrl": "http://localhost:5173/{target}/{page}/{variant}.html",
  "animations": [
    {
      "elementSelector": "…",        // a stable descriptor of the animated node
      "animationName": "…",           // resolved name (getComputedStyle / effect)
      "durationMs": 0,
      "easing": "…",                  // resolved animation-timing-function
      "iterationCount": 1,            // number or "infinite"
      "keyframeSummary": "…"          // optional: what the keyframe animates (opacity/transform/…)
    }
  ],
  "animatedElementCount": 0,
  "longestDurationMs": 0,
  "infiniteCount": 0,
  "reducedMotionRespected": true,     // did a reduced-motion probe zero the animations?
  "findings": [ /* heuristic hits: bounce / marquee / pulse — see below */ ],
  "capEvaluation": { /* measured facts + ladder-adherence flags vs the committed numeric motion ladder — see "Cap evaluation" below */ },
  "limitations": ["getAnimations() sees only active WAAPI/CSS animations; rAF/canvas motion is invisible"]
}
```

Determinism requirement (unit-tested): given the same input, the manifest is byte-stable — no
timestamps, no ordering nondeterminism (sort `animations` by a stable key), no run-to-run drift.

## Cap evaluation — what the manifest is judged against (read this carefully)

There are **two distinct motion layers in the contract, and they are not interchangeable**:

- The **`### motion` budget-axis block** (the qfb-3-1 five-axis vocabulary, near the end of the
  contract) is **qualitative only** — three ordered levels (`restrained` = no motion / a single instant
  transition; `considered` = functional transitions, one animated element at a time; `maxed` = full
  orchestration, staggered sequences). It describes **orchestration intent**; it carries **no numeric
  thresholds**.
- The **committed motion ladder** — `250/400/1000/1500ms`, the `ease-out` family, staggers `25-150ms` —
  lives in the contract's **craft-floor prose** (a `**Do:**` line, transcluded from `sek.motion`
  tokens; it sits near the top of the contract body, not in the budget-axis block). This is the
  **numeric** motion vocabulary and the only place concrete cap values exist.

So the cap evaluation reads **both**, from the live contract, and does **not** hardcode either:

1. **Numeric ladder checks (the concrete caps).** `grep`/scan the contract body for the committed motion
   ladder (durations / ease-out family / stagger range) — resolve it from the live contract rather than
   assuming a line number (line numbers drift; qfb-1-2's transclusion can move it). Emit per-animation
   flags: a `durationMs` exceeding the ladder's ceiling (`> 1500ms`) is over-ladder; an easing outside
   the ease-out family is off-ladder (this overlaps the bounce-easing heuristic's overshoot check —
   report both, they are different lenses); a measured stagger outside `25-150ms` is off-ladder.
2. **Orchestration-count signals (the qualitative-level bridge).** The manifest already carries
   `animatedElementCount`, `infiniteCount`, and `longestDurationMs`. Surface these as the countable
   evidence a reader maps onto the qualitative levels (0 animated ⇒ restrained; 1 at a time ⇒
   considered; multiple staggered ⇒ maxed). Do NOT emit a single "restrained/considered/maxed" verdict
   from the script — see below.

**What the script does NOT do: classify the variant's level.** The script receives a variant **URL
only** — it has no access to the variant's *declared* budget-profile (that lives in the qfb-3-2
direction-contract HTML comment and on the pin). So the manifest reports the **measured motion facts +
the ladder-adherence flags + the orchestration counts**; the qualitative-level judgment ("did this
variant honour its declared `motion` allocation?") is a **human read at the gate** (qfb-4-2 surfaces the
manifest next to the variant's declared level). Frame `capEvaluation` accordingly — measured facts and
ladder flags, not a level verdict:

```json
"capEvaluation": {
  "ladderDurationCeilingMs": 1500,          // resolved from the live contract's motion ladder
  "overLadderDurations": [/* animations exceeding the ceiling */],
  "offLadderEasings": [/* easings outside the ease-out family */],
  "offLadderStaggers": [/* measured staggers outside 25-150ms */],
  "orchestrationCounts": { "animatedElementCount": 0, "infiniteCount": 0, "longestDurationMs": 0 }
}
```

## `agent-browser eval` → `getAnimations()` form

`agent-browser eval` prints `JSON.stringify(returnValue)` + a trailing newline; recover via
`JSON.parse(stdout.trim())`. `design-floor.mjs` uses the base64 payload form (`agent-browser eval -b
<base64>`) to avoid shell-quoting a large script — mirror that. Inside the payload:

- Trigger the moment first (load is default; for hover/scroll-triggered motion, dispatch the event or
  scroll before reading — `getAnimations()` only sees **currently-active** animations).
- Read `document.getAnimations()` and, for each, pull serialisable descriptors from
  `anim.effect.getTiming()` / `getComputedTiming()` (duration, easing, iterations) and
  `anim.effect.target` (the element) and `anim.effect.getKeyframes()` (for the heuristics). Also read
  `getComputedStyle(el)` `animation-*` / `transition-timing-function` where the resolved
  `cubic-bezier(...)` literal is needed.
- Return a serialisable array/object — never DOM nodes or Animation objects.

`set media reduced-motion` **exists** (used at `design-floor.mjs:181`); `set viewport 1280 800` exists;
`record` exists (`agent-browser record start demo.webm`). `wait --fn` does **not** exist — use
`wait --load networkidle`, `wait @ref`, `wait --url`, or `wait <ms>`.

## The optional reduced-motion render-proof (scope: optional)

The plan lists an **optional** reduced-motion on/off screenshot-diff render-proof: capture once with
motion enabled and once under `set media reduced-motion`, and diff to prove motion actually renders (a
non-empty diff ⇒ motion is real; an empty diff ⇒ either no motion or the envelope suppressed it). Treat
this as optional in v1 — implement it if it is cheap and strengthens the `reducedMotionRespected`
signal; do not let it block the core manifest deliverable. If you skip it, say so in the handoff.

## The three heuristics to port (source-text → rendered-computed)

Ported from Impeccable's `cli/engine/engines/regex/detect-text.mjs` (bounce/bezier) and
`cli/engine/rules/checks.mjs` (marquee/pulse). Read those live to confirm the exact thresholds before
finalising. The port replaces regex-over-authored-CSS with reads of `getAnimations()` + resolved
computed styles.

**bounce-easing** — fires on any of: (1) the Tailwind class `animate-bounce` (`/\banimate-bounce\b/`);
(2) a resolved animation name matching `/bounce|elastic|wobble|jiggle|spring/i`; (3) an **overshoot
cubic-bezier** — a resolved `cubic-bezier(x1,y1,x2,y2)` timing function where a control-point Y is
outside `[-0.1, 1.1]` (`y1 < -0.1 || y1 > 1.1 || y2 < -0.1 || y2 > 1.1`). Port: read the resolved
`animation-timing-function` / `transition-timing-function` (which carry the literal `cubic-bezier`) and
the resolved animation name, apply the same regexes/threshold.

**marquee** — fires on: (1) a `<marquee>` element; or (2) an **infinite** animation whose keyframe body
travels horizontally — `translateX/translate/translate3d(...%)` X-samples where
`travelPct = max - min >= 20` (percentage travel only; pixel travel excluded as bespoke). A single
X-sample keyframe that also varies `scale(`/`opacity:` is read as pulse, not marquee. Port: enumerate
running animations via `getAnimations()` (name, `getKeyframes()`, iteration `Infinity`) instead of
regex over CSS text.

**pulsing-dot / pulse** — fires on a **tiny round element** on an **infinite pulse** animation:
element width AND height both in **[2, 16]px**; radius is "round" (`border-radius >= 40%`, or pill
`>= 999px`, or `>= 0.4 * min(w,h)`); the animation is infinite AND its keyframe varies
`opacity`/`box-shadow`/`transform: …scale` (rotation-only is a spinner, not a pulse), OR the animation
name matches `/pulse|blink|ping/i`. Tailwind form: `animate-ping`/`animate-pulse` on a tiny
`rounded-full` element. Severity is promoted to `error` when the element is inside a header/nav
landmark. Port: element size from `getBoundingClientRect()` / computed width-height (real rendered px);
pulse-ness from the running animation's keyframes/name via `getAnimations()`. Impeccable strips
`@media (prefers-reduced-motion: reduce)` blocks so an accessibility reset does not mask the default
animation — the computed-style port must likewise measure the **default** (non-reduced-motion) state,
which is exactly why the pass runs outside the envelope.

Emit each heuristic hit into `findings` with a shape close to the detector's
`{antipattern, name, severity, category, snippet}` family so downstream (the SKILL surface, the Phase-5
pre-read) can read floor and motion findings uniformly.

## Live sources to read at runtime (authoritative)

- `scripts/design-floor.mjs` — the sibling wrapper. Copy its subprocess funnel shape
  (`execFileAsync('agent-browser', args, { maxBuffer })`), its base64-eval form, its temp-dir cleanup
  discipline, and its clean URL-in → JSON-out CLI-guard shape. **Do not** copy its `set media
  reduced-motion` call or its determinism-inside stance — the motion pass inverts both.
- `scripts/design-floor.test.ts` — the sibling test. Copy `// @vitest-environment node` at line 1 and
  the fixture-driven approach: pre-captured fixture inputs fed to the **pure exported functions**
  (heuristic detectors + cap-evaluation) so the unit test needs no live browser. The live
  `getAnimations()` path is exercised only in the evaluator's agent-browser smoke.
- `playground/playground.css` (line 7 import) and `playground/determinism.css` — the envelope you
  escape.
- `.claude/skills/agent-browser/SKILL.md` — `eval`, `set media`, `record`, `set viewport`, `wait`.
- `/home/tom/projects/frontend-ai-examples/impeccable/cli/engine/engines/regex/detect-text.mjs` and
  `/home/tom/projects/frontend-ai-examples/impeccable/cli/engine/rules/checks.mjs` — the heuristic
  source to port (confirm thresholds against these).
- `.context/frontend/subjects/wp-component-editor/design-contract.md` — read BOTH motion layers from the
  live file (see "Cap evaluation" above): the qualitative `### motion` budget-axis block (qfb-3-1's
  level vocabulary) AND the numeric committed motion ladder in the craft-floor prose
  (`250/400/1000/1500ms`, ease-out family, staggers `25-150ms`, from `sek.motion`). The numeric ladder
  is the concrete cap source; the budget-axis block carries no numbers. Resolve the ladder by scanning
  the contract, not by a line number.
