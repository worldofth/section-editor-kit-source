# Code Review: marketing-site - Phase 1: Self-contained skeleton

## Summary

Phase 1 stands up `marketing-site/` as a standalone Astro 7 project, mirroring the
`docs-site` skeleton, and does the load-bearing groundwork the whole rest of the spec
depends on: a self-contained project shell (ms-1-1), internalized design tokens plus a
Tailwind v4 global layer (ms-1-2), self-hosted Bitter+Manrope via the Astro Fonts API
(ms-1-3), a `BaseLayout.astro` + single external-URL config module (ms-1-4), and the
inherited brand-conformance Vitest gate widened to the full 19-term banned list (ms-1-5).

The phase's whole reason for an explicit review trigger is to reality-test the skeleton,
fonts, and token internalization before the dependency compounds. Every load-bearing
contract was independently re-verified in this review and holds: the tree is
self-contained (zero cross-tree escapes), the copied `tokens.generated.css` is
byte-identical to canonical, `determinism.css` and the `.sek-editor/.sek-admin` scoping
are absent, fonts self-host with zero Google Fonts requests, every external product URL
resolves through `src/config/urls.ts` alone, and the brand gate is complete against
`voice.yaml`, non-vacuous (empirically re-planted), and references U+2014 only via the
Unicode escape. `build`, `type-check`, and `test` are all green at HEAD.

