# Code Review: sek-brand-application - Phase 5: Core Editor Retheme

## Summary

Phase 5 re-materialises the editor onto the brand across four implementation tasks (sba-5-1 through sba-5-4) plus this review. Per Decisions Register item 8 the retheme is re-materialisation, not redesign: colour, type, radius, motion, and the field edge change; layouts, component hierarchy, and interaction patterns do not.

- **sba-5-1 (theme foundation)** rewrote `src/index.css`'s hand-authored HSL `@theme` block into an `@theme inline` block mapping every shadcn slot onto the generated `--sek-*` tokens (cream `--color-background`, green primary, lavender `--color-ring`; shadcn's `secondary` deliberately mapped to a warm neutral by role); imported `tokens.generated.css` for the first time; added the `sek-fonts` Google Fonts enqueue to both AssetLoaders (screen-gated); moved the editor body 13px→15px; landed the radius band on 0/2/4/pill; stripped the dark-mode machinery in full; deleted `src/App.css`. Its slot-mapping table is the cross-task stability contract.
- **sba-5-2 (component remap)** added the lavender selection pair (theme addendum), pill primary + one-primary-per-surface audit (one violation fixed), destructive rest-state discipline, a six-row hardcoded-colour cleanup (3 MUST tokenised, 3 JUDGEMENT dispositioned), and lavender info toasts (iter-2 fixed an ambient-red rest-state delete icon and made the lavender toast reachable).
- **sba-5-3 (motion ladder)** added the ease-var addendum, the global `--default-transition-timing-function` eviction of ease-in-out, tw-animate retunes (accordion→workhorse@250ms), the PreviewPanel curve fix, a reduced-motion 1ms-floor block (loop exemptions via `:not()`), and an arrival stagger on InactiveFieldsPanel + section-list first render (id-keyed lazy-init map, cap 8, `fill-mode-backwards`). dnd-kit untouched.
- **sba-5-4 (field edge)** added `p-6` interior padding to both arenas and a metabox-only `#post-body-content .sek-editor` hairline border + 4px radius via ancestor-selector scoping — CSS-only, zero PHP change, mount contract byte-intact.

All four tasks used agent-browser as the browser-gate (no Playwright specs authored this phase, deliberately, per `live-user-reproductions-belong-to-agent-browser-not-playwright`). The phase is exceptionally clean: every disposition is documented with rationale, every removal sweep is empty, the tier rule holds mechanically, and every browser checkpoint was verified with live `getComputedStyle`/DOM reads (not screenshot-only). This review independently reproduced the removal sweeps, the theme-contract audit, the phase-exit gate set, and an agent-browser visual spot-pass.

## Changes Overview

Phase diff scope `12611670..HEAD` (commits a6dc41cf, 361e55bc, cf03dd82, d606e4a0). 27 source/site files, +502/-151.

| File | Changes | Assessment |
|------|---------|------------|
| src/index.css | +224/-? (full retheme + addenda) | PASS — @theme inline rewrite, dark strip, radius band, motion ladder, field edge; every addendum documented |
| src/App.css | -42 (deleted) | PASS — `git rm`, verified unreferenced |
| both AssetLoader.php | +13/+14 | PASS — `sek-fonts` enqueue inside already-screen-gated `enqueue()`; identical handle dedupes |
| src/components/ui/button.tsx | +32/- | PASS — pill default variant, redundant `rounded-md` size overrides removed (radius-fight fix), destructive rest-state neutralised |
| src/components/ui/sonner.tsx | +20/- | PASS — info(lavender)/error/success classNames with `!` important-modifier to beat sonner's unlayered runtime style |
| src/components/ComponentCard.tsx | +12/- | PASS — Inline badge tokenised, delete-icon rest-state neutral, clipboard toast → info |
| src/components/ComponentList.tsx | +42/- | PASS — arrival stagger (lazy-init id-keyed map, cap 8) |
| src/components/InactiveFieldsPanel.tsx | +43/- | PASS — arrival stagger (same pattern) |
| src/components/ComponentList.test.tsx / InactiveFieldsPanel.test.tsx / ComponentCard.test.tsx | +167/- | PASS — tests in lockstep |
| src/components/ui/{input,slider,select,switch,tabs,checkbox,calendar,textarea,toggle,radio-group}.tsx | small | PASS — dark: strip + selection/thumb tokenisation |
| src/components/fields/{ColorField,GalleryField,TextareaField}.tsx | small | PASS — hardcoded-colour cleanup + dark: strip |
| src/components/{PreviewPanel,ComponentSelectorModal}.tsx | small | PASS — curve fix; one-primary demotion |

