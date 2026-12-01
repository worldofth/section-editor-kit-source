# Generator — Pin the Impeccable detector + build the flatten-and-invoke floor wrapper

You are a generator building the detector floor for the frontend quality-floor spec: a Node wrapper
that takes a rendered design variant, flattens its computed styles, and runs the borrowed
"Impeccable" detector against the flattened DOM using the Phase-1 `design-contract.md` as the
design-system input. This is the first executable-script surface in a previously prose-only
framework, and it carries a non-negotiable subprocess discipline. A successor task (qfb-2-2) will
wire your wrapper into the `design` route's Phase 3 gate — build the wrapper as a clean, importable,
single-variant-in → findings-JSON-out contract so that wiring is a call, not a rewrite.

Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted here.

## Read first

- `generator/detector-api.md` (static context, in this task folder) — the distilled, verified
  contract for the detector's public surface: the `detectHtml(filePath, options)` entry point, the
  explicit `options.designSystem` injection (NOT the walk-up resolver), the mandatory flatten step,
  the finding-object shape, the pinning facts, and the agent-browser `eval` form. This is your
  primary reference; read it before writing any code.
- `.context/praxis/research/frontend-quality-floor-and-budgets-research.md` — the two load-bearing
  gotchas (deps-less degradation; `var(`-skip requires flattening) in their original framing.
- The live detector engine files named in `detector-api.md` — read them at runtime to confirm the
  exact `detectHtml` / `parseFrontmatter` / `normalizeDesignSystem` call shapes before wiring; the
  distilled contract is a guide, the live module is authoritative.

## What you build

1. **The pinned detector dependency.** Make the full engine available WITH its runtime deps
   installed. Two acceptable shapes:
   - `npm i` the published `impeccable` package at a **pinned** version (record the pin in
     `package.json`), OR
   - vendor `cli/` into a repo path and run `npm install` so its deps (`css-select`, `css-tree`,
     `domutils`, `fflate`, `htmlparser2`, `marked`) resolve.

   **NEVER wire the wrapper to the bare checkout at
   `/home/tom/projects/frontend-ai-examples/impeccable/`** — it has no `node_modules`, and the
   detector silently degrades to a 2-rule regex subset when its deps are absent. This is the spec's
   highest-risk failure mode. Pin the upstream version and write an inline comment at the wrapper's
   top naming the pin and the regression-detection mechanism (the known-bad fixture test below), per
   the version-pin discipline in `generator/node-subprocess-wrapper.md`.

   If you vendor `cli/` inline rather than installing the npm package, add a reciprocal
   `DRIFT-GUARD` note (lesson `inline-embedded-infra-copy-drifts-without-a-seed-directory`): the
   vendored copy has no automated sync with upstream, so leave a one-line comment at the vendored
   entry point naming its upstream origin and version so a future maintainer knows it is a pinned
   mirror, not a fork to edit freely. Prefer the npm-package path when it is viable — one pinned
   source of truth removes the drift risk entirely.

2. **`scripts/design-floor.mjs`** — the wrapper. Its public contract:
   - **Input — pin this shape (the wrapper owns navigation).** The wrapper takes the variant's
     **direct URL** — the same `http://localhost:5173/{target}/{page}/{variant}.html` form the design
     route's Phase 3 gate already uses — and navigates to it itself via `agent-browser` before
     flattening. Do NOT design a "operate on whatever page the caller left loaded" contract: making
     the wrapper own navigation gives qfb-2-2 a single self-contained call (`node
     scripts/design-floor.mjs <variant-url>` → findings JSON) that does not depend on ambient
     agent-browser session state, and lets the CLI/test/evaluator run it directly. Navigating to the
     variant that the Phase 3 flow just navigated to is idempotent (same URL) and harmless. State
     this contract — one URL arg in, findings JSON out, wrapper navigates — explicitly in your
     handoff so qfb-2-2 wires exactly it.
   - It (a) navigates to the variant URL and drives `agent-browser eval` with hand-authored JS to
     inline the variant's real computed styles into `style=""` attributes (fully resolved — no
     `var()`, no external classes) and return the flattened `outerHTML`; (b) writes that flattened
     HTML to a temp file; (c) builds the design-system object from
     `.context/frontend/subjects/wp-component-editor/design-contract.md` via `parseFrontmatter` →
     `normalizeDesignSystem`; (d) calls `await detectHtml(tempFilePath, { designSystem })`; (e)
     returns the detector's findings array.
   - Output: the detector's findings JSON, emitted faithfully (do not reshape to a hardcoded subset
     — surface the fields the engine returns, including `description`/`file` and the always-`0`
     `line` for static-html findings; see `detector-api.md`).
   - Clean up the temp file. Do not leave flattened-DOM artefacts in the working tree.

