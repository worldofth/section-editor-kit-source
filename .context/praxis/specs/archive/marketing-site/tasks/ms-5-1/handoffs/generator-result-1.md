# Generator Result Handoff — ms-5-1 (Legal/policy pages + footer identity)

## What was implemented

Phase 5's legal layer: two net-new public pages authored under the shared `BaseLayout`, plus one additive structural edit to the shared `Footer`. All copy is freshly authored to SEK's voice and messaging system and passes the Phase-1 voice gate.

- **`src/pages/privacy.astro`** — a Privacy notice. Public and indexable (no `noindex`). Composes `SiteHeader`, a page-owned intro band (the one `<h1>`), a page-owned prose band carrying the legal clauses, and the shared `Footer`. Covers every item in research §4's Privacy checklist (see table below).
- **`src/pages/terms.astro`** — a Terms and legal notice. Same shell pattern. Covers research §4 + §5: the MIT download licence, the GPL-plugin distinction, a no-warranty/liability clause, an external-link disclaimer, and the maker identity + contact method.
- **`src/components/sections/Footer.astro`** — added a second default row (rendered on every page, not via the per-page `links` slot) carrying the maker-identity + contact line and the in-site `/privacy` + `/terms` links. The existing top row (wordmark, `links` slot, "Get the starter kit" button) is preserved unchanged inside a new outer flex-column wrapper.

Design decisions worth surfacing:

- **House pattern reproduced, not a shared section component.** Following the brief and the `how-it-works.astro` precedent, the legal prose is authored inline in the page inside `<section class="section">` bands, in a `max-w-3xl` reading column, using the same token-driven utility classes the other pages use (`text-[length:var(--sek-font-size-*)]`, `text-[color:var(--sek-color-*)]`, `font-[family-name:var(--sek-font-family-*)]`). Headings use the display family; body inherits the body family from `<body>`.
- **EU-region analytics posture committed.** The Privacy notice states PostHog runs in its EU region with IP capture off, which lets it carry the stronger no-international-transfer statement research §4 recommends. The copy flags (in the page comment) that the retention figures and the EU-region posture are the operating intent, confirmed against the live processor settings when analytics are brought online (a later spec). See the human-review flag and coordination note below.
- **Maker contact is an inlined `mailto:` literal, not a `urls.ts` export.** A `mailto:` is not an `https?://` URL, so the external-URL zero-sweep does not apply to it, and the `Footer` is a hard static-subset component (no `{expr}` allowed), so it structurally cannot consume a `urls.ts` export. To keep the two disclosure surfaces (footer + `/terms`) identical, the same placeholder literal `contact@sek.example.invalid` is inlined in both. No `urls.ts` export was added. (See Deviations.)
- **`__cf_bm` rendered in the mono face** via `<code class="font-[family-name:var(--sek-font-family-mono)] ...">` to honour voice-rulebook H4 (monospace for technical identifiers).
- **`terms.astro` links `WordPress.org` through the existing `wpOrgUrl` export** (the house pattern; pages may use `{expr}`), so no external URL is hardcoded. The ICO is named in plain text (`ico.org.uk`, no scheme, no link), which keeps it off the external-URL surface.

## Files changed

