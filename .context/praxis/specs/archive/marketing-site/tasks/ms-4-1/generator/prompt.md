# Generator: ms-4-1 — Brand-conformance editorial pass across all pages

You are a generator implementing task ms-4-1 of the `marketing-site` spec (Phase 4, copy conformance + editorial). Your deliverable is **copy edits across the already-assembled site**, not new code or new layout. You have two parts: (1) drive the brand-conformance gate green across every scanned file, and (2) a brand editorial pass that brings the copy into line with SEK's voice and messaging system.

Working directory: `/data/projects/wp-component-editor/`. All paths relative to that root unless absolute.

## Mode-B self-contained astro brief (content-authoring shape)

Empty `context[]` by design (see `generator/general.md` § "Self-Contained Prompt with Runtime-Read List" and the `self-contained-astro-subpackage` sub-profile). Read the live files in the runtime-read list below at session start; the live trees are authoritative over any excerpt quoted here. Re-locate every edit site by structural marker (heading text, CTA label, surrounding prose), not line number (`handoff-runtime-read`, weight 5).

This is an editing task over landed content. Do not regenerate pages from the playground; read what is actually on disk and edit it in place.

## Predecessor Output (read live before editing — this task EDITS the Phase-3 assembled site)

Phase 3 assembled Home, Starter kit, How it works, Compare, and the (hidden) Article route from the hardened component library. This task edits that landed copy. The load-bearing facts, verified against the Phase-3 execution handoffs:

- **Copy lives mostly in the section components, not the pages.** Pages compose `src/components/sections/*.astro` via slots and mostly do NOT restate their copy. The bulk of rendered brand prose — headings, lede copy, card text, CTA labels — is inside the section components. **Sweep `src/components/sections/` first; it is the primary target.** Editing only the pages would miss most of the copy.
- **Pages carry specific page-owned inline prose** (not extracted into a component), which you must also edit:
  - `src/pages/index.astro` — the asymmetric hero (h1, subcopy, "Enlarge screenshot" alt text).
  - `src/pages/starter-kit.astro` — a page-owned two-column connective row (after-install / plugin-only off-ramp).
  - `src/pages/how-it-works.astro` — a page-owned prose intro carrying the page's only `<h1>`.
  - `src/pages/compare.astro` — a page-owned two-up tier chooser (2× `Card`).
  - `src/pages/article.astro` — a page-owned "keep reading" `ContentCard` row.
