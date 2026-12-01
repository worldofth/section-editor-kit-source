# Code Review: live-preview-lifecycle - Phase 2: Server anchor contract

## Summary

Phase 2 inverts the live-preview anchor contract on the server across two tasks. `lpl-2-1`
replaced plugin-owned wrapper `<div data-section-id>` emission with a threaded `$sekAttr` view
variable at all four render entry points, added the `SectionRenderer::isPreviewContext()`
predicate, built a per-id `str_contains` detection mechanism with a legacy-wrapper fallback +
warning channel (JSON `warnings` array for fragments, injected `console.warn` script tags for
full pages), removed the dead `renderEnvelope()`/`include_envelope` code, and rewrote the PHPUnit
suite (including the `TestablePreviewController` stub) to mirror the marker-on-root production
shape. `lpl-2-2` migrated all six Sage section blades plus both e2e fixture blades to
`{!! $sekAttr !!}`, fixed the kitchen-sink double emission by replacing (not augmenting) its
hardcoded anchor, and force-re-ran the four value-asserting Playwright specs sequentially.

The inversion is sound and reality-tested. Every validation gate is green; an independent
agent-browser pass on the premium site confirms anchors sit directly on template roots with no
wrapper divs, the preview updates in place on a field edit, and the live page is byte-clean.
Phase 3 can safely build `preview.ts` against the shipped fragment shapes. This review carries the
spec's named Review Trigger ("reality-test the anchor inversion before the client rewrite builds
on it"); the trigger is satisfied. One Low finding (a lingering historical `include_envelope`
prose comment in out-of-scope client code) is deferrable to Phase 3, which edits that surface.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `includes/PreviewController.php` | ~+181/-70 | PASS — wrapper concat removed; detection+fallback, `warnings` payload, `injectDetectionWarnings`/`collectTopLevelSectionIds`/`looksLikeSectionArray` added; `renderEnvelope`/`include_envelope` deleted |
| `includes/SectionRenderService.php` | +40/-16 | PASS — `renderSection($sekAttr='')` param, `renderSectionInstance` threads `''`, single `callView()` seam |
| `includes/SectionRenderer.php` | +16/-0 | PASS — `isPreviewContext()` static predicate over `$overrides` |
| `partials/sek-section.blade.php` | +12/-5 | PASS — wrapper div removed; `$sekAttr` computed via predicate, `''` forced into global recursion, anchor on error div |
| `tests/PreviewControllerTest.php` | ~+150/-87 | PASS — stub mirrors production; envelope tests removed; detection/fallback/warning + `isPreviewContext` truth-table cases added |
| `tests/SectionRenderServiceTest.php` | +96/-0 | PASS — `$sekAttr` threading tests via `callView()` capture |
| `tests/SectionRendererTest.php` | +50/-0 | PASS — full `isPreviewContext()` truth table |
| 6 theme blades + 2 e2e fixture blades | +8/-8 | PASS — `{!! $sekAttr !!}` on each single root; kitchen-sink double emission fixed |
| `spec.md`, diagrams, indexes, handoffs | bookkeeping | PASS — A4→Confirmed, A2→Refined; diagrams flagged for lpl-5-1 |

## Validation Results

All commands run independently by the reviewer at HEAD (`431a4546`); exit codes captured via
logfile redirect, not a `tail` pipe. Docker preflight: both sites HTTP 200.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check (`npm run type-check`) | PASS | exit 0 |
| Lint (`npm run lint`) | PASS | exit 0 |
| Tests — Vitest (`npm run test`) | PASS | exit 0 (evaluator: 131 files / 2054 tests) |
| Lint-config (`npm run lint:config`) | PASS | exit 0 (11 blocks + 3 post-type configs) |
| Build free (`npm run build:free`) | PASS | exit 0 |
| Build premium (`npm run build:premium`) | PASS | exit 0 |
| PHP tests (`make test`) | PASS | exit 0 — free 476/1438 (1 pre-existing skip); premium 261/1369 (independently reproduced) |