One forward-looking Medium finding (the gate's scan roots will not cover brand prose that
lands in `src/components/` during the Phase 2-3 component lift) and one Low (a duplicated
placeholder literal) are the only findings. No Critical or High issues.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| marketing-site/package.json | new | PASS — astro pinned `^7.3.2` (docs-site line, not root's 6.4.8); scripts mirror docs-site |
| marketing-site/astro.config.mjs | new/modified across ms-1-1/1-2/1-3 | PASS — `site` from `SITE_URL`, Tailwind vite plugin, Fonts API for Bitter+Manrope |
| marketing-site/tsconfig.json | new | PASS — extends `astro/tsconfigs/strict` |
| marketing-site/vitest.config.ts | new | PASS — node env, mirrors docs-site |
| marketing-site/.gitignore | new | PASS — `dist/`, `.astro/`, `node_modules/`, `.env*` |
| marketing-site/src/styles/tokens.generated.css | new | PASS — byte-identical copy of canonical (verified via `diff`) |
| marketing-site/src/styles/global.css | new/modified | PASS — `@import "tailwindcss"` + local token import + `@theme`; no determinism/scoping/cross-tree |
| marketing-site/src/layouts/BaseLayout.astro | new/modified | PASS — typed SEO props, canonical/OG from `Astro.site`, two `<Font>` preload=normal |
| marketing-site/src/config/urls.ts | new | PASS — four env-driven consts, `.invalid`-TLD placeholders, no framework imports |
| marketing-site/src/env.d.ts | new | PASS — `ImportMetaEnv` augmentation for the four env vars |
| marketing-site/src/pages/index.astro | new/modified | PASS — placeholder page composed through BaseLayout |
| marketing-site/src/lib/__smoke__/smoke.test.ts | new | PASS — inherited suite-runs guard |
| marketing-site/src/lib/__checks__/no-emdash.test.ts | new | PASS — 19-term gate, U+2014 escape only, non-vacuity guard |
| .context/praxis/config/commands.json | +3 keys | PASS — `marketing-build`/`-type-check`/`-test` added alongside `docs-*` |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `cd marketing-site && npm run type-check` (astro check) exit 0 |
| Lint | N/A | root lint does not cover the isolated marketing-site package (Isolated Sub-Package Profile) |
| Tests | PASS | `npm run test` exit 0; 24 tests (smoke + file-discovery sanity + em-dash + 19 banned-term) |
| Build | PASS | `npm run build` exit 0; 1 page built, 3 self-hosted `.woff2` emitted |

## What's Good

- **Self-containment is airtight.** The token copy is byte-identical to canonical; the only
  `../` in the tree is `index.astro`'s intra-tree `../layouts/BaseLayout.astro`; every
  cross-tree/monorepo mention in `global.css` is a *comment documenting the deliberate
  omission*, not an actual import.
- **Fonts self-host cleanly via the Fonts API path** (no fallback needed) — the medium-
  confidence A2 assumption is genuinely confirmed with both a negative sweep (zero Google
  hits) and positive evidence (three emitted `.woff2`, `@font-face` rules, preloads scoped
  to `normal`).
- **The brand gate is done right**: enumerated inventory-independently from `voice.yaml`,
  reconciled term-by-term, hyphen-boundary/phrase-exclusion guards for the two high-FP terms
  (`block`, `custom`), a file-discovery sanity guard against vacuity, and a self-trip guard
  that keeps the U+2014 glyph out of the gate file itself.
- **Version discipline**: every version-critical identifier (astro patch, peer ranges, Fonts
  API config keys, unifont variable-range behaviour) verified against `npm view` / installed
  `node_modules` source rather than memory — the `verify-framework-specifics` lesson applied
  even where it was not formally prescribed.
- **The self-caught em-dash authoring error in ms-1-5** (literal glyph pasted into the regex,
  corrected via a `chr(0x2014)` Python rewrite before handoff) is exactly the kind of process
  transparency the deviation session is for; the final deliverable is clean.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. Specifically checked and cleared: astro is pinned `^7.3.2` (not a 6.x line that would
drift the Fonts-API surface); the Fonts API path (not the `@fontsource-variable/*` fallback)
was taken, so no pre-approved-deviation record is owed; no external product URL is hardcoded
outside `src/config/urls.ts`.

### Medium (M)

**M1 — The voice gate's scan roots (`src/pages` + `src/content`) will not cover brand prose
that lands in `src/components/` during the Phase 2-3 component lift.**
`no-emdash.test.ts` roots the walk at `PAGES_DIR` (`src/pages`) and `CONTENT_DIR`
(`src/content`) only — a faithful inheritance of docs-site's decision, where prose lives in
content collections. But marketing-site's architecture is different: the spec composes pages
from "~15 shared sections + 5 elements" lifted from the playground, and those playground
components carry literal brand-facing prose (e.g. `mechanism-spine`, `prose-band`, element
default labels, eyebrows, and microcopy baked into the component rather than passed as
props). When Phase 2 lifts them into `marketing-site/src/components/`, any brand prose baked
into a component silently escapes both the em-dash and the banned-term gate. This is not a
current-code defect (Phase 1 has no components), but it is a coverage hole that would give
false confidence at the Phase 4 editorial gate — and it directly bears on assumption A3,
whose over-trigger/efficacy validation is still Pending. **Route to Phase 2 task authoring**
(ms-2-1): either widen the gate's scan roots to include `src/components` (and `src/layouts`
if any prose lands there), or make it an explicit, documented design constraint that all
brand prose flows through `src/pages` props/slots and components carry none. The fix is a
few lines in `no-emdash.test.ts`; surfacing it now prevents Phase 2/3 from building on a gate
with a known blind spot.

### Low (L)

**L1 — The `https://example.invalid` placeholder literal is duplicated across
`astro.config.mjs` (`site`) and `urls.ts` (`siteUrl`).**
Both read the same `SITE_URL` env var, so a real-domain swap updates both simultaneously and
there is no drift risk in the swapped state; only the *fallback literal* is repeated. The
`urls.ts` comment already documents that `siteUrl` "Mirrors astro.config.mjs's `site`", so
the coupling is intentional and understood. Deduplicating cleanly is awkward because the
literal straddles the astro-config/`src` boundary (config reads `process.env`, `src` reads
`import.meta.env`), so this is genuinely cosmetic — noted for completeness, not for action
this phase.

### Process Observations

#### Common Friction Points

- **Isolated-package validation surface confusion (minor, recurring).** Every task's session
  had to note that root `lint`/`test` do not cover `marketing-site`, and that the Vitest
  scaffold was red/empty until ms-1-5 authored the first test files. ms-1-3 and ms-1-4 both
  ran `npm run test` and correctly classified the pre-ms-1-5 empty-suite state as a
  pre-existing condition rather than a regression. No wasted cycles, but the pattern shows up
  in three sessions.
