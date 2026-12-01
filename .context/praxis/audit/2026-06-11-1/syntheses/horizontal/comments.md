# Horizontal Synthesis — comments

**Category:** comments
**Audit:** 2026-06-11-1
**Areas in scope (cross_cutting: true):** lib-migrations, php-free-plugin
**Total areas with at least one verified finding:** 1 (php-free-plugin)
**Areas with zero verified findings:** 1 (lib-migrations)

---

## 1. Header

Two areas were audited for the `comments` category: `lib-migrations` (src/lib/migrations/) and `php-free-plugin` (site/web/app/plugins/wp-component-editor/). Of these, one area — lib-migrations — returned zero verified findings; the other — php-free-plugin — returned two verified findings, both at low severity. Cross-area comparison is limited by the asymmetric finding distribution, but the zero-finding area's characteristics are structurally informative in their own right.

---

## 2. Cross-area patterns

No cross-area pattern qualifies under the two-area minimum for this category. Both in-scope areas were examined; only one (php-free-plugin) produced verified findings. The section below documents the single-area finding shape and the absence characteristic of the zero-finding area, per single-area horizontal synthesis protocol.

### Stale spec-phase forward references following completed work — php-free-plugin only

Both verified findings in php-free-plugin (`php-free-plugin-comments-1` and `php-free-plugin-comments-2`; `areas/php-free-plugin/handoffs/verifier-comments.md`) share a structural shape: commentary that was accurate at authoring time has been invalidated by subsequently completed work. In `php-free-plugin-comments-1`, a docblock in `PreviewController::renderPopupPage()` describes `renderEnvelope()` as a superseded "old approach" when the method is still active and called from `renderFragments()`; the misframing arose from a migration that left the retained consumer path undocumented. In `php-free-plugin-comments-2`, a forward-reference comment in `AssetLoader.php:113-115` asserts the CSS-enqueue branch "will no-op until wpi-4-2 or later adds CSS" — wpi-4-2 is now complete and added no CSS, rendering the comment a false activation signal. The shared characteristic is that both comments reference spec-phase work (a migration, a named spec phase) that has since concluded, and neither was updated when that work closed. The pattern is confined to php-free-plugin; lib-migrations shows no equivalent.

### Clean comment record in the presence of dense inline documentation — lib-migrations only

The lib-migrations area verifier re-read all five source files and specifically re-examined `migrateSections.ts`, which the recon plan flagged for "unusually dense" inline commenting. Zero findings were verified. The vertical synthesis (lib-migrations structural Pattern 2) identifies this as a positive signal: the density encodes cross-language parity obligations and non-obvious algorithm rationale tied to the `ifm` spec cycle, and no comment has outlived its phase-specific context. This characteristic — high comment volume, zero stale or misleading content — does not recur in php-free-plugin and therefore does not constitute a cross-area pattern, but it is the most structurally significant observation from the zero-finding area and is retained here for the distribution summary.

---

## 3. Distribution summary

The `comments` category distributes unevenly across the two in-scope areas. All verified findings (2) are concentrated in php-free-plugin at low severity; lib-migrations returned zero findings after full re-read of all five source files with no coverage gaps. The php-free-plugin findings cluster around a single failure mode — spec-phase forward references that were not retired when the referenced work completed — rather than scattered comment-rot or general authoring-discipline failures. The zero-finding area (lib-migrations) is characterised by intentionally high comment density serving cross-language parity documentation, a structural characteristic that the verifier confirmed reduces rather than elevates stale-comment risk. The severity distribution is uniformly low across findings that do exist; no high or critical comment-discipline failures were verified in either area.

---

## 4. Signal for the overview

The `comments` category produces a contained, low-severity signal: two findings in php-free-plugin both at low severity, zero findings in lib-migrations. The findings are not diffuse noise but a specific, named pattern — spec-phase forward references left in place after the referenced spec cycle completes — visible in `php-free-plugin-comments-1` (misleading "old approach" framing in `PreviewController`) and `php-free-plugin-comments-2` (stale wpi-4-2 forward reference in `AssetLoader.php`). This pattern is worth surfacing in the executive summary as a low-severity process signal: the plugin's comment discipline does not keep forward references current as spec phases close, which creates misread risk for future authors in two specific locations. The pattern is confined to php-free-plugin and is not systemic across both audited areas; it does not warrant a top-tier recommendation but should be noted alongside the php-free-plugin area's other incremental-inconsistency findings.