Cross-task hygiene independently confirmed: `src/styles/tokens.generated.css` **untouched** this phase (no phase-5 commit touches it); `src/strings/*.ts` **byte-preserved** (incl. `editorStrings.installProCta` Phase 7 guard); no dnd-kit consumer file touched; `src/App.tsx` untouched (`<Toaster />` mount position unmoved); nothing under `src/preview/` touched.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exit 0 |
| Lint | PASS | `npm run lint` exit 0 |
| Vitest | PASS* | Full run reported 1 fail / 2052 pass — the single failure is a **5000ms timeout** in `tests/e2e/shared/triage-summariser.test.ts` (a heavyweight e2e triage test from the `e2e-*` spec, untouched by Phase 5). Re-ran in isolation: **14/14 pass, exit 0**. Load-sensitive flake, not a retheme regression (see L3 + Appendix D) |
| Build free | PASS | `npm run build:free` exit 0 |
| Build premium | PASS | `npm run build:premium` exit 0 |
| lint:config / lint:config:field-types | PASS | both exit 0 |
| check:schema | PASS | exit 0 |
| check:tokens | PASS | exit 0 (tokens.generated.css fresh + untouched) |
| CLI suite | PASS | `cd cli && npm test` exit 0 |

## What's Good

- **The cross-task mapping-table contract held with zero drift.** sba-5-1 pinned a slot-mapping table; sba-5-2 and sba-5-3 extended it via documented ADDENDA appended before the block's closing brace, never restructuring. Every generator's Step 0 predecessor runtime-read re-verified the live `@theme inline` block against the handoff table and found zero drift each time (4/4). The theme-contract audit (Appendix C) reconstructs the full table and confirms it matches `src/index.css` cell-for-cell.
- **Removal completeness is total, not shadowed.** Dark-mode machinery, App.css, the old HSL palette, banned radius derivations, and ease-in-out defaults are all gone — no compatibility shim, no commented-out old values, no dual path. Every removal sweep is empty (Appendix B), reproduced independently.
- **Browser evidence is live-DOM, not screenshot-faith.** Every evaluator corroborated checkpoints with `getComputedStyle`/DOM-ancestor `eval` reads (computed ring `#744d99`, primary `#486455`, cream `rgb(244,240,233)`, reduced-motion `0.001s` floor via CDP emulation, drag reorder keeping id-keyed stagger delays). sba-5-3's reduced-motion check used real CDP emulation (not the sanctioned code-path fallback); sba-5-4 confirmed the Midnight colour-scheme restore. Every degraded check was a *documented* fallback (InactiveFieldsPanel mount stagger fell back to test-lockstep, explicitly noted).
- **The tier rule is mechanically enforced.** No primitive palette token (`--sek-color-<palette>-<tone>`) appears in a Tailwind namespace — confirmed by sweep both by the evaluator and independently here.
- **Judgement calls are dispositioned, not silently taken.** The six-row cleanup table, the one-primary audit (with out-of-scope observations surfaced rather than folded in — `dialog.tsx` overlay, AddComponentButton promotion candidate), and the ColorField bidirectional-contrast retention (row 6) all carry retain-with-rationale reasoning. The `refactors-replace` and `enumerate-then-reconcile` disciplines are visibly live.
- **The one piece of genuinely new runtime logic is correct.** The arrival-stagger guard (`useState` lazy initializer building an id-keyed `Map`, `Math.min(index, 8)` cap, hit→delayed animate-in / miss→no animation) is independently verified in-code: index 0 is handled correctly (`=== undefined` check, not truthiness), reorders preserve original mount-time delay because the map is keyed by id not array position, and the setter is never called so no extra re-render fires. The chosen pattern is stronger than the ref+effect idiom the research file implied and sidesteps the repo's `react-hooks/refs` rule.

---

## Section 1: Code Findings

No Critical, High, or Medium findings. The phase is a CSS-centric retheme plus one small, well-tested stateful React addition; every mechanical and browser gate is green and every judgement call is dispositioned. The three Low findings below are non-blocking and none is a retheme regression.

### Critical (C)
None.

### High (H)
None.

### Medium (M)
None.

### Low (L)

