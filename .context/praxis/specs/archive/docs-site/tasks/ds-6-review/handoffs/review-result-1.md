# Review Result — ds-6-review (Phase 6: Defining Sections, developer track)

**Verdict: APPROVE**

**Report**: `.context/praxis/specs/docs-site/reviews/phase-6-review.md` (first review — no
prior report existed; diff scoped to the full phase range `2042d2b4..HEAD`, ds-6-1 commit
`f0ce5e2a`).

## Scope reviewed

Phase 6 = one implementation task **ds-6-1** (seven `defining-sections/*.mdx` dev-track
pages authored in place over ds-2-1 stubs) + this review. ds-6-1 ran one iteration
(evaluator iter-1 High → generator iter-2 fix → evaluator iter-2 pass).

## Validation gates

| Check | Status |
|-------|--------|
| docs-build (`cd docs-site && npm run build`) | PASS — exit 0, 35 pages, only pre-existing diff-unrelated warnings |
| Generated-fragment integrity (`git status --porcelain _generated/` + `npm run check:field-reference`) | PASS — dir EMPTY, check exit 0 |
| Type-check / Lint / Tests / Build (root) | N/A — no source touched |
| docs-test | N/A — no generator unit surface added |

## Findings

- **Critical / High / Medium: none.** The one in-phase High (evaluator iter-1: a
  `global.yaml`-gating clause in `config-editor.mdx` breaching Premium tier-label
  discipline) was fixed in iter-2 and independently re-verified clean (gating-mechanics
  grep → 0 hits across all seven pages).
- **L1** — `cli.mdx:33` cites the CLI bundle as `plugin/cli/sek.js`; the real artifact is
  `site/web/app/plugins/section-editor-kit/cli/sek.js` (per `cli/vite.config.js` outDir +
  fileName). Loose shorthand; documentation-precision only.
- **L2** — `field-types.mdx:3` frontmatter `description` ("Every built-in field type …")
  reads catalogue-like while the page is scoped as the guide. Inherited from the ds-2-1
  stub; author-in-place discipline correctly preserved it, so this is a tension, not a
  breach. A description-value tweak (not a re-slug/key-add) would align it.

Both Low findings are optional — addressable in a review-fix pass or deferred to the ds-9-1
polish sweep. Neither blocks approval.

## Phase-6 focus verification (all independently re-run in this review)

- **Content accuracy vs source** — spot-checks all matched: render-pipeline prose vs
  `SectionRenderService.php` / `SectionRenderer.php` / `helpers.php` (`renderSection`/`render`
  entry points, `sek-preview-error`, orphan-skip, `sek/render_mode` `'sage'` default,
  `blocks.`/`sections.` allowlist, `sek()`/`sek_text()` → `do_shortcode` +
  `sek_text_value`); live-preview contract vs `live-preview-theme-guide.md` (`$sekAttr`
  empty-on-live, `data-sek-sections`, optional idempotent `sekInit`/`sekDestroy`); CLI vs
  `bin.js` (`add-section`/`add-type`/`edit-type`) + `add-section.js` `toTemplatePath()`
  (classic-theme caveat accurate); Config Editor vs free `AdminPages.php`
  (`dashicons-editor-code`, `manage_options`, `admin-post.php`, `migrations` repeater). No
  material inaccuracy.
- **Generated-fragment discipline** — no `_generated/*` hand-edited; all four fragments
  (`select`, `text`, `children`, `global-section`) INCLUDED via ESM import. PASS.
- **Field-types page = guide, not catalogue** — concept material + common base + how-to-read
  + three worked fragment examples present; no per-type enumeration. PASS.
- **Include-mechanism correctness** — all four imports use the correct three-`../` depth
  (`../../../lib/field-reference/_generated/<type>.mdx`) with PascalCase bindings under hand
  prose. PASS.
- **Premium tier-label discipline** — existing `Premium.astro`/`PremiumAside.astro` used
  (no new component); gating sweep → 0 hits. PASS.
- **Field-type count** — no stale "32"; "43 at the time of writing" used, matching the 43
  `_generated` fragments. PASS.
- **Author-in-place** — all seven pages keep quoted `title` + `description` only, no added
  sidebar/order/template keys, no re-slug; `astro.config.mjs`, `reference/`, and
  `_generated/` untouched (`git diff --name-status 2042d2b4..HEAD`). PASS.
- **MDX-comment hazard** — no live `{/* */}` comments. PASS.

## Lesson alignment (ds-6-1)

All three prescribed lessons CONFIRMED against diff + built content:
`schema-generation-invariant` (fragments included, dir clean, check passes),
`spec-assumption-verification` (caught the `COMMON_OPTION_HANDLES` pointer drift, the stale
README "32", and a fabricated theme-guide URL — two+ concrete catches),
`test-failures-never-out-of-scope` (docs-build green both iters, warnings correctly triaged
as pre-existing). No discrepancies. No new lessons / weight changes recommended.

## Coordination-note sweep

- **ds-6-1 → ds-8-1** (field-type reference scope) — present, unconditional, correctly
  asserts a per-type reference page for EVERY field type (NOT a consolidated catalogue) so
  the "every field type has a reference page" acceptance criterion survives the
  guide/catalogue split; also carries the ds-3-2 `select.mdx` proof-page disposition to
  ds-8-1 / ds-9-1. **Re-carry (legitimately deferred; ds-8-1 not yet run).**
- **ds-4-2 notes** (deferred admin captures, UsageIndexer mismatch, `WP_DEBUG_DISPLAY`
  re-shoot) — **Re-carry**, owned by the ds-9-1 top-up, outside Phase 6's boundary.

No open note left un-dispositioned. No note required flipping to `(closed: …)` this phase.

## AVL

A2 correctly left **Pending** — ds-6-1 recorded supporting-but-not-closing evidence without
overclaiming to Confirmed; no `spec.md` edit this phase. No finding.

## Next step

Human decision gate: present APPROVE. No review-fix is required to pass the phase; if the
orchestrator/human elects to clear the two Low nits, a minimal review-fix could adjust
`cli.mdx:33` (bundle-path shorthand) and optionally `field-types.mdx:3` (description),
otherwise defer both to the ds-9-1 polish sweep. Do NOT run git commit (orchestrator's
responsibility); no fixes applied in this review step.