- **Em-dash self-trip when porting glyph-referencing files (ms-1-5).** The single real
  friction point of the phase: composing regex-prose that *describes* the em-dash invites
  pasting the literal glyph. Caught by the generator's own literal-glyph grep and corrected
  via a `chr(0x2014)` Python rewrite (never re-typing through an editor). This is the
  docs-site/dvr-2-1 precedent recurring exactly as the lesson predicts.

#### Effective Patterns

- **Runtime-read-before-write discipline** was uniformly applied: every generator read the
  live docs-site skeleton, the predecessor handoffs, and (for version-critical facts) the
  installed `node_modules` source or `npm view` before writing. This is why the astro pin,
  the Fonts API config keys, and the `ImportMetaEnv` augmentation all landed correct on the
  first pass.
- **Non-vacuity as a first-class acceptance criterion** (ms-1-2's compiled-CSS check, ms-1-3's
  positive self-hosting sweep, ms-1-5's mutation self-test) — each task proved its deliverable
  *did* something, not merely that a gate passed. Re-confirmed independently in this review.

#### Prompt Improvement Recommendations

- The `general.md` "Isolated Sub-Package Phase Profile" framing worked, but three sessions
  spent prose reclassifying the empty-Vitest-suite state. Consider a one-line note in the
  Isolated Sub-Package Profile of `templates/evaluator/prompt.md` §"Validation surface" that
  when a phase's test files are authored by a *later* task in the same phase, predecessor
  tasks should classify the empty/red suite as `not-yet-authored` (not a regression, not a
  gap to fix) — codifying what all three generators independently reasoned to.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

- **ms-1-2 — prescribed `[schema-generation-invariant]`.** Session reported copying
  `tokens.generated.css` verbatim via `cp`, never hand-editing. **Code confirms**: the copy
  is byte-identical to canonical (`diff` zero output, re-verified this review). Effective —
  the lesson kept the generated artefact a faithful mirror.
- **ms-1-5 — prescribed `[test-failures-never-out-of-scope, enumerate-then-reconcile-for-completeness-contracts]`.**
  Both applied and both confirmed by code: all three gates green before handoff; the
  banned-term set enumerated directly from `voice.yaml` (19 terms) and reconciled term-by-term
  into a durable handoff table. **Independently verified**: `voice.yaml`'s `terminology-bank.banned`
  array holds exactly the 19 terms the gate's `BANNED_TERM_PATTERNS` encodes, one disposition
  each, no term silently dropped. The reconcile landed in the durable greppable artefact (the
  test file + handoff table), satisfying the sharpened form of the enumerate-then-reconcile
  contract.
- **ms-1-1, ms-1-3, ms-1-4 — prescribed `[]` in `tasks/index.yaml`.** The progress sessions
  nonetheless applied universal-tier lessons (`verify-framework-specifics-against-installed-source`,
  `handoff-runtime-read`, `spec-assumption-verification`, `acceptance-criteria`). Code confirms
  each (astro pin verified via `npm view`; Fonts config verified against installed source; the
  self-hosting negative+positive sweep). No lesson was claimed-but-contradicted, and no
  non-prescribed lesson was violated.

### Suggested Actions

- **Bookkeeping observation (no lesson change needed):** ms-1-3's `tasks/index.yaml` `lessons`
  array is `[]`, yet the task manifest explicitly names `verify-framework-specifics` as
  "load-bearing (first Fonts-API user in the repo)" and the generator applied it decisively.
  The lesson was embedded in the *prompt prose* but not recorded in the task's `lessons` array.
  This is a minor task-creation bookkeeping gap, not a lesson-quality issue — the lesson worked
  exactly as intended. If anything it is mild positive evidence that
  `verify-framework-specifics` (weight 3) earns its keep; but a single well-handled phase is
  not grounds for a weight bump.
- **No new lessons recommended.** The phase's one real hazard (em-dash self-trip) is already
  captured by the existing em-dash/absence-asserting-literal discipline, which applied
  successfully. The gate-coverage concern (M1) is a task-design/template matter (Section 3),
  not a new lesson — it does not generalise beyond "gates must scan where the prose actually
  lives," which is adequately covered by `acceptance-criteria` (verify the criterion, not the
  green suite).

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **ms-1-1 (scaffold + commands.json tokens).** Prompt effectiveness: high — the "mirror
  docs-site as the exact skeleton" framing with an annotated runtime-read list (Mode-B
  self-contained prompt, empty `context[]`) produced a faithful, minimal shell. The
  full-path callout for `commands.json` (avoiding a stray repo-root `config/commands.json`)
  prevented a known misplacement. Validations (`marketing-type-check`, `marketing-build`)
  were correct and sufficient for a config-only scaffold.
