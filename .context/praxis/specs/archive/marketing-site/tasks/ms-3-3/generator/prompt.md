# Generator: ms-3-3 — Article route + hide article surfaces (single flag) + thread all external URLs

You are a generator implementing task ms-3-3 of the `marketing-site` spec (Phase 3, page assembly + routing), the last implementation task of the phase. You have three deliverables: build the Article route (unlinked), gate every article-referencing surface behind a single `SHOW_ARTICLES` flag, and thread every external URL through the config module so nothing hardcodes an external host.

Working directory: `/data/projects/wp-component-editor/`. All paths relative to that root unless absolute.

## Mode-B self-contained astro brief

Empty `context[]` by design (see `generator/general.md` § "Mode-B: self-contained astro/config/test brief"). Read the live files in the runtime-read list below at session start; the live trees are authoritative over any excerpt quoted here. Re-locate by structural marker, not line number.

## Predecessor Output (read live before editing — this task EDITS ms-3-1 and ms-3-2's landed pages)

This task depends on ms-3-1 (Home) and ms-3-2 (the other three pages) being landed, and it edits them. Read the landed pages and the config surface before touching anything — the landed files are authoritative over any excerpt or assumption in this prompt, and you re-locate every edit site by structural marker, not by line number (`handoff-runtime-read`, weight 5):