The 1 skipped PHP test and the `AdminPagesTest` root-user flake are both pre-existing on
unmodified `main` (confirmed by the generator via `git stash`), invisible to the canonical
`make test` gate, and not introduced by this diff. `test-failures-never-out-of-scope` is
satisfied: the canonical gate is green.

## What's Good

- **Provable cross-engine parity, not eyeballed.** Both engines build the non-empty attr as
  `' data-section-id="' . esc_attr($id) . '"'` (same escaper, same leading space). In
  `renderFragments`, the detection needle and the marker are built from one shared
  `$escapedId = esc_attr($id)` local, so they are structurally identical — a spurious fallback on
  an escaped-character id is impossible by construction. This is `cross-source-schema-parity`
  executed at its best.
- **The named recursive-descent exception was honoured exactly.** `collectTopLevelSectionIds()`
  mirrors `walkSectionArrays`' stop-at-section-array granularity (`looksLikeSectionArray` mirrors
  `isSectionArray`'s first-element `handle` duck-type); zero hardcoded paths in executable code.
- **Graceful intermediate state held.** `lpl-2-1` left templates unmigrated and proved the preview
  still works via fallback + warnings; `lpl-2-2` migrated them and the warnings went silent —
  independently confirmed (zero fallback warnings in the post-migration iframe console).
- **Disciplined removal.** `renderEnvelope`/`include_envelope` and their four test references are
  deleted, not deprecated; the only wrapper-shaped code remaining is the designed degraded-mode
  fallback.
- **Clean test seam.** The `callView()` protected seam (funnelling both view callers through one
  method) is a pure pass-through with zero production-behaviour change, added only because
  `view()` is undefined in the plugin-only PHPUnit bootstrap — empirically confirmed with a
  throwaway probe test, then deleted.
- **Strong evaluator evidence.** Both evaluators ran genuinely independent browser passes,
  captured the fragment/full-page raw response bodies for a strict byte-parity comparison, and
  recorded per-spec Playwright wall-clocks with clean post-run cleanup verification.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. The two dimensions the prompt flagged as High-eligible if claimed-but-contradicted —
`cross-source-schema-parity` and the `section-callsites-must-mirror-reconciliations-recursive-descent`
named exception — are both genuinely applied and code-confirmed (see Section 2 and Appendix B).

### Medium (M)

None.

### Low (L)

