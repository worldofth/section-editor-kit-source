# Generator Result — ms-4-1 (iteration 1)

## What was implemented

Task ms-4-1 is the Phase-4 brand-conformance editorial pass over the already-assembled
marketing site (Home, Starter kit, How it works, Compare, the hidden Article route, and the
shared section/element components). It has two deliverables: (1) drive the brand-conformance
Vitest gate green across every scanned file, and (2) an editorial pass against SEK's voice and
messaging system, with (3) a documented per-page editorial checklist as the durable output.

**Deliverable 1 — the gate was already green and remains green.** The 19-term banned-word gate
plus the absolute em-dash gate passed before I began (50 tests) and pass after my edits (50
tests). I did NOT treat this as a licence to spot-check: per
`enumerate-then-reconcile-for-completeness-contracts` I ran an inventory-independent
distinct-token sweep for every banned stem and for U+2014 across all four scanned roots, both
before and after editing, and reconciled every distinct surviving hit to exactly one disposition
(the reconciliation tables are below). No new `BANNED_TERM_ALLOWLIST` entries were required —
every surviving `block` hit is a Tailwind display utility already covered by the six existing
allowlist entries, every `custom` hit is `custom propert*` (gate-excluded), and `component`
appears only as plural import paths (structurally non-matching).

**Deliverable 2 — the landed copy was already strongly in-voice.** The Phase-3 generators lifted
copy that was authored against the same brand system, so most surfaces needed no change. The
sweep surfaced only three genuine conformance edits, all confined to prose beats / inline
emphasis markup:

