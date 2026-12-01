# Phase 1 Review — Free-tier enablement (`lpl-1-1`)

**Spec**: `live-preview-lifecycle`
**Phase**: 1 (Free-tier enablement)
**Task under review**: `lpl-1-1` — flip `features.live-preview` in `build-profiles/free.yaml`, flip the
free-profile manifest assertion in `vite-plugins/feature-flags.test.ts`, add a Yoast debounce-rider
test to `src/integrations/yoast/index.test.ts`.
**Commit reviewed**: `2bc2166d` (`[lpl-1-1]: feat - enable live preview in free tier with Yoast debounce rider`)
**Reviewer model**: opus · **Date**: 2026-07-16

## Summary

Phase 1 is a single, two-line-tiny config flip whose blast radius is real: flipping
`live-preview: true` un-tree-shakes `App.tsx`'s preview branches into the compiled free bundle, making
the preview surface user-reachable in the free tier — the surface every subsequent phase (server anchor
inversion, client rewrite, road test) builds on. The change landed exactly as specified: the YAML value
plus two test files, no scope creep. The full validation gate is green across all seven commands. The
free bundle's un-tree-shaking is verified by content marker, not by file count. The new Yoast rider test
genuinely exercises the 500 ms branch through a fresh module instance and asserts in the 500–1000 ms
discrimination window — it is not the vacuous static-import test the prompt warned against. All nine
Assumption Validation Log rows correctly remain `Pending` (no AVL row is scoped to Phase 1). Security and
performance dimensions are near-vacuous for a compile-time flag flip and are noted as such rather than
skipped. The only findings are evaluator/brief evidence-hygiene items (Low), deferrable past the phase
boundary. Recommendation: **APPROVE**.

## Changes Overview

| File | Change | Assessment |
|---|---|---|
| `build-profiles/free.yaml` | `features.live-preview: false` → `true` (line 28) | Correct; the only feature entry in the file, exactly the specced flip |
| `vite-plugins/feature-flags.test.ts` | free-profile manifest assertion `.toBe(false)` → `.toBe(true)` (line 272) | Correct positive-direction inversion; premium assertion (line 213) untouched |
| `src/integrations/yoast/index.test.ts` | +92 lines: new `describe('debounce rider — live preview enabled')` with one behavioural test | Genuinely exercises the 500 ms branch; not vacuous (see Appendix) |
| *(bookkeeping)* progress/index.yaml, session-001.md, tasks/index.yaml, lpl-1-1 handoffs + screenshots | task-tracking artefacts | Expected; not product surface |

Zero diff in `vite-plugins/feature-flags.d.ts`, `vite.config.ts`, `src/App.tsx`,
`src/integrations/yoast/index.ts` — confirmed by `git diff 2bc2166d~1 2bc2166d --stat` on those four
paths (empty). No new consumer of the inert runtime `feature-flags.json` manifest
(`rg "flags.features" src/ vite-plugins/` → zero call sites).

## Validation Results

All commands run at HEAD (`2bc2166d`) by this review, exit codes captured via redirected logfile +
`echo exit=$?` (no `| tail` pipe masking the code).

| Check | Command | Exit | Result |
|---|---|---|---|
| type-check | `npm run type-check` | 0 | Clean (`tsc -b --noEmit`, no output) |
| lint | `npm run lint` | 0 | Clean (`eslint .`, no output) |
| test | `npm run test -- --run` | 0 | 131 test files passed, 2054 tests passed |
| build:free | `npm run build:free` | 0 | Clean; `main-eMFv_olq.js` (726 K) + `preview-DJRh5ExS.js` (6.1 K) emitted |
| build:premium | `npm run build:premium` | 0 | Clean, no anomalies |
| php-test | `make test` | 0 | OK (261 tests, 1369 assertions); only pre-existing WP-core `strpos`/`str_replace` null-deprecation notices, no failures |
| lint-config | `npm run lint:config` | 0 | 11 block YAMLs + 3 post-type YAMLs, all passed |

Green gate. No red anywhere — no `test-failures-never-out-of-scope` exposure.

## What's Good

- **Surgical minimality.** Exactly the specced three-file surface, zero creep into the declaration/define
  layer or the runtime-manifest consumer surface. The generator matched both inlined `old_string` shapes
  on the first attempt with no drift (`process-reflection-generator.md`: zero tool friction).
- **The un-tree-shaking is verified by content, not by hand-waving.** The `sek-editor--preview-active`
  marker — which lives only inside `App.tsx`'s `__FEATURE_LIVE_PREVIEW__ && previewEnabled` two-column
  branch — now appears in the free main chunk (`rg -c` → `1`). This is the binary discriminator that the
  flip actually reached the define layer.
