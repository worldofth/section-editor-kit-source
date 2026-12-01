# Review-Fix Result — ms-7-review (Phase 7: Instrumentation + deploy-readiness)

Remediation of the human-approved findings from the Phase 7 review. Scope was
fixed at the preceding human-decision step (`human-decision-result-1.md`) and
honoured exactly: fix all code findings (one: L1), no lesson edits, apply both
template-catalogue edits.

## Findings Addressed

| ID | Severity | Finding | Decision | Disposition |
|----|----------|---------|----------|-------------|
| L1 | Low | OG re-render depends on host-installed fonts: `scripts/build-og-images.mjs` rasterizes SVG `<text>` via sharp→libvips→librsvg→Pango/fontconfig, resolving `font-family="Bitter"/"Manrope"` against the rasterizing machine's installed fonts, not the project's self-hosted faces. | REQUEST_CHANGES — fix all | **FIXED.** Rasterizer made self-contained: bundled the two brand faces into the repo and pointed fontconfig at ONLY them, so a re-run in a font-less environment reproduces the on-brand PNGs. |

No deferred findings. L1 was the only finding; Appendix A verdict was MET with no Critical/High/Medium. All three maker-visible decision points (SVG+sharp OG approach, robots-as-endpoint, A5 stays Pending) were human-accepted as no-redo and are unchanged.

## Code Changes

**Fix mechanism (reviewer's named hardening option: "reference a bundled font file from the script"):**

1. **`marketing-site/scripts/og-source/fonts/` (new):** committed the two variable OFL faces that produced the committed PNGs —
   - `Bitter-Variable.ttf` (329 KB) and `Manrope-Variable.ttf` (165 KB), byte-identical (md5-verified) to the host-installed faces the original authoring session used.
   - `OFL.txt` — SIL Open Font License 1.1 text + per-family reserved-name/copyright notices (OFL requires the licence accompany bundled fonts).

2. **`marketing-site/scripts/build-og-images.mjs` (rewritten):**
   - Added `configureFonts()`, which writes a generated `fonts.conf` to an OS-temp cache dir whose single `<dir>` is the bundled `scripts/og-source/fonts/` folder (plus a `<cachedir>` and two generic-family→brand-face safety remaps), then exports `FONTCONFIG_FILE`/`FONTCONFIG_PATH`.
   - `configureFonts()` runs **before** `sharp` is loaded, and `sharp` is now a **dynamic** `await import('sharp')` (was a static top-of-file import) so libvips/fontconfig initialise against the bundled-only config. A static import would be hoisted and initialise fontconfig before the env vars were set.
   - Because `FONTCONFIG_FILE` fully replaces the default fontconfig config, the host's system/user font directories are no longer consulted — `"Bitter"`/`"Manrope"` resolve to the committed faces regardless of what is (or isn't) installed on the machine.
   - Rewrote the header FONT CAVEAT block into a SELF-CONTAINED FONTS block documenting the new mechanism. The 1200×630 dimension assertion and the one-shot/commit-the-output contract are unchanged.

The five `scripts/og-source/*.svg` sources were left unchanged (still human-editable, still name `font-family` by family) — resolution is now deterministic via the bundled config, so no SVG-to-path conversion was needed and the edit-copy-then-re-run workflow is preserved. The five `public/og/*.png` were regenerated and are **byte-identical** to the committed artefacts (no diff) — the hardening changed reproducibility, not output.

Note: fontconfig/FreeType read TTF/OTF, not woff2, so the bundled faces are the variable `.ttf` files even though the site self-hosts woff2 at runtime via the Astro Fonts API. This is noted in the template caveat too.

## Lesson Changes Applied

None. Decision 2 was Approve (no-op): no new lessons, no weight changes, no deprecations/merges. `lessons/index.yaml` untouched. (The flag-don't-create note for a possible future `re-read-globals-replaced-by-late-loading-libraries` lesson remains a flag; not created — single occurrence.)

## Template Catalogue Changes Applied

Both edits applied inline to `.context/praxis/templates/generator/general.md` § `### Mode-B sub-profile: self-contained-astro-subpackage`:

1. **Recommendation 1 (SVG-rasterization font caveat).** New bolded paragraph after the editorial carve-out paragraph (before the `#### Named content-authoring variant` heading): rasterizing SVG `<text>` via `sharp`/`satori`/libvips resolves `font-family` against the rasterizing environment's fontconfig, not the project's self-hosted faces; make the step self-contained by bundling the brand `.ttf`/`.otf` + a single-`<dir>` `fonts.conf` with `FONTCONFIG_FILE`/`FONTCONFIG_PATH` set before a dynamic `sharp` import, or by embedding glyph paths; note TTF/OTF-not-woff2; name the mechanism as a planned prerequisite. Cites ms-7-2 / ms-7-review L1.

2. **Recommendation 2 (formalize the three recurring in-prompt customisations).** New bolded paragraph after the four-leg bullet list: treats (1) empty `context[]`, (2) the annotated runtime-read list, and (3) the subpackage-scoped `validations` correction as the sub-profile's default shape, cited rather than re-derived. For (3) it spells out that `create-tasks` defaults to the root-scoped `[type-check, build]`/`[build]` tokens (which resolve to `not-applicable` for a sub-package and skip the real gates) and must be corrected to `marketing-*`/`docs-*` tokens from `config/commands.json`, and that **there is no `*-lint` token** (do not invent one). Cites ms-7-review Section 3 Rec 2.

## Validation Results

All marketing-scoped gates (from `config/commands.json`) green, run from `/data/projects/wp-component-editor/`:

| Gate | Token | Result |
|------|-------|--------|
| Type-check | `marketing-type-check` (`astro check`) | PASS — 48 files, 0 errors / 0 warnings / 0 hints |
| Test | `marketing-test` (`vitest run`) | PASS — 2 files, 53/53 (voice gate over BaseLayout + per-page edits) |
| Build | `marketing-build` (`astro build`) | PASS — 7 pages; sitemap-index + OG PNGs + robots.txt emitted |

OG-specific deploy re-asserts (fix touched the OG build path):
- `npm run build:og` re-ran clean; all five `public/og/*.png` are 1200×630 RGBA and byte-identical (md5) to the committed PNGs.
- `dist/og/*.png` all 1200×630 RGBA after `marketing-build`.
- Sitemap still excludes `/article` (`rg -c article dist/sitemap-0.xml` → exit 1, no match).

**Reproducibility proof (that the bundled fonts — not leaked host fonts — do the rendering):** rendered `home.svg` through a fontconfig config pointing at an *empty* font dir; the output md5 differed from the committed `home.png` (`b74d…` vs `45e7…`). Because `FONTCONFIG_FILE` fully replaces the default config, this confirms host/system fonts do not leak in and the on-brand render comes specifically from the committed bundled faces. A font-less environment therefore reproduces the exact committed PNGs.

## Files Changed

- `marketing-site/scripts/build-og-images.mjs` — modified (self-contained font config + dynamic sharp import)
- `marketing-site/scripts/og-source/fonts/Bitter-Variable.ttf` — new (bundled OFL face)
- `marketing-site/scripts/og-source/fonts/Manrope-Variable.ttf` — new (bundled OFL face)
- `marketing-site/scripts/og-source/fonts/OFL.txt` — new (SIL OFL 1.1 + notices)
- `.context/praxis/templates/generator/general.md` — modified (Rec 1 + Rec 2)
- `marketing-site/public/og/*.png` — regenerated, byte-identical (no diff)

No `git add`/`git commit` run — orchestrator owns the commit.
