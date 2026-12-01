## Session 26 - 2026-10-01T15:45:00Z

### Task: ms-7-review - Phase 7 review - instrumentation + deploy-readiness
**Status**: passed
**Complexity**: 1hr

### Review Outcome

The Phase 7 review assessed the instrumentation and deploy-readiness implementations across two tasks: ms-7-1 (PostHog event hooks) and ms-7-2 (OG images, sitemap, robots.txt, netlify.toml). The review verdict was **APPROVE** with a single Low-severity finding (L1) that was subsequently remediated via review-fix.

**Review Summary**: Phase 7 delivers both acceptance-criterion halves cleanly. The analytics hooks are present and provably inert without a key (static guard, build dead-code elimination, live zero-network verified), and the four deploy artefacts (sitemap excluding `/article`, per-page 1200×630 OG PNGs, `site`-derived robots endpoint, `base`-less adapter-less `netlify.toml`) are all present and placeholder-driven. All marketing gates (type-check, build, test) remain green. The cookieless config honours every Privacy-Notice claim without altering the notice itself. A5 (analytics posture) stays Pending with code-side reconciliation complete; live-data validation is deferred to the follow-up live-wiring spec.

### Review Findings

**Low Severity:**
- **L1 — OG re-render environment-dependent on host-installed fonts**: `scripts/build-og-images.mjs` rasterizes SVG `<text>` through sharp→libvips→librsvg→Pango/fontconfig, which resolves `font-family="Bitter"/"Manrope"` against fonts installed on the rasterizing machine, not the project's self-hosted faces. The committed PNGs are correct; this is documented as a bound of the "run once, commit the output" contract. However, the rasterizer is not reproducible in a font-less environment, silently substituting a generic fallback. Hardening recommendation: embed the glyphs/paths or reference a bundled font file so the rasterizer is self-contained.

**Critical / High / Medium**: None. Appendix A verdict (instrumentation & deploy-readiness audit) MET with no red gates.

### Human Decisions

**Decision 1: Code Findings** — REQUEST_CHANGES "fix all". The single Low finding (L1) was directed to review-fix for remediation. The three maker-visible decision points (SVG+sharp OG approach, robots-as-endpoint, A5 stays Pending) were accepted as no-redo.

**Decision 2: Lessons** — Approve (no-op). The review recommended no new lessons, no weight adjustments, no deprecations/merges. No lesson-index edits required.

**Decision 3: Template Catalogue** — Approve both recommendations. Two template edits to `.context/praxis/templates/generator/general.md` § Self-Contained Astro Subpackage were applied by review-fix:
1. Recommendation 1: Add a caveat that rasterizing SVG `<text>` via sharp/satori/libvips resolves `font-family` against the rasterizing environment's fontconfig, not the project's self-hosted faces; the task should bundle the brand `.ttf`/`.otf` faces + a single-`<dir>` `fonts.conf` with `FONTCONFIG_FILE`/`FONTCONFIG_PATH` set before a dynamic sharp import, or embed glyph paths.
2. Recommendation 2: Formalize the three recurring in-prompt customisations (empty `context[]`, annotated runtime-read list, and the subpackage-scoped `validations` correction) as the sub-profile's default shape so each config/scaffold task references them rather than re-deriving.

### Remediation Applied

**Review-fix scope**: Fix the single L1 finding (OG font reproducibility). Apply both template-catalogue edits. No lesson changes.

**Code changes**:
- **`marketing-site/scripts/build-og-images.mjs`**: Rewritten to bundle brand fonts. Added `configureFonts()` function that writes a generated `fonts.conf` to an OS-temp cache dir pointing ONLY to the bundled `scripts/og-source/fonts/` folder, sets `FONTCONFIG_FILE`/`FONTCONFIG_PATH` env vars, and runs **before** sharp is loaded. Sharp is now a dynamic `await import('sharp')` (not static top-of-file) so libvips/fontconfig initialise against the bundled-only config. Because `FONTCONFIG_FILE` fully replaces the default fontconfig config, the host's system/user font directories are no longer consulted — `"Bitter"`/`"Manrope"` resolve to the committed faces regardless of host setup. Header FONT CAVEAT block rewritten to SELF-CONTAINED FONTS block documenting the mechanism.
- **`marketing-site/scripts/og-source/fonts/Bitter-Variable.ttf`**: New bundled OFL face (329 KB), byte-identical to the host-installed face the original authoring session used.
- **`marketing-site/scripts/og-source/fonts/Manrope-Variable.ttf`**: New bundled OFL face (165 KB), byte-identical to the host-installed face the original authoring session used.
- **`marketing-site/scripts/og-source/fonts/OFL.txt`**: New SIL Open Font License 1.1 text + per-family reserved-name/copyright notices.
- **`marketing-site/public/og/*.png`**: Regenerated via the hardened script; all five are 1200×630 RGBA and byte-identical (md5) to the committed artefacts.

