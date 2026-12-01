# Generator: ms-5-1 — Legal/policy pages + footer identity

You are a generator implementing task ms-5-1 of the `marketing-site` spec (Phase 5, legal / policy layer). Your deliverable is **two new legal pages authored under the shared layout, plus one structural edit to the shared footer** — new content, not a copy sweep of existing content. The copy you author must pass the brand voice gate and sit within SEK's voice and messaging system.

Working directory: `/data/projects/wp-component-editor/`. All paths relative to that root unless absolute.

## Mode-B self-contained astro brief (content-authoring shape)

Empty `context[]` by design (see `generator/general.md` § "Self-Contained Prompt with Runtime-Read List" and the `self-contained-astro-subpackage` sub-profile). Read the live files in the runtime-read list below at session start; the live trees are authoritative over any excerpt quoted here. Re-locate every edit site by structural marker (component name, slot name, surrounding prose), not line number (`handoff-runtime-read`, weight 5).

You are authoring two new pages and editing one existing component. Read the existing pages and the layout first so the new pages match the house pattern (how pages compose `BaseLayout` + `SiteHeader` + `Footer`, how section wrappers and tokens are used). Do not regenerate anything from the playground — the playground has no legal pages; author these fresh against the landed marketing-site conventions.

## Predecessor Output (read live before authoring)