**L1 — Historical `include_envelope` prose comment lingers in out-of-scope client code.**
`src/admin/mass-migration/MassMigrationPreviewDialog.tsx:134` still names the old approach in a
rationale comment ("This replaces the /fragments endpoint + include_envelope approach that caused
footer-inlined styles…"). The removal sweep
`rg -Fn 'include_envelope' … src/ …` therefore returns one hit (exit 0) rather than the clean
exit 1. This is *not* dead code and *not* a test reference (FR8's actual targets), it predates
this spec (introduced by `ifm-7.6-6`, confirmed via `git log -S`), and the file is explicitly
out of `lpl-2-1`'s scope — the generator correctly flagged it as Deviation #2 and left it rather
than editing an untouched client file to satisfy a grep. The comment is legitimate historical
rationale for why the popup path exists. Failure scenario: a future reader running the FR8
removal sweep as an acceptance gate reads the single hit as an incomplete removal.
**Recommendation:** defer to Phase 3 — `lpl-3-1` already edits `MassMigrationPreviewDialog`'s
sibling test file and rewrites the client; the comment can be reworded there to drop the dead
identifier while keeping the rationale. Not worth a Phase-2 re-open.

### Process Observations

#### Common Friction Points

- **Stale named fixture IDs in prompts (both tasks).** Both evaluators were told posts `222/224`
  were "known section-bearing pages"; neither exists in the current Docker DB snapshot (only IDs
  2/3/5 exist). Each evaluator burned discovery round-trips falling back to post 5. This recurs
  across `lpl-2-1` and `lpl-2-2` process reflections and is a systemic prompt-authoring pattern,
  not a task defect.
- **Docker container-name shorthand didn't resolve (both tasks).** The `<site>_php_cli` form in
  the briefs is not the real name (`sek_free_php_cli` / `sek_premium_php_cli`); both evaluators
  had to run `make ps SITE=<site>` to resolve it.
- **agent-browser mechanics friction (evaluators).** Three distinct patterns: the network log is a
  rolling buffer (needs `--clear` + reload to catch the iframe fetch — I hit this too), the
  strict-parity fetch patch must target the iframe's `contentWindow` not the top window, and a
  `.context/…`-relative screenshot path is misparsed as a CSS selector (use absolute paths).
- **Referenced `/mermaid-diagram` skill not available (`lpl-2-1` documentation).** The
  documentation step fell back to direct frontmatter edits.

#### Effective Patterns

- **`handoff-runtime-read` worked as designed.** `lpl-2-2`'s generator reflection confirms it read
  `lpl-2-1`'s generator-result *and* evaluator-result at session start for the exact attr shape
  and the `warnings` payload extension before any edit — the Phase 3 contract-handoff mechanism is
  proven for the harder `lpl-3-1` consumption.
- **Sequential Playwright dispatch, zero race.** All four specs dispatched one-to-completion with
  per-spec `--output` dirs and clean `git diff --stat` between runs — `playwright-concurrent-dispatch-shared-docker-race`
  applied preventively.
- **Byte-minimal migration.** Every one of the 8 blade diffs is a single-line change; the
  evaluator read all 8 diffs and the full 319-line kitchen-sink file to confirm single-root and
  the untouched `sectionId`-field red herring.

#### Prompt Improvement Recommendations

- **Replace named fixture post IDs with a discovery instruction** in the evaluator template's
  browser-phase guidance: "target any `post_type=page` entry whose `_sek_data` postmeta is
  non-empty; discover via `wp post list` + `wp post meta list`." Cited by both `lpl-2-1` and
  `lpl-2-2` evaluator reflections. (Also in Section 3, Recommendation 2.)
- **Add a canonical agent-browser snippet to `commands.json`** for capturing sek-preview payloads
  (`document.querySelector('iframe').contentWindow.fetch` patch) and a note that the network log
  is session-relative (clear+reload before checking). Cited by `lpl-2-2` evaluator reflection.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**`lpl-2-1`** — prescribed `refactors-replace`, `cross-source-schema-parity`,
`section-callsites-must-mirror-reconciliations-recursive-descent`:

- `refactors-replace` (w4): **Applied, code-confirmed.** `renderEnvelope()`, the
  `include_envelope` branch, the success-path wrapper concat, and four test references are deleted
  in the same diff that adds the new path. Session-003 and the generator handoff both narrate it
  accurately. Minor asterisk: the L1 prose comment is the one spot the "remove every reference"
  ideal wasn't fully reached, but it is out-of-scope client code, not part of this task's surface.
- `cross-source-schema-parity` (w5): **Applied, exemplary.** Byte-identical attr construction in
  both engines; shared `$escapedId` for needle/marker structural identity. Independently
  re-verified (Appendix B).
- `section-callsites-must-mirror-reconciliations-recursive-descent` (w5): **Applied,
  code-confirmed.** `collectTopLevelSectionIds` mirrors `walkSectionArrays` exactly; the
  `content_tab|page_tabs` sweep hits are anti-pattern documentation in comments, not executable
  path-enumeration (Appendix C). This is the dimension a false claim would have been a High
  finding — it holds.

**`lpl-2-2`** — prescribed `refactors-replace`, `string-rename-breaks-value-asserting-e2e-specs`,
`playwright-concurrent-dispatch-shared-docker-race`:

- `refactors-replace` (w4): **Applied.** Kitchen-sink's hardcoded anchor is *replaced* by the
  marker (double-emission fix), not branched; completion grep confirms all 8 files migrated.
- `string-rename-breaks-value-asserting-e2e-specs` (w3): **Applied.** All four specs
  force-dispatched despite a zero-hit `data-section-id`/`outerHTML` changed-value sweep; all
  passed unedited, confirming the moderate-risk assessment. The "dispatch anyway" override is
  exactly the lesson's point.
- `playwright-concurrent-dispatch-shared-docker-race` (w2): **Applied.** Sequential dispatch, no
  race symptoms.

No lesson was claimed-but-contradicted; no non-prescribed lesson was violated. All five
prescriptions were effective (each demonstrably prevented a known mistake class).

### Suggested Actions

- **No new *prescribed*-lesson weight changes.** `refactors-replace` (w4) applied cleanly in both
  tasks, but the L1 lingering comment is a small counterexample to a fully-clean sweep, so this
  phase is not a bump-to-5 candidate. `cross-source-schema-parity` and the recursive-descent
  lesson are already at w5.
- **New lesson (recommended, weight 2, category `testing`):
  `protected-seam-for-untestable-global-helper`.** Pattern: when a task must unit-test that a
  service method forwards data into a global framework helper that is *undefined* in the
  plugin-only PHPUnit bootstrap (here `view()`, because the Sage theme never loads there), funnel
  the call through one thin `protected` seam method so a test subclass can override it and capture
  the exact argument array — rather than attempting a real-Blade fixture or a global mock. The
  `callView()` seam is the canonical instance; the generator explicitly flagged this for the
  lessons index in its process reflection. Low weight because it is repo/bootstrap-specific, but
  it recurred as a genuine one-cycle cost. Rationale: pre-stating "`view()` is not callable in the
  plugin-only bootstrap; add a seam" in future PHP-service test tasks saves a probe cycle.
- **Optional micro-augmentation to `cross-source-schema-parity`'s summary:** note the
  "shared-local-for-provable-identity" sub-pattern (build a comparison needle from the *same
  expression* as the value being detected, via one local, so parity is structural not textual).
  The lesson's summary is already very large; this is optional and low-value on its own — defer
  unless a second instance appears.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**`lpl-2-1`** — `generator/refactor.md` + `evaluator/prompt.md` + `documentation/deviation.md`:

- **Prompt effectiveness:** High. The generator hit all four threading points, the predicate, the
  detection/fallback, the `warnings` shape, and the dead-code removal on iteration 1 with no
  evaluator-forced rework. The two maker-pre-pinned decisions (the fragments `warnings` payload
  channel; the `__global_wrapper__` full-page detection exclusion) held exactly — neither
  generator re-litigated them.
- **Prompt issues:** Only the systemic ones (stale post IDs, container shorthand). One genuine
  latitude gap — the brief said "follow the file's existing stub/override approach" for testing
  `renderSection`, but `renderSection` had no existing seam — resolved cleanly via the `callView`
  deviation (see the new-lesson suggestion).
- **Template usage:** `refactor.md`'s removal-discipline backbone fit the contract-inversion shape
  well; `refactors-replace` was load-bearing and honoured.
- **Validations accuracy:** Correct and complete. The full-TS-gate-despite-no-TS-diff choice
  earned its cost as designed — it *proved* the PHP/Blade diff didn't leak into the client bundle
  (2054 Vitest tests green, both builds green), which is exactly the `test-failures-never-out-of-scope`
  guarantee. The evaluator-time cross-engine parity check was deferred to `lpl-2-2` (correct — the
  templates weren't migrated yet), and `lpl-2-2` closed it strictly.

**`lpl-2-2`** — `generator/refactor.md` (frozen-inventory sweep adaptation) + `evaluator/prompt.md`
(Playwright-Dispatch Variant) + `documentation/standard.md`:

- **Prompt effectiveness:** High. Eight single-line edits landed first-try; the completion grep
  (exactly 8) and double-emission sweep (zero) gave mechanical acceptance. The `sectionId`-field
  red herring at kitchen-sink lines 8–11 was correctly left untouched.
- **Prompt issues:** None task-specific; the `handoff-runtime-read` first-instruction genuinely
  fired (confirmed in the generator reflection).
- **Template usage:** `refactor.md` adapted as a "frozen-inventory total migration" — the closest
  existing catalogue shape is the Ledger-Authorised Rename Sub-Variant, but this is marker
  *insertion*, not identifier rename (see Recommendation 1).
- **Validations accuracy:** Correct. The Playwright dispatch surfaced nothing the cheaper gates
  missed (all four passed unedited) — which is itself the *point* of the force-dispatch lesson: it
  converted "no e2e-asserted string changed, so skip" (the exact rationale that let `sba-7-review`
  findings reach a red phase-exit gate) into positive evidence. The dispatch earned its wall-clock
  cost as an insurance premium, not a caught defect.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| `lpl-2-1` | `templates/base/standard-pipeline.yaml` | 5 (refactor removal-discipline + 3 lessons as first-class sections; 2 pre-pinned design decisions; deviation-variant documentation; empty-context runtime-read list; lpl-1-1 predecessor corrections) | None structural — generator/evaluator/documentation handoffs all matched expected format; all prescribed checks ran |
| `lpl-2-2` | `templates/base/standard-pipeline.yaml` | 5 (refactor-as-frozen-inventory-sweep; mandatory `handoff-runtime-read` of lpl-2-1; Playwright-Dispatch Variant with strict cross-engine parity; standard-variant documentation; empty-context runtime-read list) | None structural — all handoffs matched format; sequential dispatch + parity check ran as prescribed |

### Pattern Observations

- **Customisation candidates:** `generator/refactor.md` was adapted in *both* Phase 2 tasks to
  shapes it does not natively name — contract inversion (`lpl-2-1`) and frozen-inventory total
  marker-migration (`lpl-2-2`). The rename sub-variant exists but is rename-specific; a broader
  "frozen-inventory total sweep" framing is a candidate (Recommendation 1).
- **Context removal candidates:** None. Both tasks used empty `context` arrays with annotated
  runtime-read lists; all listed research artefacts (`render-threading-map.md`, `blast-radius.md`)
  were used.
- **Optional step candidates:** None skipped.
- **Handoff format candidates:** None — every downstream step parsed its predecessor cleanly;
  `lpl-2-2` successfully runtime-read `lpl-2-1`'s handoff.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template:** `.context/praxis/templates/generator/refactor.md`
- **Change:** Generalise the existing "Ledger-Authorised Rename Sub-Variant" framing (or add a
  sibling note) to cover **frozen-inventory total migrations that are not renames** — e.g. a
  marker/attribute insertion applied to every file in a frozen table, with a completion grep
  (`rg -Fl … | count == N`) as the acceptance gate and a single genuine replacement (double-emission
  fix) carrying an inline old/new pair. Cite `lpl-2-2` as the first non-rename instance of the
  frozen-inventory sweep shape.
- **Evidence:** `lpl-2-2` task-creation-result explicitly reached for "closest to the
  ledger-authorised sweep variant" but had to describe the marker-insertion mechanics from
  scratch; the manifest lists it as a customisation.
- **Rationale:** A named non-rename sweep sub-variant would let a future author select it directly
  instead of re-deriving the frozen-table + completion-grep discipline.

**Recommendation 2** (priority: medium)
- **Template:** `.context/praxis/templates/evaluator/prompt.md` (browser-phase guidance)
- **Change:** Replace any named fixture post IDs with a discovery instruction ("target a
  `post_type=page` entry with non-empty `_sek_data`; discover via `wp post list` +
  `wp post meta list <id>`"), and note that `make ps SITE=<site>` resolves real container names
  (the `<site>_php_cli` shorthand does not exist).
- **Evidence:** Both `lpl-2-1` and `lpl-2-2` evaluator reflections lost round-trips to the
  nonexistent posts 222/224 and the unresolvable container shorthand.
- **Rationale:** Named IDs drift across DB resets; discovery-by-property is stable and both
  evaluators already had to fall back to it.

**Recommendation 3** (priority: low)
- **Template:** `.context/praxis/config/commands.json` (or evaluator template)
- **Change:** Add a reusable agent-browser snippet for sek-preview payload capture
  (`document.querySelector('iframe').contentWindow.fetch` patch) plus a note that the network log
  is session-relative (clear+reload before checking).
- **Evidence:** `lpl-2-2` evaluator reflection; reproduced independently in this review.
- **Rationale:** Every strict-engine-parity or network-confirmation check re-derives this;
  codifying it saves the trial-and-error of patching the wrong window.

---

## Phase 2-Specific Analyses

### Appendix A — Anchor-Inversion Reality Test (the spec's Review Trigger)

Independent agent-browser pass on the premium site (post 5, the section-bearing test page —
posts 222/224 do not exist in this DB snapshot; same substitution both evaluators made). Not a
re-read of evaluator evidence. Verdict per acceptance criterion:

| Criterion | Method | Verdict |
|-----------|--------|---------|
| Preview renders; iframe has NO `src`; loads via POST | `iframe.hasAttribute('src')` → `NO_SRC_ATTR`; network log shows `POST https://sek.dev…/sek-preview/5/full (fetch)`; `contentDocument.readyState === 'complete'`, body 121075 chars | **MET** |
| Anchors on template roots, exactly one id-bearing element per single-root section | `contentDocument.querySelectorAll('[data-section-id]')` → 4 elements: `header.section_header5`, `section.section_cta1`, `section.section_layout3` (template roots), + the `sek-preview-error` div (showcase). Each parent is the un-classed `[data-sek-sections]` container | **MET** |
| No plugin wrapper divs | Filtered for `div[data-section-id]` single-child non-error wrappers → **0** | **MET** |
| `[data-sek-sections]` present | 1 container | **MET** |
| Zero fallback warnings in iframe console | `agent-browser console` grep for `does not emit its data-section-id` / `fallback` / `unmarked` → **0 matches** | **MET** |
| Preview updates in place on a field edit | Edited Hero "Heading" field → `POST /sek-preview/5/fragments` fired; same `<header>` element (id `f0ccc40e-…` unchanged), text updated in place to the probe value, 0 wrapper divs. Reverted; DB `_sek_data` confirms probe absent (no save) | **MET** |
| Live page byte-clean (unauthenticated) | `curl -s <live-url> \| rg -c 'data-section-id'` → 0, `SWEEP_DONE exit=1`; `data-sek-sections` present (1); `sek-preview-error` = 1 (pre-existing `sections.showcase` missing-template fixture issue, identical on `git stash`, out of scope) | **MET** |

All seven criteria MET. The anchor inversion is real, parity-clean, and working end-to-end on the
migrated contract. **The Review Trigger is satisfied — Phase 3 may build on these fragment
shapes.**

### Appendix B — Two-Engine Parity

- **Source level:** Both engines build the non-empty attr as
  `' data-section-id="' . esc_attr($id) . '"'` — `PreviewController::renderFragments`
  (`$sekAttr = ' data-section-id="' . $escapedId . '"'`, `$escapedId = esc_attr($id)`) and the
  Blade `@php` block (`' data-section-id="' . esc_attr($section['id'] ?? '') . '"'`). Same escaper,
  same leading space, no `{{ }}` Blade-interpolation drift. **PASS.**
- **Runtime level:** Independently observed in Appendix A that the same section id renders as
  byte-identical root markup in the full-page `contentDocument` and in the fragment DOM after an
  edit (`<header class="section_header5 …" data-section-id="f0ccc40e-…">`, same element, same
  attribute order). `lpl-2-2`'s evaluator additionally captured the raw fragment POST body vs the
  full-page `outerHTML` and found zero byte divergence, retiring the intermediate-state asymmetry
  `lpl-2-1`'s evaluator had recorded. **PASS.**
- **Fallback/error escaper note (not a finding):** the legacy fallback wrapper and the fragments
  error div use `htmlspecialchars($id)` (unconditional), while the marker/needle use
  `esc_attr($id)`. This is correct by construction — the fallback only fires *after* a detection
  miss (its attr is never re-detected), and the fragments endpoint is always preview context so
  the error div's unconditional id is right; the Blade partial's error div (which also serves live
  pages) correctly uses the preview-gated `{!! $sekAttr !!}`. No live-page leak is possible.

### Appendix C — Removal Completeness (double-verified)

Reviewer re-ran the must-be-zero sweeps:

- `rg -Fn 'renderEnvelope' site/web/app/plugins/section-editor-kit/` → **`SWEEP_DONE exit=1`** (clean).
- `rg -Fn 'include_envelope' … src/ tests/` → **one hit, exit 0** — the L1 historical prose comment
  in `MassMigrationPreviewDialog.tsx:134` (out-of-scope client file, pre-dates this spec). All other
  `include_envelope` traces gone.
- `renderFragments` success path: no wrapper concat survives — the only `<div data-section-id>`
  concats remaining are the post-detection-miss fallback and the two error divs.
- `TestablePreviewController` stubs self-emit the marker on a `<section>` root by default (migrated
  shape); two new unmarked-stub subclasses drive the fallback/detection tests. No stub pins the old
  wrapper. **PASS** (with the L1 exception noted).
- `rg -n 'content_tab|page_tabs' includes/` → 3 hits, all docblock/comment prose naming the
  *rejected* hardcoded-path shape as an anti-pattern, zero executable path-enumeration. **PASS.**

### Appendix D — Marker-Migration Completeness

- `rg -Fl '{!! $sekAttr !!}' views/blocks/ tests/e2e/fixtures/views/blocks/` → exactly the **8**
  inventory files. **PASS.**
- `rg -Fn 'data-section-id' <same two dirs>` → **`SWEEP_DONE exit=1`** (double emission gone). **PASS.**
- `rg -Fn '$sekAttr ??' <same dirs>` → **`SWEEP_DONE exit=1`** — no defensive guards; the
  undefined-variable-fatal audit property is intact. **PASS.**
- Kitchen-sink lines 8–11 (`sectionId` FIELD display) untouched; only line 1 changed. **PASS.**

### Appendix E — Detection / Fallback / Warning Quality

- **Fragments:** per-id `str_contains` whose needle is built from the same `esc_attr($id)` local
  as the marker; legacy-shape fallback on miss; `warnings` payload key emitted only when non-empty,
  each entry naming `sectionId`/`templatePath` and the exact fix. **PASS.**
- **Full-page:** `injectDetectionWarnings` injects `console.warn` script tags before `</body>` via
  the `injectPreviewScripts` `str_replace('</body>', …)` idiom; `collectTopLevelSectionIds` mirrors
  `walkSectionArrays` granularity with no hardcoded paths; the maker-approved `__global_wrapper__`
  exclusion is present with an inline rationale. **PASS.**
- **Global children:** the Blade partial forces `'sekAttr' => ''` into the `__global_wrapper__`
  recursion (`$sekAttr ?? …` keeps the explicit `''` because `''` is not null), so resolved global
  children receive `''` even in preview — A5's structural fix is present; no real id is threaded
  into the recursion. **PASS** (no High finding).
- **Live pages:** nothing scans or emits — `injectDetectionWarnings` is called only from
  `renderFullPage` (preview route). **PASS.**
- Minor cosmetic (not a finding): a warning message for a section with an empty `templatePath`
  would render `Section template ""…`; not reachable for the migrated inventory.

### Appendix F — A2 Consumer-Grep Verification

Reviewer re-ran the repo-wide `data-section-id` consumer grep. Every hit is one of: the partial's
own emission (contract source), `preview.ts` (the client legitimately querying anchors — Phase 3
rewrite target), or test files (`preview.test.ts`, `MassMigrationPreviewDialog.test.tsx`,
`SectionRenderServiceTest.php`). **No live-page consumer** (theme CSS/JS keyed on the attribute
outside the preview/client/test surface) exists. `data-sek-sections-list-row` (admin sections
list) is the known false positive — different attribute, correctly untouched. A2's `Refined`
disposition is accurate. **PASS.**

### Appendix G — AVL Audit (per-row verdict)

| Row | Expected | Actual (spec.md) | Disposition note present? | Verdict |
|-----|----------|------------------|---------------------------|---------|
| A2 | `Refined` | `Refined` — in-repo grep clean; out-of-repo release-note Phase 5; live-page byte-clean appended | Yes (lpl-2-1 doc handoff + lpl-2-2 session) | **OK** |
| A4 | `Confirmed` | `Confirmed` — popup PHPUnit + `isPreviewContext()` truth table, substantive outcome text | Yes | **OK** |
| A5 | `Pending` (partial) | `Pending` | Yes — lpl-2-1 doc handoff records PHPUnit `''`-recursion half; Phase 3 completes | **OK** |
| A7 | `Pending` (partial) | `Pending` | Yes — lpl-2-1 doc handoff records detection-tests + browser fallback half; Phase 4 completes | **OK** |
| A9 | `Pending` (partial) | `Pending` | Yes — lpl-2-2 session + doc handoff record all-four-specs-passed-unedited half; Phase 3 re-run completes | **OK** |
| A1 | `Pending` | `Pending` | (no advance) | **OK** — no premature advancement |
| A3 | `Pending` | `Pending` | (no advance) | **OK** |
| A6 | `Pending` | `Pending` | (no advance) | **OK** |
| A8 | `Pending` | `Pending` | (no advance) | **OK** |

A4→`Confirmed` and A2→`Refined` are correctly advanced with substantive (non-boilerplate) outcome
text. A5/A7/A9 correctly remain `Pending` and each carries a recorded partial disposition in the
handoffs/sessions. A1/A3/A6/A8 correctly remain `Pending` (the inverted "no premature advancement"
check `lpl-1-review` established holds). **No AVL finding.**

### Appendix H — E2E Dispatch-Evidence Audit

From `lpl-2-2`'s evaluator handoff: all four value-asserting specs dispatched **sequentially** with
per-spec `--output test-results/<name>` dirs and per-spec wall-clocks recorded
(22149 / 28265 / 39527 / 10093 ms); the changed-value substring sweep table is present (zero hits
on both `data-section-id` and `firstElementChild|outerHTML`, dispatched anyway per the lesson);
post-run cleanup verification recorded clean (mu-plugins residue check, theme `git diff --stat`
stable, no leftover check). No spec required a shape-assertion edit (no deviation to tie to a
quoted failing assertion). The evidence is complete and I did not re-dispatch (the tree is
unchanged since; the recorded evidence is thorough). **PASS.**

**Security & performance note (near-vacuous, as expected):** the only real security surface is the
attr/error/warning escaping — `esc_attr` on ids (marker + needle), `htmlspecialchars` on
fallback/error divs, `wp_json_encode` on the injected `console.warn` message; all correct, all
preview-context only. Performance: full-page detection is a per-top-level-section `str_contains`
over the rendered HTML — O(k) scans for k top-level sections, only in preview context (never on
live pages), negligible in the render path.

---

## Recommendation: APPROVE

The anchor inversion is sound, byte-parity-clean across both engines, and reality-tested
end-to-end on the premium site by an independent agent-browser pass — anchors on template roots,
no wrapper divs, in-place fragment updates, zero fallback warnings, byte-clean live output. Every
validation gate is green (independently reproduced). All five prescribed lessons were genuinely
applied and code-confirmed, including the two High-eligible dimensions (`cross-source-schema-parity`
and the recursive-descent named exception). The AVL was updated correctly with no premature
advancement. The fragment payload shape (`{ fragments, warnings? }`), the attr contract
(` data-section-id="{escaped-id}"` with leading space, `''` off-preview), and the `warnings`
channel are all real and stable — Phase 3's `preview.ts` rewrite can consume them safely; nothing
in the fragment shape, attr parity, or warnings channel is wrong enough to get baked into the
client rewrite.

The single Low finding (L1, a lingering historical `include_envelope` prose comment in
out-of-scope client code) is deferrable to Phase 3, which edits that surface — it is not dead code
and does not affect the contract Phase 3 builds on. No Critical, High, or Medium findings; the
spec's Phase 2 Review Trigger is satisfied.