1. **Home hero lead-message reshape (the sanctioned structural deviation).** The hero subcopy led
   with the source-of-truth message ("Define your sections once, in config that lives in git, and
   compose them into pages") rather than the messaging hierarchy's LEAD message
   (concern-unification / co-location). Reshaped to lead from co-location, mirroring the canonical
   lead line in `messaging-hierarchy-v1.md`. Source-of-truth is not lost — it remains the ProseBand
   "idea", the MechanismGrid "source of truth in version control" card, and the MechanismSpine
   mechanism 02. Recorded as a deviation (pre-approved by the prompt; budget-counted).

2. **Home "The idea" statement: italics → weight.** `<em class="italic">carrier of value</em>`
   was word-level emphasis via italics (voice-rulebook H7 forbids italics for emphasis). Converted
   to `<strong>` (semantic weight emphasis), the exact italics→weight transformation Deliverable 2
   names.

3. **Article pull-quote: italics → weight.** The `<blockquote>` pull-quote carried an `italic`
   utility. Removed `italic`; the set-off survives via its existing `font-medium` weight, `2xl`
   display size, and `border-l-2 border-primary` rule, conforming to H7 while keeping the
   pull-quote legible as a set-off.

Every other editorial axis (parallel-doors CTAs, sentence-case headings, proper-noun casing,
category-noun "section editor for WordPress", no manufactured social proof, retire "component"
in brand prose) was already conformant across all surfaces; the per-page checklist records each
as "conformant, no change" with the evidence.

All three verify gates are green: `npm run type-check` (0 errors / 0 warnings / 0 hints across 39
files), `npm run test` (50 passed), `npm run build` (5 pages built).

## Files changed

- `/data/projects/wp-component-editor/marketing-site/src/pages/index.astro` — two edits: (line ~57)
  hero subcopy reshaped to lead with concern-unification/co-location; (line ~92) `<em class="italic">carrier of value</em>`
  → `<strong>carrier of value</strong>` (italics→weight).
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/ArticleReadingBody.astro`
  — (line ~29) removed the `italic` utility from the pull-quote `<p>` class (italics→weight; set-off
  preserved by weight + size + border).

No other files were modified. No `BANNED_TERM_ALLOWLIST` entries were added. No `href`, prop, import,
class-layout, `SHOW_ARTICLES`, or `src/config/*.ts` change was made.

## Allowlist entries added

None. The gate's existing six `block`-utility allowlist entries (ProductShowcase ×2, LivePreview ×2,
index.astro ×2) already cover every genuine Tailwind-utility collision; no new genuine collision was
introduced or uncovered.

## Deliverable 1 — banned-term + em-dash reconciliation (tree-wide, inventory-independent)

Swept `src/pages`, `src/components`, `src/layouts` (the gate also walks `src/content`, which is empty).
Every distinct token form reconciled to one disposition:

| Stem | Distinct forms found | Disposition |
|---|---|---|
| `component` | `components` (plural only) | Verified-absent (brand prose): plural import paths (`../components/*`), gate is `\b`-bounded singular → structural non-match. |
| `solution` | none | Verified-absent. |
| `page builder` | none | Verified-absent. |
| `block` | `block`, `blocking`, `blockquote` | `block` (bare): 6 hits, all the Tailwind `display:block` utility on lightbox trigger `<button>`/`<Image>` class strings → **Allowlist (pre-existing)**, all six covered by the 6 existing anchored entries. `blocking` ("blocking initial paint", BaseLayout comment) + `blockquote` (ArticleReadingBody element): hyphen/suffix → structural non-match, verified-absent. |
| `custom` | `custom` | 3 hits, all `custom propert(y\|ies)` (CSS custom properties in Lightbox/Card/Button comments) → gate's `(?!\s+propert)` excludes them → verified-absent. |
| `content type` | none | Verified-absent (site uses `post type`). |
| `seamless` / `frictionless` / `effortless` | none | Verified-absent. |
| `easy` / `simple` | none | Verified-absent. |
| `powerful` / `robust` | none | Verified-absent. |
| `disrupt` / `revolutionary` / `game-changing` | none | Verified-absent. |
| `innovative` / `smart` / `clever` | none | Verified-absent. |
| **em dash (U+2014)** | none | Verified-absent across all roots (authored dashes use ASCII ` - ` for the three-beat; `&ndash;` en-dash entities in CompareMatrix are not U+2014 and are not gated). |

Post-edit re-sweep confirmed identical dispositions (my edits introduced no banned term and no em dash).

## Deliverable 3 — per-page editorial checklist

Each surface records banned-term reconciliation (→ "clean" means all tree-wide hits above resolve to
verified-absent/allowlist for that file), em-dash reconciliation, and a line per editorial axis.

### `src/pages/index.astro` (Home, + page-owned hero)
- Banned-term: clean. 2 `block` hits = pre-existing allowlisted Tailwind utilities (hero trigger button + `<Image>`).
- Em-dash: clean (comments use ASCII ` - `).
- Lead-message: **CHANGED.** Hero subcopy reshaped from source-of-truth lead to the co-location/concern-unification LEAD ("Build a section in one place, with the whole thing in view, so your focus stays on the work and its meaning carries through to the editor"). This is the sanctioned structural deviation.
- CTA: conformant. CtaBand is composite (framing + support + "Get the starter kit" button); footer carries the read/compare doors ("Read the docs", "Compare free and paid"). Parallel-doors model intact; install is the high-conviction door, not forced-first.
- Sentence-case: conformant (h1 "A section editor for WordPress"; eyebrows sentence/label case).
- Italics→weight: **CHANGED.** `<em class="italic">carrier of value</em>` → `<strong>carrier of value</strong>`.
- Proper-noun casing: conformant (SEK, WordPress, git).
- Category-noun: conformant ("a section editor for WordPress" in title + h1).
- Social-proof: conformant — none present, none added.

### `src/pages/starter-kit.astro` (+ page-owned off-ramp row)
- Banned-term: clean. Em-dash: clean.
- Lead-message: conformant. This is the campaign/install landing; leading with the kit/install is correct (install = highest-conviction door). Not data-loss framing.
- CTA: conformant. ConvertBand + StarterKitHero carry the Download door; page-owned row carries the read (docs) and compare doors + the wp.org plugin-only off-ramp. Composite CTAs.
- Sentence-case: conformant ("One download, three moves.", "After you install", "Just want the plugin?", card headings as sentences).
- Italics→weight: conformant, no change (no italics).
- Proper-noun casing: conformant (SEK, WordPress, YAML, Blade, git, wp.org).
- Category-noun: conformant. Social-proof: conformant (none).

### `src/pages/how-it-works.astro` (+ page-owned prose intro / h1)
- Banned-term: clean. Em-dash: clean (intro uses ASCII ` - ` for the three-beat; ms-3-2 already converted the source `&mdash;` entities).
- Lead-message: conformant — intro already leads with co-location ("one articulable unit ... kept together instead of scattered across a template file, a JSON export, the database, and the editor UI").
- CTA: conformant. Foot CtaBand composite; footer carries read/compare doors.
- Sentence-case: conformant (h1 "How SEK works"). Italics→weight: conformant (none).
- Proper-noun casing: conformant. Category-noun: conformant. Social-proof: none.
- Note: "safe schema evolution/changes" is mechanism-qualified ("that never break a saved page"), the show-the-mechanism form (ddp-04), not a bare unearned-trust claim; "safe" is not a gate term. Left as conformant.

### `src/pages/compare.astro` (+ page-owned two-up tier chooser)
- Banned-term: clean. Em-dash: clean.
- Lead-message: conformant — appropriate compare-page lead ("SEK's free tier is a complete, usable product. Not a trial.").
- CTA: conformant. Mid-page CtaBand composite ("Prefer to try first?"); footer carries read + wp.org doors. Tier chooser is a prediction, not a pitch.
- Sentence-case: conformant ("A prediction, not a pitch.", matrix group headings). Italics→weight: conformant (none).
- Proper-noun casing: conformant. "freemium" in the matrix small-print is the maker's deliberate generic pricing-model term (confirmed by `src/config/urls.ts`'s own `freemiumUrl` comment "The freemium/pricing destination"), NOT a misspelling of the "Freemius" platform — left as-is.
- Category-noun: conformant. Social-proof: conformant — none; the matrix is feature/architectural proof only.

### `src/pages/article.astro` (hidden; + page-owned keep-reading row)
- Banned-term: clean. Em-dash: clean ("No sign-up, no push - ..." uses ASCII dash).
- Lead-message: conformant — hero leads with co-location/meaning-survival as the article thesis.
- CTA: conformant. CtaBand invitation composite; keep-reading ContentCards are read-doors (href="#" exemptions untouched).
- Sentence-case: conformant ("Keep reading", card titles). Italics→weight: see ArticleReadingBody below.
- Proper-noun casing: conformant. Category-noun: conformant. Social-proof: conformant (none).

### Shared surfaces
- **SiteHeader.astro**: clean / clean. Nav "How it works", "Compare", "Docs"; wordmark "SEK"; composite CTA "Get the starter kit". Sentence-case, proper nouns, no social proof — conformant, no change.
- **Footer.astro**: clean / clean. Wordmark "Section Editor Kit"; per-page link slot + "Get the starter kit" CTA — conformant, no change.
- **CtaBand.astro / ConvertBand.astro**: clean / clean. ConvertBand headline "The fastest way to have SEK running in something real." (sentence case); buttons "Get the starter kit" / "Download the starter kit". Composite CTAs — conformant, no change.
- **ProseBand.astro / ProseCardDark.astro / CardGrid.astro**: structural slot bases, no baked prose — clean, no change.
- **MechanismGrid.astro / MechanismSpine.astro**: clean / clean. Concrete architectural copy, sentence-case h2s, preferred terms (`section`, `config`, `reconciliation`, `lost values`/Inactive Fields, `handle`, `global section`) — exemplary voice, no change.
- **CompareMatrix.astro**: clean / clean. Feature rows, no hype, no social proof, `&ndash;` (en-dash, not gated) — conformant, no change.
- **ProductShowcase.astro / LivePreview.astro**: clean (block hits allowlisted) / clean. Alt text + annotation copy conformant — no change.
- **StarterKitHero.astro**: clean / clean. "The download is the install." — conformant, no change.
- **ArticleHero.astro**: clean / clean. Standfirst leads co-location; byline is a person ("Tom Hirst"), not manufactured social proof — conformant, no change.
- **ArticleReadingBody.astro**: clean / clean. Italics→weight: **CHANGED** (pull-quote `italic` removed). Prose is exemplary voice — otherwise no change.
- **ArticlesTeaser.astro**: clean / clean. "The reasoning, given away" — conformant, no change.
- **Elements** (Button, Card, ContentCard, ArrowLink, Icon): structural; `custom propert*` comment mentions gate-excluded — conformant, no change.
- **BaseLayout.astro**: clean / clean. Default SEO copy is prop-driven (pages supply their own, all conformant). The lone `italic` mention is a comment about the self-hosted italic font FACE, not emphasis markup — conformant, no change.

## Deviations

1. **Home hero lead-message reshape (structural, pre-approved, budget-counted).** `index.astro` hero
   subcopy was reordered/rewritten from the source-of-truth lead to the concern-unification LEAD
   message. This is exactly the structural (not word-swap) reshape the prompt's Deliverable 2 and
   Boundaries flag as the one sanctioned exception: it is confined to the prose beat inside the
   existing `<p>` (no markup structure, props, class strings, or href touched). `pre_approved: true`,
   `budget_counted: true`. Routed to ms-4-review to gate.

2. **Italics→weight touched inline emphasis markup / one class token.** The two italics→weight edits
   inherently require touching inline emphasis markup (`<em class="italic">` → `<strong>`) and removing
   one `italic` utility token from the pull-quote class. The Boundaries "do not alter class strings"
   rule and the Deliverable-2 "italics → weight" axis are in direct tension for the only two italic
   instances in the tree; I resolved it in favour of the explicitly-named editorial axis, confining
   each change to the single emphasis element / token and leaving all surrounding layout classes
   untouched. Recorded here so ms-4-review can ratify the interpretation. If review prefers strict
   class-string immutability, the home one can instead drop the emphasis entirely (restructured
   phrasing) and the pull-quote can revert — both are one-line follow-ups.

## Coordination notes (out-of-scope observations surfaced, NOT edited)

These are factual/messaging-accuracy concerns outside this task's voice-conformance scope (not a
banned-term, em-dash, or named editorial-axis issue). Surfaced for the maker / ms-4-review, deliberately
**not** changed:

- **Composer-dependency claim vs research §5.** Several starter-kit surfaces state the plugin is pulled
  in as a theme dependency — `starter-kit.astro` ("installing the kit pulls the plugin in with it",
  "The plugin, as a dependency / Pulled in with the kit") and `StarterKitHero.astro` ("a theme that
  requires the SEK plugin", "Activate the theme. The plugin comes with it."). `marketing-site-research.md`
  §5 records a headline correction: this Composer-dependency model does NOT exist in the repo; the kit
  requires a manual "download the SEK plugin from wp.org" step until a later spec adds a `Requires Plugins:`
  header. This is a factual accuracy issue, not a voice issue, so it is out of scope for ms-4-1 (copy
  conformance) — flagged for a maker decision / a content-accuracy follow-up, not edited here.

## Lessons applied

- **`enumerate-then-reconcile-for-completeness-contracts` (weight 3):** treated the "every scanned file
  passes the 19-term + em-dash gate" bar as a completeness contract, not a sample. Ran an
  inventory-independent per-stem distinct-token sweep (`rg -oi` + hyphen-guarded PCRE2 mirrors of the
  gate's own regexes) across all three code roots before and after editing, and reconciled every distinct
  surviving form to exactly one disposition in the durable table above (Deliverable 1) — not merely in
  prose narrative. The reconciliation lands in this greppable handoff, which is what the downstream
  evaluator audits.
- **`test-failures-never-out-of-scope` (weight 5):** ran all three gates (type-check, test, build) to
  green before handoff and re-ran the completeness sweep after the final edit. No gate was left red or
  passed-with-caveat; the gate was green at entry and is green at exit (50/50).
- **`handoff-runtime-read` (weight 5):** re-located every edit site by structural marker (heading text,
  CTA label, surrounding prose), never by the prompt's line numbers; read the live content files and the
  three Phase-3 generator-result handoffs (ms-3-1/ms-3-2/ms-3-3) at runtime to confirm the page-owned
  prose locations, the four `href="#"` exemptions, and the `SHOW_ARTICLES` gating sites before editing.
- **`agent-git-discipline` (weight 3):** made no `git add`/`git commit`; the orchestrator owns commits.