- `/data/projects/wp-component-editor/marketing-site/src/pages/privacy.astro` — Created. Privacy notice page.
- `/data/projects/wp-component-editor/marketing-site/src/pages/terms.astro` — Created. Terms and legal notice page.
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/Footer.astro` — Edited. Added a default bottom row (maker identity + contact line, `/privacy` + `/terms` links) inside a new outer wrapper; preserved the wordmark, the `links` named slot, and the "Get the starter kit" `Button` unchanged. Updated the header comment to document the additive change and the inlined-`mailto` rationale.

No other files were touched. No `urls.ts` / `placeholder-hosts.ts` / `BaseLayout` / `global.css` / `astro.config.mjs` / `features.ts` edits.

## Per-page legal-content checklist (research §4 / §5 → where satisfied)

### Privacy notice (`src/pages/privacy.astro`)

| Requirement | Satisfied where |
|---|---|
| Names PostHog, Netlify, Cloudflare as processors | "Who processes your data" section — bulleted list naming all three with their roles |
| Legal basis = legitimate interests | "Why this processing is lawful" section (also referenced in the ICO-rights section) |
| Retention period | "How long data is kept" section — logs up to ~30 days; PostHog analytics 12 months |
| ICO complaint rights (UK data-subject rights) | "Your rights, and the ICO" section — access/correction/erasure/objection + ICO complaint route at ico.org.uk |
| Cookieless statement (server-side rotating hash, no on-device identifier) | "Analytics, without cookies" section — plain-prose statement, no legalese |
| Cloudflare strictly-necessary security cookie (`__cf_bm`) | "The one cookie this site sets" section + the Cloudflare bullet in the processors list |
| No-international-transfer statement (EU region committed) | "Who processes your data" section — PostHog EU region, IP capture off, data stays within EU/UK, not transferred |

### Terms and legal notice (`src/pages/terms.astro`)

| Requirement | Satisfied where |
|---|---|
| Starter-kit download licence = MIT (scoped to the ZIP) | "The starter-kit download is MIT-licensed" section |
| GPL plugin kept distinct (separate, from wp.org, not bundled, no auto-install) | "The SEK plugin is separate, and GPL" section — explicit "not bundled into the kit, and the kit does not install it for you"; links wp.org via `wpOrgUrl` |
| No-warranty / limitation-of-liability for the download | "No warranty" section — as-is, no fitness guarantee, liability limited to the fullest extent the law allows |
| External-link disclaimer | "Links to other sites" section — names wp.org + docs + others; no control/responsibility; a link is not an endorsement |
| Maker identity + contact method (impressum-equivalent) | "Who runs this site" section — UK-based maker + `mailto:contact@sek.example.invalid` |

### Footer (`src/components/sections/Footer.astro`)

| Requirement | Satisfied where |
|---|---|
| Maker-identity + contact line (impressum short line) | Default bottom row: "Section Editor Kit is made and maintained in the UK. Contact contact@sek.example.invalid." |
| `/privacy` link | Default bottom-row legal links |
| `/terms` link | Default bottom-row legal links |
| Per-page `links` slot + "Get the starter kit" button preserved | Top row unchanged; verified in built `dist/starter-kit/index.html` (slot links + button present alongside the new default row) |

## Banned-term + em-dash reconciliation table

Inventory-independent per-stem distinct-token sweep (`rg -oi '<stem>[a-z-]*' | sort -u`) over the three touched files, each distinct hit reconciled to exactly one disposition. Dispositions confirmed against the gate's actual word-boundary regexes.

| Stem swept | Distinct tokens found | Disposition |
|---|---|---|
| `simpl` | (none) | Verified-absent |
| `eas` | `ease-`, `ease-out`, `easured` | Verified non-matching — `ease-out`/`ease-` are the `--sek-ease-out` motion token / `ease-[var(...)]` utility; `easured` is the `eas` substring of "measured". None matches the gate's `\beasy\b`. Confirmed: `rg \beasy\b` → none |
| `custom` | (none) | Verified-absent — no `custom` / `custom fields` / `custom post type` in the authored prose |
| `content typ` | (none) | Verified-absent |
| `compon` | `components` | Verified non-matching — the plural `components` in the `../components/...` import paths; the gate's `\bcomponent\b` (singular) fails on the trailing `s`. Confirmed: `rg \bcomponent\b` → none |
| `solution` | (none) | Verified-absent |
| `page build` | (none) | Verified-absent |
| `block` | (none) | Verified-absent — the hyphen-guarded `(?<!-)\bblock\b(?!-)` → none |
| `seamless` | (none) | Verified-absent |
| `frictionless` | (none) | Verified-absent (note: "friction" was deliberately avoided in the MIT prose) |
| `effortless` | (none) | Verified-absent |
| `powerful` | (none) | Verified-absent |
| `robust` | (none) | Verified-absent |
| `disrupt` | (none) | Verified-absent |
| `revolution` | (none) | Verified-absent |
| `game-chang` | (none) | Verified-absent |
| `innovat` | (none) | Verified-absent |
| `smart` | (none) | Verified-absent |
| `clever` | (none) | Verified-absent |
| em dash U+2014 (via `rg $'—'`) | (none) | Verified-absent across all three files; the three-beat is rendered with colons, full stops, and parentheses, and ` - ` ASCII where a dash is wanted (page `title`s) |

**No `BANNED_TERM_ALLOWLIST` entries were added** — every hit was either verified-absent or a structural non-match the gate's regexes already exclude. The allowlist file (`src/lib/__checks__/no-emdash.test.ts`) is untouched.

Beyond the 19 gated stems, the unearned-trust words (`safe`, `future-proof`, `trusted`) were also avoided for brand conformance, even though they are not part of the mechanical gate.

## urls.ts export added

None. See the maker-contact decision under Deviations.

## Gate-green + zero-sweep confirmation

All verification gates green (run from `marketing-site/`):

- `npm run type-check` (`astro check`) — 41 files, **0 errors, 0 warnings, 0 hints**.
- `npm run test` (the vitest voice gate) — **52 tests passed** (was 50 at baseline; +2 are the new per-file em-dash checks for `privacy.astro` and `terms.astro`). The full 19-term banned-word gate and the em-dash gate pass across all four scanned roots.
- `npm run build` (`astro build`) — **7 pages built**, including the two new routes `/privacy/index.html` and `/terms/index.html`, plus the edited `Footer` compiling cleanly into every page.
- External-URL zero-sweep — `rg 'https?://' src -g '!**/config/*'` → **zero hits**.

Rendered-output spot check (`dist/`): the footer identity line, `href="/privacy"`, `href="/terms"`, and `mailto:contact@sek.example.invalid` all appear in built pages; the per-page `links` slot and "Get the starter kit" button still render. Privacy page renders PostHog/Netlify/Cloudflare/legitimate-interests/`__cf_bm`/cookieless/EU-region/ico.org.uk; Terms page renders the MIT licence, the GPL distinction, "not install it for you", no-warranty, and the WordPress.org link.

## Human-legal-review flag

`requires_human_review: true` on the following, per research §4's caveat (flag, do not block — these are authored from the checklist but not self-certified for legal adequacy):

- **Terms — the MIT download-licence scope** ("The starter-kit download is MIT-licensed" section).
- **Terms — the GPL distinction** ("The SEK plugin is separate, and GPL" section) — the no-bundle/no-auto-install claim is also the open coordination note (below).
- **Terms — the no-warranty / limitation-of-liability clause** ("No warranty" section).
- **Terms — the impressum identity** — a UK Electronic Commerce Regulations 2002 impressum legally wants the maker's registered name and a geographic address; the page gives a UK-based descriptor + a contact email as the placeholder, and the full registered legal name + postal address are flagged pending that review.
- **Privacy — the EU-region posture + retention figures** — stated as the operating intent; must be confirmed against the live PostHog/Netlify/Cloudflare config before the notice goes live (see coordination note).

## Coordination notes

- **Open coordination note respected (plugin-distribution gap).** The Terms copy keeps the MIT download and the GPL plugin distinct and explicitly states the plugin is a separate download from WordPress.org that is "not bundled into the kit, and the kit does not install it for you." It does not claim the kit ships with or auto-installs the plugin. This matches research §5's headline correction and the carry-forward factual-accuracy note.
- **Analytics-wiring follow-up spec (cross-spec prerequisite).** The Privacy notice asserts cookieless mode, PostHog EU region, and IP capture off. Research §4 states the running config must be verified and is a follow-up-spec concern. Before this notice is published, the analytics-wiring spec must land PostHog with `cookieless_mode: 'always'` + `person_profiles: 'never'` (no `identify()`/`alias()`), EU region, IP capture off, or the notice must be amended to match the config actually shipped. Out of scope for ms-5-1 (no analytics wiring in this spec); named here so ms-5-review and the follow-up spec inherit it.

## Deviations

- **No `urls.ts` export added for the maker contact (sanctioned judgement call).** The brief allowed optionally adding one `urls.ts` export for a swappable maker-contact URL, and noted a plain `mailto:` may be inlined but a placeholder maker email "belongs behind a config export if it is a swap surface — use judgement and record the choice." Decision: inline the `mailto:` literal in both the Footer and `/terms`, no config export. Rationale: (1) a `mailto:` is not an `https?://` URL, so the zero-sweep does not apply; (2) `Footer.astro` is a hard static-subset component (its own header comment and the brief forbid `{expr}`), so it structurally cannot consume a `urls.ts` export — threading the contact through config would force a static-subset violation in the one file that must stay static-subset; (3) the disclosure must be byte-identical in both surfaces, so a config export only one of the two consumers could read would be a worse asymmetry than a single greppable literal inlined in both. The literal `contact@sek.example.invalid` is greppable for a one-time swap. `pre_approved: true` (the brief explicitly delegated this judgement), `budget_counted: n/a` (no config touch spent).
- **Footer shape beyond a minimal additive edit.** Adding default content on every page required restructuring the footer's single flex row into a flex column of two rows (the existing top row wrapped unchanged + the new bottom row). This is the minimal structure that renders the new default identity line + legal links without disturbing the wordmark/slot/button. The top row's markup is preserved verbatim; the `gap-6 ... md:flex-row md:items-center md:justify-between` row became a nested `div` with the same classes, and the outer `div` carries `gap-10 flex-col`. `pre_approved: true` (the brief required default-rendered identity + legal links, which cannot be added without a second row), `budget_counted: within the single Footer-edit deliverable`.

