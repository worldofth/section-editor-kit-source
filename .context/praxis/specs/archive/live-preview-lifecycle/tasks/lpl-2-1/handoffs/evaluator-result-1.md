# Evaluator Result: lpl-2-1

# Mechanical Results
status:
  php-test: passed
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: passed
  overall: passed

Details:
- **php-test** (`make test`, after `make up SITE=free`, `make up SITE=premium`, `make isAccessible`
  preflight — all idempotent, all exit 0): free-plugin suite `OK, but incomplete, skipped, or
  risky tests! Tests: 476, Assertions: 1438, Skipped: 1.` (the 1 skip is pre-existing/unrelated —
  not introduced by this diff); premium-plugin suite `OK (261 tests, 1369 assertions)`. Confirmed
  via `--testdox` that the new tests were actually discovered and ran:
  `PreviewControllerTest.php` (48 tests) includes `Full page missing marker injects console
  warning before body close`, `Full page excludes global wrapper instances from detection
  warnings`, `Fragments mode unmarked template falls back to wrapper and warns`;
  `SectionRenderServiceTest.php` (13 tests) includes `RenderSection forwards supplied sekAttr
  into view data`, `RenderSection defaults sekAttr to empty string`, `RenderSectionInstance always
  passes empty sekAttr`; `SectionRendererTest.php` (30 tests) includes the full `IsPreviewContext`
  truth table (5 tests). All green.
- **type-check** (`npm run type-check`): clean, exit 0.
- **lint** (`npm run lint`): clean, exit 0.
- **test** (`npm run test`): `Test Files 131 passed (131)`, `Tests 2054 passed (2054)` — zero
  TypeScript changes in the diff, full suite green, no leakage.
- **build:free** (`npm run build:free`): `tsc -b && vite build` succeeded, 3011 modules
  transformed, standard ~3-file free-tier output.
- **build:premium** (`npm run build:premium`): `tsc -b && vite build` succeeded, 3049 modules
  transformed, standard premium-tier output (dist under `section-editor-kit-pro`).

No errors to report — all six mechanical checks passed cleanly on iteration 1.

# Browser Checkpoints

No bundle-freshness gate applied (diff contains no TypeScript) — PHP-FPM serves the modified
`.php`/`.blade.php` files live, so the changes were immediately observable; noted per instructions
rather than skipped silently.

**Target-resolvability note**: posts 222/224 named in the prompt do not exist in this Docker DB
snapshot (`wp post list --post_type=page` on the premium site returns only IDs 2, 3, 5). Post 5
("SEK Section Editor Test Page") was used instead — it has 4 top-level sections: `hero`
(`blocks.header-5`), `cta` (`blocks.cta-1`), `feature-layout-3` (`blocks.feature-layout-3`, all
three genuinely unmigrated — confirmed no template under `blocks/` emits `sekAttr`), and `showcase`
(`templatePath: sections.showcase`, which has no corresponding physical Blade view — a pre-existing
fixture-data issue unrelated to this diff, see Scenario B note below). No `__global_wrapper__`
section exists on this page, so that exclusion path could not be exercised in-browser; it is
covered by two passing PHPUnit tests (`test_full_page_excludes_global_wrapper_instances_from_detection_warnings`
and the fragments-side global-wrapper recursion tests).

- description: "Scenario A.1–2 — login and two-column editor renders"
  status: passed
  screenshot: ".context/praxis/specs/live-preview-lifecycle/tasks/lpl-2-1/handoffs/screenshots/checkpoint-01-two-column.png"
- description: "Scenario A.3 — iframe has no src; POST to /sek-preview/5/full confirmed in network log; contentDocument readyState=complete with non-empty body (121662 chars)"
  status: passed
  screenshot: ".context/praxis/specs/live-preview-lifecycle/tasks/lpl-2-1/handoffs/screenshots/checkpoint-02-preview-doc.png"
- description: "Scenario A.4 — inspected [data-sek-sections] root: 4 children, 3 unmigrated templates (header, section×2) render with NO wrapper div and NO data-section-id; the 4th (showcase, missing template) hits the not-found branch and correctly shows the sek-preview-error div carrying the preview-gated $sekAttr (matching its own id) — container itself present"
  status: passed
  screenshot: ".context/praxis/specs/live-preview-lifecycle/tasks/lpl-2-1/handoffs/screenshots/checkpoint-02-preview-doc.png"
- description: "Scenario A.5 — iframe console captured exactly 3 console.warn entries, one per unmigrated top-level section, each naming the template path verbatim (blocks.header-5, blocks.cta-1, blocks.feature-layout-3) and the {!! $sekAttr !!} fix; no warning for the showcase section (its error div already self-carries the marker, so detection correctly does not fire) and no __global_wrapper__ present to test the exclusion in-browser (covered by PHPUnit)"
  status: passed
  screenshot: ".context/praxis/specs/live-preview-lifecycle/tasks/lpl-2-1/handoffs/screenshots/checkpoint-03-console-warnings.png"
