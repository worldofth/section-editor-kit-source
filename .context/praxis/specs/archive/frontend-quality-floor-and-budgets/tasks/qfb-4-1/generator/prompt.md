# Generator — Build the getAnimations motion-manifest script

You are a generator building the motion-measurement pass for the frontend quality-floor spec: a Node
script that navigates a rendered design variant **outside the determinism envelope**, triggers its
motion, reads `document.getAnimations()` via `agent-browser eval`, emits a deterministic per-variant
motion manifest, and evaluates that manifest against the committed numeric motion ladder (read live from
the contract — see "Cap evaluation" below). It ports Impeccable's
bounce/marquee/pulse heuristics from source-text matching to rendered-computed matching. This is the
second executable-script surface in the framework, and it carries the same non-negotiable subprocess
discipline as its Phase-2 sibling. A successor task (qfb-4-2) will wire your script into the `design`
route as a separate pass — build it as a clean, importable, single-variant-URL-in → manifest-JSON-out
contract so that wiring is a call, not a rewrite.

Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted here.

## Read first

- `generator/motion-manifest-api.md` (static context, in this task folder) — the distilled, verified
  contract for the manifest shape, the `agent-browser eval` → `getAnimations()` form, the
  determinism-envelope escape, the three heuristics with their thresholds, and the `getAnimations()`
  blind spots. This is your primary reference; read it before writing any code.
- The live sources it names — `scripts/design-floor.mjs`, `scripts/design-floor.test.ts`,
  `playground/playground.css` + `playground/determinism.css`, `.claude/skills/agent-browser/SKILL.md`,
  the two Impeccable heuristic source files, and the generated `design-contract.md`. Read them at
  runtime; the distilled contract is a guide, the live modules are authoritative.

## What you build

1. **`scripts/design-motion.mjs`** — the motion pass. Its public contract:
   - **Input — pin this shape (the script owns navigation).** It takes the variant's **direct URL**
     (the same `http://localhost:5173/{target}/{page}/{variant}.html` form the design route uses) and
     navigates to it itself via `agent-browser`. Do NOT design an "operate on whatever page the caller
     left loaded" contract — the script owning navigation gives qfb-4-2 a single self-contained call
     (`node scripts/design-motion.mjs <variant-url>` → manifest JSON) that does not depend on ambient
     session state, and lets the CLI/test/evaluator run it directly. State this contract — one URL arg
     in, manifest JSON out, script navigates — explicitly in your handoff so qfb-4-2 wires exactly it.
   - **It runs OUTSIDE the determinism envelope.** This is the load-bearing design decision and this
     task's genuine unknown (the analogue of Phase 2's flatten step). `determinism.css` is imported
     unconditionally by `playground.css` and zeroes all animation/transition durations with
     `!important`; `design-floor.mjs` runs inside it and also sets reduced-motion. The motion pass is
     the inverse: it must **not** call `set media reduced-motion`, and it must **neutralise
     `determinism.css`** (inject an override `<style>` that re-enables motion, or remove the
     determinism node, or serve without it — see `motion-manifest-api.md`). Choose one mechanism,
     **verify live** that a known-animated element then reports a running animation via
     `getAnimations()`, and record the choice as a Deviation (`pre_approved: true`,
     `budget_counted: false` — the escape is invited design judgement, not scope creep). Keep the fixed
     `set viewport 1280 800` for stable geometry.
   - It (a) navigates to the variant URL; (b) neutralises the envelope and triggers the moment
     (load/hover/scroll) before reading — `getAnimations()` sees only currently-active animations;
     (c) drives `agent-browser eval` (base64 payload form) to read `getAnimations()` + the resolved
     computed styles the heuristics need, returning serialisable descriptors; (d) builds the manifest
     (durations, easings, iteration counts, animated-element count, longest duration, infinite count,
     reduced-motion-respected, limitations); (e) runs the three heuristic detectors and the cap
     evaluation over it (see "Cap evaluation" below and in `motion-manifest-api.md` — the numeric ladder
     is the concrete cap source, NOT the qualitative budget-axis block); (f) returns the manifest JSON.
   - Output: a **deterministic** manifest JSON — byte-stable for the same input (no timestamps, stable
     ordering). Emit the manifest faithfully; do not reshape heuristic hits into a misleading subset.
   - Clean up any temp artefacts (mirror `design-floor.mjs`'s temp-dir `finally` cleanup if you write
     any). Do not leave artefacts in the working tree.
   - **Testability contract.** Separate the browser-driven manifest capture (the `eval` payload +
     `agent-browser` funnel) from the **pure** evaluation logic — export the heuristic detectors
     (`bounce`/`marquee`/`pulse`) and the cap-evaluation function so the unit test exercises them with
     fixture inputs and no live browser. The live capture path is exercised only in the evaluator's
     agent-browser smoke.