## Lessons applied

- **`enumerate-then-reconcile-for-completeness-contracts` (weight 3)** — Applied. The voice gate is a completeness contract, not a sample. I ran an inventory-independent per-stem distinct-token sweep (`rg -oi '<stem>[a-z-]*' | sort -u`) over the three touched files for all 19 banned stems plus the em-dash glyph, reconciled every distinct hit to exactly one disposition (verified-absent, or verified-non-matching with the gate's own word-boundary regex re-run to confirm), and recorded the full table above (the durable greppable artefact, not just prose). The two real-looking hits (`ease-out`/`measured` under `eas`, `components` under `compon`) were confirmed structural non-matches by re-running the gate's exact `\beasy\b` / `\bcomponent\b` regexes. No allowlist entry was needed, so the gate file stays untouched.
- **`test-failures-never-out-of-scope` (weight 5)** — Applied. All three gates (`type-check`, `test`, `build`) plus the zero-sweep were run to green before handoff; the voice gate (`npm run test`) was run explicitly rather than relying on `astro check`/`astro build`, which do not execute it. Baseline was already green (50 tests) and ends green (52). Nothing was passed through red or caveated.
- **`handoff-runtime-read` (weight 5)** — Applied (implicitly prescribed by the self-contained-astro brief). I re-read the live source of every file I edit (`BaseLayout.astro`, `Footer.astro`, `urls.ts`, `starter-kit.astro`, `how-it-works.astro`, the voice gate) and the live research/brand files, relocating edit sites by structural marker rather than trusting the prompt's excerpts or any line numbers, and read the ms-5-1 `task-creation-result.md` for the task's framing. The predecessor state (five live pages, the voice gate's current allowlist + regex mechanics) was taken from the tree, not from the prompt.