**L1 — Compiled bundle ships dead utility classes generated from `.context/`/`.frameworks/` doc-prose.** `src/index.css`'s `@source not` list excludes `../site`, `../.claude`, `../docker`, `../system-design`, `../archive` but **not** `../.context` or `../.frameworks`. Tailwind v4's content scanner therefore treats the retheme's own research/session markdown as class-candidate sources and emits dead utilities into the shipped CSS. Verified in the freshly-built premium bundle (`section-editor-kit-pro/dist/assets/main-Cy0jtKIb.css`):
```
.sek-editor .ease-in-out { --tw-ease: var(--ease-in-out); }
.sek-editor .animate-\[preview-progress_1s_ease-in-out_infinite\] { animation: 1s ease-in-out infinite preview-progress; }
```
The second is generated verbatim from a literal string in `sek-current-styling-surface.md`. No element applies these classes (dead CSS, no runtime harm), and the sba-5-3 evaluator already noted the `.ease-in-out` case as pre-existing/out-of-scope. But it means doc-prose can inject arbitrary utility classes into the production bundle, and Phase 5 both rewrote `index.css` wholesale and authored the prose that triggers new dead classes, so the two-line fix is squarely phase-appropriate. **Fix:** add `@source not "../.context";` and `@source not "../.frameworks";` to `src/index.css`. Low severity; a follow-up task or the Phase 6 index.css touch is a fine home.

**L2 — A7 partial evidence recorded in a documentation session is not surfaced in spec.md's Assumption Validation Log.** A2 (Confirmed by sba-5-4) and A3 (Refined by sba-5-1) are both correctly reflected in spec.md's AVL. A7 ("Amber resolves by absence in the app") legitimately stays `Pending` (it resolves at Phase 8), but sba-5-2's documentation session explicitly claims "A7 confirms no amber introduced" as accrued Phase-5 evidence, and the phase prompt flags "A7 accrues evidence." The spec.md A7 row is still bare (`Pending | - | Phase 5/6 implementation + Phase 8 review | -`), so a future reader of the contract sees no indication that Phase 5 already looked and found no amber. **Fix:** annotate the A7 row's Current Status/Outcome with the interim finding (e.g., "Pending — Phase 5 retheme introduced no amber; finalises at Phase 8"). spec.md-only edit; Low severity.

**L3 — The e2e triage-summariser test flakes the full Vitest gate under load (5s per-test timeout).** `tests/e2e/shared/triage-summariser.test.ts` (from the `e2e-*` spec, last touched by `e2e-5-review`, untouched by Phase 5) has individual tests that take 3–5s of real wall-clock and a 5000ms per-test timeout. In a full-suite run under concurrent load one test (`header.status is "failed" for the failing fixture`) timed out at 5010ms and reddened the whole gate; it passes 14/14 in isolation. All four Phase-5 evaluators reported the suite green (2049–2053 passing). This is not a retheme regression — the file and everything it exercises were untouched — but it makes the phase-exit Vitest gate fragile. Per `test-failures-never-out-of-scope` it is surfaced rather than passed through silently; because it is environmental and deterministically green in isolation it does **not** gate this approval. **Fix (outside Phase 5's surface):** raise `testTimeout` for the e2e triage tests or move the heavyweight e2e triage suite out of the default `npm run test` project. Low severity.

### Process Observations

#### Common Friction Points

- **Removal-sweep self-match on the generator's own explanatory comments** — reported in three of four tasks. sba-5-1's `tokens.generated.css` import-comment self-matched its own sweep; sba-5-3's `ease-in-out` sweep surfaced 3 hits inside its own eviction-describing comments; sba-5-4's `postbox`/`poststuff` sweep self-matched its own arena-describing comment. Each cost a sweep-reword-resweep cycle. The pattern is now stable enough to pre-empt (see Section 3, Recommendation 3).
- **agent-browser tooling gotchas** — sba-5-4's generator reflection documents four (the `--ignore-https-errors` daemon flag requiring an explicit close-then-reopen; `eval` needing an IIFE not a bare arrow-function statement; `screenshot` not accepting the snapshot-only `-s` scoping flag; zsh glob-expansion on unquoted `?` in WP admin URLs). This reviewer independently hit the first three during Appendix A (the TLS flag close-reopen and the IIFE requirement cost a session restart; `screenshot` with a relative path silently failed to persist). These are repeatable and worth capturing (Section 2 / Section 3).
- **Repo lint rules conflicting with prompt-implied idioms** — sba-5-3's ref-based mounted-guard (modelled by the research file's own snippet) failed the repo-wide `react-hooks/refs` rule with 8 errors; the sonner integration (sba-5-2) required manually reading minified vendor CSS to discover the unlayered-runtime-style cascade-layer trap. Both were resolved correctly in-scope but were discovered only by distrusting the prompt's framing.

#### Effective Patterns

- **Predecessor runtime-read → zero drift, every time (4/4).** Every generator re-read the prior handoffs *and* the live `src/index.css` at Step 0 and confirmed zero drift before appending. This is why the cross-task mapping-table contract held without a single reconciliation.
- **Compiled-dist-CSS inspection to verify `@theme inline` mechanics** rather than trusting the research doc's claim — used effectively in sba-5-1 and sba-5-3 to confirm var() references inlined as predicted.
- **Reading vendor `node_modules` files directly** for exact tw-animate fallback-chain formulas and sonner's runtime-style shape, rather than guessing.
- **First-try builds throughout** — no build-side iteration across any task.

