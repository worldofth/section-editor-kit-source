## Session 14 - 2026-10-01T00:00:00Z

### Task: ms-3-2 - Assemble Starter kit, How it works, Compare
**Status**: passed
**Complexity**: 4hr

### What was done

The generator assembled all three remaining Phase-3 page routes — `marketing-site/src/pages/starter-kit.astro`, `marketing-site/src/pages/how-it-works.astro`, and `marketing-site/src/pages/compare.astro` — reproducing their canonical playground design-c/design-b variants exactly as specified. Each page was composed via the hardened Phase-2 component library's live slot API, with no section or element markup reimplemented; only composed. All three pages inherit the `BaseLayout` wrapper, which provides the shared page shell, self-hosted fonts, and body chrome (background/text-color/font-family treatment). The static-subset artefacts (per-page `<!doctype>`, Google-Fonts `@import`, `playground.css` import) were dropped per the brief's explicit list, as `BaseLayout` now owns those surfaces.

**`starter-kit.astro`** composes a full route sequence: `SiteHeader`, `StarterKitHero`, `LivePreview` (media section with its own Lightbox trigger), three `CardGrid` sections (what-you-get / the-three-moves / why-start-here, each with different Card content and surface fill), a page-owned two-column connective row (after-install / plugin-only off-ramp with no entrance motion in source), `ConvertBand`, and `Footer`. The `LivePreview` component's button carries the `data-lightbox-full`/`data-lightbox-alt` trigger contract, correctly wiring to the shared `BaseLayout`-mounted Lightbox dialog.

**`how-it-works.astro`** composes a page-owned prose intro (carrying the page's one `<h1>`), then `MechanismSpine` (signature section: origin node plus four branching mechanism cards with terminal payoff), `CtaBand`, and `Footer`. The intro prose contained an HTML entity em-dash (`&mdash;`) pair which the generator mechanically substituted with ASCII ` - `, following the established ms-2-5 precedent for this identical entity-form case already fixed in `MechanismSpine`.

**`compare.astro`** composes `SiteHeader`, `ProseBand` (intro), `CompareMatrix` (signature feature matrix with boundary bar), a mid-page `CtaBand`, a page-owned two-up tier chooser (`Card` ×2, no entrance motion in source), and `Footer`.

Every composed section was verified by reading each component file directly to confirm its live slot API, not relying on the task prompt's summary. No section/element markup was reimplemented; composition alone was used. The brief's forward note about "no page-level body styling should be re-added per page" from ms-3-1 held true — `BaseLayout`'s body chrome (background, text color, font sizing, font family) is already in place and inherited by all three new pages at no additional cost per page.

No screenshot conversion was needed. Unlike Home's hero, none of the three design sources carry page-owned inline screenshots. `starter-kit`'s one screenshot is already owned entirely by `LivePreview.astro` (from ms-2-5), which emits only its own Lightbox trigger button. `how-it-works` and `compare` carry no screenshot at all. No per-page `<Lightbox />` mount was added to any of the three pages, as `BaseLayout` provides the one shared dialog per ms-2-review's M1 disposition.

No page-owned motion required porting. The generator checked each design source's page-owned inline parts (starter-kit's two-column row, how-it-works's intro, compare's two-up chooser) for `sek-in`-style entrance classes or a `prefers-reduced-motion` block, per the brief's explicit instruction to "port... including the source's own inline prefers-reduced-motion handling." None of the three page-owned inline parts carry any entrance motion (unlike Home's hero in ms-3-1); all motion on these three pages lives inside the already-lifted, already-motion-hardened signature sections. No new `<style>` block or reduced-motion collapse was authored on any of the three page files. The browser road-test confirmed inherited motion still collapses correctly under `prefers-reduced-motion: reduce`.

External links and URL disposition follow ms-3-1's precedent. The brief's "`src/config/urls.ts`... Route any external product `href` through these named exports" instruction was checked against the design sources: none of the three carry literal external host strings. Every link in the page-owned parts (ArrowLink's "Read the docs", "Compare free and paid" / "Get the plugin on wp.org" anchors, Footer's link slots) uses the `"#"` production-port placeholder, matching Phase-2/ms-3-1's established pattern. `src/config/urls.ts` was not imported on any of the three pages, mirroring ms-3-1's identical disposition ("no external URL was unavoidable"). A forward note for ms-3-3 is that starter-kit's "Compare free and paid" link, home/how-it-works/compare footers' mutual cross-links, and every related CTA across all four now-existing pages still use `"#"` because full site-wide nav/footer/CTA threading is explicitly scoped to ms-3-3, not this task.

