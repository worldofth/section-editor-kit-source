# Code Review: frontend-framework - Phase 2: Playground infrastructure

## Summary

Phase 2 is the frontend-framework spec's single runtime-code phase — every other phase authors
markdown/YAML. Two tasks built the playground render surface and its navigation device:

- **fr-2-1** authored an isolated `playground/vite.config.ts` (standalone `defineConfig`, not an
  extension of the root config), a `playground/index.html` placeholder entry, a from-scratch unscoped
  `playground/playground.css` (`@import "tailwindcss"` + `src/styles/tokens.generated.css` + a plain
  six-primitive `@theme` map — deliberately NOT importing the scope-nested `src/index.css`), a sample
  `playground/website/home/` target with two variant fixtures, and the `design:dev` npm script.
- **fr-2-2** added the navigation device: `scripts/generate-playground-nav.mjs` regenerates
  `playground/index.html` as a `target → page → variant` nav shell scanned fresh from disk on every
  `design:dev` start, plus `playground/determinism.css` (unconditional animation/transition
  neutralisation) and the `design:nav` script.

The phase's load-bearing contract — build isolation — holds: the root `vite.config.ts` is byte-for-byte
untouched and both plugin build profiles pass. The A6-adjacent Tailwind-scoping reality-test (the whole
reason Phase 2 exists) resolved correctly: raw Tailwind utilities and brand-mapped `--sek-*` colour
utilities render on a plain `<body>`, verified by the evaluator's `getComputedStyle` assertions and
re-confirmed by this review. A3 (one nav index, two consumers) is confirmed by the dual-path browser
road-test.

The findings are all doc-drift / assumption-log-hygiene, not code defects: the spec.md contract still
describes the playground as "importing `src/index.css`", a design the Phase 2 reality-test invalidated,
and the AVL rows A3/A6 need their dispositions recorded. No Critical, High, or code-correctness
findings.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `playground/vite.config.ts` | +23 new | PASS — self-contained; ELOOP guard; no root-config coupling |
| `playground/playground.css` | +31 new | PASS — correct unscoped stylesheet; scoping rationale documented inline |
| `playground/determinism.css` | +32 new | PASS — unconditional neutralisation, correct for headless capture |
| `playground/index.html` | generated | PASS — regenerated nav shell; idempotent; direct-route convention documented |
| `playground/website/home/variant-a.html` | +25 new | PASS — exercises raw utility + primary/on-primary token pairing |
| `playground/website/home/variant-b.html` | +24 new | PASS — sibling variant exercising secondary/on-secondary pairing |
| `scripts/generate-playground-nav.mjs` | +158 new | PASS — clean ESM scanner; HTML-escapes; graceful empty-target case |
| `package.json` | +2 scripts | PASS — `design:nav`, `design:dev` only; no dep changes |
| `tsconfig.node.json` | +1 include entry | PASS — adds `playground/vite.config.ts` so `tsc -b` covers it |
| `vite.config.ts` (root) | 0 (untouched) | PASS — build-isolation contract intact |

## Validation Results

