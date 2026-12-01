# Code Review: marketing-site - Phase 3: Page assembly + routing

## Summary

Phase 3 assembled the hardened Phase-2 component library onto the five real routes of the marketing site and introduced the two launch-gating mechanisms the spec calls for: a single `SHOW_ARTICLES` feature flag and complete external-URL threading through `src/config/`.

Three implementation tasks landed:

- **ms-3-1** (deviation) — assembled Home at `/` from `home/design-c`, porting the page-owned asymmetric hero (with its own entrance motion), replacing the checkbox-hack enlarger with the shared-Lightbox trigger button, re-copying + `astro:assets`-converting the split-pane screenshot (the asset ms-2-review L1 deleted), and fixing a genuine prerequisite gap — `BaseLayout`'s `<body>` carried no page chrome (bg/text/font-family/font-size), so it was added once on the shared shell for every page to inherit.
- **ms-3-2** (standard) — assembled Starter kit (`starter-kit/variant-c`), How it works (`how-it-works/variant-c`), and Compare (`compare/variant-b`) by pure composition of the lifted library, inheriting the shared body chrome at no per-page cost.
- **ms-3-3** (deviation) — built the Article route (`article/variant-c`), unlinked and `noindex`ed behind `!SHOW_ARTICLES`; authored the single `SHOW_ARTICLES` constant gating the Home teaser, the five MechanismSpine "Read the article" links, and the article route's indexability; and threaded every external destination through `urls.ts`, adding an optional `href` prop (default `'#'`) to `Button`/`ContentCard` mirroring `ArrowLink`.

The phase is clean. All four gates (type-check, test, build, browser road-test) are green on the final tree; both phase-designated reality-test appendices (A: assembled-page hardening; B: article-hide + URL threading) verdict **MET** on independent re-run. No open coordination notes. The one AVL row whose evidence lands this phase (A3) was flipped to a terminal **Confirmed** state within the phase. Findings are limited to two Lows, neither of which blocks.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| marketing-site/src/pages/index.astro | new (Home assembly) | PASS |
| marketing-site/src/pages/starter-kit.astro | new | PASS |
| marketing-site/src/pages/how-it-works.astro | new | PASS |
| marketing-site/src/pages/compare.astro | new | PASS |
| marketing-site/src/pages/article.astro | new (unlinked + noindexed) | PASS |
| marketing-site/src/config/features.ts | new (single SHOW_ARTICLES flag) | PASS (see L1) |
| marketing-site/src/components/sections/MechanismSpine.astro | +SHOW_ARTICLES gate on 5 links | PASS |
| marketing-site/src/components/elements/Button.astro | +optional `href` prop (default '#') | PASS |
| marketing-site/src/components/elements/ContentCard.astro | +optional `href` prop (default '#') | PASS |
| marketing-site/src/components/sections/CompareMatrix.astro | threaded Buttons → wpOrgUrl/freemiumUrl | PASS |
| marketing-site/src/components/sections/SiteHeader.astro | threaded CTA/docs through urls.ts | PASS |
| marketing-site/src/lib/__checks__/no-emdash.test.ts | allowlist line-number maintenance (60→62, 70→72) | PASS |
| marketing-site/src/layouts/BaseLayout.astro | body chrome added (ms-3-1 Dev 1); noindex prop wired | PASS |

Note: `BaseLayout.astro`'s body-chrome and `noindex` surfaces were authored/confirmed across Phase 1 and refined in ms-3-1; the `noindex={!SHOW_ARTICLES}` consumer is the Phase-3 addition.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check (`marketing-type-check` / `astro check`) | PASS | 0 errors, 0 warnings, 0 hints |
| Lint | N/A | no standalone lint command in config; type-check + voice gate are the static gates |
| Tests (`marketing-test` / vitest) | PASS | 50 passed (50); voice + smoke gates green |
| Build (`marketing-build` / astro build) | PASS | 5 page(s) built (`/`, `/starter-kit`, `/how-it-works`, `/compare`, `/article`); 3 screenshots served from astro:assets cache |

All three were re-run by this review from `marketing-site/`, exit code 0 each.

## What's Good

