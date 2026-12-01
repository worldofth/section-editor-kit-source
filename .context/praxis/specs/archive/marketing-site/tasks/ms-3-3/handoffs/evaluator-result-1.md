# Evaluator Result: ms-3-3

# Mechanical Results
status:
  typecheck: not-applicable   # root-repo token not-applicable per Isolated Sub-Package profile; marketing-type-check below is the live gate
  lint: not-applicable
  test: not-applicable        # root-repo token not-applicable; marketing-test below is the live gate
  build: not-applicable       # root-repo token not-applicable; marketing-build below is the live gate
  browser: passed
  overall: passed

# Marketing-scoped tokens (validations = [marketing-type-check, marketing-test, marketing-build, browser])
marketing_status:
  marketing-type-check: passed
  marketing-test: passed
  marketing-build: passed

## marketing-type-check
command: "cd /data/projects/wp-component-editor/ && cd marketing-site && npm run type-check"
exit_code: 0
output: |
  > type-check
  > astro check

  09:12:10 [types] Generated 34ms
  09:12:10 [check] Getting diagnostics for Astro files in /data/projects/wp-component-editor/marketing-site...
  Result (39 files):
  - 0 errors
  - 0 warnings
  - 0 hints

## marketing-test
command: "cd /data/projects/wp-component-editor/ && cd marketing-site && npm run test"
exit_code: 0
output: |
  > test
  > vitest run

   RUN  v4.1.11 /data/projects/wp-component-editor/marketing-site

   Test Files  2 passed (2)
        Tests  50 passed (50)
     Start at  09:12:15
     Duration  168ms (transform 56ms, setup 0ms, import 76ms, tests 16ms, environment 0ms)

## marketing-build
command: "cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build"
exit_code: 0
output: |
  > build
  > astro build

  09:12:19 [build] output: "static"
  09:12:19 [build] mode: "static"
  09:12:19 [build] directory: /data/projects/wp-component-editor/marketing-site/dist/
   generating static routes
    ├─ /article/index.html (+11ms)
    ├─ /compare/index.html (+4ms)
    ├─ /how-it-works/index.html (+2ms)
    ├─ /starter-kit/index.html (+5ms)
    ├─ /index.html (+3ms)
   generating optimized images
  09:12:20 [build] ✓ Completed in 329ms.
  09:12:20 [build] 5 page(s) built in 398ms
  09:12:20 [build] Complete!

# Browser Checkpoints
browser_checkpoints:
  - description: "Article surfaces absent with the flag false: home (/) renders with no ArticlesTeaser, nav/footer carry no article link"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/marketing-site/tasks/ms-3-3/handoffs/screenshots/home-no-articles.png"
    evidence: "document.body.innerText contains no 'Writing' teaser copy; nav/footer hrefs enumerated via eval = ['/how-it-works','/compare','https://docs.example.invalid','/starter-kit'] only. /how-it-works also checked: 'Read the article' text absent, 0 anchors with href=\"/article\" in the rendered DOM — confirms MechanismSpine's gated links are correctly suppressed too."
  - description: "Article route built but noindexed: /article reachable by direct URL, renders hero + reading body + CtaBand + related row + footer, head carries <meta name=\"robots\" content=\"noindex\">"
    status: passed
    screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/marketing-site/tasks/ms-3-3/handoffs/screenshots/article-page.png"
    evidence: "robotsContent eval = 'noindex'; title = 'Split by section, not by technology - Section Editor Kit'; screenshot confirms hero, reading body, dark CtaBand invitation, 'Keep reading' two-card row, and footer all render end-to-end. Dist-level check: rg 'robots' marketing-site/dist/article/index.html shows the noindex meta baked into the built HTML."
  - description: "Threaded destinations live: inspect rendered hrefs on threaded CTAs/doors"
    status: passed
    evidence: "Home footer 'Read the docs' -> https://docs.example.invalid (docsUrl). /compare page: 'Free plugin' -> https://wordpress-org.example.invalid (wpOrgUrl), 'Paid tier' -> https://freemium.example.invalid (freemiumUrl), 'docs' links -> https://docs.example.invalid (docsUrl). All real config values, none are bare '#'."
  - description: "Reduced motion on the article page: set media reduced-motion FIRST, confirm page-owned entrance motion is suppressed"
    status: passed
    evidence: "With prefers-reduced-motion: reduce active, all 6 .sek-in/.sek-in-slow entrance-animation elements in ArticleHero report computed animationDuration = '0.001s' and animationDelay = '0s' (collapsed from the normal --sek-duration-short/-mid + stagger-ladder delays per the @media (prefers-reduced-motion: reduce) rule in ArticleHero.astro's scoped <style>)."

Preview server stopped after the road-test; confirmed via port-probe (`curl -s -o /dev/null -w "%{http_code}" http://localhost:4321/` after `kill` returned curl exit code 7, connection refused), not `pgrep`.

# Qualitative Findings

All qualitative checks passed; no issues found.

