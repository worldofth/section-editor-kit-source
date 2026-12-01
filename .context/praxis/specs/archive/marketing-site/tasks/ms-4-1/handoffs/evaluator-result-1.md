# Evaluator Result: ms-4-1

```yaml
# Mechanical Results
status:
  typecheck: not-applicable   # root type-check; Isolated Sub-Package profile — see marketing-type-check
  lint: not-applicable        # not in validations array
  test: not-applicable        # root test; Isolated Sub-Package profile — see marketing-test
  build: not-applicable        # root build; Isolated Sub-Package profile — see marketing-build
  browser: not-applicable      # task has no browser validation (copy pass; visual reality-test is ms-4-review)
  # marketing-scoped tokens (the real validations array: [marketing-type-check, marketing-test, marketing-build]):
  marketing-type-check: passed
  marketing-test: passed
  marketing-build: passed
  overall: passed

verdict: pass
iteration: 1
```

## Phase 1 — Mechanical checks (Isolated Sub-Package profile)

Root `type-check`/`lint`/`test`/`build` marked `not-applicable` per the prompt. Ran only the three marketing-scoped tokens resolved from live `commands.json`. `node_modules` present (no install needed). Exit codes read directly off each command (`echo "TOKEN exit=$?"`), not via a pipe.

- **marketing-type-check** → `cd marketing-site && npm run type-check` — **exit 0, passed**
  ```
  > astro check
  Result (39 files):
  - 0 errors
  - 0 warnings
  - 0 hints
  ```
- **marketing-test** (the load-bearing voice gate) → `cd marketing-site && npm run test` — **exit 0, passed**
  ```
  > vitest run
   Test Files  2 passed (2)
        Tests  50 passed (50)
     Duration  136ms
  ```
- **marketing-build** → `cd marketing-site && npm run build` — **exit 0, passed**
  ```
  > astro build
  5 page(s) built in 446ms
  (/article, /compare, /how-it-works, /starter-kit, /index — all static routes generated; images from cache)
  ```

All three green. No red gate; proceeded to Phases 2/3.

## Phase 2 — Completeness-contract re-enumeration (inventory-independent, against the live tree)

Scanned roots: `marketing-site/src/pages`, `marketing-site/src/components`, `marketing-site/src/layouts` (`src/content` is absent — confirmed, consistent with the gate's `existsSync` graceful-degrade and the generator's claim). Ran my own sweeps, independent of the generator's table.

### Em-dash gate (absolute, U+2014)
`rg -n '\x{2014}'` (authored via the Unicode escape, never the glyph) across all three roots → **exit 1 (zero matches)**. `EMDASH_SWEEP_DONE exit=1`. Confirmed zero literal em dashes. (En-dash `&ndash;` entities in CompareMatrix are U+2013, not gated — correctly out of scope.)

### Banned-term gate (19 stems) — per-stem disposition
Gate regex semantics taken from the live `src/lib/__checks__/no-emdash.test.ts`.