- **Single-owner discipline held throughout.** The body-chrome gap was fixed once on the shared `BaseLayout` `<body>` rather than per page (ms-3-1 Dev 1), so ms-3-2's three pages inherited it for free — correctly recognised and not re-applied. The single `SHOW_ARTICLES` constant gates three distinct surfaces from one definition. The `href` prop was added to the two shared elements that lacked it (mirroring `ArrowLink`'s existing pattern), not point-fixed per call site.
- **Byte-identical-default care on shared elements.** The `Button`/`ContentCard` `href` additions default to `'#'`, and the git diff confirms the only runtime change is `href="#"` → `href={href}` — every existing no-arg caller renders identically. The headers document the preservation explicitly.
- **Assumption verified against the composed tree, not the page source.** ms-3-3 correctly found the five "Read the article" links baked into `MechanismSpine` (invisible at the `how-it-works.astro` page-source level) and gated them where they live, rather than reporting "no surface exists" per the prompt's tentative assumption. This is exactly the `spec-assumption-verification` discipline working as intended, and it is recorded in both the component and page header comments.
- **Lightbox hoist respected.** No page mounts its own `<Lightbox>`; every page emits only the delegated trigger-button contract against BaseLayout's single dialog (ms-2-review M1 held through assembly).
- **Enumerate-then-reconcile on URL threading.** The grep-first sweep caught all 12 `href="#"` occurrences and surfaced the three intentional exemptions (two first-party download buttons + the article keep-reading row) as a natural category, each documented inline.
- **Clean validation runs.** Per the process reflections, all four gates passed on first run after a single in-authoring voice-gate fix in each task — no iteration churn.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — `SHOW_ARTICLES` is typed as the literal `false`, not `boolean`** (`marketing-site/src/config/features.ts:16`)

`export const SHOW_ARTICLES = false;` gives the constant the narrowed literal type `false`. Functionally this is correct and type-check is green (astro check / tsc does not flag constant conditions), and flipping the value to `true` keeps the build green. The nicety: a feature flag whose whole purpose is to be flipped reads more honestly, and stays robust against stricter tooling that may be introduced later (e.g. `@typescript-eslint/no-unnecessary-condition`, which would flag `{SHOW_ARTICLES && …}` as always-false and `!SHOW_ARTICLES` as always-true under the literal type), if annotated `export const SHOW_ARTICLES: boolean = false;`. Low / forward-robustness only — no current behaviour is wrong.

**L2 — `siteUrl` export in `urls.ts` is currently unconsumed by any page/component** (`marketing-site/src/config/urls.ts:22`)

Canonical and OG URLs are built from `Astro.site` in `BaseLayout` (`new URL(Astro.url.pathname, Astro.site)`), which `astro.config.mjs` populates from `SITE_URL` falling back to the shared `PLACEHOLDER_SITE_URL`. The `siteUrl` export mirrors the same env var and the same `PLACEHOLDER_SITE_URL` literal, so there is **no drift risk** (both surfaces resolve to the identical placeholder, and the dist canonical/og hosts correctly trace to it). But no `.astro` file imports `siteUrl` today, so it is a forward-API export with no live consumer. This is a **pre-existing Phase-1 (ms-1-4) surface, not a Phase-3 regression** — flagged here only so the full-spec review can confirm it gains a consumer in Phase 7 (sitemap/OG images) or is documented as deliberately forward-facing. No action required this phase.

### Process Observations

#### Common Friction Points