#### Prompt Improvement Recommendations

See Section 3 Recommendations 1–5. The highest-value ones: an `evaluator/agent-browser-visual.md` variant (the recurring 4-task evaluator shape), a documented sweep-self-match note in the removal-sweep instruction, and prompt notes for the `react-hooks/refs` and unlayered-third-party-CSS traps.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

| Task | Prescribed (tasks/index.yaml) | Self-reported applied | Code evidence |
|------|-------------------------------|-----------------------|---------------|
| sba-5-1 | refactors-replace, portal-container-radix, bundle-rebuild-precondition, live-user-reproductions | all four + notes | **Confirmed.** Old @theme/dark/App.css/radius all deleted outright (removal sweeps empty); PortalContainerProvider read-not-touched; both builds rebuilt pre-browser; no Playwright authored. |
| sba-5-2 | portal-container-radix, bundle-rebuild-precondition | + handoff-runtime-read, refactors-replace, test-failures-never-out-of-scope | **Confirmed.** sonner non-portal verified; `!` important-modifier applied for the unlayered-style cascade override; badge/thumb/hex replaced outright; test lockstep updated (rename-and-flip, not weakened). |
| sba-5-3 | handoff-runtime-read, refactors-replace, test-failures-never-out-of-scope, bundle-rebuild-precondition, schema-generation-invariant | all five | **Confirmed.** Predecessor + live-file read, zero drift; ease-in-out replaced outright; `react-hooks/refs` lint fixed in-scope (not suppressed); tokens.generated.css consumed read-only. |
| sba-5-4 | bundle-rebuild-precondition, live-user-reproductions, handoff-runtime-read, test-failures-never-out-of-scope | all four | **Confirmed.** Builds rebuilt before every screenshot; all verification via agent-browser (no Playwright); Step 0 tri-handoff read; CSS-only diff, no test surface to break. |