- **Article route**: `src/pages/article.astro` composes `BaseLayout`, `SiteHeader`, `ArticleHero`, `ArticleReadingBody`, `CtaBand`, a page-owned "keep reading" `ContentCard` row, and `Footer` — faithfully reproduces `article/variant-c` under the shared layout. `noindex={!SHOW_ARTICLES}` is wired on `BaseLayout` (line 46). Confirmed via live route: reachable, not 404'd, renders end-to-end.
  - The prompt's literal check (`rg -n 'href=.*article' marketing-site/src/pages marketing-site/src/components -g '!**/article.astro'` "shows no link into it") returns 6 hits (5x in `MechanismSpine.astro`, 1x in `ArticlesTeaser.astro`) rather than zero. This is the documented, verified exception the evaluator prompt itself flags ("pay attention to... the recorded reality on the how-it-works article-links assumption"): the generator discovered the composed `MechanismSpine` tree (not the `how-it-works` page source) genuinely carries five article links, and gated them behind `SHOW_ARTICLES` rather than leaving an ungated surface or fabricating a false "none exist." Both source-level hits are provably inert while the flag is `false`: `MechanismSpine.astro`'s links are wrapped `{SHOW_ARTICLES && <ArrowLink href="/article" ...>}`, and `ArticlesTeaser.astro`'s single composition site (`index.astro`) wraps the whole section in `{SHOW_ARTICLES && (...)}`. The browser road-test independently confirms zero rendered `/article` anchors on both `/` and `/how-it-works`. Verdict: correct, not a defect — the "unlinked" contract holds at the rendered-surface level, which is what matters for pre-launch indexability/discoverability.

- **Single-flag mechanism**: `rg -n 'SHOW_ARTICLES' marketing-site/src` shows exactly one `export const SHOW_ARTICLES = false` (`config/features.ts`) and three import sites (`MechanismSpine.astro`, `index.astro`, `article.astro`), no duplicate definitions, no scattered hide-comments. `ArticlesTeaser.astro` is composed only once (at `index.astro`, flag-gated there) and `MechanismSpine.astro` is composed only once (at `how-it-works.astro`, flag-gated internally) — confirmed via `rg -n 'ArticlesTeaser'` / `rg -n 'MechanismSpine'` showing single composition sites each. Flipping the one constant is provably the only edit needed: teaser render, MechanismSpine links, and article `noindex` all key off the same import.

- **URL threading complete (must-be-zero)**: `rg -n 'https?://' marketing-site/src -g '!**/config/urls.ts' -g '!**/config/placeholder-hosts.ts'` → 0 hits. `rg -n 'href="#"' marketing-site/src/pages marketing-site/src/components` → 0 hits (the three exempted sites — `StarterKitHero.astro`, `ConvertBand.astro`, and the two `ContentCard`s in `article.astro` — rely on `Button`/`ContentCard`'s own prop default rather than a literal string, so correctly don't show up in a literal grep; confirmed live in the browser road-test that `/starter-kit`'s two Download buttons resolve to `href="#"` and are the only remaining `#` destinations). `Button.astro` and `ContentCard.astro` both gained `const { href = '#' } = Astro.props`, mirroring `ArrowLink.astro`'s existing pattern; diffed against git HEAD, both changes are default-preserving (`href="#"` literal → `href={href}` with identical `'#'` default), so pre-existing no-arg callers stay byte-identical.

- **Built output honours threading**: `rg -n 'example.invalid' marketing-site/dist` shows the placeholder hosts live across every built page (canonical/OG URLs plus threaded docs/wp.org/freemium hrefs). Spot-checked `dist/article/index.html` directly: `<meta name="robots" content="noindex">` present, `href="https://docs.example.invalid"` present — threading and noindex gating both live in the static build output, not bypassed.

- **Self-containment**: `rg -n '\.\./\.\./\.\.' marketing-site/src` → 0 hits. `rg -n "from '@/" marketing-site/src` → 0 hits. No alias introduced.

- **Voice-gate disposition sound**: the two `no-emdash.test.ts` allowlist entries touched by this task are pre-existing `block` (Tailwind display utility) collisions with line numbers renumbered (60→62, 70→72) to track two new frontmatter imports added to `index.astro`; each carries an inline reason documenting the shift. No new banned-term allowlist entries were added by this task — the generator's own "block" self-trip in a header comment (noted in its handoff) was fixed by rewording, not allowlisting. `git diff HEAD -- marketing-site/` grepped for em-dash characters (`—`/`–`) on added lines → 0 hits; all prose fixes use ASCII ` - `.

- **Shell artefacts absent** on the article page: `rg -n 'fonts.googleapis.com|determinism|playground.css|<!doctype' marketing-site/src/pages/article.astro` → 0 hits. Confirmed by direct read: the page's header comment explicitly documents dropping the doctype/head shell, Google-Fonts `@import`, and `playground.css` import (owned by `BaseLayout` instead), and carries no page-owned `<style>` tag (`ArticleHero`/`ArticleReadingBody` own their entrance motion in their own scoped styles).

- **Exemption documentation** (beyond the prompt's required checks, verified for completeness): the two additional `#` exemptions the generator flagged beyond the pre-authorized one (`StarterKitHero.astro`, `ConvertBand.astro` "Download the starter kit" buttons) are documented inline at both sites with matching reasoning (first-party in-site download, no endpoint built yet, outside the external-host bar) — not silently left unexplained.

# Verdict
verdict: pass
iteration: 1