- **The rider test is honest.** It stubs the flag `true`, `vi.resetModules()`, dynamically imports a
  fresh `./index`, drives the debounce through that fresh instance, and asserts fetch-count in the
  500–1000 ms window (not-fired at 400 ms, fired-once at 900 ms). A regression of `DEBOUNCE_WINDOW_MS`
  back to a static 1000 ms would fail this test — it is a genuine guard, not a passing-vacuously artefact.
- **AVL discipline.** No AVL row advanced; the commit never touched `spec.md`. All nine rows read
  `Pending`, which is exactly correct for a phase with no phase-scoped assumption.
- **The Yoast rider survived as accepted behaviour.** The 500 ms tightening remains coupled to the flag
  (`__FEATURE_LIVE_PREVIEW__ ? 500 : 1000` at `index.ts:77`); nobody "fixed" it back or decoupled it or
  added a config knob (FR1 accepts it as-is).

## Section 1 — Code Findings

No Critical, High, or Medium findings. The shipped product surface (the three edits) is clean, complete,
and minimal. The two Low findings below are both evaluator/brief evidence-hygiene items — they do not
implicate the diff and do not affect the surface Phase 2 builds on.

**Security / performance note (per prompt, stated not skipped):** near-vacuous for this change. A
compile-time boolean flip introduces no new input handling, no new network/DOM surface authored here, no
new dependency, and no runtime cost path — the preview pipeline it exposes was already fully present and
active in the free build (only the editor-side panel was gated). There is nothing to assess on either
dimension beyond the un-tree-shaking already covered.

### Low

**L1 — Two distinct browser checkpoints cite one byte-identical screenshot.**
`evaluator-result-1.md` records `checkpoint-01-two-column-layout.png` and
`checkpoint-02-preview-iframe.png` as evidence for two different claims (the two-column layout, and the
iframe loading real content), but the two files are byte-identical (`md5sum` match;
`cmp -s` → identical). Substantively the evidence is still adequate: the single frame genuinely shows
both — the left SEK editor column (Page Layout / Content / Settings / "Add a section") and the right-hand
preview panel rendering real content ("SEK Free" site header + "Sample Page" title), not a blank or error
state — and the iframe-load claim is independently corroborated by the evaluator's network-log capture
(`POST /sek-preview/2/full`) plus a `contentDocument` `readyState: complete` / 118 KB body check. So this
is an evidence-*hygiene* nit, not an evidence *gap*: two checkpoints should have been two distinct
captures (e.g., pre-load vs post-load), not one screenshot referenced twice. No re-work required for
Phase 1; worth tightening for the heavier browser gates in Phases 2–4.

**L2 — Brief/research cited `main.yaml:1` as a `main` post-type entry; `main` is a config-registry
fallback key, not a registered post-type slug.**
The task brief and `free-tier-surface.md` direct the browser smoke to `post_type=main`, citing
`site/web/app/themes/sage/config/post-types/main.yaml:1` (`preview: true`). Both sites return WordPress's
"Invalid post type." for `post_type=main` — `main` is never registered. Per `ConfigLoader.php:80-93`
(read by the evaluator), `main.yaml` is the *fallback* config applied to any post type lacking its own
file; with no `page.yaml`, the built-in `page` type inherits `main.yaml`'s `preview: true`. The evaluator
correctly diagnosed this (background research + `wp post-type list` in both containers + reading
`ConfigLoader.php`) and pivoted to `post_type=page` / "Sample Page" (post 2), which exercises the *same*
preview-config surface the brief intended — so the acceptance criterion ("free build renders the preview
panel for a post type with `preview: true`") is genuinely met. This is a brief/research inaccuracy, not a
code defect, and it partially recurred the exact failure mode `config-enablement` exists to prevent (a
diagnostic detour burned on a config-identity discrepancy). Routed to Section 2 as a lesson refinement.

## Section 2 — Lesson Recommendations

### Prescribed vs Applied Analysis

`lpl-1-1` prescribed one lesson: **`config-enablement`** (weight 1, `process`). Its discipline: task
briefs must inline the exact enablement config so no browser cycle is burned rediscovering enablement
state. The brief applied it in the intended *informational* form — it pre-stated the `main.yaml`
`preview: true` fact plus the inert-runtime-manifest fact, so the generator spent no cycle discovering
enablement state (`generator-result-1.md`, `session-001.md`: only the named runtime files were read, all
confirming the brief verbatim; the flag was already correctly present). On the generator side the lesson
held cleanly.

On the *evaluator* side it partially misfired for a reason the lesson does not yet cover: the inlined
coordinate (`main.yaml:1`) was the right *file* but the wrong *runtime handle*. `main.yaml` is a
`ConfigLoader` fallback key, not a browsable post-type slug, so the "cite the exact config so no browser
cycle is burned" promise broke at the point where the browser step needs a *reachable* target
(`post_type=main` 404s). A diagnostic detour was burned — precisely the cost `config-enablement` was
authored to eliminate — even though the underlying enablement *state* was correct. This is the lesson's
first application in this spec, and it surfaces a sharpenable edge: enablement *state* being correct is
necessary but not sufficient; the cited coordinate must also resolve to the handle the verification step
actually drives.

No other lesson was prescribed, and none was silently applicable-but-omitted. The rider test's
fresh-module-instance mechanic is already covered by the in-file precedent (the file's
`bootstrap feature-detect early exit` block) and the `react-component.md` non-JSX guidance; it does not
warrant a new lesson at one instance.

### Suggested Actions

- **Refine `config-enablement` (weight unchanged at 1).** Add a clause to its summary/detail:
  *"verify the cited enablement coordinate resolves to the actual runtime handle the verification step
  will drive (a registered post-type slug, an existing post id, a reachable URL) — not merely an internal
  config-registry key or a config file that a fallback applies indirectly."* Evidence: `lpl-1-1`
  `evaluator-result-1.md` `tool_friction` #1 (the `post_type=main` 404 detour) + `ConfigLoader.php:80-93`.
  Keep weight at 1 (still emerging; this is a refinement of the existing failure mode, not a new lesson).
  This same coordinate recurs in later phases' road-test briefs (`main` post-type is referenced in the
  Phase 4 plan), so the refinement has forward leverage.