No discrepancies. No lesson was claimed-but-contradicted, and no non-prescribed lesson was violated. Notably effective this phase: `handoff-runtime-read` (weight 5) is the load-bearing reason the mapping-table contract survived three sibling extensions; `bundle-rebuild-precondition` (weight 5) and `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) ran cleanly across four consecutive browser-gated tasks.

### Suggested Actions

- **No weight changes.** Per the phase prompt's Section 2 lead: `bundle-rebuild-precondition-for-typescript-regressions` (5) and `live-user-reproductions-belong-to-agent-browser-not-playwright` (4) were both applied cleanly across all four tasks. `bundle-rebuild` is already at the weight ceiling; `live-user-reproductions` held with no counter-evidence and no sharpening need surfaced — the applications were textbook, not novel. Leave both as-is.
- **New lesson candidate (recommend, weight 2, category `react`): `first-render-guards-use-usestate-lazy-init-not-ref-reads`.** sba-5-3's ref-based mounted-guard (`useRef(false)` read during render) — the idiom the research file's own snippet modelled — failed the repo-wide `react-hooks/refs` rule (8 errors). The correct repo-compatible pattern is a `useState` lazy initializer computed once with the setter never called (zero extra re-renders, safe to read during render). This is a generalizable, repo-specific React trap the next motion/animation/first-render-guard task will hit. Summary one-liner: "This repo's `react-hooks/refs` rule forbids reading `ref.current` during render — implement first-render-only guards with a `useState` lazy initializer (id-keyed where correctness under reorder matters), not a `useRef`+effect flip."
- **New lesson candidate (recommend, weight 2, category `testing` or `platform`): `agent-browser-session-setup-gotchas`.** The `--ignore-https-errors` daemon flag only takes effect after `agent-browser close` + reopen (a stale daemon silently ignores it); `eval` needs an IIFE `(() => {…})()` not a bare arrow-statement (a bare arrow silently returns `{}`); `screenshot` does not accept the snapshot-only `-s` selector flag and a relative path can silently fail to persist. Both sba-5-4's generator and this reviewer independently lost time to these against the self-signed-cert docker sites. MEMORY already carries several agent-browser patterns; this consolidates the session-setup ones. (If preferred, route to a MEMORY/CLAUDE.md tools-note instead of a formal lesson — see Section 3 Recommendation 4.)

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **sba-5-1** (generator `refactor.md`): prompt effectiveness high — the deletion-list-as-authorisation-contract + pinned/judgement slot-mapping table produced exactly the intended output. The one friction (multi-token `dark:` strips inside single class strings) was mechanical, not a prompt gap. The task-creation review had already added `php-test` to the validations array (the diff touches both AssetLoaders) — a good catch that made the evaluator's PHP-preflight correct.
- **sba-5-2** (generator `react-component.md` + refactor.md graft): effective; the six-row cleanup with MUST/JUDGEMENT semantics and "rules.json is authority over the prompt's pins" produced clean dispositions. iter-1 missed two live-reachability facts (the rest-state delete-icon outside the cva system; the never-invoked info toast) that the agent-browser evaluator caught — exactly the failure mode the browser-gate exists for. The prompt could name the sonner unlayered-runtime-style cascade trap (Recommendation 5).
- **sba-5-3** (generator `react-component.md`): effective; pinning OUTCOMES and routing MECHANISMS to `sek-motion-surfaces.md` worked. The task-creation review had added `lint` to the validations array specifically because the stagger's first-render guard is new stateful logic — vindicated when `react-hooks/refs` fired. The research-file snippet modelling the disallowed ref pattern is the one prompt-side gap (Recommendation 4).
- **sba-5-4** (generator `react-component.md`): effective; front-loading live mount-markup verification and pinning the boundary LAW while leaving the aesthetic to browser iteration produced a minimal CSS-only diff with a full four-principles audit. `php-test` was pre-added because the task *could* touch MetaBox/AdminPages markup (it didn't).

Validations arrays were accurate across all four — each caught what it should, and the phase-review-time additions (`php-test`, `lint`) were correct anticipations.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| sba-5-1 | templates/base/standard-pipeline.yaml | 4 (refactor generator w/ deletion-contract + slot table; evaluator w/ Phase R sweeps + agent-browser Phase 2 + bundle-freshness; deviation doc w/ A2/A3 targets; static context declined) | Evaluator heavily adapted from generic `prompt.md`; no structural spine deviation |
| sba-5-2 | templates/base/standard-pipeline.yaml | 5 (react-component + refactor graft; mandatory Step 0; evaluator Phase R + 9-scenario agent-browser + dual-build precondition; deviation doc; static context declined) | Same evaluator adaptation; iter-2 added |
| sba-5-3 | templates/base/standard-pipeline.yaml | 5 (react-component w/ research-file-as-authority; verified corrections embedded; Step 0; evaluator Phase R motion sweeps + agent-browser + reduced-motion CDP-or-fallback; deviation doc) | Same evaluator adaptation |
| sba-5-4 | templates/base/standard-pipeline.yaml | 4 (react-component w/ live-surface verification front-loaded; evaluator mount-contract sweep + dual-site 6-scenario agent-browser; deviation doc; static context declined) | Same evaluator adaptation |

### Pattern Observations

- **Customisation candidate (the strong one): the evaluator adaptation recurred in all FOUR tasks.** Every task customised the generic `evaluator/prompt.md` into the same shape — scoped mechanical checks + a "Phase R" removal/residue sweep table + an agent-browser Phase 2 with live-DOM checkpoints + a bundle-freshness precondition (rebuild both profiles, verify via `stat` mtime). This is 4/4, well past the catalogue's 3+ recurrence threshold.
- **Customisation candidate: the mapping-table-as-cross-task-contract.** 5-1 authored the base table, 5-2 and 5-3 extended it via documented ADDENDA, and 6-1 is scheduled to consume it next phase — three realised instances plus one scheduled. The base+addenda discipline (extend before the closing brace, never restructure; re-verify against the live file at Step 0) is what made it drift-free.
- **Handoff-format candidate (minor): removal-sweep instruction self-match.** The literal-string sweep pattern self-matched the generator's own explanatory comments in three tasks.
- **Context removal / optional step: none.** Static context was declined deliberately in three tasks (self-contained prompt + annotated runtime-read list); no unused context files, no skipped pipeline steps.

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: `templates/evaluator/agent-browser-visual.md` (new variant)
- **Change**: Capture the recurring evaluator shape as a first-class variant: (1) scoped mechanical checks from the task's `validations` array; (2) a "Phase R" removal/residue sweep table with self-signalling markers; (3) an agent-browser Phase 2 with live-`getComputedStyle`/DOM checkpoints and a screenshot table; (4) a mandatory bundle-freshness precondition (rebuild both profiles, verify newer-than-source via `stat -c "%y %n"`, not `ls -lt`); (5) an explicit documented-fallback rule for any checkpoint that cannot be exercised.
- **Evidence**: sba-5-1/5-2/5-3/5-4 manifests each independently reconstructed this shape from the generic `evaluator/prompt.md`.
- **Rationale**: 4/4 recurrence means every visual task re-derives the same adaptation; a variant removes that per-task authoring cost and prevents drift (e.g., a task forgetting the bundle-freshness precondition — the exact precondition `bundle-rebuild-precondition-for-typescript-regressions` exists to enforce).

**Recommendation 2** (priority: medium)
- **Template**: `templates/generator/refactor.md` (and the react-component graft) — add a "cross-task mapping contract" note; consider a `composition/mapping-table-contract.md` catalogue pattern.
- **Change**: Document the base-table + documented-addenda pattern: the first task pins the table (pinned vs judgement cells), siblings append ADDENDA before the block's closing brace and never restructure, and every consumer re-verifies against the live file at Step 0 (`handoff-runtime-read`).
- **Evidence**: sba-5-1 base + sba-5-2/5-3 addenda + sba-6-1 scheduled consumer — drift-free across three realised extensions.
- **Rationale**: This is a reusable multi-task-contract shape (Phase 6 will reuse it, and future token/theme specs will too); capturing it makes the discipline explicit rather than re-derived.

**Recommendation 3** (priority: low)
- **Template**: `templates/generator/refactor.md` + the evaluator Phase R sweep instruction.
- **Change**: Add a one-line note that literal-string removal sweeps (`rg 'ease-in-out'`, `rg 'postbox'`, `rg 'tokens.generated.css'`) will self-match the generator's own explanatory comments; word comments around the swept literal (as sba-5-1 established) or scope the sweep to selectors/values.
- **Evidence**: sba-5-1, sba-5-3, sba-5-4 each lost a sweep-reword-resweep cycle to this.
- **Rationale**: Cheap, recurring; pre-empting it saves a cycle per visual task.

**Recommendation 4** (priority: medium)
- **Template**: `templates/generator/react-component.md` (motion/stateful-guard guidance) + project CLAUDE.md tools note.
- **Change**: (a) When a prompt or research snippet suggests a "mounted ref"/"has-animated" guard, name the repo's `react-hooks/refs` rule and prescribe the `useState` lazy-initializer alternative. (b) Add the agent-browser session-setup gotchas (Section 2) to the CLAUDE.md tools section, alongside the existing rg/quoting notes — specifically the `--ignore-https-errors` close-reopen requirement against the self-signed docker sites.
- **Evidence**: sba-5-3 (react-hooks/refs, 8 errors); sba-5-4 + this review (agent-browser flags).
- **Rationale**: Both are repo-specific traps that the generic React idiom / agent-browser habits walk straight into.

**Recommendation 5** (priority: low)
- **Template**: `templates/generator/react-component.md` (third-party-component styling guidance).
- **Change**: When styling a third-party component that injects its own runtime `<style>` (sonner, etc.), name the cascade-layer risk: unlayered author styles outrank `@layer`-declared utilities regardless of specificity, so `classNames` Tailwind utilities need the `!` important-modifier to actually apply.
- **Evidence**: sba-5-2 discovered this only by reading minified `node_modules/sonner` CSS by hand.
- **Rationale**: A repeatable trap for any Tailwind-v4 + unlayered-third-party-CSS integration.

---

## Phase 5-Specific Analyses

### Appendix A — Independent Visual Spot-Pass (agent-browser)

Both bundles were rebuilt in this review's gate run (build:free/build:premium exit 0). Docker premium was up (`make isAccessible SITE=premium` → HTTP 200). Drove `sek.dev.tom-hopkins.com` via agent-browser (login per commands.json; `--ignore-https-errors` required a daemon close-reopen against the self-signed Traefik cert — the sba-2-2 host-infra blocker). Evidence is live `getComputedStyle`/DOM reads (stronger than screenshot-only, per the evaluators' own framing).

| # | Checkpoint | Method | Result |
|---|-----------|--------|--------|
| 1 | Cream field inside postbox, WP chrome untouched | `getComputedStyle('.sek-editor')` on post=5 metabox | **PASS** — `background: rgb(244,240,233)` (#F4F0E9); `border: 1px solid rgb(206,197,182)` (#CEC5B6), `border-radius: 4px`, `padding: 24px` (metabox arena, `#post-body-content` ancestor present) |
| 2 | Manrope at 15px, no breakage | computed + `document.fonts.check('15px Manrope')` | **PASS** — `fontFamily: Manrope, sans-serif`, `fontSize: 15px`, Manrope actually loaded (not fallback); font link present with `display=swap` |
| 3 | Green primary; pill; ≤1 primary/surface | `--color-primary` on `.sek-editor`; pill count | **PASS** — primary resolves `#486455`; 4 pill-radius buttons present (rounded-full). No green element at editor rest (primary appears on active toggles/CTA, as designed) |
| 4 | Lavender ring + selection | `--color-ring`/`--color-selection` on `.sek-editor` and on an input | **PASS** — ring `#744d99`, selection `#f0dbff`, both resolve lavender on the input element. (Programmatic `.focus()` shows Tailwind's inert stock `--tw-ring-color`; the `focus-visible:ring-ring` utility paints lavender under real keyboard focus — corroborated by sba-5-1's screenshotted keyboard-focus test) |
| 5 | Accordion/dialog motion | (evaluator CDP-verified) | **PASS (evaluator-verified)** — sba-5-3 read `animationTimingFunction: cubic-bezier(0.3,0.15,0.18,1)` on accordion/dialog/select live; dialog closed to 0 overlays (animationend intact). Not re-driven here; theme values independently confirmed in Appendix C |
| 6 | Section-list first-render stagger | code verification | **PASS** — stagger logic independently read in `ComponentList.tsx`/`InactiveFieldsPanel.tsx`: lazy-init id-keyed map, cap 8, hit→delayed animate-in / miss→none. sba-5-3 evaluator drag-verified id-keying live |
| 7 | Add-component modal on-brand (portal) | `getComputedStyle` on the SEK dialog | **PASS** — modal `background: rgb(244,240,233)` (cream), `border-radius: 4px`; portalled overlay reaches the scope (portal-container holds) |
| 8 | Live preview iframe unbranded | (evaluator-verified) | **PASS (evaluator-verified)** — sba-5-1/5-4 read iframe `body` transparent, no `.sek-editor` inside; `git diff --stat src/preview/` empty this phase |

