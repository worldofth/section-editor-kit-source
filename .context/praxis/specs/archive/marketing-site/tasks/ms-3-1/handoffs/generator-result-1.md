# Generator Result — ms-3-1 (iteration 1)

## What was implemented

Assembled the Home route (`marketing-site/src/pages/index.astro`), replacing the Phase-1
placeholder with a full composition of the Phase-2 component library that reproduces the
playground's `design-c` editorial home: `SiteHeader`, a page-owned asymmetric hero, `CtaBand`,
`ProseBand` ("the idea"), `ProductShowcase`, `MechanismGrid`, `ProseCardDark` (the payoff),
`ArticlesTeaser`, and `Footer`, all wrapped in `BaseLayout`.

I read the three load-bearing predecessor facts the task brief named as superseding older
handoff prose, and verified each against live source before relying on it:

- **`BaseLayout` owns the single shared `<Lightbox/>`** — confirmed live at
  `marketing-site/src/layouts/BaseLayout.astro` lines 56–64 (`<Lightbox />` mounted once, after
  `<slot />`). The page mounts no Lightbox; it emits only the hero's trigger `<button>`.
- **The Lightbox trigger contract** — confirmed live at `marketing-site/src/components/Lightbox.astro`'s
  header comment: `data-lightbox-full` (required) + `data-lightbox-alt` (optional) on a real
  `<button type="button">`, delegated-click-discovered via `.closest('[data-lightbox-full]')`.
- **The split-pane hero screenshot was deleted from the marketing tree** — confirmed absent from
  `marketing-site/src/assets/screenshots/` before this task; canonical source still present at
  `playground/public/screenshots/editor-live-preview-split-pane.png` (314 KB). Re-copied it.

**The hero** (page-owned, not extracted — per the home design SESSION-NOTES.md, "Page-owned,
inline in `design-c.astro`, NOT extracted: the header and the hero") was ported from
`playground/src/pages/website/pages/home/designs/design-c.astro` verbatim for copy, layout, and
motion classes (`sek-in`/`sek-in-slow`/`sek-d1`–`sek-d3`, the `sekFadeUp` keyframes, and the
`prefers-reduced-motion` collapse to `1ms`), with the checkbox-hack enlarger converted to the
shared Lightbox's trigger-button pattern (mirroring `ProductShowcase.astro`'s existing shape):
a real `<button type="button" aria-label="Enlarge screenshot" data-lightbox-full={heroShot.src}
data-lightbox-alt="...">` wrapping an `astro:assets` `<Image src={heroShot} ... class="block
h-auto w-full" />`.

Every other section was composed straight from the live Phase-2 component APIs (named slots per
component, verified by reading each file rather than trusting the task prompt's summary): no
component markup was reimplemented, only composed. `ArticlesTeaser` renders with no hide
mechanism, per the brief (`ms-3-3` introduces `SHOW_ARTICLES`). All in-site/CTA links stay the
component defaults' `"#"` production-port placeholder, matching the established Phase-2
precedent (`CtaBand`, `Footer`, `MechanismGrid`, `ArticlesTeaser` all already use `"#"` for their
own internal links/buttons) — no external URL was unavoidable on this page, so `src/config/urls.ts`
was not imported here (the Docs link lives in `SiteHeader`, already wired through `docsUrl`).

**One discovered-and-fixed prerequisite gap (see Deviations):** `BaseLayout`'s `<body>` carried
no background/text-color/font-family/font-size — every `design-c`-descended playground page sets
those via a per-page `<body class="bg-surface text-on-surface text-[length:var(--sek-font-size-md)]">`,
and playground.css additionally sets a global `body { font-family: var(--sek-font-family-body); }`
that marketing-site's `global.css` never carried either. Since `BaseLayout` is the one shared
shell every page (including this one) inherits, I folded the equivalent treatment onto
`BaseLayout`'s own `<body>` tag rather than re-declaring it per page.

## Files changed

- `/data/projects/wp-component-editor/marketing-site/src/pages/index.astro` — rewritten: full
  Home route assembly (hero + 6 composed sections + footer), replacing the Phase-1 placeholder.
- `/data/projects/wp-component-editor/marketing-site/src/assets/screenshots/editor-live-preview-split-pane.png` —
  new; re-copied from `playground/public/screenshots/editor-live-preview-split-pane.png` (byte-for-byte,
  314 KB), the canonical source named in ms-2-review finding L1.
- `/data/projects/wp-component-editor/marketing-site/src/layouts/BaseLayout.astro` — modified:
  added `bg-surface text-on-surface font-[family-name:var(--sek-font-family-body)]
  text-[length:var(--sek-font-size-md)]` to the `<body>` tag's class attribute (previously
  unclassed). See Deviations.
