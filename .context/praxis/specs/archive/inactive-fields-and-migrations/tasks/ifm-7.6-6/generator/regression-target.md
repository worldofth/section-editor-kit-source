# Regression Target: ifm-7.6-6

## The bug, in one sentence

The mass-migration preview popup's iframe content does not visually match the same section's live frontend rendering — the iframe shows the section with diverging styling (user reports: "styles are inlined in the footer in some weird way and it's all very different from the live preview").

## What "match the live preview" means

A user opens the live preview for a published page → sees a section rendered in its real frontend appearance. The same user then opens the mass-migration admin, clicks "Preview" on a pending migration row that targets that same section → the popup iframe should show that **same section, rendered in the same Sage layout, with the same theme styles applied, the same fonts, the same colours, the same spacing**.

Acceptable cosmetic differences:
- The popup iframe shows ONLY the section being previewed, not the adjacent sections of the page. (Strip them.)
- The popup iframe does NOT include the preview-reload script. (The reload script is for the live editor flow; the popup is a static preview.)
- The popup iframe may be narrower/shorter than the live page (it's in a dialog). Responsive styling should adapt naturally.

Unacceptable differences (the symptoms to fix):
- The popup shows the section with a different style envelope than the live preview (e.g., different background, different typography, missing Tailwind layers).
- Styles appear "inlined in the footer" — implying Sage's `wp_footer()` is emitting inline `<style>` content that lands in the wrong place in the iframe document.
- Any visible regression vs the live preview's appearance of the same section.

## Original spec intent (from the user, this task's authoring conversation)

> The initial spec when this was created was to use the same layout and template as the live preview but without the reload script and the additional sections. Instead we got something new with only a link to the styles which doesn't make sense and didn't really follow through with what was discussed. The attempted fix [c16c2634] looks technically a bit more correct as I can see stuff being added in correctly, but for some reason the styles have been inlined in the footer in some way and it's all very different from the live preview.

Translation:
- The intended approach was: reuse the live preview's `renderFullPage()` path (full Sage template render), but with the reload-script injection removed and the rendered output scoped to a single section instead of the whole page.
- The actually-implemented approach was: a separate `renderFragments()` + `renderEnvelope()` path that doesn't share the full-template-render code path.
- The first attempt (ifm-7-2) used a single stylesheet link → mostly unstyled fragment.
- The second attempt (c16c2634) used a `wp_head()` + fragment + `wp_footer()` envelope → closer structurally, but still wrong.
- This task's intent: bring the popup all the way to live-preview parity, with no remaining cosmetic divergence beyond the documented strips.

## Why this slipped through

The c16c2634 fix was applied via the praxis `review-fix` pipeline step. That step has NO evaluator phase — it goes generator-only and the work is presumed-correct without independent verification. The fix's correctness was assumed, not measured. This task is structured deliberately with the normal generator → evaluator → documentation shape so an evaluator independently verifies the result via agent-browser screenshots before the task can pass.

## Diagnostic hypotheses (starting points, not gospel)

The generator should validate or discard each of these via actual investigation:

1. **Sage emits inline styles via `wp_footer`** — Vite's HMR client or Sage's runtime style injection may emit `<style>` blocks inside the `wp_footer()` output. When those land at the end of `<body>` (as the envelope places them), they're loaded AFTER the section markup and may cascade differently than when they land in `<head>` (where the live preview's full template render puts them via the Sage layout's `<head>` block).

2. **Sage layout markup is required for cascade** — the live preview's `app.blade.php` (or similar root layout) may wrap content in elements with body classes, custom data attributes, or container divs that the section's CSS selectors target. Without that wrapper, the section's styles miss their selectors.

3. **The fragment renderer is rendering the section's view but bypassing the Sage layout entirely** — meaning the section markup is correct but the surrounding layout shell is absent. This is the most likely root cause given the user's description.

4. **Asset URL resolution** — if `wp_head()` is called against a different post-type context than the live preview, it may resolve different Vite manifest entries, missing some bundles.

## Definition of done

- A user can open the mass-migration admin, click Preview on a pending change, and see a popup whose section rendering is visually indistinguishable from the live preview of the same section (modulo the documented strips: no reload script, no adjacent sections).
- The before/after agent-browser screenshots are attached to the generator handoff so the evaluator can confirm the parity claim.
- All mechanical gates green.