- **No new lessons recommended**, and no deprecations or merges. The one substantive refinement above is
  the whole of this section's non-null result.

## Section 3 — Template Catalogue Recommendations

### Task Design Assessment

The `task-creation-result.md` intent — a `config-file-edit.md` structural backbone plus an
in-file-precedent approach for the one non-config deliverable (the rider test) — fit the execution
cleanly. The generator hit zero friction: both literal-shape edits matched on the first attempt, and the
named concern one (the fake-timer + `vi.resetModules()` + dynamic-import combination that "does not occur
elsewhere in this file") did *not* bite — the prompt's mitigation (pointing at the in-file worked example
plus the explicit "drain the bootstrap's initial fetch" instruction) was sufficient
(`process-reflection-generator.md`: "no interaction bug between the two mechanisms despite the brief
flagging that combination as untested"). The full-gate validation set — a documented deviation from
config-file-edit's usual `[type-check, lint]` subset — was the right call: the un-tree-shaking makes both
builds and the full Vitest suite load-bearing, and the marker check proved the deviation earned its cost.
The single friction cluster was evaluator-side and brief-sourced (L2 above), not a template mismatch.

### Manifest Summary

Provenance from `tasks/lpl-1-1/manifest.yaml`:

| Slot | Template | Customisation |
|---|---|---|
| base | `templates/base/standard-pipeline.yaml` | Standard generator → evaluator → documentation |
| generator | `templates/generator/config-file-edit.md` | Combined with `react-component.md`'s non-JSX Vitest-mocking discipline (import-time const eval, `vi.resetModules()` + dynamic import, stub restoration) for the rider test; full template not pulled in (hooks/JSX patterns would be noise) |
| evaluator | `templates/evaluator/prompt.md` | Full mechanical suite + free-site agent-browser smoke; Playwright-Dispatch Variant omitted (no e2e in scope); bundle-freshness check included (browser executes the compiled free bundle this task changes) |
| documentation | `templates/documentation/standard.md` | Standard session-record + index updates |
| validations | *(array)* | `[type-check, lint, test, build:free, build:premium, php-test, lint-config, browser]` — documented deviation from `config-file-edit`'s `[type-check, lint]` norm, justified by the un-tree-shaking |

### Pattern Observations

Single-task phase — the sample is N=1, so any pattern claim is directional at best. What the one sample
shows: the `config-file-edit` + in-file-precedent composition is a good fit for a "flip a flag plus prove
its rider behaviour" task, and the full-gate deviation is well-motivated whenever a compile-time flag
un-tree-shakes code (the marker-verification step is what converts the deviation from ceremony into
signal). No cross-task trend is assertable until Phase 2+ produces siblings.

### Specific Recommendations

- **Template**: `templates/evaluator/prompt.md` (browser-smoke section). **Proposed change**: add a
  pre-authoring reminder that a browser-smoke step must name a *resolvable* target handle — verify the
  post-type slug is registered (`wp post-type list`) or the post id exists before authoring the smoke
  step, and pre-state the fallback (config-registry fallback keys are not browsable slugs).
  **Evidence**: `lpl-1-1` `evaluator-result-1.md` `tool_friction` #1 (`post_type=main` 404). **Priority**:
  low — the evaluator already self-corrected and filed the same suggestion; this only pre-empts the detour.
- **Template**: `templates/evaluator/prompt.md` (iframe-verification idiom). **Proposed change**: note that
  a `src`-attribute check does not fit a `document.open/write/close`-into-`contentDocument` preview host
  (`PreviewPanel.tsx:75-109`); prefer a network-log `POST /sek-preview/{id}/full` capture + a
  `contentDocument` readyState/body assertion. **Evidence**: `evaluator-result-1.md` `tool_friction` #2.
  **Priority**: low.
- No catalogue *additions* recommended; the composition-diagram entries for `config-file-edit.md` and the
  `react-component.md` non-JSX selection guidance already describe this exact combination correctly.

## Phase 1-Specific Analyses

Phase-scoped verifications layered on top of the spine (per the review prompt's Phase 1 Focus), rendered
here as an appendix rather than as top-level peers of the three sections.

- **Flag-flip completeness and minimality — PASS.** Exactly the YAML value + two test files. Zero diff in
  `feature-flags.d.ts`, `vite.config.ts`, `App.tsx`, `src/integrations/yoast/index.ts` (both
  `__FEATURE_LIVE_PREVIEW__` touchpoints and the rider const pre-existed and were already correct). No new
  `flags.features` consumer added (the runtime manifest stays inert by design). `git status` surface is
  the three files plus expected bookkeeping. No creep.
- **Free-bundle un-tree-shaking verification — PASS.** After a fresh `npm run build:free`,
  `rg -c 'sek-editor--preview-active' site/web/app/plugins/section-editor-kit/dist/assets/main-*.js` → `1`.
  That class lives only inside `App.tsx`'s guarded two-column layout and was verified absent from the
  pre-flip free bundle, so its presence proves the editor-side preview surface un-tree-shook into the free
  main chunk (`main-eMFv_olq.js`). Anchored on the content marker, not the stale "~3 JS files" count, and
  not on the non-discriminating `sek-preview` string. The free build itself is clean (exit 0).
- **Test-inversion quality — PASS.** Free-profile assertion flipped positive-direction to `.toBe(true)`;
  premium assertion untouched; the old `.toBe(false)` form is gone from the live-preview line (the
  remaining `.toBe(false)` hits in the file are all unrelated group/field manifest assertions). The rider
  test drives the *fresh* module instance (`mod.attachDebouncedSubscriber()`), drains the bootstrap fetch,
  then discriminates in the 500–1000 ms window (not-fired at 400 ms elapsed; fired-once at 900 ms elapsed).
  It fails if the stub does not take effect or if the window regresses to a static 1000 ms — genuinely
  non-vacuous. Not the static-import failure mode the prompt named as a High risk.
- **Browser-smoke evidence audit — PASS (with L1 hygiene nit).** The evaluator demonstrated the two-column
  layout and the `/sek-preview/2/full` iframe load with real rendered content on
  `free.sek.dev.tom-hopkins.com`, via a screenshot showing both columns plus a network-log POST capture and
  a `contentDocument` readyState/title/body assertion — well beyond "the editor merely mounted." Two caveats
  (both already reasoned in the handoff): the target was `page` (inheriting `main.yaml`'s `preview: true`
  via config fallback) rather than a literal `main` entry (L2), and the two checkpoint screenshots are one
  byte-identical file (L1). Neither undermines the acceptance criterion, which is met.
- **Premature-AVL-edit check (inverted) — PASS.** All nine AVL rows (A1–A9) still read `Pending` in the
  current `spec.md`; the Phase 1 commit never touched `spec.md`. No premature advancement — correct, since
  no AVL row is scoped to Phase 1 (all validate in Phases 2–4).
- **Yoast rider disposition — PASS.** The 500 ms tightening survived as accepted FR1 behaviour: still
  `__FEATURE_LIVE_PREVIEW__ ? 500 : 1000` at `index.ts:77`, still coupled to the flag, no config knob added,
  and now covered by a behavioural test rather than "fixed" back.

## Recommendation: APPROVE

The change is sound, complete, and minimal; every validation gate is green; the un-tree-shaking is proven
by content marker; the new rider test genuinely guards the 500 ms branch; the AVL is untouched and
correct. The two Low findings (L1 duplicate-screenshot evidence hygiene; L2 brief/research
post-type-slug inaccuracy) are evaluator/brief items, not code or surface defects — they are safely
deferrable past this phase boundary, and both already have self-filed evaluator suggestions plus the
Section 2 `config-enablement` refinement that addresses L2's root cause. Nothing here blocks Phase 2 from
building on the now-user-reachable free-tier preview surface.

No task is marked `failed`.
