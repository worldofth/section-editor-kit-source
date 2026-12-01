# Closure Browser Spot-Check — ms-review-full (option a, orchestrator main thread)

Run 2026-10-02 after review-fix, before documentation, per `human-decision-result-1.md` § Browser spot-check resolution. Target: `npm run build` (exit 0, 7 pages) then `npx astro preview --port 4411` of the built `marketing-site/dist/` (working tree = post-review-fix, uncommitted), driven with agent-browser.

**Verdict: PASS** — no regression; H1 and L6 confirmed fixed in the built output.

| Leg | Result |
|---|---|
| Routes render | `/`, `/starter-kit/`, `/how-it-works/`, `/compare/`, `/privacy/`, `/terms/` all HTTP 200 |
| Wordmark `aria-current` (`f234f60d`) | `/`: exactly one `aria-current` = wordmark (`href="/"`, `aria-label="SEK, home"`). `/compare/`: only the nav pair ("Compare" ×2, Primary + Mobile landmarks), wordmark carries none. `/how-it-works/`: nav pair only. `/starter-kit/`: none (no nav entry). No conflict |
| Wordmark keyboard focus | `:focus-visible` true; `outline: solid 2px rgb(72,100,85)` (primary), visible |
| Download CTA | `/starter-kit/`: 2 × `href="/downloads/starterkit-kit.zip"` |
| No article surface | 0 `a[href*="/article"]` on `/`, `/starter-kit/`, `/how-it-works/`, `/compare/` |
| Lightbox (home, "Enlarge screenshot") | opens as `:modal`; focus moves to "Close enlarged screenshot"; Tab cycles close-button ↔ browser chrome only (native `showModal` inert background; never reaches page content); Escape closes and restores focus to the trigger; backdrop click (15,15) closes and restores focus |
| Mobile nav (390×844, `/compare/`) | hamburger label visible (`display:flex`); keyboard Tab → checkbox, Space opens / Space closes (screenshots open + closed); `aria-current` "Compare" in Mobile nav; Tabbing into closed panel links opens it via the `focus-within` rule (by design, ms-2-3) so focus is never on a hidden link |
| Reduced motion, domain-enumerated (H1 / new lesson facet) | `set media reduced-motion` (`matchMedia` true). Enumerated **every element and `::before`/`::after`** on `/`, `/starter-kit/`, `/how-it-works/`, `/compare/`, `/article/` for transitions >10ms whose `transition-property` can move/resize (transform/translate/scale/rotate/all/inset/size/grid/margin). Only hit: `Button` (`transition-all 250ms`), whose hover/active states change colour only (hover lift removed by design, pin home-element-01) → not motion. All other >10ms transitions are colour/opacity/text-decoration fades. No `animation-name` hits |
| Reduced motion, hover probe | `/compare/` Card hovered: `translate 0px`, `transform none`, `transition-duration 0s`. ArrowLink hovered: arrow spans `0px`/`0s` |
| Teardown | `npx astro preview stop` → "Stopped preview server (pid 272447)"; port probe curl exit 7 (refused); `ss` no listener on 4411 |
| Nested repo state after | `git -C marketing-site status --porcelain` = exactly review-fix's 13 modified + `src/config/identity.ts`; ZIP sha256 unchanged `df02a50c…debfb7` (build skipped regeneration) |

## Observations (not fixed; for the human)

1. **Desktop invisible tab stop (pre-existing, ms-2-3).** At 1280px the mobile-nav `#site-nav` checkbox (`sr-only`) is the first Tab stop although its label is `display:none` and its panel is `md:hidden`; focus lands on an invisible control that does nothing at desktop. Candidate fix: `md:hidden` on the input (or `md:invisible`) so it leaves the desktop tab order. Not in this review's findings.
2. **`privacy.astro:15-17` stale legal-review comment** (flagged by review-fix as out of scope; same class as L2): still says the whole notice is pending legal review.