Phases 1–4 stood up the standalone site: the `BaseLayout` shell, the component library, the four live pages + the hidden article route, the external-URL config surface, and the brand-conformance voice gate (which should be green). This task adds the legal layer on top. (Formal dependency note: this task's only declared dependency is ms-3-3 — Phases 4 and 5 are parallel-eligible-but-run-sequential per the plan, so Phase 4 having completed first is the practical ordering, not a guaranteed precondition. Do not assume a Phase-4 artefact exists without reading the live tree; verify the gate is green yourself in the Verify step regardless of who last touched the copy.) The load-bearing facts, verified against the current tree:

- **`src/layouts/BaseLayout.astro` is the page shell.** Typed `Props`: `title: string` (required), `description: string` (required), `ogImage?: string`, `noindex?: boolean` (default `false`). It owns `<!doctype>`/`<head>` (canonical + OG from `Astro.site`), self-hosted fonts, `global.css`, and a single shared `<Lightbox />` in `<body>`. `<body>` already carries the `bg-surface text-on-surface` font/size chrome. The new pages set `title` + `description` and compose their content between the default slot. Legal pages are public: do NOT set `noindex`.
- **Page composition pattern** (read `src/pages/starter-kit.astro` and `src/pages/how-it-works.astro` as the house pattern): a page imports `BaseLayout`, `SiteHeader`, `Footer`, and whatever elements/sections it needs; wraps content in `<section class="section ...">` bands; and renders `<SiteHeader />` first and `<Footer>` last. A page-owned prose block (not a shared section component) is the right shape for legal text — author the legal prose inline in the page, inside `section` bands, using the same token-driven utility classes the other pages use (`text-[length:var(--sek-font-size-*)]`, `text-[color:var(--sek-color-*)]`, `font-[family-name:var(--sek-font-family-*)]`). Headings use the display family; body uses the body family (inherited from `<body>`).
- **`src/config/urls.ts` is the single external-URL surface.** Current named exports: `siteUrl`, `docsUrl`, `wpOrgUrl`, `freemiumUrl`. Three of the four (`docsUrl`, `wpOrgUrl`, `freemiumUrl`) use an inline placeholder literal — `export const … : string = import.meta.env.X ?? '<host>.invalid'`; that is the shape to follow for a new maker-contact export. The fourth, `siteUrl`, is the exception: it reads `import.meta.env.SITE_URL ?? PLACEHOLDER_SITE_URL`, a shared constant imported from `src/config/placeholder-hosts.ts`, because its placeholder must stay in sync with `astro.config.mjs`'s `site`. A maker-contact does NOT need that shared-constant treatment — use the plain inline-literal shape of the other three, and do not touch `placeholder-hosts.ts`. There is NO maker-contact export today. A hard invariant is enforced: no external URL is hardcoded outside this module (the `rg 'https?://' marketing-site/src -g '!**/config/*'` sweep must return zero). If your legal copy needs a swappable maker-contact URL, add a new named export here following the inline-literal shape; see Boundaries.
- **`src/components/sections/Footer.astro` is the shared dark exit band on all five pages.** It renders a wordmark (`Section Editor Kit`), a `<slot name="links" />` (per-page secondary links projected via `<Fragment slot="links">`), and a `<Button href="/starter-kit">Get the starter kit</Button>`. It is static-subset only (plain `class="..."`, real `<slot>`, no `className`/`class:list`/`{expr}`/`client:*`). **There is NO maker-identity section and NO legal-links section today** — adding both is net-new for this task (ms-4-1 did not touch Footer).
- **The voice gate** (`src/lib/__checks__/no-emdash.test.ts`) walks `src/pages`, `src/content`, `src/components`, `src/layouts` over `.astro`/`.md`/`.mdx`, reading whole files — so your new pages AND your Footer edit AND their comments are all in scope. Two sub-gates: an absolute em-dash gate (any literal U+2014 fails; no em-dash allowlist) and a 19-term banned-word gate. The `BANNED_TERM_ALLOWLIST` is content-anchor keyed (`{ file, context, term, reason }`), NOT line-keyed.
- **Open coordination note (respect it):** a carry-forward factual-accuracy note holds that the kit does NOT auto-pull the SEK plugin as a theme dependency — it requires a manual download from wp.org. Your Terms copy must keep the MIT download and the GPL plugin distinct and must NOT claim the plugin ships with, or auto-installs via, the kit.

Read the current state of every file you edit before changing it — do not assume contents from this prompt.

## Read first (runtime-read list — read the live files)

The legal-content contract (read both):
- `.context/praxis/research/marketing-site-research.md` — §4 (the per-page content checklists for the Privacy Notice and the Terms/Legal notice) and §5 (the MIT-for-download vs GPL-for-plugin license split). These are the authoritative content requirements; author to the checklist, do not sample it.

The brand system (the voice contract — read both):
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — the persona, the voice signature, the terminology bank (preferred terms + the 19 banned terms + disambiguations), and the do/don't pairs. Legal prose is still SEK prose: plain, concrete, no hype, sentence-case headings.
- `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` — the greppable hard rules (sentence case, serial comma, monospace for technical terms, exact casing, no em dashes, three-beat punctuation). Read in full before authoring.

The site conventions to match (read before authoring the new pages):
- `marketing-site/src/layouts/BaseLayout.astro` — the shell + the `Props` interface the new pages set.
- `marketing-site/src/pages/starter-kit.astro` and `marketing-site/src/pages/how-it-works.astro` — the house page-composition + section-band + token-utility pattern to reproduce.
- `marketing-site/src/components/sections/Footer.astro` — the component you edit; read its current structure and static-subset idiom.
- `marketing-site/src/config/urls.ts` — the external-URL surface; the exact export shape to follow if you add a maker-contact export.
- `marketing-site/src/lib/__checks__/no-emdash.test.ts` — the voice gate; read its scan roots, the 19 banned patterns (note `block` and `custom` are hyphen-boundary-guarded; `custom` excludes `custom propert…`), and the `BANNED_TERM_ALLOWLIST` shape before authoring so your prose respects its mechanics.

## Deliverables

### 1. Privacy Notice — `marketing-site/src/pages/privacy.astro`

Author a new public page under `BaseLayout` (set a brand-voice `title` + `description`; no `noindex`). Compose `<SiteHeader />`, the legal prose in `section` bands, and `<Footer />`. Cover every item from research §4's Privacy Notice checklist:

- Names **PostHog, Netlify, and Cloudflare** as the data processors the site relies on.
- States the legal basis as **legitimate interests**.
- States a **retention** period.
- States the visitor's **ICO complaint rights** (UK data-subject rights).
- Folds in the **cookieless statement**: the site sets no cookies for analytics; analytics use a server-side rotating hash (no on-device identifier). Phrase this as plain prose, not legalese.
- Discloses **Cloudflare's strictly-necessary security cookie** (e.g. `__cf_bm`) as the one exception to "no cookies".
- Includes a **no-international-transfer** statement if the copy commits to the EU data region (research §4 recommends PostHog Cloud EU with IP capture off); if you leave the region unstated, say so honestly rather than asserting a transfer posture the site has not chosen.

Keep the register plain and concrete — this is a notice a developer reads, not a wall of boilerplate.

### 2. Terms / Legal notice — `marketing-site/src/pages/terms.astro`

Author a new public page under `BaseLayout` (same shell pattern as Deliverable 1). Bundle, per research §4 + §5:

- The **starter-kit download license: MIT**. State it plainly and scope it to the downloadable kit (the ZIP). Keep it **distinct from the GPL plugin**: the SEK plugin is licensed GPL and distributed separately (from wp.org); it is not bundled into, and does not auto-install via, the kit download (respect the open coordination note). Do not conflate the two licenses.
- A **no-warranty / limitation-of-liability** clause for the download.
- An **external-link disclaimer** (the site links out to wp.org, docs, and other hosts; it does not control them).
- The **maker's identity + a contact method** — the UK Electronic Commerce Regulations 2002 impressum-equivalent. The contact method also appears in the footer (Deliverable 3); the two together satisfy the disclosure.

### 3. Footer identity + legal links — edit `marketing-site/src/components/sections/Footer.astro`

Add, as **default** footer content (rendered on every page, NOT via the per-page `links` named slot):

- A **maker-identity + contact line** (the impressum-equivalent short line).
- Links to **`/privacy`** and **`/terms`** (relative in-site routes).

Preserve the existing structure: keep the wordmark, the `<slot name="links" />` extension point, and the `Get the starter kit` button working exactly as they do now. Add the identity + legal links as additional default markup; do not remove or repurpose the per-page links slot. Stay inside the static-subset idiom (plain `class="..."`, real elements, no `className`/`class:list`/`{expr}`/`client:*`). Match the footer's existing token-driven utility classes and link styling.

### 4. Drive the voice gate green (completeness contract)

The "every scanned file passes the 19-term banned-word + em-dash gate" bar is a **completeness contract, not a sample** (`enumerate-then-reconcile-for-completeness-contracts`, weight 3) — and it now covers your two new pages and your Footer edit.

1. **Enumerate** — after authoring, run an inventory-independent per-stem distinct-token sweep over the files you touched, e.g. `rg -oi '\bsimpl[a-z]*' marketing-site/src/pages/privacy.astro marketing-site/src/pages/terms.astro marketing-site/src/components/sections/Footer.astro | sort -u`, and the equivalent for every banned stem (`component`, `solution`, `page builder`, `block`, `custom`, `content type`, `seamless`, `frictionless`, `effortless`, `easy`, `simple`, `powerful`, `robust`, `disrupt`, `revolutionary`, `game-changing`, `innovative`, `smart`, `clever`). Legal boilerplate is especially prone to `simple`, `easy`, `custom`, and `content type` — watch those. Also sweep for literal em dashes authored with the Unicode escape, never the glyph (`rg -n $'—' marketing-site/src` or the Grep tool with the escape), so you do not reintroduce the character you are hunting.
2. **Reconcile every distinct hit to exactly one disposition** and record it in the handoff's per-page checklist. Dispositions:
   - **Reword** (the default) — the term is in real prose. Replace it with brand-conformant language (consult the do/don't pairs). Em dashes become the three-beat punctuation (colon, full stop, parentheses) or ASCII ` - ` where a dash is genuinely wanted.
   - **Allowlist-with-reason** — only for a genuine collision that is not brand prose. The canonical legal case is a WordPress proper noun that legitimately contains a banned stem, e.g. "Custom Post Type" (the `custom` stem). Prefer the preferred term (`post type`) where it fits; if the proper noun is genuinely required, add a `{ file, context, term, reason }` entry whose `context` is a distinctive, stable substring of the matched line and whose `reason` names the collision. Do NOT allowlist to excuse ordinary legal prose you could simply reword.
   - **Verified-absent** — the stem produced no prose hit. Record it as checked-and-clean so the reconciliation is auditable.

After this deliverable, `cd marketing-site && npm run test` is green.

## Boundaries

- **Scope is the two new pages + the Footer edit (+ optionally one urls.ts export).** Do NOT edit the other four pages, the component library, `BaseLayout`, `global.css`, `astro.config.mjs`, or the `features.ts` / `SHOW_ARTICLES` flag.
- **The one sanctioned config touch:** if the maker-contact needs a swappable URL (not a plain mailto you are content to inline as page copy), add a single named export to `src/config/urls.ts` following the exact existing `export const … : string = import.meta.env.X ?? '<placeholder>.invalid'` shape, and consume it from the legal page / footer. Never hardcode an `https://` URL outside `src/config/` — the zero-sweep is enforced. Record the added export as a deviation. A plain `mailto:` contact is not caught by the `https?://` sweep and may be inlined, but a placeholder maker email still belongs behind a config export if it is a swap surface — use judgement and record the choice.
- **Legal-correctness is flagged, not self-certified.** The license + no-warranty clauses need human legal review (research §4 caveat). Author them from the research checklist, then flag in the handoff that these specific clauses are pending human legal review (`requires_human_review: true`). Flag — do not block or leave them unwritten.
- Do NOT weaken the voice gate, and do NOT add em-dash allowlist entries (the em-dash gate is absolute by design).
- Do NOT manufacture social proof, metrics, or claims the site cannot back.
- Do NOT claim the kit bundles or auto-installs the plugin (open coordination note).
- Do NOT run `git commit`/`git add` — the orchestrator owns commits (`agent-git-discipline`).

## Verify

```
cd marketing-site && npm run type-check
cd marketing-site && npm run test
cd marketing-site && npm run build
```

All three green before handoff (`test-failures-never-out-of-scope`, weight 5). Notes:

- **`npm run test` (the voice gate)** is the hard automated bar. `astro check` and `astro build` do NOT run the vitest voice gate — run `npm run test` explicitly and confirm zero failures across all four scanned roots, including your new files. If a late edit shifted a line an allowlist `context` anchor matched, re-confirm the anchor is still a substring of the new line.
- **`npm run type-check`** (`astro check`) catches a broken expression/attribute in an authored `.astro`.
- **`npm run build`** confirms `privacy.astro`, `terms.astro`, and the edited `Footer.astro` compile to `dist/` (two new routes should appear).
- **External-URL zero-sweep self-check**: run `rg 'https?://' marketing-site/src -g '!**/config/*'` and confirm zero hits — any external URL you authored must live behind a `urls.ts` export.

## Output

Return the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): implementation summary; files changed/created (absolute paths); the **per-page legal-content checklist** mapping each research §4/§5 requirement to where it was satisfied (Privacy: processors / legitimate-interests / retention / ICO rights / cookieless / Cloudflare cookie / transfer; Terms: MIT download license / GPL-distinct / no-warranty / external-link disclaimer / maker identity+contact; Footer: identity line + /privacy + /terms links); the **banned-term + em-dash reconciliation table** (every distinct hit → disposition); any `urls.ts` export added; the gate-green + zero-sweep confirmation; the **human-legal-review flag** on the license + no-warranty clauses; deviations (the `urls.ts` export touch and any Footer shape choice beyond a minimal additive edit, with `pre_approved`/`budget_counted` flags); and lessons applied (`enumerate-then-reconcile-for-completeness-contracts`, `test-failures-never-out-of-scope`). Then write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, listing the research/brand files and the predecessor handoffs you read under `predecessor_reads`.
