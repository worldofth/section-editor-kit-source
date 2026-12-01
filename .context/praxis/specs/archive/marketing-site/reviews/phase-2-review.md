# Code Review: marketing-site - Phase 2: Component lift + hardening

## Summary

Phase 2 translates the playground's design source into a hardened, self-contained production
component library inside `marketing-site/src`. Five tasks delivered: ms-2-1 (the 5 elements +
a self-contained regenerable icon sprite), ms-2-2 (8 simple sections + the site-wide
vertical-rhythm layer folded into `global.css`), ms-2-3 (lift + hardening of `SiteHeader` —
accessible mobile nav + server-rendered `aria-current` active-route, zero JS), ms-2-4 (the
shared accessible native-`<dialog>` `Lightbox`, from scratch), and ms-2-5 (7 signature/media
sections + `astro:assets` screenshot conversion + Lightbox wiring + per-component motion).

The spec's own review trigger sits after Phase 3 (not here), so this review's job is to
validate the load-bearing hardening + self-containment invariants before they compound
through page assembly. Every one of them was independently re-verified and holds: the three
hardening deliverables are real and accessible (native `<dialog>.showModal()`; keyboard-
operable reduced-motion-gated mobile nav with visible focus; server-rendered `aria-current`
with `/` exact-match); `determinism.css` and the static-subset fence are absent from the tree
(only explanatory comments name what was deliberately not carried); the rhythm block lives
only in `global.css` and was correctly NOT re-added to `SiteHeader`; every playground source
that carried a `prefers-reduced-motion` block carries it in the lift (7/7) plus the new
Lightbox; the three screenshots are `astro:assets` imports with zero residual absolute
`/screenshots/` paths; the icon sprite is a script-emitted marketing-local artefact with no
cross-tree escape; no `client:*` island, no framework, no jQuery anywhere; and every external
URL still resolves through `src/config/urls.ts`. `type-check`, `test` (46/46), and `build`
are green at HEAD.

Notably, Phase 1 review's forward-routed **M1** (widen the brand gate's scan roots to cover
`src/components` before the component lift) was **closed in Phase 2**: `no-emdash.test.ts`
now walks `src/pages`, `src/content`, `src/components`, and `src/layouts`, and the gate
demonstrably fired on the lifted component prose (the `BANNED_TERM_ALLOWLIST` carries real
entries for `ProductShowcase`/`LivePreview`).