3. **`scripts/design-floor.test.ts`** — a Vitest test that proves the floor works AND that the full
   engine is live:
   - **Known-bad fixture → expects findings.** Commit a deliberately-bad rendered variant as a
     fixture (see below) and assert the detector fires the fundamentals it is supposed to catch —
     at minimum a **WCAG contrast** finding (this is the load-bearing "full engine is live, not the
     2-rule degrade" assertion — the contrast rule is one of the ~55 system-agnostic rules that only
     run with deps installed). Assert on the finding `antipattern`/`name` ids the engine actually
     emits for the bad fixture (run the detector once to discover the real ids rather than guessing).
     **Scope note (so the reviewer does not read this as a coverage gap):** the spec's acceptance
     criteria enumerate a fuller fundamentals set (contrast, gradient-text, tiny-text, cramped
     padding, glow, bounce-easing, slop-palette). Assert the ones the static-html path actually sees
     on a flattened fixture — contrast is load-bearing (the full-engine proof), and gradient-text /
     tiny-text / cramped-padding / glow are visible to the static scanner, so include as many as the
     fixture trips. **bounce-easing is a motion idiom the static-html path does not measure** (it is
     Phase 4's `getAnimations()` motion pass, not this static floor) — do not fabricate a
     bounce-easing assertion here; note in your handoff that it is deliberately out of this task's
     scope.
   - **Clean fixture → expects `[]`.** A clean rendered variant returns no non-advisory findings.
   - The fixture must be a **flattened/inline-style** HTML file (the shape the detector actually
     scans), so the unit test exercises the detector path without needing a live browser. The live
     browser flatten step is exercised separately as the evaluator's agent-browser smoke.

4. **The known-bad fixture.** The research spike used a `bad-hero.html`. If a copy is still reachable
   in the scratchpad, reuse it; otherwise construct a small deliberately-bad flattened variant
   (inline styles only) that trips the fundamentals — low-contrast gray-on-colour text, gradient
   text, tiny text, cramped padding, zero-offset glow — and commit it under a fixtures path
   alongside the test (e.g. `scripts/__fixtures__/design-floor/bad-hero.html` and a clean sibling).
   Because it is a plain text HTML fixture (not a committed binary), the binary-fixture redaction
   protocol does NOT apply — but keep it small and self-contained (no external asset references, no
   credentials, no `var()` — it must be pre-flattened).

## Subprocess discipline (non-negotiable — lesson `subprocess-injection-via-args-array`)

Every subprocess invocation in the wrapper (the `agent-browser eval` call, and any other shell-out)
obeys the four-pattern discipline, applied **uniformly at every call site**:

1. **`execFile` only** — `import { execFile } from 'node:child_process'` with
   `const execFileAsync = promisify(execFile)`. Never `exec`, never `execSync`/`execFileSync`, never
   `spawn({ shell: true })`.
2. **Args as an array** — pass the eval script, the URL, and every other value as positional array
   elements: `execFileAsync('agent-browser', ['eval', evalScript], { maxBuffer })`. Never concatenate
   a URL, variant id, or the eval script into a single command string.
3. **No shell** — never `{ shell: true }`.
4. **No Sync variants.**

Set `maxBuffer` explicitly on the `agent-browser eval` call — the flattened `outerHTML` of a full
variant can exceed the 1 MB default; bump to 32 MB or more and document the choice in an inline
comment. Place the four-pattern discipline as a comment near the first invocation site (the canonical
reference shape is in `generator/node-subprocess-wrapper.md`). The evaluator audits every call site
with `rg -F` for the forbidden patterns — partial application (one site converted, an adjacent one
left as `execSync`) defeats the discipline and is a finding.

## Predecessor Output — the Phase-1 contract you consume

Phase 1 (qfb-1-1 + qfb-1-2) built the design-contract this wrapper feeds to the detector. What they
actually produced (read their handoffs at runtime to confirm — do not assume this summary is
current):

- The generator `scripts/generate-design-contract.mjs` emits the contract to
  **`.context/frontend/subjects/wp-component-editor/design-contract.md`** (exact path, verified). Its
  frontmatter carries three top-level keys — `colors` (23 semantic light roles, resolved hex, e.g.
  `primary: "#486455"`), `typography` (with `scale` nested — 9 steps `xs`→`5xl`, px strings — plus
  optional roles), and `rounded` (4 entries `none`/`xs`/`sm`/`pill`). A prose body follows the
  frontmatter. `normalizeDesignSystem` reads `frontmatter.typography`; this is exactly the shape the
  detector's `parseFrontmatter` + `normalizeDesignSystem` consume.
- qfb-1-1 deviation (pre-approved): it exported `resolveAlias` from `generate-tokens.mjs`. Not
  relevant to your wrapper (you read the emitted contract, not the generator), but named for
  continuity.
- Read `../qfb-1-1/handoffs/evaluator-result-1.md` if you want a working reference for the
  `parseFrontmatter` + `normalizeDesignSystem` round-trip — its Phase T4 evidence exercised exactly
  this call against exactly this contract.

**Read the current state of `design-contract.md` before wiring** — do not assume its byte contents;
resolve the design-system object from the live file.

## Disciplines

Lesson `test-failures-never-out-of-scope` (weight 5): the task is done only when `type-check`,
`lint`, and `test` are green and the agent-browser smoke works. If you find the project already red
at HEAD, that is part of this task now — fix it in scope or surface it as a blocker; never leave a
red gate and call the task done.

**In-scope override for a blocking latent bug**: if a Phase-1 artefact or the detector engine carries
a bug that directly blocks your deliverable, fix the minimal one-logical-change and record it as a
Deviation (`pre_approved: false, budget_counted: true`); if it needs an architectural reshape, stop
and surface it.

## Boundaries

You build the wrapper, its test, its fixtures, and the pinned dependency. You do NOT edit the
`design` route SKILL — that is qfb-2-2's job; keep the wrapper a standalone importable contract. You
do not run the evaluator's checks as your deliverable, but you MUST leave the tree in a state where
they pass (run the test; run a live agent-browser smoke against one playground variant to confirm the
flatten-and-invoke path works end-to-end; confirm no stray temp files). You do not write progress
entries or update task status. You do not run `git add`/`git commit`. You do not spawn sub-agents.

## Path-reference preflight

Before you finish, confirm every path this prompt and `detector-api.md` name still resolves:
`.context/frontend/subjects/wp-component-editor/design-contract.md`, the detector engine files under
`/home/tom/projects/frontend-ai-examples/impeccable/cli/engine/`, `.claude/skills/agent-browser/`,
and `playground/playground.css` / `playground/determinism.css`. A one-shot `git ls-files | rg -F` (or
`ls`) per path costs nothing and avoids a discovery loop.

## Output format

Return a summary following the generator-result handoff format
(`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — the pinned-dependency choice (npm package vs vendored `cli/`) and why;
   the wrapper's public contract (input shape, output shape); how you resolved the design-system
   injection (explicit `options.designSystem`, not the resolver); the flatten JS approach; the
   fixtures.
2. **Files changed** — each path with a brief description.
3. **Deviations** — any divergence and why (per-entry `pre_approved` / `budget_counted`).
4. **Lessons applied** — enumerate each prescribed lesson by id verbatim
   (`subprocess-injection-via-args-array`,
   `inline-embedded-infra-copy-drifts-without-a-seed-directory`,
   `test-failures-never-out-of-scope`) and describe how it fired against concrete artefacts (the
   four-pattern comment + args-array call sites; the vendored-copy drift-guard IF you vendored, or an
   explicit note that it did not fire because you pinned the npm package instead; the green-gate +
   full-engine-live confirmation). Do not open with "No lessons were prescribed" — the array is
   non-empty. Include an **Acceptance Reasoning** block enumerating the four subprocess patterns with
   line citations, the `maxBuffer` value with citation, the deps-pin with citation, and the
   known-bad/clean fixture assertions with citation (per `node-subprocess-wrapper.md`).

After completing all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (failed
Edits, discovery loops, retries), not on what you implemented.