- **ms-1-2 (token internalization + Tailwind layer).** Prompt effectiveness: high — the
  runtime-read list explicitly named the docs-site `skin.css` cross-tree-import *anti-pattern
  to avoid*, and the generator avoided it. The evaluator's token byte-diff + cross-tree grep +
  compiled-CSS non-vacuity check exactly matched the risk surface. AVL A4 partial-evidence
  disposition directed by the documentation step landed correctly.
- **ms-1-3 (Fonts API).** Prompt effectiveness: high — `verify-framework-specifics` flagged as
  load-bearing, the Fontsource fallback pre-documented as a likely pre-approved divergence, and
  the evaluator's mandatory dist/ self-hosting sweep (negative + positive) was the right
  load-bearing gate given browser was not in `validations`. The fallback proved unnecessary;
  documenting it up front cost nothing and de-risked a medium-confidence assumption.
- **ms-1-4 (BaseLayout + urls.ts).** Prompt effectiveness: high — the single-swap-point grep in
  the evaluator (no hardcoded external URLs outside `urls.ts`) matched the architectural
  contract, and the reverse-dependency note (ms-1-3 will add `<Font>` tags to this `<head>`)
  correctly shaped the `<head>` for clean extension. The `env.d.ts` type-plumbing, though not
  in the named deliverables, was correctly pulled into scope to make `astro check` green.
- **ms-1-5 (brand gate).** Prompt effectiveness: high — the `enumerate-then-reconcile`
  structural embedding (enumerate from `voice.yaml`, land a per-term table as the exit
  criterion; evaluator independently re-reads `voice.yaml`) is precisely why the 19-term set is
  complete and verifiable. The mandatory non-vacuity mutation self-test + literal-glyph grep of
  the gate file caught the real hazard. Deviation correctly routed through `deviation.md`.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ms-1-1 | templates/base/standard-pipeline.yaml | 4 | general.md as Mode-B scaffold brief (empty context[] + runtime-read list); evaluator Isolated Sub-Package Profile; commands.json token-add; standard.md docs |
| ms-1-2 | templates/base/standard-pipeline.yaml | 4 | general.md as CSS/config brief; schema-generation-invariant embedded; evaluator byte-diff + cross-tree grep; AVL A4 partial-evidence note |
| ms-1-3 | templates/base/standard-pipeline.yaml | 5 | general.md astro-config brief; pre-flagged Fontsource fallback; evaluator dist/ self-hosting sweep; deviation.md docs; ms-1-4 dependency added to fix a plan ordering defect |
| ms-1-4 | templates/base/standard-pipeline.yaml | 4 | general.md astro-layout brief; evaluator single-swap-point grep; reverse-dependency <head> note; standard.md docs |
| ms-1-5 | templates/base/standard-pipeline.yaml | 4 | general.md TS-test-authoring brief (docs-site check-module worked example); enumerate-then-reconcile embedded structurally; evaluator non-vacuity mutation + literal-glyph grep; deviation.md docs |

### Pattern Observations

- **Customisation candidates:** All five tasks adapted `generator/general.md` into a
  "Mode-B self-contained brief with empty `context[]` + annotated runtime-read list" for
  non-React astro/config/test work. This is now the fifth-plus spec to do so (docs-site,
  frontend-flow-restructure, and this phase). Five uniform customisations in one phase is a
  strong signal — see Recommendation 1.