Free-site addendum: sba-5-4's evaluator independently confirmed the free metabox edge (identical `#CEC5B6`/4px/24px) and `sek-config-edit` page render (flush, full-content-width). Not re-driven here.

**Note:** the `agent-browser screenshot` calls did not persist files in this session (relative-path resolution against the daemon cwd — the session-setup gotcha in Section 2); the live computed-style reads above are the substantive evidence and were captured directly. The evaluators' own screenshots remain in each task's `handoffs/screenshots/`.

### Appendix B — Independent Removal Re-Sweep

Reproduced independently.

| Pattern | Expectation | Exit | Verdict |
|---|---|---|---|
| `rg -n 'dark:' src --glob '*.tsx'` | exit 1 | 1 | PASS |
| `rg -F '@custom-variant' src/index.css` | exit 1 | 1 | PASS |
| `rg -n 'radius-(xl\|2xl\|3xl\|4xl)' src/` | exit 1 | 1 | PASS |
| `rg -n 'hsl\(' src/index.css` | exit 1 | 1 | PASS |
| `ls src/App.css` | exit≠0 | 2 (absent) | PASS |
| `rg -n 'blue-' src --glob '*.tsx'` | exit 1 | 1 | PASS |
| `rg -n 'ease-in-out' src --glob '*.tsx' --glob '*.css'` | exit 1 | 1 | PASS |
| `rg -F '#e5e7eb' src` | exit 1 | 1 | PASS |
| `rg -n 'selection:bg-primary' src --glob '*.tsx'` | exit 1 | 1 | PASS |
| tokens.generated.css imported | present | line 3 | PASS |
| `@theme inline` (and no bare `@theme {`) | inline present, bare absent | line 18 / exit 1 | PASS |
| `--ease-sek` vars | present | 3 hits | PASS |
| `--default-transition-timing-function` override | present | 1 hit | PASS |
| `sek-fonts` handle in both AssetLoaders | present | both | PASS (both inside screen-gated `enqueue()`) |
| `prefers-reduced-motion` block | present | 2 hits (keyframe variant + collapse) | PASS |
| primitive palette token in `@theme inline` (tier rule) | exit 1 | 1 | PASS |

