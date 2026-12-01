# Evaluator Result: lpl-2-2

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  php-test: passed
  lint-config: passed
  browser: passed
  overall: passed

## Phase 1 — Mechanical checks

**Docker preflight** (unconditional, before php-test):
- `make up SITE=free` — exit 0
- `make up SITE=premium` — exit 0
- `make isAccessible SITE=free` — `OK: https://free.sek.dev.tom-hopkins.com returned HTTP 200`
- `make isAccessible SITE=premium` — `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`

**php-test** (`make test`) — exit 0.
- free-plugin suite: `Tests: 476, Assertions: 1438, Skipped: 1` (same pre-existing skip lpl-2-1 documented)
- premium-plugin suite: `OK (261 tests, 1369 assertions)`
- Identical counts to the generator's self-reported baseline — expected, since this diff touches no PHP.

**lint-config** (`npm run lint:config`) — exit 0.
- `11 files checked, 11 passed, 0 failed` (blocks configs)
- `3 files checked, 3 passed, 0 failed` (post-type configs)

Both mechanical checks pass. Proceeding to Phase 2.

## Phase 2 — Browser phase

No bundle-freshness gate applies — the diff contains no TypeScript; Blade/PHP is served at request time. Skipped explicitly per the brief.

### Part 1 — agent-browser fidelity checks

