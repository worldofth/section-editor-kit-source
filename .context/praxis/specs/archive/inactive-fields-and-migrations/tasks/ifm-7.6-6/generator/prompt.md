# Generator: ifm-7.6-6 — Mass-migration preview popup, live-preview layout parity (regression fix)

You are fixing a real regression. The mass-migration preview popup (the iframe-in-dialog component introduced by ifm-7-2) still does not render the section in a way that visually matches the live preview surface, even after a review-fix attempt (commit c16c2634, landed during ifm-7.5-review) tried to replace the original stylesheet-link approach with a full `wp_head()` + `wp_footer()` envelope.

The user's report:
- Some content is being added correctly now (the envelope structurally looks closer to right).
- BUT styles are being **inlined in the footer in some weird way** and the result is still very different from the live preview.
- Original spec intent was to **use the same Sage layout + template as the live preview**, with the preview-reload script and adjacent unrelated sections stripped. Instead the popup currently shows a fragment with a divergent style envelope.

The previous fix was applied via review-fix, which has no evaluator step. That is the systemic reason this regressed without anyone noticing — the assumption that the envelope approach worked was never independently checked. This task exists to close that gap.

## Acceptance criteria

1. The preview popup iframe renders the target section with **visual parity** to how that same section renders on the live frontend (modulo: no preview-reload script, no adjacent sections from other rows of the page, no admin-bar). Parity is judged by side-by-side screenshot comparison of the popup and the live frontend rendering of the same post.
2. The preview popup does NOT include the preview-reload script (it should not auto-reload on edits).
3. The preview popup does NOT include adjacent sections from the same post — only the section being previewed.
4. The implementation reuses or closely mirrors `PreviewController::renderFullPage()` (the live preview path), rather than continuing to compose an envelope client-side from `wp_head()`/`wp_footer()` snippets if that approach is what's causing the inlined-footer-styles symptom.
5. Type-check, lint, test, build, php-test all pass. The browser gate is **agent-browser against the live premium docker site**, not a Playwright spec — a Playwright spec is a bonus if cheap to author, but agent-browser is the load-bearing acceptance signal (per `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson).

## Investigation discipline

Do NOT propose a fix before you have reproduced the problem and diffed the popup's rendered HTML against the live frontend's rendered HTML. The user's hypothesis ("styles inlined in the footer in some weird way") is a symptom, not a root cause — confirm it, find the cause, then fix the cause.

Suggested investigation steps (adjust as the evidence demands):

1. Open the premium docker site in agent-browser. Navigate to a post with a section the popup can target. Take a screenshot of the live frontend rendering (the reference).
2. Navigate to the mass-migration admin page. Trigger the preview popup for the same section. Take a screenshot.
3. Inspect the iframe's `srcdoc` (or use devtools to view source on the iframe document). Compare the rendered HTML head/body/footer to the live frontend's head/body/footer for the same post. Identify the precise divergence.
4. Once you understand the divergence, decide the fix: either (a) change `PreviewController::renderFragments()` (and friends) to use the same template-render path as `renderFullPage()` and add a stripped-down "fragments mode" that the iframe consumes wholesale, or (b) keep the envelope approach but fix whatever is causing the footer-style inlining.

Approach (a) is what the original spec called for. Approach (b) may be acceptable if you can demonstrate the cause is an isolated bug rather than an architectural mismatch. Bias toward (a) unless (b) is clearly simpler AND the result is byte-faithful to the live preview after the cosmetic strips.

## What's in scope

- `site/web/app/plugins/wp-component-editor-pro/src/admin/mass-migration/MassMigrationPreviewDialog.tsx` (the React component that builds `srcdoc` from the envelope response)
- `site/web/app/plugins/wp-component-editor/includes/PreviewController.php` (`renderFragments`, `renderEnvelope`, `renderFullPage`, `renderTemplate`, `injectPreviewScripts` and any helpers used by these)
- Any PHPUnit test under `site/web/app/plugins/wp-component-editor*/tests/` that exercises `PreviewController`
- The `wcpMassMigration` JS global injection point in `AdminPages.php` if a new field is needed (e.g., a route to a stripped-layout endpoint)
- Tests: a Playwright spec is welcome but agent-browser is the gate. PHPUnit coverage for any new PreviewController code path is required if logic shifts on the PHP side.

## What's NOT in scope

- Changes to the live preview surface itself (`renderFullPage` should keep working exactly as it does today for the existing live preview consumers; only the fragments/popup path is being repaired).
- Refactoring `MassMigrationPreviewDialog`'s dialog UX (the popup chrome, the rule/scope banner, the close button etc. all stay). Only the iframe content source changes.
- Touching any other Phase 7.6 spec (ifm-7.6-1..5) — those are independent coverage adds.

## Lessons load-bearing for this task

- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 5) — the browser gate is agent-browser. Playwright is a bonus, not a substitute.
- **`bundle-rebuild-precondition-for-typescript-regressions`** (weight 5) — if you touch `MassMigrationPreviewDialog.tsx`, run `npm run build:premium` before declaring the browser pass.
- **`portal-container-radix`** (weight ?) — the popup is a Radix Dialog; if you change anything about how it mounts, the portalContainer threading must remain intact.
- **`playwright-spec-multi-layer-assertion-shape`** (weight 4) — if you do author a Playwright spec, Layer 1 is the REST response shape and Layer 2 is the iframe's rendered DOM structure (assertable via `frameLocator(...).locator(...)`).

## Validation gates

- `npm run type-check`
- `npm run lint`
- `npm run test` (Vitest)
- `npm run build:premium` (and `build:free` if free-side files touched)
- PHPUnit free + premium suites
- **agent-browser visual confirmation on the premium docker site** — take before/after screenshots, attach to the handoff result so the evaluator can verify

If you author a Playwright spec, dispatch it via `npx playwright test --project=spot-check-premium ...` with the canonical `--output test-results/<name>` shape.