### Files Changed

**In-repo changes (git-tracked)**:
- `/data/projects/wp-component-editor/marketing-site/src/pages/starter-kit.astro` — new; full starter-kit route assembly
- `/data/projects/wp-component-editor/marketing-site/src/pages/how-it-works.astro` — new; full how-it-works route assembly
- `/data/projects/wp-component-editor/marketing-site/src/pages/compare.astro` — new; full compare route assembly

All three are net-new page files under `src/pages/`. No shared component, layout, config module, or test file was modified. The `no-emdash.test.ts` voice gate required no new `BANNED_TERM_ALLOWLIST` entries (the only entry that would have qualified was the em-dash-to-ASCII fix, which is a term substitution, not a new allowlist entry), so that shared file was untouched.

### Voice Gate Sweep Summary

The generator performed an upstream `rg` sweep of all three playground design sources against all 19 banned terms + em-dash before authoring, reconciling every hit (all in header comments being rewritten fresh, plus the one genuine `&mdash;` entity pair). Post-authoring re-run of the identical sweep against the authored pages confirmed zero residue beyond the expected three "file-discovery" test additions (one per new page file). Inline code-comment prose verified against banned terms — two comment lines that mentioned "component" or literal `id="lb-*"` substrings were rewritten to avoid them, matching the brief's instruction to achieve pass without allowlist expansion.

| Candidate site | Decision | Reason |
|---|---|---|
| `how-it-works.astro` intro paragraph: "A section is one articulable unit — its fields, its config, and its template — kept together..." | fix | Source used the HTML entity `&mdash;` (renders as U+2014); mechanically substituted with ASCII ` - `, mirroring the ms-2-5 precedent for the identical entity-form case in `MechanismSpine` |
| All three pages' header comments (authored prose) | fix-as-authored | Wrote "elements library" instead of "components library"; avoided every other banned term from the start; confirmed via direct `rg` sweep of all three files post-authoring rather than relying on `npm test` discovery |
| Every composed section copy/markup | no-op | Composed via slots only; copy is byte-identical to each design source, already clean per ms-2-1/ms-2-2/ms-2-5's own voice-gate passes |
| Page-owned inline copy | no-op | Verified against all 19 banned terms + em-dash via direct `rg` sweep of the design sources before authoring; no hits beyond the one em-dash case |
| `BANNED_TERM_ALLOWLIST` in `no-emdash.test.ts` | no-op | No new Tailwind `block`/`custom` collisions on any of the three pages; none of the page-owned inline markup uses bare `class="block ..."` or `class="custom ..."`, so no new allowlist entries were needed |

### Validations

All four gates green, run from `marketing-site/`:

