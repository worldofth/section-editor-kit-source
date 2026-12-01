# Code Review: marketing-site - Phase 7: Instrumentation + deploy-readiness

## Summary

Phase 7 makes the marketing-site deploy-ready without wiring any live account, across two tasks:

- **ms-7-1** adds a thin, framework-free analytics module (`src/lib/analytics/*` + a `components/Analytics.astro` wrapper mounted once in `BaseLayout.astro` + two `PUBLIC_`-prefixed `env.d.ts` entries). It wires three explicit PostHog events (`$pageview`, `kit_download`, `outbound_wporg_click`) under a cookieless config that is **inert without `PUBLIC_POSTHOG_KEY`** — the module short-circuits (`if (!key) return;`) before any network/script/global side effect, and the build dead-code-eliminates the body to nothing when no key is present.
- **ms-7-2** adds the deploy artefacts: `@astrojs/sitemap` (wired alongside the existing build-kit-zip integration, excluding `/article`), per-page 1200×630 OG PNGs produced by a one-shot `scripts/build-og-images.mjs` (SVG→`sharp`, NOT wired into `astro build`), a `robots.txt.ts` endpoint deriving its `Sitemap:` host from `Astro.site`, and a `netlify.toml` with no `base`, no adapter, and no secrets. `sharp` is declared as an explicit devDependency.