One Medium finding (the section-level `<Lightbox />` self-mount is a latent one-per-page
id-collision risk that Phase 3 assembly must resolve) and three Lows are the only findings.
No Critical or High. Both Phase-2 appendix verdicts are **MET**.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| src/components/elements/{ArrowLink,Button,Card,ContentCard,Icon}.astro | new (ms-2-1) | PASS — verbatim lifts, static subset preserved, palette/size-as-data, rationale inlined so tree stands alone |
| scripts/build-icons.mjs + src/icons/manifest.json + public/icons/sprite.svg | new (ms-2-1) | PASS — self-contained svgstore pipeline; ROOT resolves inside marketing-site; 13 symbols ↔ 13 manifest entries |
| src/styles/global.css | +rhythm block (ms-2-2) | PASS — `--sek-section-gap`/`-strip-pad`/`-header-gap` + `.section`/`.background-strip`, sole owner site-wide |
| src/components/sections/{Footer,CtaBand,ConvertBand,ProseBand,ProseCardDark,CardGrid,MechanismGrid,ArticlesTeaser}.astro | new (ms-2-2) | PASS — verbatim lifts; elements imported, not inlined; per-component reduced-motion ported |
| src/components/sections/SiteHeader.astro | new+hardened (ms-2-3) | PASS — server-side `aria-current` (`/` exact-match), keyboard mobile nav, visible focus, reduced-motion gate, no rhythm block, no `client:*` |
| src/components/Lightbox.astro | new from scratch (ms-2-4) | PASS — native `<dialog>.showModal()`, focus-trap/Escape/backdrop/focus-restore, reduced-motion 1ms, `data-lightbox-*` trigger contract |
| src/lib/__checks__/no-emdash.test.ts | +4 allowlist entries (ms-2-5) | PASS — component scan-roots active; allowlist is ms-1-5's design, first real use |
| src/components/sections/{ProductShowcase,LivePreview,StarterKitHero,MechanismSpine,CompareMatrix,ArticleHero,ArticleReadingBody}.astro | new (ms-2-5) | PASS — verbatim lifts; 2 media sections wire the Lightbox contract + `astro:assets` |
| src/assets/screenshots/*.png | new ×3 (ms-2-5) | PASS (1 WARN) — 2 imported via `<Image>`; `editor-live-preview-split-pane.png` unreferenced (see L1) |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `cd marketing-site && npm run type-check` (astro check) — 34 files, 0 errors/0 warnings/0 hints, exit 0 |
| Lint | N/A | No lint gate configured for the isolated marketing-site package (Isolated Sub-Package Profile; not in `validations` arrays) |
| Tests | PASS | `npm run test` — 2 files, 46/46 passing, exit 0 (smoke + em-dash + banned-term over pages/content/components/layouts) |
| Build | PASS | `npm run build` — exit 0; static output complete; sprite passes through to `dist/icons/sprite.svg` |

(The final `build` builds only the placeholder `index.astro`; the 15 sections + 2 media
sections were build-validated during ms-2-3/2-4/2-5 browser road-tests, with `index.astro`
temporarily wired then reverted byte-identical — confirmed via `git diff` empty.)

## What's Good

- **The hardening is genuinely correct, not box-ticked.** `Lightbox.astro` leans on the
  native `<dialog>` for the focus-trap/Escape/`::backdrop`/top-layer it would otherwise have
  to hand-roll (and explicitly cites docs-site's DIY version as the surface it does NOT
  repeat). The backdrop-close relies on the real insight that all chrome must live on an
  inner `.sek-lightbox__frame` so a click reaching the bare `<dialog>` box is unambiguously a
  backdrop click; the single `close` listener covers all three close paths uniformly. This is
  a clean, idiomatic native-platform solution.
- **Cross-task seams landed clean because of runtime-read discipline.** The rhythm-ownership
  handoff (ms-2-2 relocates to `global.css` → ms-2-3 lifts `SiteHeader` without it) and the
  Lightbox trigger contract (ms-2-4 ships `data-lightbox-full`/`data-lightbox-alt` → ms-2-5
  wires exactly those) both match byte-for-byte, because each successor runtime-read its
  predecessor's handoff before drafting rather than trusting the task-prompt paraphrase.
- **Self-containment held.** Zero `../../../` cross-tree escapes across `src` and `scripts`;
  `build-icons.mjs` roots every path at `marketing-site/` via `import.meta.url` and reads only
  its own `manifest.json` + own `node_modules/@tabler/icons`, writing only within the tree.
- **The SiteHeader active-route edge case was reasoned, not hand-waved.** `isCurrentRoute`
  special-cases `/` to an exact match (a prefix check would mark every route active) and
  normalises a trailing slash on the current path so a route defined without one still matches
  its own static-emitted page. The external Docs link (an absolute config URL) can never
  false-match.
- **The Phase-1 M1 forward action was closed here.** The brand gate now scans `src/components`
  and `src/layouts`; the lifted component prose is genuinely gated (the gate fired on real
  `block`/`component`/em-dash hits during the lifts).
- **The ms-1-5 `BANNED_TERM_ALLOWLIST` mechanism proved out.** ms-2-5's four entries (each
  with file/line/term/reason, citing the identical playground `class="block …"` precedent) are
  the first real use of the per-line allowlist the gate was designed to carry — the gate
  distinguished a legitimate Tailwind `block` utility from the banned "content block" term
  exactly as intended.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. Specifically checked and cleared: no `client:*` island anywhere in `src/components`
(every `client:` hit is a code comment asserting its absence); no framework/UI-runtime; no
jQuery (`rg -in 'jquery|\$\('` → zero); no hardcoded external product URL outside
`src/config/urls.ts` (`rg 'https?://' src/components` → zero); the rhythm block is not
re-introduced in `SiteHeader` or any section (`rg 'sek-section-gap|background-strip'
SiteHeader.astro` → zero); `determinism.css` is not imported anywhere.

### Medium (M)

**M1 — Section-level `<Lightbox />` self-mount is a latent one-per-page id-collision + duplicate-listener risk that Phase 3 page assembly must resolve.**
Both media sections mount their own `<Lightbox />` at the end of their template
(`ProductShowcase.astro:32`, `LivePreview.astro:46`). `Lightbox.astro` renders
`<dialog id="sek-lightbox">` and registers a **document-level** delegated click listener in
its co-located `<script>`, and its own header comment states the contract explicitly: "ONE
INSTANCE PER PAGE … Mounting it twice on one page would collide on the id." Today this is safe
only *by convention* — the generator grounded it in the research doc's §8 page-composition
inventory (ProductShowcase → Home, LivePreview → Starter-kit, two different pages) and even
designed its browser spot-check as two separate rounds to avoid the collision. But the
convention is fragile: `Lightbox.astro`'s own header names **three** checkbox-hacks it
replaces — "home hero, ProductShowcase / LivePreview" — so if Phase 3 implements the home-hero
enlarge via the same shared Lightbox on the Home page *alongside* ProductShowcase, the Home
page emits two `<dialog id="sek-lightbox">` (duplicate id → `getElementById` returns only the
first) and registers two document-level click listeners (double-fire). This is not a Phase-2
defect — every current build is single-page and correct — but it is a real architectural seam
that compounds at assembly. **Route as forward guidance to Phase 3 (ms-3-1):** hoist a single
`<Lightbox />` mount to the page or `BaseLayout` level (the sections keep emitting only the
trigger `<button>`s, which the delegated listener already finds), or make "≤1 lightbox-mounting
section per page" an explicit, enforced constraint. The delegated-document-listener design
makes the page-level-single-mount refactor cheap.

### Low (L)

**L1 — `src/assets/screenshots/editor-live-preview-split-pane.png` is committed but unreferenced.**
Copied per ms-2-5's brief ("copy the three PNGs" unconditionally), but only two of the three
are imported (`editor-fullscreen-midedit.png` by ProductShowcase, `editor-live-preview-
midedit.png` by LivePreview). Astro only bundles *imported* assets, so the file is correctly
NOT emitted to `dist/` (verified: `find dist -name '*split-pane*'` empty) — zero build impact.
It is staged ahead of its intended Phase-3 home-hero consumer. Track it: if the home-hero
design changes in Phase 3 and never consumes this asset, it becomes a permanent orphan. Noted
for completeness, not for action this phase.

**L2 — The ms-2-5 residual-path sweep (`rg -n '/screenshots/' src`) cannot self-certify "zero hits" as written.**
The brief's Verify gate names `rg -n '/screenshots/' marketing-site/src` with a "(zero hits)"
expectation, but the mandated `astro:assets` destination directory is literally
`src/assets/screenshots/`, so the two correct relative import specifiers
(`import shot from '../../assets/screenshots/…png'`) match the bare substring and the sweep
returns 2 hits, not 0. The generator reconciled this correctly by hand (and rewrote comment-
prose + a two-line Lightbox.astro comment example to eliminate the *absolute*-path hits), but
the acceptance-as-written is imprecise. A tightened attribute-scoped pattern
(`rg -n "['\"(]/screenshots/" src`, which I ran independently → zero hits) is self-certifying.
Cross-referenced in Section 3.

**L3 — Duplicate unnamed `<nav>` landmarks in SiteHeader (minor a11y).**
`SiteHeader.astro` renders both the desktop nav (`hidden … md:flex`) and the mobile-sheet nav
(`md:hidden`) in the DOM simultaneously, so two `<nav>` regions (and two `aria-current="page"`
for the active route) exist at once. Only one is visible per viewport, but assistive tech
enumerates both, and neither carries a distinct `aria-label`, so they surface as two
same-named navigation landmarks. Common responsive pattern, low impact; the clean fix is
distinct `aria-label`s (e.g. "Primary" / "Mobile"). Forward-check for the Phase-3
assembled-page a11y browser review rather than a blocker here.

### Process Observations

#### Common Friction Points

- **The brand voice-gate (`npm test`) is not named in the lift tasks' Verify sections
  (ms-2-1, ms-2-2, and implicitly 2-4/2-5).** Every generator discovered the gate only by
  running `npm test` as due diligence beyond the literally-prescribed `type-check`/`build`
  gates, and both ms-2-1 and ms-2-2 explicitly flagged that a generator following only the
  prescribed Verify commands would ship a red suite undetected. Now that the gate scans
  `src/components` (Phase-1 M1 closure), this is load-bearing for every lift task. This is the
  single strongest systemic prompt signal of the phase — see Section 3, Recommendation 1.
- **Backgrounded Astro preview server not stopped by `pkill -f "astro preview"` (ms-2-3,
  ms-2-4, ms-2-5 — 3 tasks).** The real process command line is `node …/astro.mjs preview
  --json`, so the substring never matches; all three resolved the real PID via `ps aux` and
  confirmed shutdown by port-probe (curl → connection refused), not `pgrep`. This is already
  captured in project memory (fr-6-1) and reconfirmed 3× here.
- **agent-browser subcommand discovery (ms-2-3, ms-2-4, ms-2-5 — 3 tasks).** `resize`/
  `--viewport`/`viewport` all fail; the correct form is `set viewport <w> <h>`. ms-2-4 also
  hit `mouse click` not existing (compose `mouse down`+`mouse up`). The briefs name
  `set media reduced-motion` but not the viewport form.
- **ripgrep flag traps (ms-2-5).** `rg -E` is `--encoding`, not POSIX extended-regex — aligns
  with CLAUDE.md's own ripgrep notes; cost one discovery cycle.

#### Effective Patterns

- **Runtime-read-before-write was uniform and load-bearing.** ms-2-3 read ms-2-2's handoff to
  confirm exactly where the rhythm block landed (so it would not re-add it); ms-2-5 read
  ms-2-4's handoff for the exact `data-lightbox-*` contract and the one-per-page constraint
  that shaped its two-round spot-check. This is why the two cross-task seams landed clean on
  first pass (`handoff-runtime-read`, weight 5, applied exactly as intended).
- **Live browser probe caught a bug build-success missed (ms-2-3).** The mobile-toggle
  focus-visible ring used `peer-focus-visible:` on a `<label>` nested one level below the
  checkbox's sibling; it compiled and type-checked clean but `getComputedStyle` after a real
  Tab showed `outline: none`. Fixed with `group-has-[#site-nav:focus-visible]:`. Validates the
  decision to re-scope the browser road-test to the Astro preview server.
- **The `astro:assets` local-import size inference and the `BANNED_TERM_ALLOWLIST` mechanism
  both worked first-try** — the screenshot conversion optimised PNG→WebP (386kB→96kB,
  291kB→58kB) with no explicit width/height, and the allowlist turned the failing assertion
  green with no test-file surgery beyond the four data entries.

#### Prompt Improvement Recommendations

- **Name `npm test` (the brand gate) in the Verify section of every lift-and-supersede task
  prompt.** ms-2-1 and ms-2-2 both independently recommended this; it is now load-bearing since
  the gate scans `src/components`. See Section 3 Recommendation 1.
- **Codify the Astro-preview browser idioms** (`set viewport <w> <h>`; stop the server by PID
  via `ps aux` + port-probe, never `pkill -f "astro preview"`) into the browser-road-test
  evaluator variant. See Section 3 Recommendation 2.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

- **ms-2-1 — prescribed `[schema-generation-invariant]`.** Session-007 reported authoring the
  sprite as a script-emitted artefact and running `build:icons` rather than hand-writing the
  sprite. **Code confirms**: `scripts/build-icons.mjs` + `src/icons/manifest.json` (13 entries)
  + `public/icons/sprite.svg` (13 `icon-*` symbols, set-identical to the manifest) + a
  `src/generated/icon-version.js` cache-buster; the sprite is regenerable within-tree. Applied
  and effective.
- **ms-2-4 — `lessons: []` in the index, but session-010 self-reported
  `schema-generation-invariant`** when it added `"close": "x"` to the manifest and re-ran
  `build:icons` (sprite 12 → 13) rather than hand-editing the sprite. **Code confirms** the
  13th symbol and matching manifest entry. Correct application of a non-prescribed lesson; no
  contradiction.
- **ms-2-5 — prescribed `[test-failures-never-out-of-scope, handoff-runtime-read,
  spec-assumption-verification, enumerate-then-reconcile-for-completeness-contracts,
  live-user-reproductions-belong-to-agent-browser-not-playwright]`.** All five are
  demonstrable in code/handoff: the `block` collision + residual-path false-positives were
  fixed in scope (gates green on the final tree); ms-2-4's handoff + `Lightbox.astro` were
  runtime-read for the contract; the allowlist was verified empty before adding entries and
  the seven sources grepped before authoring; a **durable greppable** sweep table + four
  allowlist rows (not just prose) carry the enumerate-then-reconcile disposition; the browser
  road-test used `agent-browser` against `dist/`. Strong, faithful application — the
  enumerate-then-reconcile lesson landed in the artefact the downstream sweep actually scans
  (the allowlist array), satisfying its sharpened form.
- **ms-2-2, ms-2-3 — `lessons: []` prescribed.** Sessions nonetheless applied universal-tier
  lessons (`handoff-runtime-read`, `test-failures-never-out-of-scope`,
  `spec-assumption-verification`); code confirms (ms-2-3 read ms-2-2's handoff to avoid
  re-adding the rhythm block; both landed all gates green). No lesson claimed-but-contradicted,
  none violated.

### Suggested Actions

- **No new lessons recommended.** The phase's recurring hazards are already captured: the
  voice-gate-collision-on-lift hazard is a *task-authoring / template* matter (Section 3), not
  a new lesson — it does not generalise beyond "name the gate where the prose now lives," which
  `acceptance-criteria` (verify the criterion, not the green suite) already covers. The
  `pkill -f "astro preview"` and port-probe discipline is already recorded in project memory
  (fr-6-1) and needs no new lesson.
- **No weight adjustments.** `handoff-runtime-read` (weight 5) and
  `enumerate-then-reconcile-for-completeness-contracts` (weight 3) both applied cleanly and
  load-bearingly this phase, but a single strong phase is not grounds for a bump (both are
  already well-anchored). `schema-generation-invariant` (weight 3) earned its keep again
  (sprite regeneration in two tasks) — hold at 3.
- **No deprecations or merges.** All prescribed/applied lessons remain active and non-
  overlapping.
- **Minor bookkeeping observation (no action):** ms-2-4's `tasks/index.yaml` `lessons` array is
  `[]`, yet the generator applied `schema-generation-invariant` decisively (sprite regen). As
  in Phase 1 (ms-1-3), the lesson was embedded in the prompt prose but not recorded in the
  task's `lessons` array. Not a lesson-quality issue; mild positive evidence the lesson earns
  its keep.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **ms-2-1 (5 elements + sprite).** Prompt effectiveness: high — the Mode-B self-contained
  brief (empty `context[]` + runtime-read list over the live playground/marketing trees) plus
  the self-contained-regenerable-sprite customisation produced faithful verbatim element lifts
  and a script-emitted sprite honouring `schema-generation-invariant` ahead of Phase-8
  extraction. **Validations gap:** the Verify section named only `astro check`/`astro build`,
  not `npm test`; the gate fired only because the generator ran it as due diligence (see Rec 1).
- **ms-2-2 (8 sections + rhythm).** Prompt effectiveness: high — the *pinned* rhythm-ownership
  decision (fold the `is:global` block into `global.css`; ms-2-3 lifts without it) resolved the
  plan's "decided at authoring" ambiguity and the 2-2/2-3 ownership race deterministically,
  and the seam held. Same missing-`npm test`-in-Verify gap.
- **ms-2-3 (SiteHeader hardening).** Prompt effectiveness: high — the hardening brief layered
  cleanly on the lift (keep pure-CSS disclosure; add visible focus + reduced-motion unmask;
  replace the static underline with server-rendered `aria-current`). The evaluator's
  **browser road-test re-scoped to the Astro preview server** (not the WordPress admin the base
  template assumes) was exactly right and caught the `peer-*` focus bug a build-success check
  missed.
- **ms-2-4 (Lightbox from scratch).** Prompt effectiveness: high — correctly used
  `documentation/deviation.md` (from-scratch build with genuine design latitude), pointed at
  docs-site's `lightbox.client.js` as a *structural reference to adapt, not copy*, and the
  same re-scoped browser road-test verified open/focus-trap/Escape/backdrop/focus-restore. One
  budgeted deviation (voice-gate collisions), cleanly recorded.
- **ms-2-5 (7 sections + astro:assets + wiring).** Prompt effectiveness: high — runtime-read of
  ms-2-4's contract was pinned in the customisations, the screenshot conversion + Lightbox
  wiring matched the brief exactly. **Validation imprecision:** the residual-path sweep
  (`rg -n '/screenshots/'`) can't distinguish the absolute public path from the mandated
  `src/assets/screenshots/` import specifier, forcing a hand reconcile (L2, Rec 3).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ms-2-1 | templates/base/standard-pipeline.yaml | 4 | general.md Mode-B self-contained-astro brief; self-contained-regenerable-sprite; evaluator Isolated Sub-Package + parity/sprite-generated checks (no browser); standard.md docs |
| ms-2-2 | templates/base/standard-pipeline.yaml | 4 | general.md Mode-B brief; pinned rhythm-ownership (fold to global.css); evaluator Isolated Sub-Package + rhythm-relocated check (no browser); standard.md docs |
| ms-2-3 | templates/base/standard-pipeline.yaml | 4 | general.md Mode-B brief; hardening-on-lift brief; **evaluator browser road-test RE-SCOPED to Astro preview server**; standard.md docs |
| ms-2-4 | templates/base/standard-pipeline.yaml | 3 | general.md Mode-B brief (from-scratch, docs-site lightbox as structural ref); **evaluator browser road-test RE-SCOPED to Astro preview server**; **documentation/deviation.md** |
| ms-2-5 | templates/base/standard-pipeline.yaml | 4 | general.md Mode-B brief; runtime-read ms-2-4 contract; **evaluator browser spot-check on Astro preview server** + must-be-zero `/screenshots/` sweep; standard.md docs |

### Pattern Observations

- **Customisation candidates:** (a) The **Mode-B self-contained-astro `general.md` brief**
  recurs in all 5 Phase-2 tasks (and all 5 Phase-1 tasks) — 10 tasks total; Phase 1 review's
  Recommendation 1 already proposed naming it as a worked-example subsection. **Reinforced
  here.** (b) The **browser road-test re-scoped to the Astro preview server (not WP admin)**
  recurs across ms-2-3, ms-2-4, ms-2-5 (3 tasks) — each re-derived the same evaluator
  adaptation. Strong named-variant candidate (Rec 2).
- **Context removal candidates:** None — all tasks ran empty `context[]` by design (Mode-B).
- **Optional step candidates:** None — no pipeline step was skipped.
- **Handoff format candidates:** None problematic. The ms-2-5 sweep table and the AVL-
  disposition blocks parsed cleanly and are worth preserving.

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: `templates/generator/general.md` § "Verify" guidance (the section that lists
  the commands a generator must run before handoff) — and mirror the same line into
  `templates/evaluator/prompt.md` § "Isolated Sub-Package Phase Profile".
- **Change**: For any task that lifts or authors prose-bearing source into a tree covered by a
  brand/style gate, the Verify section must name the project's full gate command (`npm test`)
  alongside `type-check`/`build`, explicitly — not leave it to be rediscovered as due
  diligence.
- **Evidence**: ms-2-1 and ms-2-2 both hit a red `npm test` (6 and 20 gate hits respectively)
  that the prescribed `astro check`/`astro build` gates cannot surface, and both explicitly
  recommended naming the gate in Verify. Now load-bearing since Phase-1 M1's closure made the
  gate scan `src/components`.
- **Rationale**: A generator following only the literal prescribed gates ships a red suite
  undetected until a later full-suite run — the exact `test-failures-never-out-of-scope`
  failure mode the gate exists to prevent.

**Recommendation 2** (priority: medium)
- **Template**: `templates/evaluator/prompt.md` § "Browser road-test" (add a named
  `### Astro static-preview road-test` variant).
- **Change**: Add a variant for isolated Astro static sites that (a) targets `npm run build &&
  npm run preview` of `dist/` rather than the WordPress admin the current browser phase
  assumes, and (b) codifies the CLI idioms the three tasks re-derived: set viewport with
  `agent-browser set viewport <w> <h>`; capture reduced-motion with `set media reduced-motion`
  FIRST; use absolute screenshot output paths; and stop the backgrounded preview server by
  resolving its PID via `ps aux` and confirming via port-probe, never `pkill -f "astro
  preview"` (real cmdline is `astro.mjs preview`).
- **Evidence**: ms-2-3, ms-2-4, ms-2-5 each re-derived the preview-server re-scope; ms-2-3/2-4/
  2-5 each hit the `pkill` substring-mismatch; ms-2-3/2-4/2-5 each hit the viewport-subcommand
  discovery. The human-decision brief for this review explicitly flagged this variant as a
  likely candidate.
- **Rationale**: Three tasks independently re-derived the same adaptation and the same CLI
  frictions — the textbook "customisation in 2+ tasks → template variant" trigger.

**Recommendation 3** (priority: low)
- **Template**: the task-authoring guidance for `astro:assets`-conversion tasks (wherever the
  residual-path sweep command is specified — here, ms-2-5's generated brief).
- **Change**: Scope the residual-absolute-path sweep to an attribute-value match
  (`rg -n "['\"(]/screenshots/" src`) rather than the bare substring `rg -n '/screenshots/'`,
  so it cannot false-positive on the mandated relative import specifier into
  `src/assets/screenshots/`.
- **Evidence**: ms-2-5's "(zero hits)" Verify gate returned 2 benign hits and required a manual
  reconcile (L2).
- **Rationale**: Makes the acceptance gate self-certifying and removes per-task hand-reconcile
  overhead.

---

## Phase 2-Specific Analyses

### Appendix A — Accessibility & Hardening Audit

Independently re-run (not trusting the task evaluators' recorded passes):

- **Lightbox** (`src/components/Lightbox.astro`): uses native `<dialog id="sek-lightbox">`
  opened via `.showModal()` (line 187) — confirmed; the focus-trap/Escape/`::backdrop`/top-
  layer are delegated to the native element, not re-implemented. Trigger contract is real
  `<button type="button">` elements carrying `data-lightbox-full`/`data-lightbox-alt`
  (`ProductShowcase.astro:24-27`, `LivePreview.astro:37-39`), each with an explicit
  `aria-label` so the accessible name doesn't depend on nested content. Close restores focus
  via a single `close` listener (`lastTrigger?.focus()`, lines 213-216) covering all three
  close paths. Reduced-motion gates the cross-fade to `1ms` (`@media (prefers-reduced-motion:
  reduce)`, lines 164-169). Evaluator browser evidence exists (ms-2-4 checkpoints 01-07:
  open/focus-trap/Escape/backdrop/close/reduced-motion; ms-2-5 re-verified open→focus-in-
  dialog→Escape→focus-restore for both media sections). Live evidence is adequate; no re-run
  needed.
- **SiteHeader** (`src/components/sections/SiteHeader.astro`): `rg 'sek-section-gap|
  background-strip'` → **zero** (no re-introduced rhythm block); `rg 'client:'` → only a
  comment asserting its absence (**zero directives**). `aria-current` is computed server-side
  from `Astro.url.pathname` (line 103) via `isCurrentRoute`, with `/` handled as an exact match
  (line 112). Mobile nav is keyboard-operable (checkbox `tabindex`/`aria-hidden` dropped,
  `aria-label` added, native Space toggles), carries explicit `:focus-visible` treatments on
  every interactive element, and the disclosure transition is reduced-motion-gated
  (`motion-reduce:duration-[1ms]`, line 147). (Minor: duplicate unnamed `<nav>` landmarks —
  see L3.)
- **No framework/island**: `rg 'client:' src/components` across the tree → every hit is a
  comment asserting absence; **zero** real directives. No jQuery (`rg -in 'jquery|\$\('` →
  zero).

**Verdict: MET** — "the lightbox, mobile nav, and active-route work and are accessible; all
motion respects `prefers-reduced-motion`; `determinism.css` is absent."

### Appendix B — Motion & Asset Audit

Independently re-run:

- **Determinism absent**: `rg -n 'determinism' src` → only explanatory comments in
  `global.css` and three section headers naming what was deliberately NOT carried; **no import**.
  No static-subset fence (the `static-subset` hits are all comment prose describing the
  disposable playground source).
- **Per-component reduced-motion — reconciled against sources**: playground component sources
  carrying `prefers-reduced-motion` = {ArticleHero, CardGrid, CompareMatrix, LivePreview,
  MechanismSpine, SiteHeader, StarterKitHero} (7). Marketing components carrying it = those
  **same 7** + `Lightbox` (the new ms-2-4 component, which appropriately adds its own gate).
  **Zero gap.** Sections whose playground source had no motion block (e.g. ProductShowcase,
  Footer, ProseBand) correctly carry none.
- **astro:assets conversion complete**: `rg -n "['\"(]/screenshots/" src` → **zero** absolute
  paths; the only `/screenshots/` substring hits are the two correct relative `astro:assets`
  import specifiers. All three screenshots live under `src/assets/screenshots/`; two are
  imported via `<Image>` (ProductShowcase, LivePreview). Build emits optimised WebP.
- **Icon sprite self-contained + generated**: `public/icons/sprite.svg` exists with **13**
  `icon-*` symbols, set-identical to `src/icons/manifest.json`'s 13 entries. (The task-brief's
  original count was 12; ms-2-4 added `"close"` and re-ran `build:icons` → 13 — a clean,
  reconciled increment, not drift.) The marketing-local regen path exists:
  `scripts/build-icons.mjs` + `src/icons/manifest.json` + `build:icons` npm script, all rooting
  paths inside `marketing-site/` via `import.meta.url`. `rg '\.\./\.\./\.\.' src scripts` →
  **zero** cross-tree escapes. No committed-artifact-only fallback was needed (full generator
  path taken), so no deviation is owed on this count.

**Verdict: MET** — "motion respects `prefers-reduced-motion`; `determinism.css` absent;
screenshots via `astro:assets`; sprite self-contained."

### Appendix C — AVL Terminal-State & Coordination-Note Checkpoint

- **AVL terminal-state**: Phase 2 is NOT the `Validated When` target of any assumption in
  `spec.md`'s AVL (A2/A3/A4 = Phase 1; A1 = Phase 6; A5 = follow-up spec; A6 = spec authoring).
  No row's confirming evidence lands this phase, so no flip was owed. Both ms-2-4 and ms-2-5
  documentation steps audited all six rows and correctly left them unchanged. **No finding.**
- **Coordination-note sweep**: `rg -n 'COORDINATION-NOTE' progress tasks` → the sole hit is
  ms-2-2's *documentation prompt*, which explicitly instructs that the rhythm relocation is an
  intra-phase design decision fully landed (NOT a deferred out-of-scope drift) and must be
  recorded as a plain session note, emitting **no** `(open)` token. No open coordination notes
  exist to disposition. **Nothing to carry forward.** (Consistent with the template's
  state-robust guidance — the register is correctly empty, not frozen-open.)

---

## Recommendation: APPROVE

Phase 2 delivers exactly the hardened, self-contained component library the spec's
architecture depends on, and every load-bearing invariant was independently re-verified and
holds: the three hardening deliverables are real and accessible (native `<dialog>` lightbox;
keyboard-operable reduced-motion-gated mobile nav with visible focus; zero-JS server-rendered
`aria-current` with `/` exact-match); `determinism.css` and the static-subset fence are absent;
the rhythm block lives only in `global.css` and was not re-added to `SiteHeader`; all 7
motion-bearing sources ported their `prefers-reduced-motion` block plus the new Lightbox;
`astro:assets` conversion is complete with zero residual absolute paths; the icon sprite is a
self-contained regenerable artefact with no cross-tree escape; and there is no `client:*`
island, framework, or jQuery anywhere. `type-check`, `test` (46/46), and `build` are green at
HEAD. Both Phase-2 appendix verdicts are **MET**. Phase 1's forward-routed M1 (widen the brand
gate to `src/components`) was closed here and is demonstrably working.

No Critical or High findings. The single Medium (**M1**) is forward-looking — it has zero
impact on any Phase-2 build (every current page is single-Lightbox and correct) and needs to
be addressed at **Phase 3 page assembly** (ms-3-1: hoist a single `<Lightbox />` to page/
BaseLayout level, or enforce ≤1 lightbox-mounting section per page). The three Lows are minor
(an unreferenced staged asset, an imprecise-but-hand-reconciled sweep command, and duplicate
unnamed nav landmarks) and can be addressed at Phase 3 alongside M1. On the template's own
standard — "changes are sound, minor issues can be addressed later" — this is an **APPROVE**,
with M1 + L1 + L3 recorded as forward actions for Phase 3, L2 + Recommendations 1-3 offered for
template evolution, and both hardening/self-containment appendix verdicts MET.