- **`BaseLayout` owns the single shared `<Lightbox/>` (ms-2-review M1)** and its props are `{ title; description; ogImage?; noindex? }`. The Article route wraps in `BaseLayout` like every other page; use the `noindex` prop (see Deliverable 1).
- **Imports are RELATIVE only — no path aliases.** From `src/pages/*.astro`: `../components/...`, `../config/...`, `../layouts/BaseLayout.astro`.
- **`src/config/urls.ts`** already exports `siteUrl`, `docsUrl`, `wpOrgUrl`, `freemiumUrl` (all `string`, env-overridable, `.invalid` placeholder fallbacks). Its header comment states the contract: "Every page, nav, footer, and CTA reads external URLs from here — never hardcode an external URL anywhere else." Currently only `SiteHeader` consumes it (`docsUrl`). This task makes the rest of the site honour that contract.
- **The href surface is NOT uniformly prop-driven.** `ArrowLink.astro` already takes an `href` prop. But `Button.astro` and `ContentCard.astro` hardcode `<a href="#">` with NO href prop (a deliberate playground static-subset artefact — `Button`'s own header comment says "href is a placeholder - the real destination is wired per instance at production-port time"). Threading real destinations therefore requires making `Button` and `ContentCard` accept an `href` (see Deliverable 3).
- **The landed pages** (`src/pages/index.astro`, `starter-kit.astro`, `how-it-works.astro`, `compare.astro`) compose sections whose CTAs/doors currently point at `#`. Read each to find every destination that needs a real target.
- **Article-referencing surfaces to hide — VERIFY which actually exist.** The spec names two: the Home `ArticlesTeaser` (composed by ms-3-1 into `index.astro`) and "How-it-works article links". Read the landed `index.astro` and `how-it-works.astro` and confirm what is actually there. The playground `how-it-works/variant-c` source contains NO article references, so `how-it-works.astro` may have no article links to hide — if so, record that reality (do not invent a surface to gate). Gate whatever article-referencing surfaces genuinely exist; at minimum the Home `ArticlesTeaser`. (This is `spec-assumption-verification` in spirit — the live pages win over the spec's assumption.)

Read the current state of these files before making changes — do not assume original contents.

## Read first (runtime-read list — read the live files)

- `playground/src/pages/website/pages/article/designs/variant-c.astro` — the Article template to reproduce. Composes `SiteHeader`, `ArticleHero`, `ArticleReadingBody`, `CtaBand`, a `ContentCard` "related articles" row, and `Footer`. Drop its `<!doctype>`/`<head>`/Google-Fonts `@import`/`playground.css` (BaseLayout owns the shell).
- The landed `marketing-site/src/pages/` pages (`index.astro`, `starter-kit.astro`, `how-it-works.astro`, `compare.astro`) — read all to locate article surfaces + every href to thread.
- `marketing-site/src/config/urls.ts` + `src/config/placeholder-hosts.ts` — the URL surface + the `env.d.ts` pattern (`marketing-site/src/env.d.ts`) for typing any env var.
- `marketing-site/src/components/elements/{Button,ContentCard,ArrowLink}.astro` — the href surface (ArrowLink = the prop pattern to mirror; Button/ContentCard = the hardcoded `#` to make prop-driven).
- `marketing-site/src/components/sections/{SiteHeader,Footer,CtaBand,ConvertBand}.astro` and the other CTA/door-bearing sections — the destinations to thread. SiteHeader is the worked example of consuming `urls.ts` (`docsUrl`).
- `marketing-site/src/layouts/BaseLayout.astro` — the `noindex` prop for the unlinked article route.

## Deliverables

### 1. Build the Article route (unlinked)

- Create `marketing-site/src/pages/article.astro` from `article/designs/variant-c.astro`, composed under `BaseLayout` with the same shed-the-shell + relative-imports discipline as ms-3-1/ms-3-2. Port the page-owned parts (the editorial hero framing, entrance motion, drop-cap/pull-quote) and the source's inline `prefers-reduced-motion` handling.
- The route stays **unlinked** (nothing in the nav/footer/other pages links to `/article`) and pre-launch, so gate its indexability on the flag: `<BaseLayout noindex={!SHOW_ARTICLES} …>`. When the later content spec flips `SHOW_ARTICLES` to `true`, the article becomes indexable and its teaser/links appear — one flag, one edit.
- Do NOT 404 or delete the route — it is built and hardened, just unlinked. The article page's own internal "related articles" `ContentCard` row does not need `SHOW_ARTICLES` gating (the whole page is unlinked + noindexed while the flag is false); keep the flag scoped to the outward-facing teaser/links named in Deliverable 2.
- **The related-articles cards have no real destination pre-launch** (no articles exist yet). Leave their `href` at `ContentCard`'s `'#'` default (do NOT thread them through `urls.ts` — they point at future in-site articles, not an external host) and record this explicitly in the handoff as the one deliberate remaining `#`, so it reads as an intentional pre-launch placeholder rather than a missed threading target (it is exempt from Deliverable 3's must-be-zero external-host bar, which covers external destinations only).

### 2. Single `SHOW_ARTICLES` flag gating the article-referencing surfaces

- Author one constant in `src/config/` — e.g. `marketing-site/src/config/features.ts` exporting `export const SHOW_ARTICLES = false;` with a short comment naming it as the single toggle the later content spec flips to reveal article surfaces. Plain typed module, no framework imports (mirror `urls.ts`'s shape). (A plain compile-time constant is correct here — not an env var — because the content spec flips source, not deploy config.)
- Gate every genuine article-referencing surface behind it. In the landed `index.astro`, wrap the `ArticlesTeaser` composition in `{SHOW_ARTICLES && ( … )}`. If `how-it-works.astro` (or any other landed page) genuinely carries article links, gate those too; if it does not, record that in the handoff (do not fabricate a surface). Import `SHOW_ARTICLES` via its relative path.
- The gate must be a SINGLE toggle: flipping the one constant to `true` is the only edit needed to reveal all article surfaces and un-noindex the article route. No scattered comments, no second flag, no per-surface booleans.

### 3. Thread every external URL through `urls.ts` (cross-cutting)

Apply the `general.md` "Cross-cutting capability/constant changes" discipline — do NOT point-fix:

1. **Grep first (enumerate, then reconcile — `enumerate-then-reconcile-for-completeness-contracts`, weight 3)**: the "zero hardcoded external hosts" bar is a completeness contract, not a sample — enumerate the whole surface before editing. Sweep the whole `marketing-site/src` for hardcoded external hosts (`rg -n 'https?://' marketing-site/src`, excluding `config/urls.ts` + `config/placeholder-hosts.ts`) AND for placeholder `#` destinations on CTAs/doors/nav/footer (`rg -n 'href="#"' marketing-site/src/components marketing-site/src/pages`). Build the complete list of destinations first, then reconcile every one (decide + thread or justify), so none is silently missed.
2. **Decide each site**: for every destination, decide whether it is external (docs subdomain → `docsUrl`; wp.org plugin → `wpOrgUrl`; freemium/pricing → `freemiumUrl`; the site's own canonical → `siteUrl`) or in-site (a relative path like `/starter-kit`, `/how-it-works`, `/compare`, `/`). Use the website IA/design intent to resolve ambiguous doors (read `.context/frontend/subjects/wp-component-editor/targets/website` notes if a door's destination is unclear). Route external ones through the matching `urls.ts` export; set in-site ones as relative paths.
3. **Make the href surface threadable**: give `Button.astro` and `ContentCard.astro` an optional `href` prop defaulting to `'#'` (mirror `ArrowLink.astro`'s existing `const { href = '#', … } = Astro.props` pattern and apply it to the rendered `<a href={href}>`). Then pass the decided destination at each instance. `ArrowLink` is already prop-driven.
4. **Apply in one pass** and record each decision in the handoff so the evaluator can check it. If you add a new external URL category not yet in `urls.ts`, add the export to `urls.ts` AND its `ImportMetaEnv` entry in `env.d.ts` (the module's documented "add new vars here alongside their entry in urls.ts" rule) — but prefer the four existing exports; a new category is unlikely.

After this task, `rg -n 'https?://' marketing-site/src` outside `config/` returns only non-destination token/namespace URLs (SVG `xmlns`, OpenGraph `og:` namespace, schema URLs) — zero hardcoded product/destination hosts.

## Boundaries

- Do NOT mount a `Lightbox` in the article page — `BaseLayout` already does.
- Do NOT link the article route from anywhere; do NOT 404 it.
- Do NOT introduce more than one article-visibility flag or scatter hide logic across comments.
- Do NOT redesign the article template or the CTAs — reproduce faithfully; the only component changes are the additive `href` props on `Button`/`ContentCard` (keep defaults so existing callers stay byte-identical when they pass nothing).
- Do NOT carry `determinism.css`, the Google-Fonts `@import`, the static-subset shell, or `playground.css`.
- Do NOT run `git commit`/`git add` — the orchestrator owns commits (`agent-git-discipline`).

## Verify

```
cd marketing-site && npm run type-check
cd marketing-site && npm run test
cd marketing-site && npm run build
cd marketing-site && npm run preview   # serve dist/ for the browser check
```

All four gates green before handoff (`test-failures-never-out-of-scope`, weight 5). Notes:

- **`npm run type-check`** now matters more than for the other Phase-3 tasks: you authored a new typed config module and added props to `Button`/`ContentCard`; `astro check` catches a prop-type mismatch or a bad `urls.ts`/`features.ts` import that `astro build` may not.
- **`npm run test` (the voice gate)** scans `src/pages` + `src/components` (the article page, the edited pages, and the edited `Button`/`ContentCard`). Hold it green mechanically (ASCII ` - ` for em dashes, reword bare banned terms, per-line `block` allowlist entries with inline reasons). Deep editorial reshaping is Phase 4.
- **Single-flag audit**: exactly one definition of `SHOW_ARTICLES` (`rg -n 'SHOW_ARTICLES' marketing-site/src` shows one `export const` + its import sites, no duplicate definitions).
- **Must-be-zero hardcoded-host sweep** over BOTH trees: `rg -n 'https?://' marketing-site/src -g '!**/config/urls.ts' -g '!**/config/placeholder-hosts.ts'` and, after build, `rg -n 'example.invalid' marketing-site/dist | head` to confirm the placeholder hosts reaching `dist/` all originate from `urls.ts` (i.e. the threading is live in the built output, not bypassed). Any hardcoded product/destination host outside `config/` is a finding.
- Because `browser` is in validations, road-test against `npm run preview` of the built `dist/` with `agent-browser` at viewport 1280×900: confirm the article surfaces are ABSENT with the flag false — `/` shows no `ArticlesTeaser`, the nav/footer have no article link, and `/article` is reachable by direct URL but carries `<meta name="robots" content="noindex">`. Spot-check that a threaded CTA (e.g. a Download or Docs button) now carries its real `urls.ts` destination (inspect the rendered `href`). Reduced motion: `set media reduced-motion` FIRST on the article page. Screenshots use ABSOLUTE output paths under `handoffs/screenshots/`. Stop any backgrounded preview server afterward and confirm via port-probe (curl → connection refused), NOT `pgrep`.

## Output

Return the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): implementation summary, files changed (absolute paths), the article-route build, the `SHOW_ARTICLES` flag (where defined, every surface gated, and the verified reality of whether how-it-works had article links), the URL-threading decision table (each destination → in-site relative path OR which `urls.ts` export, including the `Button`/`ContentCard` href-prop additions), the must-be-zero sweep results, the voice-gate disposition, the browser road-test evidence with screenshot paths, deviations ("None." if followed exactly — but the href-prop additions to Button/ContentCard and any how-it-works-assumption correction are the likely deviation surface, record them precisely), and lessons applied. Then write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, listing the ms-3-1, ms-3-2, ms-2-* handoffs and the playground article source you read under `predecessor_reads`.