I independently re-ran all gates (type-check / build / test all exit 0), re-derived every deploy artefact from the built `dist/` output, confirmed zero PostHog references survive in the keyless build, confirmed the cookieless config honours every Privacy-Notice claim without the notice being weakened, and swept the coordination-note register. All Phase-7 acceptance criteria are **MET**. No finding at or above Medium stands. Recommendation: **APPROVE**.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/lib/analytics/index.ts` | +130 (new) | PASS — inert guard is the first statement; swap-safe host comparison; per-click fresh `window.posthog` read |
| `src/lib/analytics/posthog-snippet.ts` | +94 (new) | PASS — vendored loader, `@ts-nocheck` isolated at the boundary, logic unmodified |
| `src/lib/analytics/types.ts` | +50 (new) | PASS — typed boundary over the vendored stub; literal-typed config fields |
| `src/components/Analytics.astro` | +43 (new) | PASS — mirrors Lightbox idiom; resolves `wpOrgHost` server-side, passes via `data-*` |
| `src/layouts/BaseLayout.astro` | +6 | PASS — one import + one `<Analytics />` mount, adjacent to `<Lightbox />` |
| `src/env.d.ts` | +7 | PASS — two `PUBLIC_`-prefixed entries, correct shape, commented rationale |
| `astro.config.mjs` | +15/-1 | PASS — sitemap added alongside build-kit-zip; `filter` excludes `/article` |
| `src/pages/robots.txt.ts` | +27 (new) | PASS — `APIRoute` deriving `Sitemap:` from `Astro.site`, no hardcoded domain |
| `netlify.toml` | +22 (new) | PASS — `command`/`publish` only; no `base`, no adapter, no secrets |
| `scripts/build-og-images.mjs` | +63 (new) | PASS — one-shot rasterizer, 1200×630 assertion, no `astro build` hook |
| `scripts/og-source/*.svg` (×5) | new | PASS — brand-token colours, 1200×630 |
| `public/og/*.png` (×5) | new (binary) | PASS — all 1200×630 RGBA, committed static artefacts |
| `src/pages/{index,starter-kit,how-it-works,compare,privacy,terms}.astro` | +1 each | PASS — `ogImage` prop only; `article.astro` untouched (no OG, by design) |
| `package.json` | +2 | PASS — `build:og` script + `sharp` devDependency; no `posthog-js` dep |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check (`marketing-type-check` = `astro check`) | PASS | exit 0; 48 files, 0 errors / 0 warnings / 0 hints |
| Lint | N/A | No `marketing-lint` token defined in `commands.json` |
| Tests (`marketing-test` = `vitest run`) | PASS | exit 0; 2 files, 53/53 passing (incl. voice gate over BaseLayout + per-page edits) |
| Build (`marketing-build` = `astro build`) | PASS | exit 0; 7 pages; sitemap-index + 5 OG PNGs + robots.txt emitted |

Root-repo `type-check`/`lint`/`test`/`build` tokens are `not-applicable` (Isolated Sub-Package profile; Phase 7 touches only `marketing-site/`).

## What's Good

- **The inert-without-key contract is proven two ways, not asserted.** The `if (!key) return;` guard is the first statement in `initAnalytics` (before `bootstrapPostHog()`, before any `window.posthog` touch), and my independent keyless build has **zero** `posthog`/`array.js`/`eu.i.posthog` references anywhere in `dist/` — the script body dead-code-eliminates to an empty function. There is no shipped code path that can reach the network without a key.
- **Two framework-correctness bugs were caught empirically that static gates could not see.** (1) The `PUBLIC_` prefix rule governs `wpOrgUrl` too — a client-bundled `import { wpOrgUrl }` would have frozen at the `.invalid` placeholder forever; resolved by computing `new URL(wpOrgUrl).host` server-side in `Analytics.astro` and passing it via `data-wporg-host`. (2) PostHog's real `array.js` **replaces** `window.posthog` on load, so a cached closure reference goes stale and silently swallows click events; fixed by re-reading `window.posthog` fresh on every click. Both were found via mandated browser verification and are documented as deviations.
- **The A5 reconciliation fixes the code to match the written notice, not the reverse.** The generator discovered `persistence: 'memory'`-only does not implement the Privacy Notice's "rotating hash on the server" language and added PostHog's dedicated `cookieless_mode: 'always'` feature; `privacy.astro` was NOT weakened (its only Phase-7 diff is a `+ogImage` prop). The one unenforceable claim (IP-capture-off, a project-dashboard setting) is honestly flagged, not faked.
- **Single-swap-point discipline is maintained end to end.** The sitemap `site`, robots `Sitemap:` host, and OG absolute URLs all derive from `Astro.site`/`SITE_URL` with the shared `PLACEHOLDER_SITE_URL` fallback; `netlify.toml` carries no domain. Exactly one env var (`SITE_URL`) changes at domain purchase.
- **Generated artefacts are documented as generated.** `build-og-images.mjs` and the OG PNGs follow the existing `build-icons.mjs`/`build-kit-zip.mjs` "run once, commit output, never hand-edit" precedent, with the font-fallback caveat documented inline in the script header.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. Every High-severity gate the prompt named was independently verified clean: the module is inert before the library load (not after); the key is read as `import.meta.env.PUBLIC_POSTHOG_KEY` (correct prefix); no config field contradicts the Privacy Notice and the notice is unchanged; outbound detection is a host comparison (`new URL(anchor.href).host === wpOrgHost`), never a placeholder-literal match; the sitemap excludes `/article` and is non-empty (6 live routes); every referenced OG PNG exists at 1200×630; robots and netlify carry no hardcoded domain and no Netlify adapter/SSR/secrets; and A5 is honestly left Pending.

### Medium (M)

None.

### Low (L)

**L1 — OG re-render is environment-dependent on host-installed fonts (documented, not reproducible in CI).** `scripts/build-og-images.mjs` renders SVG `<text>` through `sharp`→libvips→librsvg→Pango/fontconfig, which resolves `font-family="Bitter"/"Manrope"` against fonts installed on the machine running the script — not the project's self-hosted faces. The committed PNGs are correct (the authoring session installed the OFL families), and the script header documents that a re-run in a font-less environment silently substitutes a generic face. This is an accepted bound of the "run once, commit the output" contract and the PNGs are the committed artefact, so it does not affect the deploy build. Noted for the next person who edits an `og-source/*.svg`. No action required this phase; a future hardening option is to embed the glyphs/paths or reference a bundled font file from the SVGs so the rasterizer is self-contained.

### Process Observations

#### Common Friction Points

- **Static gates cannot observe the two most important contracts in this phase** (zero-network-without-key; cookieless-no-cookie-with-key). Both ms-7-1's generator and evaluator reported that the load-bearing verification was the browser phase, and both the `PUBLIC_`-prefix freeze and the closure-staleness bug were invisible to type-check/build/test. This is a correctly-anticipated friction, not a defect — the task's `validations` deliberately added `browser` for exactly this reason.

#### Effective Patterns

- **Pinning the instrumentation design at task-creation** (one delegated-listener module, zero edits to the six consumer components) paid off: ms-7-1 landed in one iteration with no consumer-site churn, and the git diff confirms none of `StarterKitHero/ConvertBand/CompareMatrix/compare/starter-kit/terms` were touched.
- **Installed-source verification over memory** recurred usefully: the `@astrojs/sitemap` `filter` signature and the `sharp` version were both checked against `node_modules` before authoring, consistent with `verify-framework-specifics-against-installed-source`.

#### Prompt Improvement Recommendations

- None rise to a template change. The one latent gap — the OG font-fidelity environment dependency (L1) — surfaced as an unprescribed finding the generator handled and documented well; the single actionable improvement is captured as Recommendation 1 in Section 3 (have the task prompt name the SVG-font-resolution caveat up front so it is a planned constraint rather than a discovered one).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**ms-7-1** — prescribed `lessons: [spec-assumption-verification, test-failures-never-out-of-scope, handoff-runtime-read]`.

- `spec-assumption-verification` (weight 3): **Applied, code-confirmed.** The brief's literal `persistence: 'memory'`-centred cookieless description was verified against PostHog's documented feature set and against `privacy.astro`'s exact "rotating hash on the server" wording rather than implemented as-stated; the mismatch was real and reconciled by adding `cookieless_mode: 'always'` (visible in `index.ts:56`). The same lesson drove the `PUBLIC_`-prefix probe that caught the `wpOrgUrl` client-bundle freeze. This is the clearest effective application of the lesson this spec has seen — the prescription directly prevented two shipping bugs.
- `test-failures-never-out-of-scope` (weight 5): **Applied.** Two voice-gate em-dash violations in the generator's own draft comments were fixed in-pass (test now 53/53); not deferred.
- `handoff-runtime-read` (weight 5): **Applied.** The live `urls.ts`, `BaseLayout.astro`, `env.d.ts`, `Lightbox.astro`, `privacy.astro`, and the six consumer files were read at session start rather than trusted from prompt excerpts; the generator's handoff cites specifics from each.

**ms-7-2** — prescribed `lessons: []` (none). The generator nonetheless self-reported applying `handoff-runtime-read`, `test-failures-never-out-of-scope`, `schema-generation-invariant` (OG PNGs documented as generated), and `spec-assumption-verification` (sitemap `filter` signature verified against installed `.d.ts`). The code confirms each: no consumer drift, a green build with the XML-comment bug fixed in-pass, the generated-artefact header comment, and the correct `filter` shape. No prescribed lesson was contradicted; no non-prescribed lesson was violated.

### Suggested Actions

- **No new lessons recommended.** The two framework-correctness discoveries (the `PUBLIC_`-prefix client-bundle freeze; the `window.posthog` async-replacement closure staleness) are both already generalised by `verify-framework-specifics-against-installed-source` and the browser-verification discipline; neither is frequent enough across specs to warrant its own lesson yet. If a second spec hits the "cached a client global that a late-loading third-party library replaces" trap, that would justify a `re-read-globals-replaced-by-late-loading-libraries` lesson — flag, do not create now (single occurrence).
- **No weight adjustments.** `spec-assumption-verification` (3) earned its keep decisively this phase; it is already weighted to be prescribed when a cross-surface reconciliation is in play. Leave at 3.
- **No deprecations or merges.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ms-7-1** (`generator/general.md` via `self-contained-astro-subpackage`; `evaluator/prompt.md`; `documentation/deviation.md`)
- **Prompt effectiveness:** High. The task-creation reasoning intended a single delegated-listener module, zero consumer edits, an inert-by-default guard, and a claim-by-claim A5 reconciliation — the generator produced exactly that in one iteration. The prompt's explicit naming of the `PUBLIC_`-prefix failure mode and the `.invalid`-placeholder trap is what steered the server-side host resolution.
- **Prompt issues:** None traceable to the prompt. The two deviations beyond the brief's literal text (cookieless feature, server-side host resolution) were both licensed by the prompt's own instructions ("fix the code to match the written posture"; "verify, do not trust memory").
- **Template usage:** The empty-`context[]` + runtime-read-list shape fit cleanly, as it has since Phase 1.
- **Validations accuracy:** Correct and complete. `[marketing-type-check, marketing-build, browser]` with `marketing-test` as insurance — `browser` was the load-bearing gate and caught the closure-staleness bug.

**ms-7-2** (`generator/general.md` via `self-contained-astro-subpackage`; `evaluator/prompt.md`; `documentation/deviation.md`)
- **Prompt effectiveness:** High. All four deploy artefacts landed as specified, including the one non-obvious correctness point (sitemap excludes `/article`). The two plan-departing deliverables (SVG+sharp OG; robots endpoint) were pre-approved in the prompt so the generator did not re-litigate them.
- **Prompt issues:** The OG font-fidelity caveat (L1) was not anticipated by the prompt and surfaced during implementation; the generator handled and documented it well, but a prompt that named it up front would have made it a planned constraint. See Recommendation 1.
- **Template usage:** Same sub-profile; a good fit for deploy-config work (the `general.md` "not React-only" guidance explicitly names `netlify.toml`).
- **Validations accuracy:** Correct. `[marketing-type-check, marketing-build]` with no `browser` — every deliverable is verifiable on built `dist/` output, so a browser cycle would have added cost for no signal.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ms-7-1 | `templates/base/standard-pipeline.yaml` | 9 (sub-profile, pinned instrumentation design, inert-key contract, cookieless/A5 framing, env.d.ts pattern, evaluator browser phase, validations correction, deviation.md, step models) | None structural — handoffs matched the deviation-documentation format; all prescribed checks ran |
| ms-7-2 | `templates/base/standard-pipeline.yaml` | 9 (sub-profile, sitemap-alongside wiring, OG SVG+sharp interpretation, robots endpoint, netlify base-dir correction, evaluator build-output profile, validations correction, deviation.md, step models) | None structural — build-output assertion profile used in place of a browser phase, as designed |

### Pattern Observations

- **Customisation candidates:** The `self-contained-astro-subpackage` sub-profile has now been customised in-prompt across every scaffold/config task of this spec (Phases 1, 2, 3, 6, 7). The recurring in-prompt additions (empty `context[]`, annotated runtime-read list, `marketing-*` validations correction over the create-tasks `[build]`/`[type-check, build]` default) are stable enough to be lifted into a named sub-profile rather than re-authored per task. See Recommendation 2.
- **Context removal candidates:** None — both tasks declared empty `context[]` by design; nothing unused to remove.
- **Optional step candidates:** None — all three pipeline steps ran in both tasks.
- **Handoff format candidates:** None — every handoff parsed cleanly downstream; the deviation-documentation format carried the five/three deviations and the coordination-note register without loss.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template:** `.context/praxis/templates/generator/general.md` § `## Self-Contained Astro Subpackage` (the sub-profile section) — add a one-line caveat under the asset-authoring guidance.
- **Change:** When a task rasterizes SVG text to a bitmap via `sharp`/`satori`/libvips, note that SVG `<text>` resolves `font-family` against the *rasterizing environment's* installed fonts, not the project's self-hosted faces — so the output is only reproducible where those fonts are installed, and the task should either install them as a documented prerequisite or embed glyph paths.
- **Evidence:** ms-7-2 discovered this mid-implementation (Deviation 3; L1 here) and had to install OFL Bitter/Manrope into `~/.local/share/fonts` to render on-brand PNGs; it was handled well but as a discovery rather than a planned constraint.
- **Rationale:** Any future OG/share-image or SVG-to-PNG task in an Astro subpackage hits the same gotcha; naming it up front converts a mid-task discovery into a planned prerequisite.

**Recommendation 2** (priority: low)
- **Template:** `.context/praxis/templates/generator/general.md` § `## Self-Contained Astro Subpackage` — formalise the three recurring in-prompt customisations (empty `context[]`, annotated runtime-read list, and the "correct the create-tasks `validations` default to the `marketing-*`/subpackage-scoped tokens; there is no `*-lint` token" note) as first-class sub-profile guidance.
- **Change:** Document these three as the sub-profile's default shape so each config/scaffold task references them rather than re-deriving them in `customisations`.
- **Evidence:** Phases 1, 2, 3, 6, and 7 each re-authored the same three customisations in their manifests (ms-7-1 and ms-7-2 both carry the validations-correction customisation verbatim in spirit).
- **Rationale:** Reduces per-task authoring overhead and the risk of a task forgetting the validations correction (which would re-introduce the wrong root-scoped `[type-check, build]` default).

---

## Phase 7-Specific Analyses

### Appendix A — Instrumentation & Deploy-Readiness Audit

Each item independently verified by the reviewer (re-run, not trusted from the handoff tables).

- **Build green.** `marketing-type-check` exit 0 (48 files, 0/0/0); `marketing-build` exit 0 (7 pages, sitemap + OG PNGs + robots emitted); `marketing-test` exit 0 (53/53, voice gate over BaseLayout + per-page edits). **PASS.**

- **Inert-without-key.** Static: `src/lib/analytics/index.ts:44-47` — `const key = import.meta.env.PUBLIC_POSTHOG_KEY; if (!key) return;` is the first statement of `initAnalytics`, before `bootstrapPostHog()` and before any `window.posthog` access. Build-output: a keyless `npm run build` leaves **zero** `posthog`/`array.js`/`eu.i.posthog` references anywhere in `dist/` (`rg -l` exit 1 across `dist/` and `dist/_astro/`); no analytics `_astro/*.js` bundle is even referenced from `index.html`. The body is dead-code-eliminated. Both ms-7-1's generator and evaluator additionally confirmed zero network requests live (agent-browser, no key, on load + Download click + wp.org click; cookies empty). **PASS — inert before the library load, not after.**

- **PUBLIC_-prefix correctness.** The key is read as `import.meta.env.PUBLIC_POSTHOG_KEY` (`index.ts:44`); `env.d.ts:16-17` declares `PUBLIC_POSTHOG_KEY`/`PUBLIC_POSTHOG_HOST`. The with-key path is live-confirmed in the ms-7-1 handoffs (test key flows through to real EU infra). **PASS.**

- **Cookieless-with-test-key / A5 reconciliation.** Config (`index.ts:54-68`): `cookieless_mode: 'always'`, `persistence: 'memory'`, `person_profiles: 'never'`, `autocapture: false`, `disable_session_recording: true`, `capture_pageview: false`, `api_host` default `https://eu.i.posthog.com`, `before_send` → `$geoip_disable: true`. Mapped claim-by-claim to `privacy.astro`'s "Analytics, without cookies" section: cookieless/no-storage → `cookieless_mode` + `persistence`; no profile → `person_profiles`; EU region → `api_host` default; explicit-events-only → autocapture/replay/pageview off; IP-off → honestly flagged as a project-dashboard setting (not a client option), with `$geoip_disable` as defence-in-depth. `privacy.astro` was NOT weakened — its only Phase-7 diff is a `+ ogImage="/og/default.png"` prop (confirmed via `git show`). Live cookieless (ms-7-1 browser phase): `document.cookie === ""`, localStorage/sessionStorage empty, `get_distinct_id() === "$posthog_cookieless"`. **PASS.** A5's terminal state is honest — **Pending (follow-up spec)** with code-side reconciliation recorded; live-data validation is genuinely deferred. A5 is correctly NOT flipped to Confirmed.

- **Outbound detection swap-safe.** `index.ts:118-124`: download via raw `getAttribute('href').startsWith('/downloads/')`; outbound via `new URL(anchor.href).host === wpOrgHost`, where `wpOrgHost` is resolved server-side in `Analytics.astro` frontmatter (`new URL(wpOrgUrl).host`) and passed through `data-wporg-host`. No match against the `.invalid` placeholder literal — a real-domain swap compares the same way. **PASS.**

- **Sitemap excludes /article.** `astro.config.mjs:38` — `sitemap({ filter: (page) => !page.includes('/article') })` added at integrations index 1, alongside `buildKitZipIntegration` at index 0 (neither replaces the other; the build log shows both hooks firing). `dist/sitemap-index.xml` present and non-empty (`site` resolves to `https://example.invalid`); `dist/sitemap-0.xml` lists exactly the 6 live routes (`/`, `/compare/`, `/how-it-works/`, `/privacy/`, `/starter-kit/`, `/terms/`) including all four primary routes; `rg -c article` across both sitemap files → exit 1 (absent). **PASS.**

- **OG images.** Built HTML `og:image` present on all four primary pages + the two legal pages, each an absolute URL under `site` (e.g. `https://example.invalid/og/home.png`); `dist/article/index.html` carries **no** `og:image` tag (`rg -c` exit 1) — the hidden route gets no custom OG, by design. All five `public/og/*.png` exist at exactly `1200 x 630` RGBA (`file` confirmed). Production method: `scripts/build-og-images.mjs` is a standalone `npm run build:og` with no `astro:build:*` hook (the only build hook is `buildKitZipIntegration`); PNGs are committed static artefacts. `sharp ^0.35.5` is a declared `devDependency`; no `posthog-js` or other runtime dep was added. **PASS.**

- **robots + netlify.** `dist/robots.txt` carries `User-agent: *`, `Allow: /`, and `Sitemap: https://example.invalid/sitemap-index.xml` — host derived from `Astro.site` via `new URL('sitemap-index.xml', site)` (`robots.txt.ts:19-22`), not hardcoded. `netlify.toml` carries `[build]` `command = "npm run build"` + `publish = "dist"` only; **no `base` key** (confirmed — only discussed in an explanatory comment), no Netlify adapter (none in `astro.config.mjs`/`package.json`), static output (no SSR runtime), no secrets/account/site IDs. **PASS.**

**Verdict: MET** — "PostHog hooks are present and no-op without a key; `netlify.toml` is present; sitemap/robots/per-page OG images are present; no live account wiring." Every sub-item is PASS; no red gate.

### Appendix B — Coordination-Note & Deploy-Readiness Disposition

Open `COORDINATION-NOTE (open)` tokens touching Phase 7 scope (`rg` over `progress/` + `tasks/` + `spec.md`), each dispositioned per the base template:

| Note (origin) | Disposition |
|---|---|
| `[ms-7-1]` analytics-posture code-side cookieless config reconciled; live key + runtime data wiring still owned by follow-up spec (`spec.md:103` A5 Outcome cell; re-carried `session-025.md:81`) | **(c) Re-carry explicitly.** Live-data validation genuinely belongs to the not-yet-run follow-up live-wiring spec. Correctly annotated that ms-7-1 reconciled the code side. Stays open. |
| `[ms-7-2]` netlify.toml + sitemap `site` deploy-ready, no live wiring; domain/DNS/Netlify deferred to follow-up spec (`session-025.md:83`) | **(c) Re-carry explicitly.** Live infrastructure is the follow-up spec's. Stays open. |
| `[ms-6-2, re-carried]` starter-kit README manual wp.org prerequisite via placeholder URL; swap deferred (`session-025.md:85`) | **(c) Re-carry explicitly.** Owned by the wp.org-publication spec; mechanical URL swap once the plugin is live. Stays open. |
| `[ms-6-1 → ms-8-2]` gitignored starter-kit ZIP must be committed/regenerated in the extracted repo (`session-021.md:116`) | **(c) Re-carry explicitly.** Owned by Phase 8 (repo extraction). Stays open. |

All four are legitimately deferred to a not-yet-run phase/spec; none is resolvable in Phase 7, so none is closed by this review and none is routed as a finding. The session-020 references to the A5 token are historical narrative describing the token's creation in ms-5-review, not separate live tokens. No open note is left un-dispositioned.

**Deploy-ready, not live-wired:** confirmed — no `.env*` file in the tree, no `posthog-js` dependency, no real PostHog key (only the throwaway `phc_test_dummy` used inline during ms-7-1's browser phase, never written to a file), no real domain (placeholder `example.invalid`), no Netlify account/site IDs. Live wiring is explicitly the follow-up spec's.

---

## Recommendation: APPROVE

Phase 7 delivers both acceptance-criterion halves cleanly and self-containedly: the analytics hooks are present and provably inert without a key (static guard + build dead-code elimination + live zero-network, independently re-confirmed), and the four deploy artefacts (sitemap excluding `/article`, per-page 1200×630 OG PNGs from a one-shot script, a `site`-derived robots endpoint, a `base`-less adapter-less secret-less `netlify.toml`) are all present and placeholder-driven. The build, type-check, and tests are green; the cookieless config honours every Privacy-Notice claim without the notice being altered; the outbound detector is swap-safe; and A5 is honestly left Pending. There are no findings at or above Medium — the single Low (OG re-render font dependency) is documented, does not affect the deploy build, and needs no action this phase.

Two items are flagged for the **human-decision gate** rather than as code findings — both are sanctioned deviations from the plan's literal wording that the task prompts themselves prescribed:

1. **OG-image production approach** (SVG + `sharp` one-shot rather than "hand-made" image-editor PNGs). The evaluator checks dimensions and wiring, not aesthetics; if the agent-authored cards read as below bar, the human may call a visual redo. The cards are on-brand by construction (brand-token colours, Bitter/Manrope faces, wordmark) but have not been art-directed.
2. **robots as an endpoint** (`robots.txt.ts`) rather than a static `public/robots.txt`. Chosen to preserve the single-swap-point principle (a static file would hardcode the `Sitemap:` domain). Confirm this is acceptable; it is the correct call for the spec's domain-handling model.

And confirm the four still-open coordination notes (Appendix B) should remain open, owned by the follow-up live-wiring spec and Phase 8 respectively. Phase 8's isolated-build + extraction depends on the build staying green and self-contained, which this phase preserves. **APPROVE.**