- `/data/projects/wp-component-editor/marketing-site/src/lib/__checks__/no-emdash.test.ts` —
  modified: added two `BANNED_TERM_ALLOWLIST` entries for the genuine Tailwind `block`
  display-utility collisions in the new hero markup (`pages/index.astro:60` the lightbox trigger
  `<button>`, `pages/index.astro:70` the `<Image>`), mirroring the four existing ms-2-5 entries
  for `ProductShowcase.astro`/`LivePreview.astro`.

## Screenshot re-copy + astro:assets conversion

Copied `playground/public/screenshots/editor-live-preview-split-pane.png` into
`marketing-site/src/assets/screenshots/editor-live-preview-split-pane.png`. The hero now imports
it via `import heroShot from '../assets/screenshots/editor-live-preview-split-pane.png'` and
renders it through `astro:assets`'s `<Image>`. `npm run build` optimized it to a WebP
(`editor-live-preview-split-pane.K-NuRqXX_Z2czWMP.webp`, 306 KB → 56 KB) alongside
`ProductShowcase`'s already-optimized screenshot, confirming the import resolves at build time.
Zero absolute `/screenshots/` paths remain — see Verify section below for the exact sweep output.

## Lightbox wiring

The hero consumes the exact trigger contract documented in `Lightbox.astro`'s header comment:
`data-lightbox-full={heroShot.src}` (required, the optimized asset's resolved `.src`) and
`data-lightbox-alt="..."` (the enlarged-image alt text, carried over from the design-c source's
overlay `<img alt>`) on a real, labelled `<button type="button" aria-label="Enlarge screenshot">`.
No `<Lightbox />` import or mount in the page — `BaseLayout` provides the one shared dialog. Live
road-test (below) confirms the hero's trigger and `ProductShowcase`'s own trigger both open the
same single `<dialog id="sek-lightbox">` with no collision.

## Sweep Table

| Candidate site | Decision | Reason |
|---|---|---|
| `pages/index.astro:60` button class `"...block cursor-zoom-in..."` | allowlist | Genuine Tailwind `block` display utility on the lightbox trigger, mirrors design-c source label's identical class; added `BANNED_TERM_ALLOWLIST` entry |
| `pages/index.astro:70` `<Image>` class `"block h-auto w-full"` | allowlist | Genuine Tailwind `block` display utility on the Image, mirrors design-c source `<img>`'s identical class; added `BANNED_TERM_ALLOWLIST` entry |
| `pages/index.astro:2` header comment "Phase-2 component library" | fix | Banned term "component" (singular, bare) in authored comment prose; reworded to "Phase-2 elements library" |
| `pages/index.astro:20` header comment `id="lb-hero">` literal | fix | False-positive hit on the checkbox-hack remnant sweep (`id="lb-`) — the string appeared in prose describing the OLD mechanism being replaced, not live markup; reworded to avoid the literal substring, mirroring the ms-2-5 Deviation-2 precedent |
| Every other composed section (`CtaBand`, `ProseBand`, `MechanismGrid`, `ProseCardDark`, `ArticlesTeaser`, `Footer`, `ProductShowcase`) copy/markup | no-op | Composed via slots only, no new prose authored; copy is byte-identical to the design-c source, already clean per ms-2-2/ms-2-5's own voice-gate passes |
| Hero body copy ("A section editor for WordPress", "Define your sections once...", "Run it before you read a word of docs.", "The starter kit installs SEK...") | no-op | Verified against all 19 banned terms and em dash; no hits |
| `BaseLayout.astro` body class addition | no-op | Pure utility-class string, no prose |

## Deviations

**Deviation 1 (in-scope fix): `BaseLayout`'s `<body>` had no page-chrome styling.** Discovered
while porting the hero that no file in the tree set `bg-surface` / `text-on-surface` /
`font-family` / `font-size` at the document-body level. In the playground, every `design-c`-family
page carried a per-page `<body class="bg-surface text-on-surface text-[length:var(--sek-font-size-md)]">`
plus a separate global `body { font-family: var(--sek-font-family-body); }` rule in
`playground.css`. Neither survived the lift: `BaseLayout.astro`'s `<body>` (ms-1-4) was left
unclassed, and `global.css` (ms-1-2) never added the font-family body rule (ms-1-2's handoff
scope was tokens + the Tailwind layer, not body chrome). Without a fix, every page inheriting
`BaseLayout` — not just Home — would render with the browser's default serif/sans body font and
black-on-white background instead of the brand surface/on-surface tokens and Manrope body face,
which would have visibly broken this task's own deliverable (headings use the display face
explicitly via `font-[family-name:...]`, but body paragraphs, nav links, card text, etc. rely on
the inherited body font). Since `BaseLayout` is the one shared shell every page in the site
inherits (confirmed via `ms-1-4`'s own handoff: "the shared page shell... every page inheriting
`BaseLayout` picks up the token/utility layer"), I added the single missing class string to
`BaseLayout`'s `<body>` tag rather than duplicating it per page. This is a one-line, additive,
non-breaking change (the `<body>` tag had no existing classes to collide with) and is the correct
single-owner location per the same "lift once, every consumer inherits" discipline Phase 2
established for the vertical-rhythm CSS in `global.css`. Confirmed via the browser road-test: the
built page renders with the warm `--sek-color-surface` background and Manrope body text
throughout (see screenshot `01-home-full.png`).

**Deviation 2 (in-scope fix): voice-gate collision on the new comment prose.** Two lines in my
own authored header comments tripped the mechanical gates — "component" (bare, singular, banned
term) and a literal `id="lb-hero"` substring (checkbox-hack-remnant sweep false positive, from
prose describing the mechanism being *replaced*, not live markup). Both reworded per the Sweep
Table above; `npm run test` and the checkbox-hack sweep are both green on the final tree.

**Deviation 3 (per-brief, expected): split-pane screenshot re-copy.** The brief named this as the
"likely deviation surface" — performed exactly as specified (byte-identical re-copy from the
playground source, `astro:assets` conversion, lightbox-trigger-button adaptation). No surprises
here; documenting per the brief's explicit request.

No other deviations. The section composition order, slot content, and copy are a verbatim port of
`design-c.astro`.

## Coordination notes

None beyond the `BaseLayout.astro` edit already covered as Deviation 1 — that file is owned by
`ms-1-4` (created) with the `<Lightbox/>` mount added by `ms-2-review`'s M1 fix. This task's edit
is a single additive class-attribute change on the `<body>` tag; no markup, slot structure,
`<Lightbox/>` mount, or `<head>` content was touched. No other sibling task's deliverable was
modified.

Forward note for `ms-3-2`/`ms-3-3`: the `BaseLayout` body-chrome fix (Deviation 1) now applies
site-wide, so the other pages `ms-3-2` assembles inherit it for free — no page-level body styling
should be re-added per page.

## Verify

All four gates green on the final tree, run from `marketing-site/`:

- `npm run type-check` (`astro check`): `Result (34 files): 0 errors, 0 warnings, 0 hints`.
- `npm run test` (`vitest run`, the voice gate): `Test Files 2 passed (2)`, `Tests 46 passed (46)`.
- `npm run build` (`astro build`): `1 page(s) built`, `Complete!` — emits both optimized
  screenshots (`editor-fullscreen-midedit...webp` reused from cache, `editor-live-preview-split-pane...webp`
  newly generated 306 KB → 56 KB), confirming the new `astro:assets` import resolves.
- `npm run preview` of the built `dist/`, road-tested with `agent-browser` at viewport 1280×900
  (below).

**Residual-path sweep** (attribute-scoped, per ms-2-review L2's tightened pattern):
```
rg -n "['\"(]/screenshots/" marketing-site/src
SWEEP exit=1
```
Zero hits — clean.

**Checkbox-hack remnant sweep:**
```
rg -n 'lb-toggle|for="lb-|id="lb-' marketing-site/src/pages/index.astro
exit=1
```
Zero hits — clean (after the Deviation-2 comment reword).

**Browser road-test** (agent-browser, `npm run preview` of `dist/`, viewport 1280×900):

1. Navigated to `/`, took `snapshot -i`: page renders with `SiteHeader`, the hero, `CtaBand`,
   `ProseBand`, `ProductShowcase`, `MechanismGrid`, `ProseCardDark`, `ArticlesTeaser`, `Footer` —
   17 interactive elements discovered, including both lightbox triggers ("Enlarge screenshot" ×2).
2. Verified the hero screenshot resolves (not broken): `naturalWidth: 1548, naturalHeight: 780,
   complete: true` on the rendered `<img>` inside the `<Image>` component — a genuinely decoded,
   non-broken asset.
3. Clicked the hero's "Enlarge screenshot" trigger: the shared `<dialog id="sek-lightbox">`
   opened (`open: true`), focus moved inside the dialog (`activeElementInDialog: true`, landing
   on the dialog's own close button per native `showModal()` behavior), and the dialog's `<img>`
   resolved to the hero's full-size asset with the correct enlarged alt text.
4. Pressed Escape: dialog closed (`open: false`) and focus was restored to the exact trigger
   button (`focusIsTrigger: true`, confirmed via `document.activeElement === trigger`).
5. `aria-current="page"` check: `document.querySelectorAll('[aria-current]')` returned an empty
   array. This is NOT a regression — `SiteHeader.astro`'s live `navLinks` array (verified by
   reading the component source) contains only `/how-it-works`, `/compare`, and `docsUrl`; it has
   no `href="/"` entry, so `isCurrentRoute('/')` is never evaluated for any rendered nav link and
   `aria-current="page"` has no nav item to attach to on Home. The underlying mechanism
   (`isCurrentRoute()`'s exact-match comparison against `Astro.url.pathname`) is unchanged from
   the already-reviewed `ms-2-3` component and is out of this task's Boundaries ("Do NOT
   re-implement or restyle the shared sections/elements"). Flagging here per
   `spec-assumption-verification` rather than silently passing: the task brief's Verify-section
   assumption ("`aria-current="page"` is present on the Home nav item") does not hold against the
   live `SiteHeader` because Home has no nav item at all — the wordmark is plain text, not a
   link. No fix is in scope for this task; noting as an observation for a future phase if a Home
   nav entry is ever desired.
6. Reduced motion: ran `agent-browser set media reduced-motion`, reloaded, and read the hero
   `<h1>`'s computed style: `animationDuration: "0.001s"`, `animationDelay: "0s"` — the entrance
   motion is suppressed as the ported `prefers-reduced-motion` block specifies.
7. Cleanup: closed `agent-browser`, stopped the preview server by PID resolved via `lsof -ti:4321`
   (not `pgrep -f`, which the project's lessons flag as a false-positive risk), confirmed down via
   port-probe (`curl` → `http_code=000`, connection refused).

Screenshots (absolute paths):
- `/data/projects/wp-component-editor/.context/praxis/specs/marketing-site/tasks/ms-3-1/handoffs/screenshots/01-home-full.png` — full-page render, motion-safe.
- `/data/projects/wp-component-editor/.context/praxis/specs/marketing-site/tasks/ms-3-1/handoffs/screenshots/02-lightbox-open.png` — the shared Lightbox open on the hero's enlarged screenshot.
- `/data/projects/wp-component-editor/.context/praxis/specs/marketing-site/tasks/ms-3-1/handoffs/screenshots/03-home-reduced-motion.png` — full-page render under `prefers-reduced-motion: reduce`.

## Lessons applied

- **`test-failures-never-out-of-scope`** (weight 5) — all four gates (type-check, test, build,
  browser road-test) run to green on the final tree; two gate failures were discovered during the
  session (the "component" banned-term hit and the `BaseLayout` body-chrome gap) and both fixed
  in scope rather than deferred or caveated.
- **`handoff-runtime-read`** (weight 5) — read the live `ms-2-4`, `ms-2-5`, and `ms-2-review`
  handoffs plus every composed component's live source before drafting, per the task brief's own
  instruction that "the live trees are authoritative over any excerpt quoted here." This caught
  the exact current line numbers for the existing `block` allowlist entries (27/32, post-
  ms-2-review's M1 line-shift) and confirmed the Lightbox hoist was already live.
- **`spec-assumption-verification`** — did not assume the task brief's "`aria-current="page"` on
  the Home nav item" claim held without checking; read `SiteHeader.astro` live and the rendered
  DOM, found Home has no nav item at all, and documented the discrepancy explicitly rather than
  fabricating a passing assertion or silently omitting the check.
- **`discovery-first-scope-expansion-vs-phase-boundary-deferral`** — the `BaseLayout` body-chrome
  gap was a genuine prerequisite discovered mid-implementation (not named in the task brief); per
  the lesson's "bounded-fix-as-Deviation" pattern, fixed it in scope (a single additive class
  string on a file this task was already reasonably touching the page-shell contract of) and
  recorded it as Deviation 1 rather than deferring to a successor phase.
- **`enumerate-then-reconcile-for-completeness-contracts`** — ran the full banned-term + em-dash
  sweep (`npm run test`) and both named sweep commands before calling the task done, reconciling
  every hit (one real fix, one comment-prose reword, two expected allowlist additions) rather than
  relying on a single pass.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** — the browser road-test
  used `agent-browser` directly against the built `dist/` via `npm run preview`, per the brief's
  explicit Verify-section instruction and this lesson's precedent from `ms-2-5`.

## Process reflection

See `handoffs/process-reflection-generator.md`.