### Appendix C — Theme-Contract Audit

Reconstructed the full slot table from the three handoffs (5-1 base + 5-2 selection addendum + 5-3 motion addendum) and diffed it against the live `@theme inline` block in `src/index.css` (lines 18–124), cell by cell.

- **Every live slot appears in a handoff table with the matching source var, and every handoff cell appears live.** Colour slots (background/foreground/card/popover/primary/secondary/muted/accent/destructive/border/input/ring), the surface-0/1/2 nesting ladder, font-sans/mono, radius/radius-sm/md/lg, the selection pair (5-2), and the ease/animate addenda (5-3) all reconcile exactly.
- **Judgement cells carry documented rationale.** card/popover→surface (flat against cream, depth via border+shadow; white is a banned surface), surface-2 aliased to surface-variant (zero live `-surface-2` usages, no third tier warranted), selection→secondary-container (softer tint), and the JUDGEMENT cleanup rows (gallery scrim, swatch hairline, swatch-icon bidirectional contrast) are each reasoned.
- **Tier rule holds.** No primitive palette token (`--sek-color-green/lavender/amber/red/neutral`) is mapped into a Tailwind namespace (sweep exit 1). Every mapping references a semantic `--sek-color-*`/`--sek-font-*`/`--sek-radius-*`/`--sek-ease-*` slot. Spot-checked the resolved values exist in `tokens.generated.css` (secondary `#744D99`, secondary-container `#F0DBFF`, ease-out-cubic/expo, duration-return/mid, motion-stagger-xs `25ms`).
- **Role coherence.** ring = lavender (`--sek-color-secondary`); shadcn `secondary` = warm neutral (`--sek-color-surface-variant`); destructive = error red (`--sek-color-error`). Internally consistent.
- **Generated file byte-unchanged this phase.** `git log --oneline 12611670..HEAD -- src/styles/tokens.generated.css` returns no commits; `npm run check:tokens` exits 0.