- **Context removal candidates:** None. All tasks ran with empty `context[]` by design
  (Mode-B), so there is no unused-static-context surface to prune.
- **Optional step candidates:** None. No pipeline step was skipped across the phase.
- **Handoff format candidates:** None problematic. The per-term reconcile table (ms-1-5) and
  the AVL-disposition block (ms-1-2, ms-1-3) both parsed cleanly for this review — they are
  formats worth *preserving*, not revising.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/generator/general.md` § "Verifying framework specifics" (or a new
  adjacent `### Mode-B: self-contained astro/config/test brief` subsection under it)
- **Change**: Promote the recurring "empty `context[]` + annotated runtime-read list, mirror
  the sibling skeleton, verify version-critical identifiers against installed source" shape
  into a named, referenceable worked-example subsection, so future astro/config/test tasks
  cite it rather than each task-creation re-deriving the same five customisations in its
  manifest.
- **Evidence**: ms-1-1, ms-1-2, ms-1-3, ms-1-4, ms-1-5 all recorded near-identical
  "general.md adapted as a Mode-B brief with empty context[] + runtime-read list" customisations
  (see Manifest Summary). The docs-site Phase 1 review flagged the same shape.
- **Rationale**: Five identical customisations in one phase is exactly the "needed customisation
  in 2+ tasks → candidate for template modification" trigger; naming the pattern removes the
  per-task re-derivation overhead and standardises the runtime-read-list discipline that made
  this phase land clean.

**Recommendation 2** (priority: low)
- **Template**: `templates/evaluator/prompt.md` § "Isolated Sub-Package Phase Profile"
  (validation-surface note)
- **Change**: Add a one-line note that when a phase's test files are authored by a *later*
  task in the same phase, predecessor tasks must classify the empty/red Vitest suite as
  `not-yet-authored` (neither a regression nor an in-scope fix).
- **Evidence**: ms-1-2, ms-1-3, ms-1-4 each independently reasoned to this classification in
  their sessions (three tasks).
- **Rationale**: Codifies a correct judgment three generators reached independently, saving the
  reclassification prose each time and pre-empting any future generator mistaking the empty
  suite for a `test-failures-never-out-of-scope` violation.

---

## Phase 1-Specific Analyses

### Appendix A — Self-Containment & Token-Internalization Audit

