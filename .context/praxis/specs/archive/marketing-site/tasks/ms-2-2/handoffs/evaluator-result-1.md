# Evaluator Result: ms-2-2

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: passed
  browser: not-applicable
  overall: passed

Root repo-root `type-check`/`lint`/`test`/`build` are `not-applicable` — root suites do not cover the isolated `marketing-site` package (Isolated Sub-Package profile). `validations` for this task is `[marketing-type-check, marketing-build]`; both ran against the live `config/commands.json` entries:

- `marketing-type-check` (`cd marketing-site && npm run type-check`) → exit 0. `astro check` — Result (25 files): 0 errors, 0 warnings, 0 hints.
- `marketing-build` (`cd marketing-site && npm run build`) → exit 0. `[build] Complete!` — 1 page built to `dist/`.

`marketing-test` is not in this task's `validations` array (these sections are not under the brand-voice gate's `src/pages`/`src/content` scan) and was correctly not run as a gating check. `browser` is not in `validations` (non-interactive presentational sections) — set `not-applicable` per the task prompt.

Both gating checks are green; no failures to report, so the `errors` section is omitted.

# Qualitative Feedback

No issues found. Evidence:

- **Section parity**: all eight components exist at `marketing-site/src/components/sections/{Footer,CtaBand,ConvertBand,ProseBand,ProseCardDark,CardGrid,MechanismGrid,ArticlesTeaser}.astro`. A line-by-line diff of each against its `playground/src/components/sections/*.astro` source shows zero markup/class/prop/slot/`{expr}` differences — every diff line is comment-only prose (em dash → ASCII dash, "component" → "section", "block" → "style tag", `playground.css` → `global.css` naming, and appended lift-provenance notes), consistent with the generator's documented voice-gate sweep. `MechanismGrid.astro` imports `Card`/`ArrowLink`, `Footer.astro`/`CtaBand.astro`/`ConvertBand.astro` import `Button`, and `ArticlesTeaser.astro` imports `ContentCard`, all via `../elements/*.astro` (confirmed by `rg -n "^import" marketing-site/src/components/sections/*.astro`) — no inline re-implementation.
- **Per-component reduced-motion present**: `rg -l 'prefers-reduced-motion' marketing-site/src/components/sections` returns only `CardGrid.astro`. Cross-checked against the playground sources: of the 8 sections in scope, only `playground/src/components/sections/CardGrid.astro` carries a `prefers-reduced-motion` block (the playground-wide list of files with this block is `MechanismSpine`, `StarterKitHero`, `LivePreview`, `SiteHeader`, `CompareMatrix`, `CardGrid`, `ArticleHero` — none of the other 7 in-scope sections are in that list). The block was ported verbatim. No dropped motion guard.
- **Vertical rhythm relocated to global.css**: `rg -n 'sek-section-gap|sek-strip-pad|background-strip|48rem' marketing-site/src/styles/global.css` returns 7 matches (the `:root` declaration, the `@media (max-width: 48rem)` mobile override, and all four `.section`/`.background-strip` rules); `sek-header-gap` is also present (lines 66, 75). Values are byte-identical to `playground/src/components/sections/SiteHeader.astro`'s `<style is:global>` block (`8rem`/`6rem`/`6rem` desktop, `4rem`/`4rem`/`3rem` mobile). The same sweep against `marketing-site/src/components/sections/` returns zero rule hits (one prose-comment mention in `MechanismGrid.astro` referencing the relocation, not a duplicated rule) — not left behind or duplicated. The pre-existing `@import "tailwindcss"` → `./tokens.generated.css` import → font `:root` wiring (`--sek-font-family-display/-body`) → `@theme` map are all intact above the newly appended rhythm block.
- **No determinism / design-gate residue**: no `determinism.css` import and no `.sek-editor`/`.sek-admin` scoping in any of the 8 sections. The one `determinism.css` text hit (`CardGrid.astro` line 22) is a prose comment documenting its absence, not an import.
- **No hardcoded external product URLs**: `rg -n 'https?://' marketing-site/src/components/sections` returns zero matches. Every `href` in the composed elements resolves to the shared elements' own `"#"` placeholder; no section sets or overrides an `href`.
- **Self-containment held**: `rg -n '\.\./\.\./\.\.'  marketing-site/src` returns zero matches.

# Verdict
verdict: pass
iteration: 1