All gates re-run independently by this review (not trusting the evaluator's recorded results):

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exit 0 |
| Lint | PASS | `npm run lint` exit 0 |
| Tests | N/A | Config + static HTML + generator script; no unit-test surface (correctly excluded) |
| Build (premium) | PASS | `npm run build` exit 0 |
| Build (free) | PASS | `npm run build:free` exit 0 |
| Browser | PASS | Evaluator agent-browser checkpoints for both tasks; re-derived below in Appendices B & C |
| Nav idempotence | PASS | Re-ran `generate-playground-nav.mjs`; `git status` on `playground/index.html` clean (no drift) |

## What's Good

- **Build isolation treated as a design constraint, not an afterthought.** fr-2-1 kept the root
  `vite.config.ts` completely untouched (verified: empty diff across the phase) and both build profiles
  stay green. The generator traced strict-tsconfig compliance by hand (removing a redundant
  `import path` that `noUnusedLocals` would have flagged) rather than adding the file to `include` and
  hoping — a clean application of `test-failures-never-out-of-scope` in preventive mode.
- **The Tailwind-scoping decision is correct AND self-documenting.** `playground.css` carries a
  multi-line inline comment explaining exactly why `src/index.css` must not be imported (its
  `@tailwind utilities` and `@theme inline` are nested inside `.sek-editor, .sek-admin`) and why a plain
  (non-`inline`) `@theme` block is sufficient at the unscoped top-level cascade. This is the exact
  reality-test the phase existed to run, and the reasoning survives independently of the handoffs.
- **The nav generator mirrors the repo's existing generated-artefact convention** (`tokens.generated.css`,
  `*.schema.json`): a `GENERATED FILE — do not hand-edit` marker, the regeneration command in the
  header, and regeneration wired as a `design:dev` pre-step so the index never silently drifts from disk.
  It HTML-escapes every interpolated name and handles the zero-target case gracefully.
- **Determinism reasoned from the actual consumer.** Neutralising animations unconditionally (rather than
  behind `@media (prefers-reduced-motion: reduce)`) is the right call because headless browser contexts
  do not reliably carry the OS reduced-motion signal — a media-query gate would silently fail under the
  automated-capture consumer the config exists to serve. The page-side / tool-side split (CSS
  neutralisation vs. `agent-browser set viewport 1280 800`) is documented in both `determinism.css` and
  the generated `index.html`.
- **`handoff-runtime-read` was load-bearing, not ceremonial.** fr-2-2 read fr-2-1's live `playground/`
  tree to pin the exact `<target>/<page>/<variant>.html` directory depth its scanner is built against,
  rather than trusting the prompt's prose "target → page → variant".

---

## Section 1: Code Findings

No Critical or High findings. No code-correctness defects. The three findings below are spec.md
contract-drift and assumption-log hygiene — the spec is the contract downstream phases read, so these
matter, but none blocks the phase and none touches runtime code.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — spec.md still describes the invalidated "imports `src/index.css`" design in four places.**

The spec's `What We Know (HIGH confidence)` section states as high-confidence fact:

> "The playground is a separate, isolated Vite surface that **imports `src/index.css`** to inherit the
> real `--sek-*` tokens..." (spec.md line 44)