2. **`scripts/design-motion.test.ts`** — a Vitest test that proves the pass works AND is deterministic:
   - **`// @vitest-environment node`** at line 1 (mirror `design-floor.test.ts`; carry the same
     rationale comment). The project-wide `src/test/setup.ts` already guards its `Element.prototype.*`
     polyfills behind `typeof Element !== 'undefined'` (qfb-2-1's fix), so the node environment is
     already safe — you should not need to touch `setup.ts`; if you do, that is a Deviation.
   - **Deterministic manifest output.** Feed a fixture animation-descriptor set (pre-captured, the
     shape `getAnimations()` would return, committed under `scripts/__fixtures__/design-motion/`) to
     the pure manifest-assembly + cap-evaluation functions and assert the manifest is byte-stable
     across two runs (idempotence) and matches the expected inventory.
   - **Heuristic detection.** Fixture inputs that trip each of bounce (overshoot cubic-bezier and/or a
     `/bounce/i` name), marquee (infinite animation with ≥ 20% X-travel keyframe), and pulse (tiny
     round element on an infinite opacity/scale animation) → assert each detector fires; a clean
     fixture → assert no findings. Run the detectors once to discover the exact finding ids they emit
     rather than guessing.
   - **Cap evaluation.** A fixture manifest that exceeds the numeric ladder (a duration `> 1500ms`, an
     off-ease-out easing, or an out-of-range stagger) → asserts the corresponding over-ladder / off-ladder
     flag; a within-ladder manifest → asserts no flags. Drive the caps from the live contract's committed
     motion ladder (see "Cap evaluation" below), not from a frozen set hardcoded in the test.

3. **The fixtures.** Commit small, self-contained fixture inputs under
   `scripts/__fixtures__/design-motion/` (a bad/animated set that trips the heuristics, and a clean
   set). Plain-text JSON/HTML fixtures — the binary-fixture redaction protocol does NOT apply — but keep
   them small, credential-free, and with no external asset references.

## Subprocess discipline (non-negotiable — lesson `subprocess-injection-via-args-array`)

Every subprocess invocation (the `agent-browser` navigation, the `eval`, `set viewport`, any
`record`/screenshot for the optional render-proof) obeys the four-pattern discipline, applied
**uniformly at every call site**:

1. **`execFile` only** — `import { execFile } from 'node:child_process'` with
   `const execFileAsync = promisify(execFile)`. Never `exec`, never `execSync`/`execFileSync`, never
   `spawn({ shell: true })`. Route every `agent-browser` call through a single funnel (mirror
   `design-floor.mjs`'s `runAgentBrowser(args)`).
2. **Args as an array** — pass the URL, the base64 eval payload, viewport dimensions, and every other
   value as positional array elements. Never concatenate the URL or the eval script into a command
   string.
3. **No shell** — never `{ shell: true }`.
4. **No Sync variants.**

Set `maxBuffer` explicitly on the `eval` call — a full variant's `getAnimations()` + computed-style
dump can exceed the 1 MB default; bump to 32 MB and document the choice in an inline comment. Place the
four-pattern discipline as a comment near the first invocation site. The evaluator sweeps every call
site with `rg -F` for the forbidden patterns — partial application (one site converted, an adjacent one
left as `execSync`) defeats the discipline and is a finding.

## Heuristic port (lesson: honour the source thresholds)

Port bounce/marquee/pulse from Impeccable's source-text matchers to rendered-computed matching per
`motion-manifest-api.md`. Read
`/home/tom/projects/frontend-ai-examples/impeccable/cli/engine/engines/regex/detect-text.mjs` and
`/home/tom/projects/frontend-ai-examples/impeccable/cli/engine/rules/checks.mjs` at runtime and keep
the thresholds faithful (bounce: control-point Y outside `[-0.1, 1.1]` + the name regexes; marquee:
infinite + ≥ 20% X-travel; pulse: 2–16px round element on an infinite opacity/box-shadow/scale
animation or a `/pulse|blink|ping/i` name, error-severity in header/nav). Measure the **default**
(non-reduced-motion) state — which is exactly why the pass runs outside the envelope. Do not invent new
thresholds; if a source threshold genuinely does not translate to the computed-style world, record the
translation as a Deviation with the reasoning.

## Cap evaluation — the numeric ladder is the cap source, not the qualitative axis

The contract has **two motion layers, and only one carries numbers** (full detail in
`motion-manifest-api.md`). The `### motion` **budget-axis block** (qfb-3-1's five-axis vocabulary) is
**qualitative only** — three prose levels (`restrained` / `considered` / `maxed`) describing
orchestration intent, with **no numeric thresholds**. The **committed motion ladder** —
`250/400/1000/1500ms`, the `ease-out` family, staggers `25-150ms` — lives in the contract's craft-floor
prose (transcluded from `sek.motion` tokens). The ladder is the concrete cap source. Your cap evaluation
must:

- Read **both** layers from the **live** contract — do not hardcode. Resolve the numeric ladder by
  scanning the contract body (a `**Do:**` line naming the durations/easings/staggers), NOT by a line
  number (line numbers drift; qfb-1-2's transclusion can move it).
- Emit measured **ladder-adherence flags**: per-animation `durationMs > 1500ms` (over-ladder), an easing
  outside the ease-out family (off-ladder — this overlaps the bounce heuristic's overshoot check; report
  both, they are different lenses), a measured stagger outside `25-150ms` (off-ladder). Plus the
  orchestration counts (`animatedElementCount`, `infiniteCount`, `longestDurationMs`) as the countable
  bridge to the qualitative levels.
- **Do NOT emit a `restrained/considered/maxed` level verdict from the script.** The script receives a
  variant **URL only** — it has no access to the variant's *declared* budget-profile (that lives in the
  qfb-3-2 direction-contract HTML comment / on the pin). So `capEvaluation` reports measured facts +
  ladder flags + orchestration counts; the qualitative-level judgment ("did this variant honour its
  declared `motion` allocation?") is the **human's read at the gate**, which qfb-4-2 surfaces the
  manifest for. Shape `capEvaluation` per the `motion-manifest-api.md` example (measured/flags, not a
  level verdict).

## Predecessor Output — what Phase 2 and Phase 3 actually built (read handoffs at runtime)

Read `../qfb-2-1/handoffs/generator-result-{latest}.md` and the live files before writing — do not
assume this summary is current:

- **`scripts/design-floor.mjs`** is your structural sibling. It exposes `runAgentBrowser(args)` (the
  single `execFileAsync('agent-browser', args, { maxBuffer: 32*1024*1024 })` funnel), a
  `flattenVariant(url)` that drives `open` → `wait --load networkidle` → `set viewport 1280 800` →
  `set media reduced-motion` → `eval -b <base64>`, a `loadDesignSystem()` that reads the live
  `design-contract.md`, and a `main()` CLI guarded by
  `pathToFileURL(process.argv[1]).href === import.meta.url`. Copy the funnel, the base64-eval form, and
  the CLI-guard shape. **Diverge deliberately**: drop `set media reduced-motion`, neutralise
  `determinism.css`, and read `getAnimations()` instead of inlining computed styles to a temp file.
- **`scripts/design-floor.test.ts`** carries `// @vitest-environment node` at line 1 with a rationale
  comment, and is fixture-driven (pre-captured inputs to the pure path, no live browser). Mirror both.
- **qfb-2-1's carried-forward deviations** (quoted in its handoff): `--legacy-peer-deps` for the
  pre-existing `@types/node` peer conflict on any `npm install`; `puppeteer.skipDownload` in
  `package.json` to suppress a Chromium download from an optional dependency; the `setup.ts` guard
  (already committed). You are **not** installing a new package (the heuristics are re-implemented, not
  imported), so you likely touch none of these — but if you must `npm install` anything, expect the
  peer conflict and use `--legacy-peer-deps`, recording it as a Deviation.
- **The `motion` budget axis** was added to `design-contract.md` by qfb-3-1 (five axes:
  `color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight`; three
  qualitative levels `restrained`/`considered`/`maxed`). That axis block is **prose only, no numbers** —
  the numeric caps come from the separate committed motion ladder in the craft-floor prose. Read both
  from the live contract per the "Cap evaluation" section above; do not bake in a frozen cap set.

**Read the current state of these files before making changes — do not assume original contents.**

## Disciplines

Lesson `test-failures-never-out-of-scope` (weight 5): the task is done only when `type-check`, `lint`,
and `test` are green AND a live agent-browser smoke of the motion pass works. If you find the project
already red at HEAD, that is part of this task now — fix it in scope or surface it as a blocker; never
leave a red gate and call the task done.

**In-scope override for a blocking latent bug**: if a predecessor artefact or the playground infra
carries a bug that directly blocks your deliverable, fix the minimal one-logical-change and record it
as a Deviation (`pre_approved: false, budget_counted: true`); if it needs an architectural reshape,
stop and surface it.

## Boundaries

You build the script, its test, its fixtures. You do NOT edit the `design` route SKILL — that is
qfb-4-2's job; keep the script a standalone importable contract. You do NOT edit `scripts/design-floor.mjs`
(qfb-2-1 owns it — read-only reference here) or the Phase-2 playground infra (`vite.config.ts`,
`playground.css`, `determinism.css`, the nav generator) — if the envelope escape genuinely requires an
infra change rather than a runtime override, stop and surface it as a blocker rather than editing shared
infra silently. You do not run the evaluator's checks as your deliverable, but you MUST leave the tree
in a state where they pass (run the test; run a live agent-browser smoke against one playground variant,
outside the envelope, to confirm the capture-and-evaluate path works end-to-end; confirm no stray temp
files). You do not write progress entries or update task status. You do not run `git add`/`git commit`.
You do not spawn sub-agents.

## Path-reference preflight

Before you finish, confirm every path this prompt and `motion-manifest-api.md` name still resolves:
`scripts/design-floor.mjs`, `scripts/design-floor.test.ts`, `playground/playground.css`,
`playground/determinism.css`, `.claude/skills/agent-browser/SKILL.md`, the two Impeccable engine files
under `/home/tom/projects/frontend-ai-examples/impeccable/cli/engine/`, and
`.context/frontend/subjects/wp-component-editor/design-contract.md`. A one-shot `git ls-files | rg -F`
(or `ls`) per path costs nothing and avoids a discovery loop.

## Output format

Return a summary following the generator-result handoff format
(`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — the script's public contract (URL in, manifest JSON out, script
   navigates); the **determinism-envelope escape mechanism** you chose and how you verified it live;
   the manifest shape; the three ported heuristics and any threshold-translation notes; the cap
   evaluation (how you resolved the committed numeric motion ladder from the live contract, the
   ladder-adherence flags emitted, and the deliberate no-level-verdict decision); whether you
   implemented the optional reduced-motion render-proof; the fixtures.
2. **Files changed** — each path with a brief description.
3. **Deviations** — per-entry `pre_approved` / `budget_counted`. The envelope-escape mechanism is a
   pre-approved design-judgement Deviation; a threshold translation, a forced `npm install
   --legacy-peer-deps`, or a `setup.ts` touch is a budget-counted one.
4. **Lessons applied** — enumerate each prescribed lesson by id verbatim
   (`subprocess-injection-via-args-array`, `test-failures-never-out-of-scope`) and describe how it
   fired against concrete artefacts (the four-pattern comment + args-array call sites; the green-gate +
   live-smoke confirmation). Do not open with "No lessons were prescribed" — the array is non-empty.
   Include an **Acceptance Reasoning** block enumerating the four subprocess patterns with line
   citations, the `maxBuffer` value with citation, the envelope-escape mechanism with citation and the
   live verification, the deterministic-manifest assertion with citation, and the three heuristic +
   cap-evaluation assertions with citations.

After completing all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (failed Edits,
discovery loops, retries), not on what you implemented.