Independently re-run this review (not trusting the task evaluators' recorded passes):

- **Escape-import sweep.** `rg -n '\.\./\.\./\.\.|monorepo|src/styles/tokens' marketing-site/src
  marketing-site/astro.config.mjs` and `rg -n "from ['\"]\.\./" marketing-site/src` →
  `SWEEP exit=0` with the only hits being (a) prose *comments* in `global.css` documenting the
  deliberately-avoided cross-tree import, and (b) `index.astro`'s intra-tree
  `import ... from '../layouts/BaseLayout.astro'`. **Zero real escapes.** Pass condition met.
- **Token byte-diff.** `diff marketing-site/src/styles/tokens.generated.css
  src/styles/tokens.generated.css` → zero output, `TOKENS-IDENTICAL exit=0`. The internalized
  copy is byte-faithful; no local edit to the generated artefact.
- **`determinism.css` + static-subset fence + scoping absence.** No `determinism.css` file
  exists in the tree (`find` returns nothing); the only `determinism` / `.sek-editor` /
  `.sek-admin` string hits are the explanatory comments in `global.css` naming what was
  deliberately *not* carried over. Confirmed absent.
- **Standalone build.** `cd marketing-site && npm run build` → exit 0 (1 page built, 3
  self-hosted `.woff2` emitted); `type-check` and `test` also exit 0. (Note: the commands.json
  token `marketing-build` = `cd marketing-site && npm run build`; running the bare token name
  as an npm script fails — the alias must be expanded.)

**Verdict: MET** for the "builds standalone with no reference outside its own tree"
acceptance criterion.

### Appendix B — Fonts Self-Hosting Audit (A2)

Independently re-run against the built `dist/`:

- **Google Fonts negative sweep.** `rg -l 'fonts.googleapis.com|fonts.gstatic.com' dist/` →
  `GOOGLE-SWEEP exit=1` (zero matches). Pass condition met.
- **Positive self-hosting confirmation.** `find dist -name '*.woff2'` → three files under
  `dist/_astro/fonts/`; `dist/index.html` carries one `@font-face` block and two
  `<link rel="preload" ... type="font/woff2" crossorigin>` tags, both pointing at
  `/_astro/fonts/*.woff2` (self origin), scoped to `normal` style only (hero above-the-fold,
  italic correctly not preloaded). So "zero Google hits" is not a false pass from zero fonts
  being emitted — faces are genuinely self-hosted.
- **Path taken.** The **Astro Fonts API path** (`fontProviders.fontsource()`) was used; the
  `@fontsource-variable/*` fallback was **not** needed, so no pre-approved-deviation record is
  owed. The variable-range `weights: ['400 700']` form was verified by the generator against
  installed `unifont` source (one variable woff2 per style covering the axis).

**Verdict: MET** for the "fonts self-hosted, no Google request" acceptance criterion.
**A2 disposition: correctly flipped to `Confirmed` in `spec.md` within this phase** (ms-1-3),
with substantive Validation Method and Outcome cells — matches the terminal-state requirement.

### Appendix C — AVL Terminal-State & Coordination-Note Checkpoint

- **A2** (Fonts API): `Confirmed`, Validated When = Phase 1 (ms-1-3), substantive cells.
  Terminal flip landed within the validating phase. Correct.
- **A3** (widened gate does not over-trigger): `Pending` with substantive partial-evidence
  cells — the gate is proven structurally sound and non-vacuous (mutation self-test), but the
  over-trigger assessment legitimately requires Phase 3+ content volume and the Phase 4
  editorial pass. This is an *acceptable partial-evidence disposition*, not the "evidence
  landed but cells empty" Medium case — the cells are populated and the deferral is honest.
  Not a finding. (See M1 for a distinct, related concern: the gate's *scan-root coverage* of
  Phase 2-3 component prose.)
- **A4** (copy-by-copy token internalization): `Pending` with substantive cells — byte-identical
  copy confirmed this phase, but "right vs a sync step" is inherently a longitudinal judgment
  that plays out across maintenance/extraction (Phase 8). Acceptable partial-evidence
  disposition; cells populated. Not a finding.
- **Coordination-note sweep.** `rg -n 'COORDINATION-NOTE \(open\)'` over the spec's `progress/`
  and `tasks/` → `COORD exit=1` (zero open notes); session-004 explicitly records "No
  coordination notes." Nothing to disposition.

---

## Recommendation: APPROVE

Phase 1 delivers exactly the self-contained, deployable skeleton the spec's Phase-1 review
trigger exists to reality-test, and every load-bearing contract was independently
re-verified in this review and holds: self-containment (zero cross-tree escapes,
byte-identical tokens, determinism/scoping absent), fonts self-hosted via the Fonts API with
zero Google requests, a single external-URL surface, and a complete, non-vacuous,
glyph-clean brand gate reconciled against the full `voice.yaml` banned set. `build`,
`type-check`, and `test` are green at HEAD. The AVL rows the phase was scoped to advance are
correctly dispositioned (A2 terminal-Confirmed; A3/A4 acceptable partial-evidence Pending).

No Critical or High findings. The single Medium (M1) is forward-looking — it has zero impact
on Phase 1 code (there are no components yet) and needs to be addressed at **Phase 2 task
authoring** (ms-2-1: widen the gate's scan roots to include `src/components`, or adopt an
explicit "all brand prose flows through pages" constraint), not before this phase merges.
The Low (L1) is cosmetic. On the template's own standard — "changes are sound, minor issues
can be addressed later" — this is an APPROVE, with M1 recorded as a required forward action
for Phase 2 and Recommendations 1-2 offered for template evolution.