- **`.astro` code comments are in scope for the gate.** The gate reads whole files, so authored header/inline comments count. Several Phase-3 generators tripped the gate on their own comments (bare "component", bare "block", literal `<!doctype>`). Treat comment prose with the same discipline as rendered prose.
- **Hidden article copy is in scope.** `SHOW_ARTICLES=false` (`src/config/features.ts`) only suppresses *render* at three sites (`index.astro`'s `ArticlesTeaser`, `MechanismSpine.astro`'s five "Read the article" links, `article.astro`'s `noindex`). The gate reads files on disk regardless of flag state, and the copy must be launch-ready. Editorialise `article.astro`, `ArticleHero.astro`, `ArticleReadingBody.astro`, `ArticlesTeaser.astro`, and the `MechanismSpine` article-link labels even though they are not currently visible.
- **Do not disturb the URL/threading surface or the href exemptions.** External hosts are threaded through `src/config/urls.ts`; in-site links are relative. Four deliberate `href="#"` exemptions exist (the StarterKitHero + ConvertBand "Download the starter kit" buttons, and the two article "keep reading" cards). These are destinations, not copy — leave them exactly as they are. You edit *text*, not `href` values, component APIs, layout, or structure.

Read the current state of every file you edit before changing it — do not assume contents from this prompt.

## Read first (runtime-read list — read the live files)

Brand system (the editorial contract — read all three):
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — the persona, the voice signature ("here it is, then why it is built that way, then how that creates and protects meaning"), the terminology bank (preferred terms + the 19 banned terms + disambiguations), and the 13 do/don't pairs (several are `context: marketing` and are your canonical rewrite exemplars — e.g. ddp-01 "systems-to-empower not solutions-to-pain", ddp-02 bounded-options, ddp-04/ddp-11 no-unearned-hype, ddp-09 section-primitive-not-custom-fields).
- `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` — the greppable hard rules. Treat this as the authoritative mechanics check (sentence case, serial comma, monospace for technical terms, exact casing, no em dashes, the three-beat punctuation). Read it in full before editing.
- `.context/brand/subjects/wp-component-editor/sessions/messaging-hierarchy-v1.md` — the five-level message hierarchy. This is where the lead message and the parallel-doors CTA model are defined. Internalise: the LEAD is concern-unification through co-location ("one place to build a section, with the whole thing in view, so focus stays on the work and meaning carries through to the editor") — NOT data-loss. Lost-values/reconciliation are the safety-net proof point, not the headline. The umbrella positioning line is "sections are first-class." The CTA model is parallel doors (read / watch / browse docs / install-free), not a single funnel; install is the highest-conviction step, not a forced first move. Social proof is the only aspirational layer and must NOT be manufactured pre-launch.

Research:
- `.context/praxis/research/marketing-site-research.md` — §2 (copy revisions) and §3 (conversion intent). Read these sections for the per-page copy intent and any already-identified revisions.

The content to edit (read every file; this is the authoritative Phase-4 sweep set):
- Pages: `marketing-site/src/pages/{index,starter-kit,how-it-works,compare,article}.astro`
- Section components: `marketing-site/src/components/sections/{ArticleHero,ArticleReadingBody,ArticlesTeaser,CardGrid,CompareMatrix,ConvertBand,CtaBand,Footer,LivePreview,MechanismGrid,MechanismSpine,ProductShowcase,ProseBand,ProseCardDark,SiteHeader,StarterKitHero}.astro`
- Elements: `marketing-site/src/components/elements/{ArrowLink,Button,Card,ContentCard,Icon}.astro` (mostly structural, but Button/Card carry default/label text — check)
- Layout: `marketing-site/src/layouts/BaseLayout.astro` (default SEO title/description copy + comments)

The gate (read it before editing so your edits respect its mechanics):
- `marketing-site/src/lib/__checks__/no-emdash.test.ts` — the brand-conformance Vitest gate. It walks four roots (`src/pages`, `src/content`, `src/components`, `src/layouts`) over `.astro`/`.md`/`.mdx`, reading whole files. Two sub-gates: an **absolute em-dash gate** (any literal U+2014 fails; there is no em-dash allowlist) and a **banned-term gate** over the 19 terms from `voice.yaml` with the regex-boundary nuances below. The `BANNED_TERM_ALLOWLIST` is content-anchor keyed (`{ file, context, term, reason }`) and its comment explicitly invites Phase-4 additions.

## Deliverables

### 1. Drive the brand-conformance gate green (completeness contract)

The "every scanned file passes the 19-term banned-word + em-dash gate" bar is a **completeness contract, not a sample** (`enumerate-then-reconcile-for-completeness-contracts`, weight 3). Do not spot-check; enumerate.

1. **Enumerate** — for each banned stem, run an inventory-independent distinct-token sweep across all scanned copy, e.g. `rg -oi '\bcomponent[a-z]*' marketing-site/src/pages marketing-site/src/components marketing-site/src/layouts | sort -u`, and the equivalent for the other stems (`solution`, `page builder`, `block`, `custom`, `content type`, `seamless`, `frictionless`, `effortless`, `easy`, `simple`, `powerful`, `robust`, `disrupt`, `revolutionary`, `game-changing`, `innovative`, `smart`, `clever`). Also sweep for literal em dashes: the gate forbids U+2014; author the sweep with the Unicode escape, never the glyph (`rg -n $'—' marketing-site/src` or the Grep tool with the escape), so you do not reintroduce the character you are hunting.
2. **Reconcile every distinct hit to exactly one disposition** and record it in the per-page editorial checklist (Deliverable 3's output). Dispositions:
   - **Reword** — the term is in real rendered or comment prose. This is the default. Replace it with brand-conformant language (consult the do/don't pairs for the pattern — e.g. "powerful"/"robust" → delete the hype or state the concrete architectural fact; "component" → "section" in brand prose). Em dashes become the three-beat punctuation (colons, full stops, parentheses) per `voice.yaml`, or ASCII ` - ` where a dash is genuinely wanted.
   - **Allowlist-with-reason** — the match is a genuine Tailwind-utility collision (the canonical case: the `block` display utility inside a `class="..."` string, which is CSS not prose). Add a `{ file, context, term, reason }` entry to `BANNED_TERM_ALLOWLIST`. The `context` anchor MUST be a distinctive substring of the matched line that survives your edit — anchor it on the stable class string, not on prose you are about to rewrite, or it silently stops protecting. Give a one-line reason naming the collision.
   - **Verified-absent** — the stem produced no prose hit (only structural non-matches the regex already excludes, e.g. `components/` import paths for `component`, `block-padding` for `block`, `custom propert(y|ies)` for `custom`). Record it as checked-and-clean so the reconciliation is auditable.
3. **Boundary nuances to respect** (from the gate's regex): `component` is `\b`-bounded and singular — React/import-path plurals are structural non-matches and must NOT be reworded (code surface, not brand surface; `voice.yaml` exempts code identifiers). `block` is hyphen-boundary-guarded (`block-padding` etc. do not match; bare "block" does). `custom` is hyphen-guarded and excludes `custom propert(y|ies)`. Do not rewrite structural/CSS tokens into broken code chasing a false positive — allowlist or leave them.

After this deliverable, `cd marketing-site && npm run test` is green.

### 2. Brand editorial pass (against the voice + messaging system)

With the gate green, edit the copy for brand conformance. This is judgment work; lean on `voice.yaml`, `voice-rulebook.md`, and `messaging-hierarchy-v1.md`. Apply, across every page and copy-bearing component:

- **Lead with concern-unification, not data-loss.** The Home hero and the top-of-page framing on every page should lead from the co-location / one-place-to-build message ("the whole section in view, so focus stays on the work and meaning carries through to the editor"). If any page currently leads with data-loss / "never lose your content" framing, reshape it so lost-values/reconciliation read as the safety-net proof point beneath the lead, not the headline. This reshaping may be structural (reordering or rewriting a hero), not merely word-swapping — that is expected and in scope; record it as a deviation.
- **Parallel-doors CTAs.** CTAs across the site express the read / watch / browse-docs / install-free model, not a single linear funnel. Install (the free plugin) is the highest-conviction door, not a forced first step. A CTA is composite: it carries warm title/content AND a direct accessible button action — do not reduce a CTA to only a slogan or only a bare button. Do not invent CTA destinations; edit labels/framing only (the href surface was threaded in ms-3-3 and is out of scope here).
- **Sentence-case headings** throughout (not Title Case, not ALL CAPS).
- **Italics → weight.** Replace italics-for-emphasis with weight or restructured phrasing; keep italics only where genuinely semantic (e.g. a work title).
- **Exact proper-noun casing**: `WordPress`, `Roots`, `Sage`, `SEK`, and the preferred terms from the terminology bank (`section`, `section type`, `field`, `field type`, `config`, `post type` — never "content type", `handle`, `lost values`, `reconciliation`, `global section`). Use monospace for technical terms per the rulebook.
- **Category noun**: use "section editor for WordPress" (not "page builder", not "custom fields plugin", not "component editor").
- **Strip all manufactured social proof.** Pre-launch, there are no adoption numbers, testimonials, logos, "trusted by", "join thousands", star ratings, or case studies. Remove any that exist; do not add any. Feature/architectural proofs (git-versioned config, PR-reviewable, three JSON Schemas in CI, first-class section primitive) are the real proof and stay.
- **No unearned hype.** Hype is the reader's reaction to comprehension, never brand-manufactured. Cut hype adjectives (the banned list already catches the worst); prefer the concrete architectural fact.
- **Retire "component" in brand prose** (React identifiers exempt).

### 3. Output the per-page editorial checklist (the documented deliverable)

The plan requires "a documented editorial checklist pass." Produce a durable, greppable per-page checklist IN THE GENERATOR HANDOFF (not loose prose), covering each page/surface: `index` (+ hero), `starter-kit`, `how-it-works`, `compare`, `article` (hidden), and the shared surfaces (`SiteHeader`, `Footer`, `CtaBand`, `ConvertBand`, the article components). For each, record: banned-term reconciliation (every distinct hit → disposition), em-dash reconciliation, and a line per editorial axis (lead-message / CTA / sentence-case / italics→weight / proper-noun casing / category-noun / social-proof-stripped) stating what changed or "conformant, no change". This checklist is what the evaluator's two-pass audit verifies, so make each claim independently checkable against the edited file.

## Boundaries

- **Copy only.** Do NOT change layout, component structure, props/APIs, `href` values, imports, or the `SHOW_ARTICLES` flag. Do NOT touch `src/config/*.ts` (not gate-scanned; not copy), `astro.config.mjs`, or `global.css`. **One sanctioned exception** — the lead-message / CTA reshaping in Deliverable 2 may reorder or rewrite the hero's prose beats *within the existing component/page* (the spec flags this as possibly structural, not a word-swap). Even then: do NOT alter component APIs, props, markup structure, class strings, or `href`s; confine the change to the prose beats and their ordering; and record it as a deviation in the handoff (`pre_approved`/`budget_counted` flags) so ms-4-review gates it. If a genuine lead reshape would require touching component markup or props, stop and record it as a blocker rather than exceeding the copy-only boundary.
- Do NOT delete or weaken the gate, and do NOT add em-dash allowlist entries (the em-dash gate is absolute by design).
- Do NOT disturb the four `href="#"` exemptions or the URL threading.
- Do NOT carry `determinism.css`, Google-Fonts `@import`, static-subset shell, or `playground.css` into anything (none should exist; if you find residue in a comment, that is a gate/leak concern — note it, do not expand scope).
- Do NOT manufacture social proof, testimonials, metrics, or a single-funnel CTA.
- Do NOT run `git commit`/`git add` — the orchestrator owns commits (`agent-git-discipline`).

## Verify

```
cd marketing-site && npm run type-check
cd marketing-site && npm run test
cd marketing-site && npm run build
```

All three gates green before handoff (`test-failures-never-out-of-scope`, weight 5). Notes:

- **`npm run test` (the voice gate)** is the hard automated bar this task exists to drive green. After your final edit, re-run it and confirm zero failures across all four scanned roots. If a late copy edit shifted a line an allowlist `context` anchor matched, re-confirm the anchor is still a substring of the new line.
- **`npm run type-check`** (`astro check`) catches a copy edit that accidentally broke an `.astro` expression or attribute (e.g. an unescaped brace or quote inside edited text). It is cheap insurance for a many-file text pass.
- **`npm run build`** confirms every edited `.astro` still compiles to `dist/`.
- **Completeness self-check**: re-run the per-stem distinct-token sweep from Deliverable 1 after editing and confirm every surviving hit is either an allowlist entry or a structural non-match — the reconciliation table in your handoff must account for all of them.

## Output

Return the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): implementation summary, files changed (absolute paths), the **per-page editorial checklist** (Deliverable 3 — the banned-term/em-dash reconciliation tables + the per-axis editorial record), the allowlist entries added (file/context/term/reason each), the gate-green confirmation, deviations (the lead-message reshaping is the likely structural deviation — record it precisely with `pre_approved`/`budget_counted` flags; also any CTA or hero restructuring that went beyond word-swapping), and lessons applied (`enumerate-then-reconcile-for-completeness-contracts`, `test-failures-never-out-of-scope`). Then write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, listing the brand files and the ms-3-1/ms-3-2/ms-3-3 handoffs you read under `predecessor_reads`.