**Template changes**:
- **`.context/praxis/templates/generator/general.md` § Mode-B sub-profile: self-contained-astro-subpackage**: Added Rec 1 (SVG-rasterization font caveat paragraph after the editorial carve-out) and Rec 2 (formalize the three recurring customisations as default sub-profile guidance). Both cited to ms-7-review Section 3.

**Lessons**: None applied. Decision 2 was Approve (no-op); no lesson-index changes. Flag-don't-create note for a possible future `re-read-globals-replaced-by-late-loading-libraries` lesson on a second occurrence — not created (single occurrence).

### Validation After Review-Fix

All marketing-scoped gates remain green:
- **Type-check** (`astro check`): PASS — 48 files, 0 errors / 0 warnings / 0 hints
- **Test** (`vitest run`): PASS — 2 files, 53/53 passing
- **Build** (`astro build`): PASS — 7 pages; sitemap-index + OG PNGs + robots.txt emitted

OG-specific verification:
- `npm run build:og` re-ran clean; all five `public/og/*.png` are 1200×630 RGBA and byte-identical (md5) to the committed PNGs.
- `dist/og/*.png` all 1200×630 RGBA after `marketing-build`.
- Sitemap still excludes `/article` (confirmed via rg).

**Reproducibility proof**: Rendered `home.svg` through a fontconfig config pointing at an empty font dir; the output md5 differed from the committed `home.png`. Because `FONTCONFIG_FILE` fully replaces the default config, this confirms host/system fonts do not leak in and the on-brand render comes specifically from the committed bundled faces. A font-less environment therefore reproduces the exact committed PNGs.

### Coordination Notes

All four standing coordination notes remain open and re-carried to their owning specs/phases:

1. **[ms-7-1] analytics-posture code-side cookieless config reconciled**: Code-side reconciliation complete; live key + runtime-data wiring still owned by the follow-up live-wiring spec. A5 terminal state is Pending (code side now in place and verified inert + cookieless-with-test-key; live-data validation genuinely deferred).

2. **[ms-7-2] netlify.toml + sitemap `site` deploy-ready, no live wiring**: Deploy config is deploy-ready but live infrastructure (domain, DNS, Netlify wiring) is owned by the follow-up live-wiring spec.

3. **[ms-6-2, re-carried] starter-kit README manual wp.org prerequisite via placeholder URL**: Owned by the wp.org-publication spec; mechanical URL swap once the plugin is live.

4. **[ms-6-1 → ms-8-2] gitignored starter-kit ZIP must be committed/regenerated in the extracted repo**: Owned by Phase 8 (repo extraction, ms-8-2).

Deploy-ready state confirmed: no `.env*` file in the tree, no `posthog-js` dependency, no real PostHog key, no real domain (placeholder `example.invalid`), no Netlify account/site IDs. Live wiring is explicitly the follow-up spec's.

### Phase Boundary

Phase 7 is complete. `current_phase` advances to 8 and `next_task` advances to `ms-8-1` (Make docs-site self-contained). Phase 8 contains two tasks: ms-8-1 (depends on ms-1-2, passed) and ms-8-2 (depends on ms-8-1, ms-7-1, ms-7-2, all passed). The first eligible is ms-8-1. Note that Phase 8 applies an "Before Phase 8 (extraction is irreversible)" review trigger before ms-8-2's extraction — the full-spec review gates extraction itself, so ms-8-2's human review will be coordinated with ms-review-full.

### Lessons Applied

None (no new lessons prescribed; Decision 2 was Approve with no changes).

### Next Action

Phase 8 begins with `ms-8-1`: Make docs-site self-contained (internalize its monorepo-root token import). This task is a prerequisite for `ms-8-2` (repo extraction), which is where the actual git operations (git-filter-branch, submodule wiring, etc.) run under human approval. All Phase 7 acceptance criteria are met with no standing blockers.