- description: "Scenario A.6 — edited the Hero Section Heading field; POSTs to /sek-preview/5/fragments observed; confirmed the client swapped the previously-bare <header> element for a fallback-WRAPPED <div data-section-id=\"{id}\"><header>...</header></div> containing the new heading text, exactly the fallback-shim contract; field value reverted to '' afterward and DB meta (_sek_data) confirmed unchanged (no persistent edit — Update was never clicked)"
  status: passed
  screenshot: ".context/praxis/specs/live-preview-lifecycle/tasks/lpl-2-1/handoffs/screenshots/checkpoint-04-fragment-update-wrapped.png"
- description: "Scenario B — live front-end fetch (curl, unauthenticated) of https://sek.dev.tom-hopkins.com/sek-section-editor-test-page/: rg -c 'data-section-id' → 0 hits (SWEEP_DONE exit=1, as expected); rg -c 'data-sek-sections' → 1 hit (present, as expected)"
  status: passed
- description: "Scenario B secondary observation — rg -c 'sek-preview-error' on the same live-page fetch → 1 hit. Root-caused via git diff: the 'showcase' section's templatePath (sections.showcase) has never had a corresponding physical Blade view (View::exists() returns false) — this is a PRE-EXISTING fixture-data issue, not introduced by this diff. Confirmed identical unconditional error-div emission existed before this diff (git diff shows only the attr computation changed from unconditional `data-section-id=\"{id}\"` to the preview-gated `{!! $sekAttr !!}`, which correctly renders empty on live pages — the div's presence itself is unrelated to that change). Not treated as a diff-introduced failure; flagged here for visibility since the scenario's literal expectation names 'no sek-preview-error' as a signal."
  status: passed
  expected: "No sek-preview-error class on the unauthenticated live fetch (barring the kitchen-sink carve-out, which does not apply here)"
  observed: "1 occurrence, traced to a pre-existing missing-template fixture-data issue on the 'Field Showcase' section (unrelated to this diff's surface)"
- description: "Scenario C — engine parity, intermediate form: compared the hero section's full-page root markup (fresh page load) against its fragment response (inside the fallback wrapper) after a field edit. Structure/classes are byte-identical (<header class=\"section_header5 text-color-white\">...same nested divs/classes...</header>); the only differences are (a) dynamic content values (expected — different edits) and (b) the fragment carries the legacy wrapper div around the identical template markup, full-page does not. Matches the named deliberate asymmetry exactly."
  status: passed

# Qualitative Feedback

No issues found. All Phase 3 review items were independently verified and matched the generator's
own self-report:

- **Surface containment**: `git diff --name-only` shows exactly the seven named files (`PreviewController.php`,
  `SectionRenderService.php`, `SectionRenderer.php`, `sek-section.blade.php`,
  `PreviewControllerTest.php`, `SectionRenderServiceTest.php`, `SectionRendererTest.php`) plus
  `tasks/lpl-2-1/handoffs/index.yaml` bookkeeping. Zero diff in `views/blocks/`,
  `tests/e2e/fixtures/`, `src/`, `sek-sections.blade.php`, `RestController.php`.
