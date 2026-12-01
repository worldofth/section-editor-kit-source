# Generator Result — ms-3-3

## What was implemented

Three deliverables, implemented together because the second and third are entangled (the article-visibility flag gates destinations the URL-threading pass creates):

1. **Built the Article route** at `marketing-site/src/pages/article.astro`, reproducing `playground/src/pages/website/pages/article/designs/variant-c.astro` under the shared `BaseLayout`, composing the already-lifted `ArticleHero` and `ArticleReadingBody` (both landed at ms-2-5, including their own entrance motion and `prefers-reduced-motion` collapse), the shared `CtaBand`, a page-owned "keep reading" `ContentCard` row, and `Footer`. The route is unlinked (nothing elsewhere links to it) and its indexability is gated by `noindex={!SHOW_ARTICLES}` on `BaseLayout`.

2. **Authored a single `SHOW_ARTICLES` flag** at `marketing-site/src/config/features.ts` (`export const SHOW_ARTICLES = false`) and gated every genuine article-referencing surface behind it: the Home `ArticlesTeaser` composition in `index.astro`, and — the spec-assumption correction described below — the five "Read the article" links inside `MechanismSpine.astro` (composed into `how-it-works.astro`). Both import sites reference the same constant; no duplicate flags.

3. **Threaded every external URL and every in-site CTA/door through config.astro**, per the enumerate-then-reconcile discipline: swept the whole tree for `https?://` outside `config/` (zero hits, confirming `SiteHeader`'s pre-existing `docsUrl` usage was already the only external literal) and for `href="#"` (12 hits before this task), decided each site's destination, and applied in one pass. Made `Button.astro` and `ContentCard.astro` accept an optional `href` prop (default `'#'`, mirroring `ArrowLink.astro`'s existing pattern) so the previously-hardcoded `#` anchors became threadable.

### Spec-assumption correction (how-it-works article links)

The prompt's Deliverable 2 named "How-it-works article links" as a surface to verify, noting the playground `how-it-works/variant-c` page **source** carries no direct article reference. That's true at the page-source level, but the page composes `MechanismSpine.astro` by reference, and that composed section bakes five "Read the article" `ArrowLink`s (four per-mechanism + one terminal payoff link) — a genuine article-referencing surface reachable from `/how-it-works`. Per `spec-assumption-verification`, I verified against the live composed tree rather than the page source alone, confirmed the surface is real, and gated it inside `MechanismSpine.astro` (importing `SHOW_ARTICLES` there, since that's where the links are baked) rather than fabricating a surface or incorrectly reporting "none exist." Recorded in `how-it-works.astro`'s own header comment so a future reader doesn't need to re-derive this.

## Files changed

### New files

- `/data/projects/wp-component-editor/marketing-site/src/config/features.ts` — the single `SHOW_ARTICLES` flag, plain typed module mirroring `urls.ts`'s shape.
- `/data/projects/wp-component-editor/marketing-site/src/pages/article.astro` — the new Article route, unlinked + noindex-gated.

### Shared elements (href-prop additions)

- `/data/projects/wp-component-editor/marketing-site/src/components/elements/Button.astro` — added `const { href = '#' } = Astro.props`, wired to the anchor's `href`. Default preserves byte-identical output for callers passing nothing.
- `/data/projects/wp-component-editor/marketing-site/src/components/elements/ContentCard.astro` — same addition, same default-preserving shape.

### Sections (href threading / gating)

- `/data/projects/wp-component-editor/marketing-site/src/components/sections/SiteHeader.astro` — both `Button` instances (desktop + mobile) → `href="/starter-kit"`.
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/Footer.astro` — `Button` → `href="/starter-kit"`.
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/CtaBand.astro` — `Button` → `href="/starter-kit"` (propagates to every page composing CtaBand: home, how-it-works, compare, article).
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/CompareMatrix.astro` — imported `wpOrgUrl`, `freemiumUrl`, `docsUrl`; both "Free plugin" `Button`s (top + bottom mirror) → `href={wpOrgUrl}`; both "Paid tier" `Button`s → `href={freemiumUrl}`; all five "docs" `ArrowLink`s → `href={docsUrl}`.
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/MechanismGrid.astro` — all four "How it works" `ArrowLink`s (home's mechanism cards) → `href="/how-it-works"`.
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/MechanismSpine.astro` — imported `SHOW_ARTICLES`; all five "Read the article" `ArrowLink`s wrapped in `{SHOW_ARTICLES && <ArrowLink href="/article" ...>}`.
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/ArticlesTeaser.astro` — `ContentCard` → `href="/article"` (gating itself lives at the composition site, `index.astro`, not here).
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/StarterKitHero.astro` — comment-only change documenting the deliberate exemption of its "Download the starter kit" `Button` (no href change — see Deviations).
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/ConvertBand.astro` — same comment-only exemption documentation for its "Download the starter kit" `Button`.

### Pages (href threading / gating)

- `/data/projects/wp-component-editor/marketing-site/src/pages/index.astro` — imported `SHOW_ARTICLES` + `docsUrl`; wrapped the "6. WRITING" `ArticlesTeaser` section in `{SHOW_ARTICLES && (...)}`; `ArrowLink` "How it works" (ProseCardDark payoff link) → `href="/how-it-works"`; footer links → `href="/compare"` and `href={docsUrl}`.
- `/data/projects/wp-component-editor/marketing-site/src/pages/starter-kit.astro` — imported `docsUrl`, `wpOrgUrl`; "Read the docs" `ArrowLink` → `href={docsUrl}`; "Compare free and paid" plain anchor → `href="/compare"`; "Get the plugin on wp.org" plain anchor → `href={wpOrgUrl}`; footer links → `href="/compare"` and `href={docsUrl}`; updated the stale header comment that claimed full link-threading was deferred to this same task (it was circular — now resolved).
- `/data/projects/wp-component-editor/marketing-site/src/pages/how-it-works.astro` — imported `docsUrl`; footer links → `href="/compare"` and `href={docsUrl}`; added header comment documenting the MechanismSpine article-link discovery (see above).
- `/data/projects/wp-component-editor/marketing-site/src/pages/compare.astro` — imported `docsUrl`, `wpOrgUrl`; footer links → `href={docsUrl}` and `href={wpOrgUrl}`.

### Test infrastructure

- `/data/projects/wp-component-editor/marketing-site/src/lib/__checks__/no-emdash.test.ts` — updated the two `pages/index.astro` banned-term allowlist entries' line numbers (60→62, 70→72) to track the two new frontmatter import lines added to `index.astro`; each entry's `reason` documents the shift so a future line-renumber audit can see why.

## Sweep Table

Enumerate-then-reconcile discipline applied per the prompt's Deliverable 3 step 1. Pre-task state: `rg -n 'https?://' marketing-site/src -g '!**/config/urls.ts' -g '!**/config/placeholder-hosts.ts'` → 0 hits (SiteHeader's `docsUrl` was already threaded at ms-2-3). `rg -n 'href="#"' marketing-site/src/components marketing-site/src/pages` → 12 hits. Post-task state for both sweeps: 0 and 4 respectively (the 4 remaining `#` are the deliberate exemptions below, verified by direct re-grep after all edits).

| Candidate site | Decision | Destination / Reason |
|---|---|---|
| `Button.astro` default `href="#"` | fix (add prop) | New optional `href` prop, default `'#'`, mirrors `ArrowLink.astro` |
| `ContentCard.astro` default `href="#"` | fix (add prop) | Same pattern |
| `SiteHeader.astro` desktop + mobile "Get the starter kit" `Button` (2x) | fix | `/starter-kit` (in-site; the Download-CTA destination per starter-kit.astro's own comment) |
| `Footer.astro` "Get the starter kit" `Button` | fix | `/starter-kit` |
| `CtaBand.astro` "Get the starter kit" `Button` | fix | `/starter-kit` (propagates to home, how-it-works, compare, article) |
| `CompareMatrix.astro` "Free plugin" `Button` (top + bottom, 2x) | fix | `wpOrgUrl` — free tier's canonical download door per sitemap's Compare user-flow |
| `CompareMatrix.astro` "Paid tier" `Button` (top + bottom, 2x) | fix | `freemiumUrl` — "paid route on freemium" per sitemap |
| `CompareMatrix.astro` "docs" `ArrowLink` (5x, incl. Teams-and-scale variant) | fix | `docsUrl` |
| `MechanismGrid.astro` "How it works" `ArrowLink` (4x, home mechanism cards) | fix | `/how-it-works` |
| `MechanismSpine.astro` "Read the article" `ArrowLink` (4 per-mechanism + 1 terminal = 5x) | fix + gate | `/article`, wrapped in `{SHOW_ARTICLES && ...}` — the spec-assumption correction (see above) |
| `ArticlesTeaser.astro` "Read the writing" `ContentCard` | fix | `/article`; gating lives at the `index.astro` composition site |
| `index.astro` ArrowLink "How it works" (ProseCardDark payoff link) | fix | `/how-it-works` |
| `index.astro` ArrowLink `href="#idea"` | no change | Real same-page anchor, not a placeholder — already a genuine destination |
| `index.astro` footer "Compare free and paid" / "Read the docs" | fix | `/compare`, `docsUrl` |
| `starter-kit.astro` "Read the docs" `ArrowLink` | fix | `docsUrl` |
| `starter-kit.astro` "Compare free and paid" plain anchor | fix | `/compare` |
| `starter-kit.astro` "Get the plugin on wp.org" plain anchor | fix | `wpOrgUrl` |
| `starter-kit.astro` footer "Compare free and paid" / "Read the docs" | fix | `/compare`, `docsUrl` |
| `how-it-works.astro` footer "Compare free and paid" / "Read the docs" | fix | `/compare`, `docsUrl` |
| `compare.astro` footer "Read the docs" / "Get the plugin on wp.org" | fix | `docsUrl`, `wpOrgUrl` |
| `article.astro` footer "How it works" / "Read the docs" (new page) | fix | `/how-it-works`, `docsUrl` |
| `StarterKitHero.astro` "Download the starter kit" `Button` | exempt (documented) | First-party, on-site download per sitemap ("offering the starter kit as a first-party, on-site download") — not an external host, so outside Deliverable 3's bar; no download endpoint exists yet (separate downstream ZIP-packaging deliverable per the spec summary). Left at `Button`'s own `#` default. |
| `ConvertBand.astro` "Download the starter kit" `Button` (on the same `/starter-kit` page) | exempt (documented) | Same reasoning as above — this is the page's actual download action, not a doorway to a page the visitor is already on. |
| `article.astro` "keep reading" `ContentCard` row (2x) | exempt (documented, per prompt) | No other article exists at launch; left at `ContentCard`'s own `#` default per Deliverable 1's explicit instruction. Not external, not gated (whole page already noindexed/unlinked). |

## Deviations

1. **Spec-assumption correction**: the prompt suggested how-it-works might carry no article links to gate (true of the page source alone). The live composed tree (`MechanismSpine.astro`) does carry five such links. Gated them rather than reporting a false "none exist" — see the dedicated section above.
2. **Two additional deliberate `#` exemptions beyond the one the prompt named**: the prompt explicitly pre-authorized one exemption (the article page's "keep reading" row). During the enumerate-then-reconcile sweep I found two more genuinely un-threadable destinations with the same shape — `StarterKitHero.astro`'s and `ConvertBand.astro`'s "Download the starter kit" buttons, both on `/starter-kit` itself. These are first-party, on-site downloads (per the sitemap) with no built endpoint yet (the two-theme ZIP packaging is its own downstream deliverable per the spec summary), not external hosts, so they sit outside Deliverable 3's external-host bar exactly like the pre-authorized exemption. I did not fabricate a destination for them; I documented the exemption inline at both sites and in this handoff rather than silently leaving them unexplained.
3. **Updated a stale comment**: `starter-kit.astro`'s header comment previously said full link-threading was "ms-3-3, not this task" (written from ms-3-2's perspective, before ms-3-3 existed as the current task) — updated to reflect that this task (ms-3-3) is exactly where that threading happens, now done.
4. **Voice-gate allowlist line-number maintenance**: adding two frontmatter imports to `index.astro` shifted two pre-existing `block`-term allowlist line numbers (60→62, 70→72) in `no-emdash.test.ts`. Updated them in the same pass rather than leaving the gate to fail on an unrelated line-shift; this is necessary line-keeping for the voice gate's own line-keyed contract, not a scope expansion.
5. **One voice-gate self-trip**: my own `article.astro` header comment used the bare word "block" ("page-owned `<style>` block"), which the banned-term gate's `block` pattern legitimately catches (not a hyphenated identifier). Reworded to "page-owned `<style>` tag" rather than adding an allowlist entry, since the collision was trivially avoidable — the sentence didn't need the word.

Everything else followed the task prompt exactly.

## Lessons applied

- **`handoff-runtime-read`** (weight 5) — read the live landed `index.astro`, `starter-kit.astro`, `how-it-works.astro`, `compare.astro`, `urls.ts`, `Button.astro`, `ContentCard.astro`, `ArrowLink.astro`, and every composed section at session start, per the prompt's "Predecessor Output" instructions, rather than trusting any excerpt quoted in the prompt. This is what surfaced the MechanismSpine article-link discovery — a line-number-stale or excerpt-only read would have missed it.
- **`spec-assumption-verification`** (weight 3) — verified the prompt's "how-it-works may have no article links" assumption against the live composed tree (not just the named page source) and corrected it with evidence rather than accepting it at face value or fabricating a surface either direction.
- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3) — ran inventory-independent sweeps (`rg -n 'https?://'`, `rg -n 'href="#"'`) before editing, built the complete destination list first, then reconciled every row to an explicit disposition (the Sweep Table above), rather than point-fixing sites as I happened to notice them.
- **`test-failures-never-out-of-scope`** (weight 5) — the voice gate failed once (my own "block" comment); fixed it in-scope by rewording rather than adding an allowlist entry or treating it as pre-existing/baseline. All four validation gates (`type-check`, `test`, `build`, browser road-test) are green.
- **`agent-git-discipline`** — no `git commit`/`git add` run; orchestrator owns commits.

## Verification results

- `npm run type-check` — 0 errors, 0 warnings, 0 hints (39 files).
- `npm run test` — 50/50 passed (voice gate + smoke), after the one in-scope "block" reword.
- `npm run build` — clean static build, 5 routes generated including `/article/index.html`.
- **Must-be-zero sweep**: `rg -n 'https?://' marketing-site/src -g '!**/config/urls.ts' -g '!**/config/placeholder-hosts.ts'` → 0 hits. `rg -n 'href="#"' marketing-site/src/components marketing-site/src/pages` → 0 hits (the 4 exempted sites use `Button`/`ContentCard`'s own default, not a literal `href="#"` string in the calling markup, so they don't appear in this grep — confirmed separately via `rg -n '<Button>|<ContentCard>'`, which shows exactly the 4 expected bare call sites: `StarterKitHero.astro`, `ConvertBand.astro`, and the two `ContentCard`s in `article.astro`).
- **Dist placeholder-threading check**: `rg -n 'example.invalid' marketing-site/dist` shows the placeholder hosts reaching every page's canonical/OG URLs plus the threaded docs/wp.org/freemium hrefs — confirms the threading is live in the built output, not bypassed.
- **Single-flag audit**: `rg -n 'SHOW_ARTICLES' marketing-site/src` shows exactly one `export const` (`config/features.ts`) and its import sites (`MechanismSpine.astro`, `index.astro`, `article.astro`), plus prose comments referencing it; no duplicate definitions.
- **Browser road-test** (agent-browser, viewport 1280×900, `set media reduced-motion` applied before navigating to the article page):
  - Home (`/`): `document.body.innerText.includes('Writing')` → `false`; `ArticlesTeaser` text entirely absent. Threaded hrefs confirmed live: header/footer "Get the starter kit" → `/starter-kit`, footer "Compare free and paid" → `/compare`, footer "Read the docs" → `https://docs.example.invalid`, ProseCardDark "How it works" link → `/how-it-works`. Screenshot: `/data/projects/wp-component-editor/.context/praxis/specs/marketing-site/tasks/ms-3-3/handoffs/screenshots/home-no-articles.png`.
  - `/article` (direct navigation): reachable, `<meta name="robots" content="noindex">` present live in the DOM, page title "Split by section, not by technology - Section Editor Kit". Screenshot: `.../screenshots/article-page.png`.
  - `/how-it-works`: `document.body.innerText.includes('Read the article')` → `false` (MechanismSpine's article links correctly hidden); footer "Compare free and paid" → `/compare`, "Read the docs" → `https://docs.example.invalid`.
  - `/compare`: "Free plugin" → `https://wordpress-org.example.invalid`, "Paid tier" → `https://freemium.example.invalid`, "docs" → `https://docs.example.invalid`, footer "Read the docs" → `https://docs.example.invalid`, footer "Get the plugin on wp.org" → `https://wordpress-org.example.invalid`. Screenshot: `.../screenshots/compare-page.png`.
  - `/starter-kit`: both "Download the starter kit" buttons confirmed `href="#"` (the deliberate exemption, verified live not just in source), "Read the docs" → `https://docs.example.invalid`, "Compare free and paid" → `/compare`, "Get the plugin on wp.org" → `https://wordpress-org.example.invalid`. Screenshot: `.../screenshots/starter-kit-page.png`.
  - Preview server stopped via `kill` on the actual `astro preview` process (PID located via `lsof -i :4321`, not `pgrep -f`, since the process command line is `node .../astro.mjs preview --port 4321 --json`, not a literal `astro preview` match); confirmed via port-probe (`curl` → exit 7, connection refused), not `pgrep`.
