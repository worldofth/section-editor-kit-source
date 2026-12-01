# Review-Fix Result — ds-5-review (iteration 1)

Executed the human-decision routing: **REQUEST_CHANGES on code findings (fix
all)**, **APPROVE on lessons + templates**. Both open code findings remediated.
No lesson-index or template-catalogue edits (Decisions 2 & 3 approved with no
mutating recommendations).

## M1 (Medium) — `sek_text()` provenance corrected

**Finding:** `sek_text()` was described as a *theme* helper on two pages, but it
is a **plugin-provided global**. Verified against
`site/web/app/themes/starterkit-classic/inc/helpers.php`, whose header states
`sek_text()` and `sek()` "come from the plugin … intentionally NOT redefined
here"; only `sek_image()` / `sek_image_url()` / `icon()` are theme-defined and
delegate to the plugin `sek()`.

**Fix (prose edits, no mechanics/build-flag exposition introduced):**

- `docs-site/src/content/docs/core-concepts/handles-and-blade.mdx` § Output
  helpers — rewrote the helper list to split provenance: `sek_text()` is a
  **plugin-provided global** (themes deliberately don't redefine it);
  `sek_image()` / `icon()` are **theme helpers** defined in the starter kit's
  `inc/helpers.php` that delegate to the plugin. Corrected the closing invariant
  line accordingly (the plugin owns `$data` + `$sekAttr` **and the `sek_text()`
  global**; image/icon rendering is the theme's).
- `docs-site/src/content/docs/getting-started/your-first-section.mdx` Step 2 —
  changed "`sek_text()` is one of the theme's output helpers" to "`sek_text()` is
  a plugin-provided global helper", keeping `sek_image()` / `icon()` attributed
  to the theme.

## L1 (Low) — picker screenshot re-captured with the Docs Demo card in frame

**Finding:** `ds-5-1/handoffs/screenshots/01-add-section-picker-docs-demo.png`
did not visually show the "Docs Demo" card (it was below the captured scroll
position on the original full-page shot).

**Fix (main-thread agent-browser job, per the review-fix phase guard — NOT a
dispatched sub-agent; fixture isolation honoured):**

1. Re-staged the throwaway `docs-demo` section (`blocks/docs-demo.yaml` +
   `blocks/docs-demo.php` + one `main.yaml` registration line) — same throwaway
   handle, confirmed absent before re-staging.
2. `set media reduced-motion` first; logged in; opened the Fieldwork editor;
   clicked **Add a section**; scrolled the **Docs Demo** card into view and gave
   it a temporary red outline for legibility.
3. Captured a viewport screenshot (not full-page) so the card is centred and
   unmistakable, overwriting
   `ds-5-1/handoffs/screenshots/01-add-section-picker-docs-demo.png`. The new
   image shows the "Add a section" dialog with the highlighted **Docs Demo**
   card (content category, layout icon). I did NOT add the section to the page
   this pass, so no page `_sek_data` state changed.
4. **Hand-reverted** the fixture (Edit for the `main.yaml` line, `rm` for the two
   untracked files; no `git checkout`).

**Fixture-isolation proof:** `git status --porcelain
site/web/app/themes/starterkit-classic/` → **empty** after revert.

## Validation after fixes

- `cd docs-site && npm run build` → **exit 0**, 35 pages built (only the
  pre-existing unrelated sitemap warning). The M1 prose edits build clean.
- Theme fixture git-clean (above).
- Scope of this review-fix commit: the two MDX pages (M1) + the re-captured
  screenshot 01 (L1) + this handoff and the review-task handoff bookkeeping. No
  source/PHP/sidebar/`astro.config.mjs` touched.

## Findings status

| Finding | Severity | Disposition |
|---------|----------|-------------|
| M1 — sek_text provenance | Medium | **Fixed** (both pages) |
| L1 — picker screenshot framing | Low | **Fixed** (re-captured, card in frame) |

Lessons re-applied during the fix: `fixture-isolation-for-round-trip-tests`
(re-stage/revert with git-status proof), `live-user-reproductions-belong-to-agent-browser-not-playwright`
(re-capture via agent-browser main-thread, no Playwright),
`review-fix-all-scope` (the Low was fixed, not skipped as cosmetic),
`test-failures-never-out-of-scope` (rebuild confirmed green before close).