- **`agent-browser` CLI argument/command-name discovery** recurred across two tasks: ms-3-2's generator used `screenshot … --full-page` (correct flag is `--full`, path is positional) and ms-3-3's generator tried `resize`/`viewport` as top-level verbs (correct form is `set viewport <w> <h>`). Each cost one `--help` lookup. This is the second+ observed instance of agent-browser command-shape friction on the marketing-site sessions.
- **Preview-server process discovery by command-name string fails** (ms-3-3): `ps/pgrep` for `"astro preview"` matched nothing because the real argv is `node …/astro.mjs preview …` with no literal `astro preview` token; the generator fell back to `lsof -i :4321` + port-probe. The project memory already carries a *cousin* of this trap (the pgrep false-*positive* from the probe command's own line) but not this false-*negative* direction.
- **`BANNED_TERM_ALLOWLIST` line-number brittleness** surfaced in ms-3-1 (adding allowlist entries then rewording a comment above them invalidated the just-added line keys) and required explicit maintenance in ms-3-3 (two frontmatter imports shifted entries 60→62 and 70→72). The allowlist being line-keyed means any edit above an entry silently invalidates it.

#### Effective Patterns

- Reading every composed component source up front in parallel batches (ms-3-1) eliminated guess-and-check Edit cycles — all slot-API questions resolved before authoring.
- The pre-authoring banned-term + em-dash `rg` sweep over the playground design sources (ms-3-2) correctly predicted the single real fix needed before any page was written.
- Python-script heredoc string-replace for repeated identical patterns (ms-3-3: 5 ArrowLinks in MechanismSpine, 4 Buttons in CompareMatrix) was faster and safer than many ambiguous non-unique `old_string` Edits.

#### Prompt Improvement Recommendations

- The agent-browser command-shape and the preview-server-discovery frictions are both small, repeatable, and already partially captured in memory. See Section 3 Recommendation 2 (a lessons/skill note generalising server-discovery to "find by the port it holds, in either direction") — supported by ms-3-2 and ms-3-3 reflections.
- The allowlist line-keying friction (ms-3-1 + ms-3-3) is a template/mechanism concern, routed to Section 3 Recommendation 1.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**ms-3-1** — prescribed `[test-failures-never-out-of-scope]`. Session 013 + the git diff confirm genuine application: two voice-gate hits and the body-chrome gap were all fixed in-scope to green rather than deferred; all four gates run green on the final tree. The generator additionally self-reported applying `handoff-runtime-read`, `spec-assumption-verification`, `discovery-first-scope-expansion-vs-phase-boundary-deferral` (the body-chrome bounded-fix-as-deviation), `enumerate-then-reconcile`, and `live-user-reproductions-belong-to-agent-browser-not-playwright`. Code evidence supports each: the body-chrome fix is a single additive class string on the shared `<body>` (discovery-first bounded fix), and the Home nav `aria-current` assumption was checked against live SiteHeader and documented as a non-regression rather than fabricated. No contradiction.

**ms-3-2** — prescribed `[test-failures-never-out-of-scope]`. Confirmed: the one real voice hit (the `&mdash;` entity in the how-it-works intro) was fixed in-authoring; all four gates green. Self-reported `handoff-runtime-read` (confirmed BaseLayout's body chrome already applied, so no repeat of ms-3-1 Dev 1), `spec-assumption-verification` (checked each design source for page-owned motion, found none, fabricated no motion-porting), and `enumerate-then-reconcile` all hold against the diff. This task is the one that flipped AVL A3 to Confirmed (see checkpoint below) — the widened gate did not over-trigger at Phase-3 content volume, needing zero new allowlist entries.

**ms-3-3** — prescribed `[spec-assumption-verification, handoff-runtime-read, enumerate-then-reconcile-for-completeness-contracts, test-failures-never-out-of-scope]`. All four demonstrably applied: the MechanismSpine article-link discovery is the textbook `spec-assumption-verification` win (assumption true of the page source, false of the composed tree); the grep-first/decide-each/apply-once URL threading with a 24-row sweep table is `enumerate-then-reconcile`; the self-inflicted `block` comment trip and the allowlist line-shift were both fixed in-scope (`test-failures-never-out-of-scope`); and the predecessor-handoff reads re-located every edit site over live files (`handoff-runtime-read`). No claimed-but-contradicted lessons; no non-prescribed lesson visibly violated.

### Suggested Actions

- **No new lessons strictly required.** The phase executed cleanly and the existing corpus covered it. One optional, low-stakes candidate is noted below.
- **Optional new lesson (low priority): server-process discovery is port-keyed, not name-keyed.** ms-3-3's reflection notes the project memory covers the pgrep false-*positive* (probe line matches itself) but not the false-*negative* (real argv has no script-name substring). A single lesson generalising both directions to "locate a backgrounded dev/preview server by the port it holds (`lsof -i`/`ss`) and confirm teardown by port-probe, never by grepping its command-line string" would close the gap. Weight 2 (emerging; one clean instance this phase, plus the existing cousin). Defer to the full-spec review if a second instance recurs — not worth creating on a single occurrence.
- **No weight adjustments.** `spec-assumption-verification` (w3), `enumerate-then-reconcile` (w3), `handoff-runtime-read` (w5), and `test-failures-never-out-of-scope` (w5) all applied effectively at their current weights; none under- or over-fired.
- **No deprecations or merges.** All prescribed lessons remain live and distinct.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ms-3-1** (deviation variant) — the task author correctly anticipated the two real adaptation surfaces (the page-owned hero lift and the split-pane screenshot re-copy) and named them in the brief as the "likely deviation surface," which is exactly where the generator's work landed. The `deviation.md` documentation choice fit: three deviations were recorded, one of them (the body-chrome gap) a genuine mid-implementation discovery the brief did not foresee but which the discovery-first lesson handled cleanly. Evaluator validations (`marketing-type-check/test/build` + browser spot-check + must-be-zero sweeps for absolute `/screenshots/` paths, checkbox-hack remnants, and second-Lightbox mount) caught the right surfaces. Prompt effective.

**ms-3-2** (standard variant) — correctly scoped as the most mechanical of the three (compose existing sections into three routes); the `standard.md` documentation choice matched the zero-deviation outcome. The brief's forward note that BaseLayout's body chrome was already in place proved accurate (no repeat fix). Evaluator browser spot-check of all three routes confirmed `aria-current` lights up on `/how-it-works` and `/compare`. Prompt effective.

**ms-3-3** (deviation variant) — the highest-adaptation task (new route + new config module + two element-prop additions + edits across four landed pages). The task-creation handoff shows strong pre-authoring design: the single-flag contract was made auditable (forbid >1 flag, tie `noindex` to `!SHOW_ARTICLES`), the how-it-works assumption was routed to runtime verification rather than plan-literalism, the `href`-prop threading was specified idiomatically (mirror ArrowLink, preserve defaults), and the must-be-zero bar covered both `src/` and `dist/`. The authoring-review (Phase-3 REQUEST_CHANGES) pre-emptively clarified the related-articles-card `#` exemption and self-scoped the evaluator's unlinked-article grep — both of which prevented false findings. Prompt highly effective; the evaluator validations were complete and correctly scoped.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ms-3-1 | templates/base/standard-pipeline.yaml | 4 (general.md Mode-B self-contained-astro; predecessor-reality note; isolated-sub-package evaluator + browser; deviation.md docs) | None structural; deviation.md used as intended |
| ms-3-2 | templates/base/standard-pipeline.yaml | 4 (general.md Mode-B; predecessor-reality deltas; isolated-sub-package evaluator + 3-route browser; standard.md docs) | None; zero-deviation outcome matched standard.md |
| ms-3-3 | templates/base/standard-pipeline.yaml | 4 (general.md Mode-B + cross-cutting-constant-change discipline; edits landed pages; isolated-sub-package evaluator + dual-tree host sweep + single-flag audit; deviation.md docs) | None structural; deviation.md used as intended |

### Pattern Observations

- **Customisation candidates:** The "general.md Mode-B self-contained-astro shape (empty `context[]` + runtime-read list)" customisation appears in all three Phase-3 manifests and all five+ Phase-2 manifests. It is now a stable, repeatedly-applied shape for self-contained Astro sub-package work — a candidate for promotion from per-task customisation to a named generator profile (see Recommendation 3). This is a 7+-task pattern across Phases 2 and 3.
- **Context removal candidates:** None — Mode-B deliberately ships an empty `context[]` and a runtime-read list, so there are no unused static context files to remove.
- **Optional step candidates:** None skipped across the three tasks.
- **Handoff format candidates:** The deviation-vs-standard documentation split worked correctly (ms-3-1/ms-3-3 deviation, ms-3-2 standard, all matching outcomes). No format revision needed.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `marketing-site/src/lib/__checks__/no-emdash.test.ts` § `BANNED_TERM_ALLOWLIST` (the mechanism) — and, as a stop-gap, `templates/generator/general.md` § the voice-gate authoring guidance.
- **Change**: The allowlist keys each exemption by **line number**, so any edit above an entry (a frontmatter import, a comment reword) silently invalidates it — this bit ms-3-1 (self-inflicted line-shift between two edits) and required explicit maintenance in ms-3-3 (60→62, 70→72). Preferred fix: re-key allowlist entries by a **stable content anchor** (the matched token's surrounding substring, or the file + a short unique context string) rather than a line ordinal, so edits above an entry don't invalidate it. If that is out of scope for a test-file refactor, the minimum stop-gap is a one-line generator instruction: *author/adjust `BANNED_TERM_ALLOWLIST` entries LAST, after all comment prose and imports in the touched file are finalised* (the exact fix ms-3-1's own reflection suggested).
- **Evidence**: ms-3-1 process-reflection-generator (`tool_friction` entry 1: line-shift invalidation window); ms-3-3 session 015 Deviation 4 (line-number maintenance 60→62, 70→72 after frontmatter additions).
- **Rationale**: A line-keyed gate couples unrelated edits to allowlist correctness; two of three Phase-3 tasks paid this cost. Content-anchoring (or the author-last stop-gap) removes a recurring, silent-failure-prone maintenance tax.

**Recommendation 2** (priority: low)
- **Template**: project lessons (`.context/praxis/lessons/`) and/or the agent-browser skill note referenced in `MEMORY.md` § Agent-Browser Patterns.
- **Change**: (a) Add the correct agent-browser command shapes the sessions rediscovered — `screenshot <path> [--full]` (positional path, `--full` not `--full-page`) and `set viewport <w> <h>` (sub-option of `set`, not a top-level `resize`/`viewport` verb). (b) Generalise the existing preview-server-teardown note so it covers both failure directions: locate a backgrounded server by the **port it holds** (`lsof -i :PORT` / `ss`) and confirm teardown by port-probe, never by grepping the command-line string (which both false-positives on the probe's own line AND false-negatives when the real argv lacks the script-name token).
- **Evidence**: ms-3-2 reflection (`screenshot --full-page` → `--help` → `--full`); ms-3-3 reflection (`resize`/`viewport` unknown-command, then `lsof -i :4321` after `ps/pgrep "astro preview"` found nothing).
- **Rationale**: Both are small, repeatable lookups already hitting multiple sessions; codifying the exact shapes saves the `--help` round-trip each time.

**Recommendation 3** (priority: low)
- **Template**: `templates/generator/general.md` § the Mode-B / self-contained-astro guidance.
- **Change**: Promote the "Mode-B self-contained-astro shape (empty `context[]` + runtime-read list + relative-imports-only + BaseLayout-owns-Lightbox reality note)" from a phrase each manifest's `customisations` re-states to a named, referenceable sub-profile in `general.md`, so future Astro-sub-package task authors cite the profile instead of re-deriving the same four-bullet customisation.
- **Evidence**: Identical customisation phrasing recurs verbatim across ms-3-1, ms-3-2, ms-3-3 manifests (and the Phase-2 manifests before them).
- **Rationale**: A 7+-task stable pattern re-typed per manifest is a promotion candidate; naming it reduces drift and authoring overhead for the remaining Astro phases (ms-5-1, ms-6-2, ms-7-x, ms-8-x).

---

## Phase 3-Specific Analyses

### Appendix A — Assembled-Page Reality-Test & Hardening

This is the spec-designated post-Phase-3 reality-test: the Phase-2 hardening deliverables whose browser evidence came from throwaway probes are now mounted on real routes and verified there. Each check was re-run independently by this review.

- **Lightbox on real pages — MET.** `rg -n '^import.*Lightbox|<Lightbox' marketing-site/src/pages` returns only a single hit, which is a `<Lightbox />` reference inside a *comment* in `index.astro:26` — zero real imports, zero real mounts. Every page emits only the delegated trigger-button contract (`data-lightbox-full`/`data-lightbox-alt` on a real `<button type="button">`): Home hero (`index.astro:60-73`) and, via the lifted media sections, ProductShowcase and LivePreview. BaseLayout mounts the one shared `<Lightbox />` (`BaseLayout.astro:64`). The ms-3-1 and ms-3-2 browser road-tests (sessions 013, 014) captured focus-move-to-close-control, Escape-closes, and focus-restore-to-trigger end-to-end against the built `dist/` via `npm run preview`.
- **Active-route — MET.** All four primary routes exist as pages (`/`, `/starter-kit`, `/how-it-works`, `/compare`) plus `/article`; `astro build` emits 5 pages. Session 014's browser road-test confirmed `aria-current="page"` lights up on both desktop and mobile nav items for `/how-it-works` and `/compare` — the two routes SiteHeader hardcodes — via SiteHeader's server-rendered `isCurrentRoute()` exact-match, zero JS. Home and `/starter-kit` correctly have no nav entry by design (wordmark is plain text; starter-kit is a Download-CTA destination), documented as a non-regression in both sessions.
- **Mobile nav + reduced-motion — MET.** Sessions 013/014/015 each ran `agent-browser set media reduced-motion` before reload and confirmed page-owned and inherited entrance motion collapses (home hero `.sek-in`/`.sek-in-slow` → 1ms; MechanismSpine `.sek-in`, StarterKitHero, CompareMatrix boundary-fill all collapse). The page-owned `<style>` blocks in `index.astro` and `MechanismSpine.astro` both carry `@media (prefers-reduced-motion: reduce)` collapses. SiteHeader mobile disclosure keyboard-operability was hardened and browser-verified in Phase 2 (ms-2-3) and re-confirmed present on the assembled pages.
- **No static-subset residue — MET.** `rg -n 'determinism|fonts.googleapis.com|playground.css' marketing-site/src/pages` returns only *comment* lines documenting that these artefacts were dropped (BaseLayout now owns fonts/body chrome) — zero live `@import`/link/reference. `rg -n "['\"(]/screenshots/" marketing-site/src` returns zero — no absolute screenshot paths; the hero and media screenshots resolve through `astro:assets` imports (build emits 3 optimised WebP entries).

**Verdict: MET** — the lightbox, mobile nav, and active-route highlighting work and are accessible on the assembled pages; all motion respects `prefers-reduced-motion`. No static-subset shell residue carried into any page.

### Appendix B — Article-Hide & URL-Threading Audit

Independently verified by re-run.

- **Single-flag hide — MET.** `rg -n 'SHOW_ARTICLES' marketing-site/src` shows exactly **one** definition — `export const SHOW_ARTICLES = false;` (`features.ts:16`) — and its use-sites: the Home `ArticlesTeaser` composition gate (`index.astro:125`), the five MechanismSpine "Read the article" links (`MechanismSpine.astro:61,69,77,85,101`), and the article route's `noindex={!SHOW_ARTICLES}` (`article.astro:46`). Reasoning through the code: flipping the one constant to `true` simultaneously (a) renders the Home teaser section, (b) renders all five composed article links with their `/article` destination already in place, and (c) un-`noindex`es the article route. No second edit is required — there is no scattered hide-comment, no second flag. **Single-edit launch confirmed.** (The `no-emdash.test.ts` hits are allowlist *reason* strings mentioning the flag's line-shift, not definitions.)
- **Article route built + unlinked + noindexed — MET.** `article.astro` exists (6.4 KB), composes `ArticleHero` + `ArticleReadingBody` + `CtaBand` + a page-owned keep-reading `ContentCard` row + Footer under BaseLayout, reproducing `article/variant-c`. `rg -l 'href="/article"' marketing-site/dist` returns zero — no page links to it (the only `/article` hrefs are the gated MechanismSpine links, which are omitted from the built HTML while the flag is false). `marketing-site/dist/article/index.html` contains `<meta name="robots" content="noindex">` (1 match). It is built, hardened, unlinked, and noindexed.
- **URL threading complete (must-be-zero) — MET.** `rg -n 'https?://' marketing-site/src -g '!**/config/urls.ts' -g '!**/config/placeholder-hosts.ts'` returns **zero** hits — no hardcoded product/destination hosts anywhere outside `config/` (not even SVG/og token URLs surfaced, cleaner than the appendix's zero-floor expectation). Every nav/footer/CTA/door destination is either a relative in-site path (`/compare`, `/how-it-works`, `#idea`) or a `urls.ts` export (`docsUrl`, `wpOrgUrl`, `freemiumUrl`). The sanctioned exemptions are present and correctly left as `'#'` defaults: the article keep-reading `ContentCard` row (no destination pre-launch), and the two first-party "Download the starter kit" buttons in `StarterKitHero`/`ConvertBand` (first-party download, endpoint ships in ms-6-1) — all documented inline. The `Button`/`ContentCard` `href` prop additions default to `'#'`; the git diff confirms the sole runtime change is `href="#"` → `href={href}`, so no-arg callers are byte-identical. `freemiumUrl` is live-consumed by `CompareMatrix`'s two "Paid tier" Buttons.
- **Threading live in the build — MET.** `rg -oI 'https://[a-z-]+\.example\.invalid' marketing-site/dist | sort | uniq -c` yields `21 docs.example.invalid`, `4 wordpress-org.example.invalid`, `2 freemium.example.invalid`, plus `example.invalid` (the canonical/og host from `Astro.site`, sharing the same `PLACEHOLDER_SITE_URL` literal). A sweep of all dist page HTML for external hosts finds only these four `.example.invalid` placeholders — every one traces to `urls.ts`/`placeholder-hosts.ts`. Threading is not bypassed in the built output.

**Verdict: MET** — the Article route and article-referencing surfaces exist but are hidden/unlinked behind one flag; every absolute URL derives from the single config surface and the threading is live in `dist/`.

### Appendix C — Coordination-Note & AVL Checkpoint

- **Open coordination-note sweep — CLEAR.** `rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/marketing-site/{progress,tasks}` returns no open tokens. The only hits are prose in ms-3-2's process reflection and ms-2-2's documentation prompt *explaining* that the greppable marker was deliberately not used (forward notes were narrative, not deferred cross-scope drift). Nothing to disposition; nothing to re-carry.
- **AVL terminal-state checkpoint — PASS.** Only one assumption lists Phase 3 as its `Validated When` target: **A3** ("Widened banned-word gate does not over-trigger legitimate copy"). Its row was flipped to a terminal **Confirmed** within the phase (ms-3-2), with a substantive `Validation Method` (upstream sweep of all three design sources; zero new `BANNED_TERM_ALLOWLIST` entries needed vs. ms-2-4/ms-2-5's multiple) and a substantive `Outcome`. No Phase-3-targeted row was left `Pending` with empty validation cells. (A1/A4/A5 remain `Pending` but target Phase 1/6/follow-up, not Phase 3 — out of this review's checkpoint scope; A4's `Pending`-with-evidence is a Phase-1 disposition deferring full drift-detection validation, not a Phase-3 gap.)

---

## Recommendation: APPROVE

Phase 3 assembled the five routes faithfully, held every Phase-2 hardening invariant on the real pages, and landed both launch-gating mechanisms exactly to spec. Both phase-designated reality-test appendices verdict **MET** on independent re-run: the lightbox/mobile-nav/active-route hardening is accessible on the assembled pages with motion respecting `prefers-reduced-motion` and zero static-subset residue; the single `SHOW_ARTICLES` flag gates all three article surfaces plus the route's `noindex` with a provable one-edit launch; and external-URL threading is complete in both `src/` and the built `dist/` with zero hardcoded hosts outside `config/`. All four validation gates are green (type-check 0/0/0, test 50/50, build 5 pages), there are no open coordination notes, and the one Phase-3-targeted AVL row (A3) is terminal-Confirmed.

The only findings are two Lows — a literal-typed feature flag (L1, forward-robustness) and a pre-existing unconsumed `siteUrl` export (L2, Phase-1 surface, no drift) — neither of which blocks and neither of which compounds into Phase 4 copy, the Phase 6 Download CTA wiring, the Phase 7 sitemap/SEO, or the Phase 8 extraction gate. They can be addressed opportunistically (L1 in a one-line annotation whenever `features.ts` is next touched; L2 when Phase 7 wires its sitemap/OG consumer). The three template recommendations (allowlist line-key brittleness; agent-browser/server-discovery notes; Mode-B profile promotion) are process improvements for the remaining phases, not blockers.

No review-fix cycle is required. Phase 3 is approved.