**Docker pre-check**: `make ps` (premium containers up), `make ps SITE=free` / `SITE=premium` used to resolve real container names (`sek_free_php_cli`, `sek_premium_php_cli` — not the `<site>_php_cli` pattern implied by the brief's shorthand).

**Target page**: posts 222/224 (named in the brief as "known section-bearing pages") do not exist on this premium site — `wp post list --post__in=222,224` returned zero rows, and `edit.php?post_type=page` lists only IDs 2 (Sample Page), 3 (Privacy Policy), 5 (SEK Section Editor Test Page). Used post 5 instead (the same page the generator's own smoke check used), which carries `header-5`, `cta-1`, and `feature-layout-3` sections — three of the six migrated theme templates. This is a brief/environment drift, not a product defect; noted here for the record.

1. **Zero fallback warnings** — PASS. Preview iframe has no `src` attribute; `contentDocument.readyState === 'complete'`, body length 121075 chars (non-empty). Network log confirms `POST /sek-preview/5/full`. Full `agent-browser console` dump (after page load, all field-type warnings triggered) contains zero occurrences of `fallback`/`unmarked`/section-template-warning text — only unrelated Yoast SEO React `defaultProps` deprecation noise and a benign sandbox-escape/`useSelect` warning, neither related to section templates.
2. **Anchors on template roots, no wrappers** — PASS. `[data-sek-sections]` container present with 4 direct children. `contentDocument.querySelectorAll('[data-section-id]')` on post 5 returns exactly one id-bearing element per section, each a template root itself (`<header class="section_header5 …">`, `<section class="section_cta1">`, `<section class="section_layout3">`), each with an EMPTY `parentCls` (parent is the un-classed `[data-sek-sections]` container) — no plugin wrapper div. Kitchen-sink double-emission is not exercisable on this exact page (it uses none of the kitchen-sink template), but the source-level double-emission sweep (Phase 3, below) mechanically proves zero `data-section-id` string occurrences remain anywhere in the 8-file inventory outside the `$sekAttr` marker — the fix is total.
3. **Fragment update in place** — PASS. Edited the Hero Section's Heading field (`LPL-2-2 fragment test v2`); `POST /sek-preview/5/fragments` fired; the iframe's `<header>` element updated its heading text in place while `data-section-id="f0ccc40e-…"` on the header root was preserved unchanged. Confirmed the fragment response body itself (captured via a `fetch` patch on the iframe's `contentWindow`) carries the anchor directly on the `<header>` root: `<header class="section_header5 text-color-white" data-section-id="f0ccc40e-…">` — no wrapper.
4. **Live page byte-clean** — PASS.
   `curl -s https://sek.dev.tom-hopkins.com/sek-section-editor-test-page/ | rg -c 'data-section-id'; echo "SWEEP_DONE exit=$?"` → `SWEEP_DONE exit=1` (zero occurrences). `data-sek-sections` still present (1 occurrence). One **pre-existing, out-of-scope** note: the live page also renders `<div class="sek-preview-error">Template "sections.showcase" not found or disallowed</div>` — this is the `sections.showcase` template (not part of this task's 8-file inventory) and is present identically on `git stash` (pre-lpl-2-2 diff), confirmed via a stash test. Baseline, unrelated to this migration.
5. **Strict engine parity** — PASS, no divergence. Compared the header-5 section's root markup across three sources for the same section id (`f0ccc40e-…`):
   - Fragment POST raw response body (captured via `fetch` interception): `<header class="section_header5 text-color-white" data-section-id="f0ccc40e-7dfc-4665-9c9f-67dd60293a38">`
   - Full-page `contentDocument` root element `outerHTML` (fresh page load, unsaved edits discarded by reload): `<header class="section_header5 text-color-white" data-section-id="f0ccc40e-7dfc-4665-9c9f-67dd60293a38">`
   - Initial full-page load (before any fragment edits): identical.
   Same element (`header`), same attribute order (`class` then `data-section-id`), same quoting, same unescaped raw-UUID id shape, across both engines. Zero byte divergence — retires the pre-migration asymmetry lpl-2-1's evaluator recorded.

No destructive edits persisted: the field edits made during testing (`Heading`, `Subheading`, `Contact Email`, and a duplicate-then-undo of the CTA section) were never saved — `wp post meta get 5 _sek_data` confirms the DB still holds the original empty-string values and 4 (not 5) sections, post-testing.

Screenshot: `.context/praxis/specs/live-preview-lifecycle/tasks/lpl-2-2/handoffs/screenshots/01-preview-full-load.png`

### Part 2 — Playwright-Dispatch Variant

**Pre-dispatch checks** (all before the first `npx playwright test`):

0. Project-name verification: `rg -F "name:" playwright.config.ts` → `setup-free`, `setup-premium`, `spot-check-free`, `spot-check-premium` all present. No drift from the brief.
1. Permalink check: `docker exec sek_free_php_cli wp option get permalink_structure --url=free.sek.dev.tom-hopkins.com` → `/%postname%/`. `docker exec sek_premium_php_cli wp option get permalink_structure --url=sek.dev.tom-hopkins.com` → `/%postname%/`. (Container names resolved via `make ps SITE=<site>` since `<site>_php_cli` from the brief's shorthand does not exist — actual names are `sek_free_php_cli` / `sek_premium_php_cli`.) Both PASS.
2. Leftover mu-plugin check: `ls site/web/app/mu-plugins/` → `bedrock-disallow-indexing`, `bedrock-autoloader.php` only. No test-only residue.
3. Changed-value substring sweep:

   | Pattern | Scope | Hits | Disposition |
   |---|---|---|---|
   | `data-section-id` | `tests/e2e/ -g '*.ts'` | 0 | No spec asserts the wrapper opening tag literally — confirms task-creation-time research |
   | `firstElementChild\|outerHTML` | `tests/e2e/ -g '*.ts'` | 0 | No spec asserts DOM-shape via these APIs |

   Sweep result is zero-hit on both patterns, matching the generator's assessment. All four specs were force-dispatched regardless, per the brief (lesson `string-rename-breaks-value-asserting-e2e-specs`).

**Dispatch** (sequential, one to completion before the next):

| Spec | Project | Wall-clock | Result |
|---|---|---|---|
| `tests/e2e/free/kitchen-sink.spec.ts` | spot-check-free | 22149 ms | 11 passed, 2 skipped |
| `tests/e2e/premium/kitchen-sink.spec.ts` | spot-check-premium | 28265 ms | 13 passed |
| `tests/e2e/premium/mass-migration-admin.spec.ts` | spot-check-premium | 39527 ms | 12 passed |
| `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` | spot-check-premium | 10093 ms | 2 passed |

All four exit 0. No shape-assertion failures — no taxonomy classification needed.

**Post-run cleanup verification** (all unconditional, after every dispatch):
- `git status site/web/app/mu-plugins/` → clean ("nothing to commit, working tree clean")
- `git diff --stat -- site/web/app/themes/` → identical to the pre-dispatch baseline (same 6 files, `6 insertions(+), 6 deletions(-)`) — no new theme drift introduced by the Playwright runs
- `ls site/web/app/mu-plugins/` → unchanged, no test-only mu-plugin

# Browser Checkpoints

- description: "Zero fallback warnings on section-bearing page (post 5, premium editor)"
  status: passed
  screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/live-preview-lifecycle/tasks/lpl-2-2/handoffs/screenshots/01-preview-full-load.png"
- description: "Anchors on template roots, no plugin wrapper (header-5, cta-1, feature-layout-3)"
  status: passed
- description: "Fragment update in place preserves anchor on root"
  status: passed
- description: "Live page byte-clean (zero data-section-id occurrences)"
  status: passed
- description: "Strict engine parity — fragment vs full-page root markup identical"
  status: passed
- description: "Playwright: free/kitchen-sink.spec.ts"
  status: passed
- description: "Playwright: premium/kitchen-sink.spec.ts"
  status: passed
- description: "Playwright: premium/mass-migration-admin.spec.ts"
  status: passed
- description: "Playwright: premium/spot-check-live-preview-fragment-update.spec.ts"
  status: passed

# Phase 3 — Qualitative code review

- **Completion grep**: `rg -Fl '{!! $sekAttr !!}' site/web/app/themes/sage/resources/views/blocks/ tests/e2e/fixtures/views/blocks/` returned exactly the 8 inventory files (content-22, cta-1, feature-layout-3, header-5, kitchen-sink, mass-migration-test, kitchen-sink-free, kitchen-sink-premium). `_test-data-dump.blade.php` absent (confirmed via `git status --porcelain` on that file — no changes).
- **Double-emission sweep**: `rg -Fn 'data-section-id' site/web/app/themes/sage/resources/views/blocks/ tests/e2e/fixtures/views/blocks/; echo "SWEEP_DONE exit=$?"` → `SWEEP_DONE exit=1` (zero hits, as required).
- **Per-root coverage**: read all 8 full diffs and the complete kitchen-sink.blade.php file (319 lines) directly. Each file is single-root (opening tag matches its own closing tag at file end: `content-22`/`cta-1`/`feature-layout-3` → `</section>`, `header-5` → `</header>`, `kitchen-sink`/`mass-migration-test` → `</div>`, both e2e fixtures → `</section>`). Every root carries `{!! $sekAttr !!}` exactly once. No multi-root templates found, matching the generator's claim.
- **Marker placement**: in all 8 diffs, `{!! $sekAttr !!}` sits flush against the preceding attribute's closing quote with no generator-added space (e.g. `class="section_content22"{!! $sekAttr !!}>`), unescaped `{!! !!}` form used throughout. `rg -F '$sekAttr ??' site/web/app/themes/sage/resources/views/blocks/ tests/e2e/fixtures/; echo "SWEEP_DONE exit=$?"` → `SWEEP_DONE exit=1` (zero defensive-guard hits — the undefined-variable-fatal audit property is intact).
- **Kitchen-sink red herring intact**: read lines 8–11 of `kitchen-sink.blade.php` directly — the hidden `sectionId` field's `<pre>{{ $data['sectionId'] ?? 'EMPTY' }}</pre>` display is untouched; the diff only touches line 1.
- **Byte-minimality**: every one of the 8 diffs is a single-line change (`1 insertion, 1 deletion` per file except the two fixture blades which show as `1,1` context-shifted lines beneath an untouched comment block) — no class renames, no restructuring, no whitespace reflow beyond the marker insertion and (for kitchen-sink) the anchor replacement.
- **Surface containment**: `git status --porcelain` (excluding this task's own bookkeeping artefacts) shows exactly the 8 inventory files, all `M`. No PHP file, no `src/`, no spec file touched. No deviation was recorded and none was needed.

No issues found. Feedback section omitted per template rules.

# Verdict
verdict: pass
iteration: 1