- **`npm run type-check`** (`astro check`): `Result (37 files): 0 errors, 0 warnings, 0 hints`
- **`npm run test`** (`vitest run`, voice gate): `Test Files 2 passed (2)`, `Tests 49 passed (49)` (up from 46 pre-task; +3 new file-discovery assertions matching one per new page file; zero new banned-term/em-dash failures)
- **`npm run build`** (`astro build`): `4 page(s) built in 406ms` — emits all four routes (pre-existing Home plus three new routes: `/starter-kit/index.html`, `/how-it-works/index.html`, `/compare/index.html`, `/index.html`). All three screenshot `astro:assets` images reused from cache (no new conversion needed)
- **Browser road-test** (`agent-browser` at viewport 1280×900 against built `dist/` via `npm run preview`):
  - `/starter-kit/` renders full page sequence; nav links and two "Download" buttons visible; `LivePreview` enlarger opens shared BaseLayout-mounted Lightbox; focus moves to close control; Escape closes and returns focus to trigger (working end-to-end with zero per-page Lightbox mount)
  - `/how-it-works/` renders full page sequence with page-owned prose intro carrying `<h1>`; `aria-current="page"` lights up on both desktop and mobile "How it works" nav items (confirms `SiteHeader`'s `isCurrentRoute()` exact-match logic fires correctly for this new route)
  - `/compare/` renders full page sequence with boundary bar, matrix, 2-up chooser; `aria-current="page"` lights up on both desktop and mobile "Compare" nav items
  - Reduced-motion mode (`agent-browser set media reduced-motion` applied before reload): inherited entrance/boundary-fill motion collapses to `animationDuration 0.001s` on all three new routes (`.sek-in` on starter-kit's StarterKitHero, `.sek-in` on how-it-works's MechanismSpine, `.sek-boundary-free` on compare's CompareMatrix)
  - Cleanup: preview server killed after road-test; confirmed down via port-probe (`curl` → `http_code=000`, connection refused), not `pgrep`

Residual sweeps post-build:
- Absolute-path sweep: `rg -n "['\"(]/screenshots/" marketing-site/src` → zero hits. Clean (no per-page absolute screenshot reference).
- Checkbox-hack remnant sweep: `rg -n 'lb-toggle|for="lb-|id="lb-' marketing-site/src/pages/starter-kit.astro marketing-site/src/pages/how-it-works.astro marketing-site/src/pages/compare.astro` → zero hits. Clean (no per-page checkbox-hack code).
- Final cleanup invariant: `git status --porcelain=v1 -- marketing-site` shows exactly three new page files (`?? marketing-site/src/pages/compare.astro`, `?? marketing-site/src/pages/how-it-works.astro`, `?? marketing-site/src/pages/starter-kit.astro`) and nothing else. No sibling-task file was modified; no stray probe wiring left behind.

### Coordination Notes

Forward note for ms-3-3: All three routes created here (`/starter-kit`, `/how-it-works`, `/compare`) are now live, reachable relative paths. SiteHeader's nav already lights up `aria-current="page"` correctly for `/how-it-works` and `/compare` (browser road-test confirmed). `starter-kit` has no nav entry by design (Download-CTA destination, not a primary nav route, consistent with ms-3-1's note that Home also has no nav entry). Every Footer/CtaBand/ConvertBand/Button/ArrowLink link across all four now-existing pages (Home + these three) still uses the `"#"` placeholder because full site-wide URL threading is explicitly scoped to ms-3-3, not here.

### Lessons Applied

- **`test-failures-never-out-of-scope`** (weight 5) — All four validation gates (type-check, test, build, browser road-test) confirmed green on the final tree before handoff. The one real voice-gate hit (how-it-works's `&mdash;` entity pair) was fixed in scope during authoring rather than discovered-and-deferred. This lesson reinforced that no gate green is a final precondition for handoff.
- **`handoff-runtime-read`** (weight 5) — Read the live ms-3-1 (index.astro + its generator-result), ms-2-review (for the Lightbox-hoist M1 fact and current body-chrome state), and ms-2-5 (for LivePreview trigger contract and entity-em-dash precedent) handoffs before drafting, plus every composed component's live source directly (not the task prompt's paraphrase). This caught that BaseLayout's body chrome was already fixed (no repeat of ms-3-1's Deviation 1 needed) and yielded the exact StarterKitHero/MechanismSpine/CompareMatrix/LivePreview slot shapes without guessing.
- **`spec-assumption-verification`** — Did not assume the brief's "page-owned inline prefers-reduced-motion handling" applied to all three pages; checked each design source directly and found none of the three page-owned inline parts carry any entrance motion (unlike Home's hero), so no motion-porting work was fabricated where the source had none.
- **`enumerate-then-reconcile-for-completeness-contracts`** — Ran an inventory-independent banned-term + em-dash `rg` sweep across all three playground design sources before authoring, reconciling every hit (all in header comments or the one entity-em-dash case) to an explicit disposition. Re-ran the identical sweep against the authored pages post-hoc to confirm zero residue beyond expected test discovery assertions.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** — The browser road-test used `agent-browser` directly against the built `dist/` via `npm run preview` (not source-level testing), per the brief's explicit Verify section and the ms-3-1/ms-2-5 precedent.

### Next Action

ms-3-3 (Build Article route + hide article surfaces + thread external URLs) depends on ms-3-1 and ms-3-2 both passing. Both now have `status: passed`. With both Phase-3 assembly tasks complete, ms-3-3 becomes the next pending task. All four Phase-3 routes now exist; ms-3-3 will wire cross-links between them and thread external URLs through config.