- **Removal sweeps**: `rg -Fn 'renderEnvelope' site/web/app/plugins/section-editor-kit/` →
  `SWEEP_DONE exit=1` (clean). `rg -Fn 'include_envelope' site/web/app/plugins/section-editor-kit/ src/ tests/`
  → 1 hit (`src/admin/mass-migration/MassMigrationPreviewDialog.tsx:134`), verified by reading the
  line: a prose comment explaining historical context ("This replaces the /fragments endpoint +
  include_envelope approach that caused footer-inlined styles..."), in a file explicitly named
  out-of-scope by the task's boundaries ("No client changes"). Not live code, not a finding.
- **Threading audit**: `rg -n 'sekAttr' includes/ partials/` confirms all four entry points —
  `renderSection` (param + view data), `renderSectionInstance` (unconditional `''`),
  `renderFragments`→`renderFragmentView` (populated attr via shared `$escapedId`), and the partial
  (predicate-gated compute at top, `''` forced into the `__global_wrapper__` recursion, attr on
  the error div).
- **Attr parity across engines**: both engines build the non-empty attr identically as
  `' data-section-id="' . esc_attr($id) . '"'` (PreviewController's `$sekAttr = ' data-section-id="' . $escapedId . '"'`
  where `$escapedId = esc_attr($id)`, and the blade's `' data-section-id="' . esc_attr($section['id'] ?? '') . '"'`)
  — same escaper, same leading space. The fallback wrapper and error divs correctly retain their
  pre-existing `htmlspecialchars` shape (verified byte-identical to the pre-diff wrapper via
  `git diff`), which is documented as out of the template-attr contract.
- **Descent-shape compliance**: `collectTopLevelSectionIds()` read line-by-line — recurses into
  plain associative arrays, stops and collects at a duck-typed section list
  (`looksLikeSectionArray` mirrors `isSectionArray`), never descends into a collected entry's own
  `values`, matching `walkSectionArrays` (`src/lib/valuesRecord.ts:29-46`) exactly. The
  `__global_wrapper__` exclusion is present and commented with its rationale (false-positive
  avoidance). One verified note: the prescribed sweep
  `rg -n 'content_tab|page_tabs' includes/; echo "SWEEP_DONE exit=$?"` returns `exit=0` (3 hits),
  not the literal `exit=1` the check's phrasing calls for — but all 3 hits are docblock/comment
  prose explicitly naming the *rejected* hardcoded-path shape as an anti-pattern reference (one in
  `SectionRenderService.php`'s class docblock, one in `PreviewController.php`'s pre-existing
  render()-walker comment, one in the new `collectTopLevelSectionIds()` docblock) — none are
  executable path-enumeration code. Read each hit in context to confirm this. Recorded here for
  transparency; not scored as a qualitative issue since the actual descent logic contains zero
  hardcoded paths.
- **Detection/fallback quality**: `str_contains` only, no DOM parsing, confirmed. The fragments
  needle and marker share one `$escapedId = esc_attr($id)` local (provably identical, not just
  textually matching); the full-page needle independently uses the same `esc_attr($id)` form — no
  raw-`$id` or `htmlspecialchars`-variant mismatch anywhere in the needle construction. The
  fallback wrapper (`'<div data-section-id="' . htmlspecialchars($id) . '">' . $html . '</div>'`)
  is byte-identical to the pre-diff wrapper shape (confirmed via `git diff`). `warnings` is present
  only when non-empty (verified by both the PHPUnit assertions and the "marked template never
  triggers warnings" negative assertions). Full-page warnings are injected via the same
  `str_replace('</body>', ..., $html)` idiom `injectPreviewScripts` already uses. No detection code
  runs on live pages — `injectDetectionWarnings()` is only called from `renderFullPage()`, which
  only runs inside the preview route.
- **Stub mirroring**: `TestablePreviewController::renderTemplate`/`renderFragmentView` now
  self-emit the marker on a `<section>` root by default (migrated-template shape); two new stub
  subclasses (`TestablePreviewControllerUnmarkedFragment`, `TestablePreviewControllerUnmarkedFullPage`)
  correctly drop the marker to drive the fallback/detection tests. No stub hardcodes the old
  wrapper as default behavior.
- **Error contract survival**: `sek-preview-error` untouched as a class name in all four sites
  (fragments' disallowed-path branch, fragments' render-exception branch, and the partial's
  not-found branch). Fragment error divs keep their direct, unconditional
  `htmlspecialchars($id)`-based `data-section-id`. The partial's error div now correctly carries
  the preview-gated `{!! $sekAttr !!}` (empty on live pages) — this was independently confirmed
  live in Scenario B (the showcase section's error div contributes 0 `data-section-id` occurrences
  on the unauthenticated live fetch, and in Scenario A its preview-mode error div correctly carried
  the matching id).
- **A2 in-repo consumer grep** (categorised table):

  | Hit location | Category | Disposition |
  |---|---|---|
  | `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php:1` | Kitchen-sink's own hardcoded anchor | Explicitly named as lpl-2-2's fix (latent double-emission); out of scope here |
  | `site/web/app/themes/sage/resources/views/partials/sek-section.blade.php:2,7` | The partial's own emission | Source of the contract itself, not a consumer |
  | `src/preview/preview.ts` (7 hits: `querySelector`/`querySelectorAll` on `[data-section-id]`) | Preview/client code awaiting Phase 3 | The "old client" this task is deliberately kept compatible with — confirmed working via Scenario A.6 (fragment swap by id-match still functions against the fallback-wrapped shape) |
  | `tests/e2e/fixtures/**` | — | Zero hits (confirmed via `rg -n 'data-section-id' tests/`) — the fixture blades don't hardcode the anchor at all, unlike the theme's kitchen-sink, so they behave as ordinary unmigrated templates |
  | Theme CSS/JS (non-blade) | — | Zero hits (`rg -n 'data-section-id' site/web/app/themes/ --iglob '!*.blade.php'`) — no live-page consumer found |

  No LIVE-PAGE consumer (theme CSS/JS keyed on the attribute outside the preview surface) found.

# Verdict
verdict: pass
iteration: 1