The same claim recurs in the phases table (line 128: "token wiring via `src/index.css`"), the
Requirements section (line 146: "inherits the real `--sek-*` tokens by importing `src/index.css`"), and
the Architecture Overview (lines 183–184: "importing `src/index.css` so it inherits the CAM16-hardened
`--sek-*` tokens and `@theme inline` mapping for free").

Phase 2's reality-test — the entire reason the phase runs before any route depends on it — **invalidated**
this design. `src/index.css` scopes `@tailwind utilities` and its `@theme inline` shadcn mappings inside
`.sek-editor, .sek-admin` (independently confirmed: `src/index.css:6` `.sek-editor, .sek-admin {
@tailwind utilities; }` and `:18` `@theme inline`), so a plain playground `<body>` importing it would
render raw Tailwind classes **unstyled**. The implementation correctly diverged to a from-scratch
unscoped stylesheet that imports `src/styles/tokens.generated.css` (the `:root`-level token layer)
instead. This was the right engineering call — but the spec, which is the contract Phase 3's `init`
route and Phase 6's `design` route will read, still tells future authors to import `src/index.css`.

- **Failure scenario**: A Phase 3/6 author (or a `frontend init` scaffold implementer) reads the spec's
  HIGH-confidence claim, wires a new target's playground to import `src/index.css`, and ships an
  unstyled render surface — re-making the exact mistake Phase 2 was built to prevent, with the spec
  actively endorsing it.
- **Fix (routed to review-fix / documentation step)**: Update the four spec.md locations to describe the
  actual design (unscoped `playground.css` importing `tokens.generated.css` + `@import "tailwindcss"` +
  a plain `@theme` map; NOT `src/index.css`), and record in the epistemic-humility narrative that the
  original HIGH-confidence "import `src/index.css`" belief was reality-tested and refined at Phase 2.
  This is a small doc edit, not a code change.

**M2 — AVL row A3 is still `Pending` though this review confirms it.**

The base template's Assumption-Validation-Log dimension is explicit: "An unchanged 'Pending' row for a
now-validated assumption is a finding... Surface this as a Medium finding." Session-006 deliberately
deferred A3's status change to this gate ("the status shift from Pending to Confirmed happens at phase
review, not at task close"). The evidence is on record and this review confirms A3 (see Appendix C), so
the spec.md AVL row A3 must move `Pending → Confirmed`.

- **Fix (routed to documentation step)**: Set A3 `Current Status` to `Confirmed`, `Validated When` to
  `Phase 2 (fr-2-review)`, `Validation Method` to the fr-2-2 dual-path browser road-test (human `@ref`
  click-through AND direct `agent-browser open .../variant-b.html` with no scraping, both reaching the
  same variant), `Outcome` "Evidence supports".

### Low (L)

**L1 — AVL row A6 should record its partial Phase 2 evidence rather than remaining a blank `Pending`.**

A6 (raw Tailwind HTML ports near-mechanically to Blade under the two guardrails) is **not** confirmable
by Phase 2 — the phase does not port anything to Blade. It DOES evidence the render-surface half: raw
Tailwind classes plus the real `--sek-*` tokens render correctly on a plain body (Appendix B). The honest
disposition is **A6 remains `Pending`** (the port itself is unexercised until a real design→Blade port
happens, no earlier than a downstream praxis spec), but the row's `Validation Method`/`Outcome` cells
should note the partial render-surface evidence collected here so a future reader does not mistake the
blank row for "never touched". Do NOT flip A6 to Confirmed — that would overclaim. Small spec.md note,
routed to the documentation step alongside M2.

### Process Observations

#### Common Friction Points

Two isolated, single-occurrence tool-friction items, neither systemic and neither costing implementation
work:

- **Edit-before-Read guard after a Bash `cat`** (fr-2-1 generator): a `cat` view of `tsconfig.node.json`
  did not satisfy the Edit tool's read-before-write precondition; one redundant Read resolved it.
- **agent-browser screenshot relative-path misparse** (fr-2-1 evaluator): a task-relative screenshot
  path was reinterpreted as a CSS selector (`Unexpected token "/"`); the absolute path worked. The
  evaluator's own suggestion — note in the evaluator template that a *relative* path is silently
  reinterpreted as a selector, not just "use absolute paths" — is a reasonable low-cost template nudge.

#### Effective Patterns

- **Batched Writes with zero retries** (both generators): fr-2-1 wrote all five files in one message;
  fr-2-2's Writes/Edits all landed first-try with no `old_string` mismatches.
- **Predecessor runtime-read up front** (fr-2-2): reading fr-2-1's handoff + all five live files in one
  batched call before writing meant no re-reads mid-implementation and pinned the scanner's directory
  shape from reality.
- **Independent build-isolation spot-check by the evaluator** (fr-2-1): the evaluator ran its own
  `git diff vite.config.ts` (root) `wc -l` check to confirm zero root-config perturbation rather than
  trusting the generator's claim — exactly the discipline this review re-applies.

#### Prompt Improvement Recommendations

- **Evaluator template (`templates/evaluator/prompt.md`), Screenshot Directory Setup**: add one sentence
  noting that a *relative* screenshot path is silently reinterpreted as a CSS selector argument (error:
  `Unexpected token "/" while parsing css selector`) rather than erroring as an invalid path — so a
  future evaluator recognises the failure immediately. Cited by fr-2-1's evaluator process reflection.
- **Generator template (`templates/generator/general.md`)**: optionally note that a Bash `cat`/`grep`
  view does not satisfy the Edit tool's read-before-write precondition (only the Read tool does). Cited
  by fr-2-1's generator process reflection. Low value; borderline worth the ink.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**fr-2-1 — prescribed `[test-failures-never-out-of-scope]` (weight 5).**
- *Reported*: session-005 and generator-result-1 both claim the lesson fired in two places — keeping the
  root `vite.config.ts` untouched (preserving both build profiles' exit codes) and tracing
  strict-tsconfig compliance by hand when adding `playground/vite.config.ts` to `tsconfig.node.json`'s
  `include` (catching a redundant `path` import `noUnusedLocals` would have flagged).
- *Code evidence CONFIRMS*: the root `vite.config.ts` diff is empty across the phase; both `npm run build`
  and `npm run build:free` return exit 0 (re-run by this review); `type-check` and `lint` are green;
  `playground/vite.config.ts` carries no unused imports. Applied in preventive mode (the generator did
  not run the gates itself per its Boundaries section — the evaluator owns that), which is the correct
  reading of a weight-5 "never pass a red gate" lesson: write code that will pass, don't accumulate a
  yellow. Effective.

**fr-2-2 — prescribed `[handoff-runtime-read]` (weight 5).**
- *Reported*: session-006 and generator-result-1 claim the generator read fr-2-1's `generator-result-1.md`
  plus all five live `playground/` files before writing the scanner, load-bearing for pinning the
  `<target>/<page>/<variant>.html` scan depth.
- *Code evidence CONFIRMS*: `generate-playground-nav.mjs`'s two-level `listDirs`/`listVariants` scan
  matches the on-disk fixture layout exactly, and the regenerated `index.html` is byte-identical to the
  committed one (idempotence check passed). The predecessor-reads block in the process reflection records
  the read concretely. Effective.

No discrepancies: no lesson claimed-but-contradicted, no non-prescribed lesson violated, and both
prescribed lessons are mentioned in their progress sessions. (fr-2-2's session also cites the universal
`agent-git-discipline` and `out-of-scope-validation` as load-bearing; both hold — the task added new
artefacts and made a single anticipated one-line edit to fr-2-1's `playground.css`, staying in scope.)

### Suggested Actions

- **No new lessons recommended.** The phase's decisions (unscoped-stylesheet scoping, unconditional
  determinism, generated-nav convention) are all well-captured either inline in the code comments or in
  the existing lessons corpus. The Tailwind-scoping insight ("stylesheet `@theme` mode is tied to cascade
  context — plain at top-level, inline inside a nested scope") is genuinely useful but is (a) narrow to
  this repo's Tailwind-v4 + shadcn setup and (b) already documented durably inside `playground.css` and
  `src/index.css` themselves; it does not clear the bar for a portable lessons-corpus entry.
- **No weight adjustments.** Both weight-5 lessons applied cleanly in a single phase; no evidence for an
  increase or decrease.
- **No deprecations or merges.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**fr-2-1** (generator `general.md`, evaluator `prompt.md`, documentation `deviation.md`):
- *Prompt effectiveness*: High. The generator produced exactly what the task-creation reasoning intended
  — the prompt front-loaded the single biggest risk (the Tailwind-scoping gotcha) as a hard rule ("do NOT
  import `src/index.css`"), and the generator resolved the two explicitly-open decisions (plain vs.
  `inline` `@theme`; `root`/`base` mechanics) with grounded, documented choices.
- *Prompt issues*: None material. The empty-context + annotated-runtime-read-list discipline (per
  general.md's "static context declined for canonical project files") worked — the generator resolved
  vite.config.ts / package.json / src/index.css / tokens.generated.css in one batched pass with no
  path-guessing.
- *Template usage*: `general.md` fits the config/HTML/CSS/TS shape well; `deviation.md` was the right
  documentation pick given the two planner-delegated shape decisions.
- *Validations accuracy*: Correct and complete. `[type-check, lint, build, browser]` with `test`/`php-test`
  stripped (no unit/PHP surface) and a `build:free` arm folded inside the build gate is exactly right —
  the evaluator's two browser assertions (`--sek-color-*` resolves on body; a raw utility applies) are
  precisely the gate that would have caught a wrong scoping decision, and they fired correctly.

**fr-2-2** (same template trio):
- *Prompt effectiveness*: High. The Predecessor-Output runtime-read section drove the load-bearing
  `handoff-runtime-read` behaviour, and the "do not over-build — this is Phase 2 infra" guard kept the
  nav generator appropriately lightweight (a plain ESM scanner, not a Vite plugin).
- *Prompt issues*: None. The nav-generation and determinism mechanisms were correctly left to generator
  judgement and both resolutions are well-motivated.
- *Template usage*: Appropriate. `deviation.md` again correctly chosen (two generator-resolved design
  decisions + A3 under reality-test).
- *Validations accuracy*: Correct. The dual-path browser scenario (human-roam click + deterministic
  direct-route open) is the exact empirical test A3 needed, and the determinism-stability
  (byte-identical screenshot) assertion validates research §3's capture precondition.

Both task-creation-result handoffs carry a "Post-review revisions (fr-2-review iter-1 REQUEST_CHANGES)"
section — these record fixes to the *task setup* (adding `handoff-runtime-read` to fr-2-2's `lessons`
array; neutralising the `harness-url` `commands.json` note in both evaluators). Those revisions landed
before implementation (the index.yaml `lessons` field for fr-2-2 correctly reads `[handoff-runtime-read]`;
both evaluators ran their browser phases against `design:dev` without tripping the harness-url note), so
they are resolved, not carried.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| fr-2-1 | templates/base/standard-pipeline.yaml | 3 (generator empty-context+runtime-read list; evaluator +build:free arm & agent-browser INTERACTIVE flow; documentation deviation.md) | None structural — handoffs followed expected shapes |
| fr-2-2 | templates/base/standard-pipeline.yaml | 3 (generator Predecessor-Output runtime-read; evaluator dual-path browser scenario; documentation deviation.md) | None structural |

### Pattern Observations

- **Customisation candidates**: The "empty context array + annotated runtime-read list of canonical
  versioned files" pattern appears in BOTH tasks' generator manifests (fr-2-1 for
  vite.config.ts/package.json/src/index.css/tokens; fr-2-2 as a Predecessor-Output runtime-read). This is
  the correct `general.md` discipline for tasks operating on live canonical files (which go stale as
  frozen snapshots), and it worked cleanly both times. It is already documented in `general.md`; no new
  variant needed, but it is a strong reusable signal for future runtime-code phases.
- **Context removal candidates**: None. Neither task carried unused context (the context arrays were
  intentionally empty).
- **Optional step candidates**: None — the standard pipeline's steps were all exercised.
- **Handoff format candidates**: None. Every handoff parsed cleanly for the downstream step (fr-2-2's
  generator and both evaluators successfully consumed predecessor handoffs at runtime).

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/evaluator/prompt.md`
- **Change**: In the Screenshot Directory Setup section, add a sentence noting that a *relative*
  screenshot path passed to `agent-browser screenshot` is silently reinterpreted as a CSS selector
  argument (surfacing as `Unexpected token "/" while parsing css selector`), not rejected as an invalid
  path — so evaluators recognise the failure mode immediately.
- **Evidence**: fr-2-1's evaluator process reflection recorded exactly this single-round-trip diagnosis;
  the template already says "use absolute paths" but does not name the selector-reinterpretation failure.
- **Rationale**: One sentence saves a future evaluator one diagnostic round-trip on an opaque error.

**Recommendation 2** (priority: low)
- **Template**: `templates/generator/general.md`
- **Change**: Note that a Bash `cat`/`grep` inspection of a file does not satisfy the Edit tool's
  read-before-write precondition (only the Read tool does).
- **Evidence**: fr-2-1's generator process reflection (one redundant Read after a `cat`).
- **Rationale**: Marginal; include only if the section is being edited anyway.

---

## Phase 2-Specific Analyses

### Appendix A — Build-Isolation Verification

The phase's contract with the rest of the repo: the playground must not perturb the plugin's manifest
build. Independently re-run by this review (not trusting the evaluators' recorded results).

- `npm run build` (premium): **exit 0** (re-run; logged to scratchpad `build-premium.log`).
- `npm run build:free`: **exit 0** (re-run; logged to scratchpad `build-free.log`).
- Root `vite.config.ts`: **untouched**. `git diff 55b30b8b..HEAD -- vite.config.ts` returns **empty**.
  The `build` block, the multi-entry `rollupOptions.input` map, the `featureFlagsPlugin` (conditionally
  applied at `command === 'build'`), and the `define` feature-flag block are all unchanged.
- The only tooling-config touch is `tsconfig.node.json` (+1 `include` entry for
  `playground/vite.config.ts`) and `package.json` (+2 `design:*` scripts) — neither perturbs the plugin
  build; both were re-verified green above.

| build premium | build:free | root vite.config.ts build untouched? | Verdict |
|---|---|---|---|
| PASS (exit 0) | PASS (exit 0) | YES (empty diff) | **PASS** |

### Appendix B — Token-Inheritance & Tailwind-Scoping Verification

The phase's core reality-test (spec A6-adjacent). `--sek-*` primitives live at `:root` and inherit onto a
plain body, but `src/index.css`'s `@tailwind utilities` + `@theme inline` are scoped to
`.sek-editor, .sek-admin`. The playground's own unscoped stylesheet is the approved mitigation.

- `playground/playground.css` does **NOT** import `src/index.css`. Confirmed by reading the file: its
  imports are `@import "tailwindcss"`, `@import "./determinism.css"`, `@import
  "../src/styles/tokens.generated.css"` — plus a plain (non-`inline`) `@theme` block mapping six
  `--sek-color-*` primitives, and a `body { font-family: var(--sek-font-family-body) }` rule. An inline
  comment documents exactly why `src/index.css` is excluded.
- `tokens.generated.css` is imported and provides the token layer at `:root` (confirmed:
  `src/styles/tokens.generated.css:2` `:root {` … `:41` `--sek-color-primary: #486455`;
  `--sek-font-family-body: Manrope, sans-serif` present at line 63).
- `src/index.css`'s scoping independently confirmed: `.sek-editor, .sek-admin { @tailwind utilities; }`
  (line 6) and `@theme inline` (line 18) — so importing it onto a plain body WOULD render utilities
  unstyled, validating the exclusion.
- `--sek-*` resolves on a plain `<body>` and raw utilities apply: fr-2-1's evaluator asserted via
  `getComputedStyle(document.body).getPropertyValue('--sek-color-primary')` → `#486455`, and the
  `bg-primary`/`text-on-primary` button computed to `rgb(72,100,85)` (= `#486455`) with `p-4` padding
  `16px`; the sibling variant-b exercised `secondary` → `rgb(116,77,153)` (= `#744D99`). The token values
  match `tokens.generated.css`, so the surface is genuinely styled, not the unstyled `src/index.css`-scoped
  fallback.

| src/index.css NOT imported? | tokens.generated.css imported? | --sek-* resolves on body? | raw utility applies? | Verdict |
|---|---|---|---|---|
| YES | YES | YES (#486455) | YES (bg-primary + p-4) | **PASS** |

### Appendix C — Nav Dual-Consumer & Determinism (A3)

- **Deterministically addressable without scraping**: YES. Every variant resolves to a stable static
  path `./<target>/<page>/<variant>.html`; the convention is documented in an HTML comment at the top of
  the generated `index.html` and the scanner emits the literal path as plain text beside each link.
  fr-2-2's evaluator navigated `agent-browser open http://localhost:5173/website/home/variant-b.html`
  constructed directly from the convention (no click, no scrape) and reached the correct variant.
- **Human-roam path works**: YES. The evaluator `@ref`-clicked the variant-a link from the nav index and
  the variant page rendered (heading, paragraph, button).
- **Capture stable**: YES. `determinism.css` zeroes animation/transition durations and delays
  unconditionally (`*, *::before, *::after ... !important`); the evaluator confirmed computed
  `transitionDuration: 0s` on the variant-b button, and two back-to-back screenshots of the same page
  were byte-identical (`md5sum` match). The fixed-viewport half (`set viewport 1280 800`) is documented
  as the tool-side companion. Variant content is static hand-authored HTML (no time-varying/random
  content), so no seeding mechanism is needed.
- **A3 disposition**: **Confirm.** One generated nav index served both a human roam (nested `<a>`
  click-through) and deterministic agent navigation (direct URL construction) with no counterexample. The
  spec.md AVL row A3 is still `Pending` (routed as M2 for the documentation step to flip to Confirmed).
- **A6 disposition**: **Partial — remains Pending (do not flip to Confirmed).** Phase 2 evidences the
  render-surface half of A6 (raw Tailwind classes render correctly on a plain body against the real
  tokens — Appendix B), but it does **not** port to Blade, so the port-mechanicalness claim itself is
  unexercised. Honest disposition: A6 stays `Pending` with the partial render-surface evidence recorded
  (routed as L1).

| deterministically addressable? | human-roam path works? | capture stable? | Verdict |
|---|---|---|---|
| YES (direct URL, no scrape) | YES (@ref click) | YES (0s transitions, byte-identical) | **PASS — A3 Confirm** |

### Open Coordination-Note Sweep

`rg -n 'COORDINATION-NOTE \(open\)'` over the spec's `progress/` and `tasks/` trees returned **no open
coordination notes** in any Phase 2 session or handoff (the only hits are the literal instruction strings
inside the fr-1-review, fr-2-review documentation, and review prompt files, not actual markers). fr-2-2's
generator-result "Coordination notes" section explicitly records that its two edits to fr-1's files were
anticipated and in-scope, with no cross-task gap surfaced. Nothing to disposition.

---

## Recommendation: APPROVE

Phase 2's runtime code is sound. The build-isolation contract holds exactly (root `vite.config.ts`
untouched, both build profiles green — independently re-run), the Tailwind-scoping reality-test resolved
correctly (the surface is genuinely styled on a plain body, not the unstyled scoped fallback), the nav
dual-consumer contract is confirmed (A3), and capture determinism is verified. Type-check, lint, both
builds, and the nav-idempotence check are all green under this review's own runs. Both prescribed weight-5
lessons applied cleanly with code evidence confirming the self-reports. No Critical, High, or
code-correctness findings.

The three findings are all spec.md contract / assumption-log hygiene, routed to the fr-2-review
documentation / review-fix step:

- **M1** (Medium): update the four spec.md locations that still describe the invalidated "imports
  `src/index.css`" design to match the shipped unscoped-stylesheet reality, and record the
  reality-test refinement in the epistemic-humility narrative. This is the highest-value fix — the spec
  actively endorses the exact mistake Phase 2 was built to prevent.
- **M2** (Medium): flip AVL row A3 `Pending → Confirmed` (Validated When: Phase 2 / fr-2-review; method:
  the dual-path browser road-test).
- **L1** (Low): record A6's partial render-surface evidence in its AVL row but keep it `Pending` — do not
  overclaim Confirmed, since the Blade port itself is unexercised.

None blocks the phase. APPROVE, with M1, M2, and L1 routed to the documentation / review-fix step, and
the two Low template recommendations available to harden the evaluator/generator templates for later
runtime-code phases.