No drift; no undocumented slot; no orphaned handoff cell.

### Appendix D — Phase-Exit Gate Set

Captured via logfile + `$?` discipline.

| Gate | Command | Result | Notes |
|---|---|---|---|
| Type-check | `npm run type-check` | PASS (exit 0) | |
| Lint | `npm run lint` | PASS (exit 0) | |
| Vitest | `npm run test --` | PASS* (see note) | Full run: 1 fail / 2052 pass. Sole failure = 5000ms **timeout** in `tests/e2e/shared/triage-summariser.test.ts` (untouched by Phase 5, from the `e2e-*` spec, per-test cost 3–5s). Isolated re-run: **14/14 pass, exit 0.** Load-sensitive flake, not a retheme regression (L3). Deterministically green. |
| Build free | `npm run build:free` | PASS (exit 0) | |
| Build premium | `npm run build:premium` | PASS (exit 0) | |
| CLI suite | `cd cli && npm test` | PASS (exit 0) | |
| Config lint | `npm run lint:config` / `:field-types` | PASS (both exit 0) | |
| Schema freshness | `npm run check:schema` | PASS (exit 0) | |
| Token freshness | `npm run check:tokens` | PASS (exit 0) | |
| PHPUnit (both suites) | `make test` (Docker preflight) | PASS (evaluator-verified) | sba-5-1 and sba-5-4 evaluators ran both suites green under Docker preflight (free 462 tests/1401 assertions/1 skipped; premium 255/1358). Phase-5 diff touches only 2 AssetLoader.php lines; re-confirmed by sba-5-4's `make test` post-commit. Not re-run here (no PHP change since). |
| Playwright | per-project, fresh builds | Not re-run this pass | No Playwright spec was authored/modified in Phase 5 (deliberate, per `live-user-reproductions-belong-to-agent-browser-not-playwright`); the retheme changed no asserted string/selector/fixture. Playwright last ran green at Phase 2 exit (the rename phase, where it doubles as the env-var/container proof). Flagged for the human gate: a full Playwright run is a reasonable belt-and-braces confirmation but is not gate-blocking for a CSS/theme-only phase that touched no asserted selector. |

Every deterministic gate is green. The single red observation is an environmental flake (deterministically green in isolation) in a test the phase did not touch — surfaced per `test-failures-never-out-of-scope`, not passed through silently, and not attributable to the retheme.

---

## Recommendation: APPROVE

Phase 5 is a disciplined, exhaustively-gated re-materialisation. The theme-contract is drift-free and reconciles cell-for-cell against the three handoff tables; the tier rule is mechanically enforced; every removal is complete (not shadowed); the three-arena and mount contracts are byte-intact (no `src/preview/` change, no PHP change, `.sek-editor`/`__root`/`data-*`/`initSectionEditors()` untouched); dnd-kit, `src/strings/*`, `tokens.generated.css`, and the `<Toaster />` mount are all confirmed untouched; and the one piece of new runtime logic (the arrival-stagger guard) is correct on independent code read. Browser evidence throughout is live-DOM, degraded checks are documented fallbacks, and the assumption log is correctly advanced (A2 Confirmed, A3 Refined). Every phase-exit gate is deterministically green.

The three findings are all Low and none is a retheme regression: L1 (dead utility classes from an incomplete `@source not` list — 2-line fix), L2 (A7 interim evidence not surfaced in spec.md's AVL — 1-row annotation), L3 (a load-sensitive e2e-triage timeout in a file Phase 5 never touched, deterministically green in isolation). None blocks approval; all three are worth a small follow-up (L1/L2 are natural fits for the Phase 6 index.css/spec touch, L3 is outside Phase 5's surface).

Per the standing rule, the orchestrator should present these findings at the human-decision gate and WAIT — do not pre-apply any fix, including the trivial ones.