| Stem(s) | Raw hits | Disposition |
|---|---|---|
| `solution`, `page builder`, `content type`, `seamless`, `frictionless`, `effortless`, `easy`, `simple`, `powerful`, `robust`, `disrupt`, `revolutionary`, `game-changing`, `innovative`, `smart`, `clever` (15 stems + `game-changing`) | 0 (even as broad substrings, no `-w`) | **Verified-absent.** |
| `component` | 64 hits, ALL plural `components` | Gate is `\bcomponent\b` (singular). `rg -ni '\bcomponent\b'` across all roots → **zero matches**. Every hit is a plural import path (`../components/*`) → structural non-match. **Verified-absent in brand prose.** |
| `block` | 6 bare + 26 `-block` + 2 `blockquote` + 1 `blocking` | `rg -niP '(?<!-)\bblock\b(?!-)'` (the gate's exact regex) → exactly **6 bare matches**, all Tailwind `display:block` utilities: index.astro:62 & :72, ProductShowcase.astro:27 & :32, LivePreview.astro:37 & :42. Each maps 1:1 to a pre-existing allowlist entry (see allowlist integrity below). The 26 `-block` (hyphen-prefixed, e.g. `inline-block`), 2 `blockquote` (suffix), 1 `blocking` (suffix) are all hyphen-adjacent/suffix → structural non-matches. **Reconciled.** |
| `custom` | 3 hits (`custom property` ×2, `custom properties from` ×1) | `rg -niP '(?<!-)\bcustom\b(?!-)(?!\s+propert)'` → **zero matches**. All three are `custom propert(y\|ies)` (CSS custom-properties mentions in Button/Card/Lightbox comments), excluded by the gate's `(?!\s+propert)`. **Verified-absent.** |

Every surviving hit dispositioned to exactly one of: allowlist entry (block ×6), gate-excluded structural non-match (component plural, block hyphen/suffix, custom-property). No banned term sits in rendered or comment prose without a valid disposition.

### Allowlist integrity
The gate carries 6 `BANNED_TERM_ALLOWLIST` entries, all for the Tailwind `block` display utility. The generator added **none** (confirmed: `git diff` touches no test file). For each of the 6 entries I Read the matched line and confirmed the `context` anchor is still a genuine substring of it:

- `pages/index.astro` / `sek-in-slow sek-d3 block cursor-zoom-in` → present on line 62 ✓ (hero lightbox trigger `<button>`)
- `pages/index.astro` / `class="block h-auto w-full"` → present on line 72 ✓ (hero `<Image>`)
- `components/sections/ProductShowcase.astro` / `class="block cursor-zoom-in` → present on line 27 ✓
- `components/sections/ProductShowcase.astro` / `class="block h-auto w-full"` → present on line 32 ✓
- `components/sections/LivePreview.astro` / `class="relative block cursor-zoom-in` → present on line 37 ✓
- `components/sections/LivePreview.astro` / `class="block h-auto w-full"` → present on line 42 ✓

All 6 anchors are live substrings naming a genuine Tailwind-utility/CSS collision (`display:block`), not excusing banned prose. No orphaned anchor, no prose-excusing entry. **Allowlist integrity holds.** The hero edits (lines 57, 92) are above/near these anchors but did not shift or orphan any (content-anchored keying, not line-number keying).

## Phase 3 — Two-pass editorial audit

### Pass 1 — handoff substantiveness
The generator's per-page checklist is substantive, not blanket. Every claimed surface (`index` + hero, `starter-kit`, `how-it-works`, `compare`, `article`, SiteHeader, Footer, CtaBand, ConvertBand, plus the article components and the structural slot bases) carries a line per editorial axis with evidence (lead-message, CTA/parallel-doors, sentence-case, italics→weight, proper-noun casing, category-noun, social-proof), and the three genuine edits are each recorded as a disposition with the exact before/after. Dispositions are specific (e.g. compare's `freemium`-not-`Freemius` call, how-it-works' mechanism-qualified "safe"). Contract satisfied.

### Pass 2 — independent re-read against voice-rulebook.md, voice.yaml, messaging-hierarchy-v1.md
Read all three brand sources, then re-read the edited pages/components directly.

- **Lead message (the flagged risk area) — MET.** The Home hero subcopy (index.astro:57) now reads "Build a section in one place, with the whole thing in view, so your focus stays on the work and its meaning carries through to the editor." This is a near-verbatim match to the canonical LEAD line in `messaging-hierarchy-v1.md` ("one place to build a section, with the whole thing in view, so focus stays on the work and meaning carries through to the editor"). It leads from concern-unification/co-location, NOT data-loss. Lost-values/reconciliation appears only as the safety-net proof point in MechanismGrid/MechanismSpine, exactly as the hierarchy prescribes. The other page leads are conformant: how-it-works intro leads co-location ("one articulable unit ... kept together instead of scattered across a template file, a JSON export, the database, and the editor UI"); compare leads "SEK's free tier is a complete, usable product. Not a trial."; starter-kit leads the install/kit (correct — install is the highest-conviction door for the campaign landing); article's ArticleHero standfirst leads the discipline/co-location ("keep a section's meaning in one place, and it survives every handover"). **No data-loss-led framing anywhere.**

- **Parallel-doors CTAs — MET.** CtaBand is composite: warm framing + support slots + a real accessible `<Button href="/starter-kit">Get the starter kit</Button>`. ConvertBand is composite: Bitter headline + `<Button>Download the starter kit</Button>`. Home footer carries the read/compare doors ("Read the docs", "Compare free and paid"); starter-kit's off-ramp row carries docs + wp.org + compare; compare carries "Prefer to try first?" + wp.org. Install is the conviction door, never a forced-first single funnel. No bare slogan, no bare button.

- **No manufactured social proof — MET.** A targeted regex sweep (trusted-by / join N / used-by / N developers|users|downloads|stars / testimonial / case-study / star-rating / customers / "what X say") across all three roots returned **zero matches** (exit 1). The article byline "Tom Hirst · August 2026 · 6 min read" is a real-person author byline, not manufactured adoption proof. ArticleHero's "a discipline frontend developers already trust" is a discipline-framing, not an unearned trust-claim about SEK. Proofs throughout are architectural/feature-evidenced, per the pre-launch messaging-integrity rule.

- **Mechanics — MET.** Headings are sentence-case (h1 "A section editor for WordPress", "How SEK works", card/section headings as sentences). Both italics-for-emphasis instances (voice-rulebook H7) are converted to weight: `<em class="italic">carrier of value</em>` → `<strong>` (index.astro:92), and the pull-quote `italic` utility removed (ArticleReadingBody.astro:29), set-off preserved by `font-medium`+`2xl`+`border-l-2`. A tree sweep for `\bitalic\b|<em[ >]` returns only one hit — a BaseLayout code comment about the self-hosted italic font *face*, not emphasis markup. Proper-noun casing exact (WordPress, Roots/Sage, SEK, git, YAML, Blade). Preferred terms used (section/field/config/post type/reconciliation/lost values); banned substitutes absent (verified in Phase 2).

- **Scope discipline (copy-only) — MET.** `git diff --stat`: 3 source lines across 2 files (index.astro ×2, ArticleReadingBody.astro ×1) plus the handoff index.yaml. Read of every substantive hunk confirms: no `href` changed, no component API/prop changed, no class-layout change beyond removing the single `italic` emphasis token, no `src/config/*.ts` touched, `SHOW_ARTICLES` untouched, the four `href="#"` exemptions intact. The one sanctioned structural deviation (hero lead-message reshape) is confined to prose inside the existing `<p>`. No silent href/flag/structure edit.

## Findings
None. No High+ (or lower) finding stands. The deviations the generator recorded (hero lead-message reshape; italics→weight touching inline emphasis markup / one class token) are both pre-sanctioned by the prompt's Deliverable-2 axis and Boundaries, correctly scoped, and routed to ms-4-review for ratification — they are not evaluator findings.

## Verdict
**pass** (iteration 1). All three marketing mechanical gates green; the banned-term + em-dash completeness contract holds with every hit dispositioned and allowlist integrity intact; the lead-message / parallel-doors-CTA / no-social-proof editorial criteria are met against the live copy; the diff is copy-only. The out-of-scope Composer-dependency factual-accuracy concern the generator surfaced is correctly carried forward to the maker / ms-4-review (not a voice-conformance issue, not blocking).
