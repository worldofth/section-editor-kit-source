# Code Review: docs-site — Phase 9.5: Post-review content completion (home page, images, CLI packaging, code tabs, scope hygiene)

## Summary

Phase 9.5 discharges the content gaps the earlier phases and the Phase-9 review surfaced. Eight tasks landed: CLI packaging + invocation-model correction (ds-9.5-1), getting-started scope hygiene (ds-9.5-2), Blade/PHP synced code tabs (ds-9.5-3), screenshot capture completion (ds-9.5-4), two screenshot-wiring passes (ds-9.5-5 editor/getting-started/core-concepts, ds-9.5-6 dev/reference/premium), the home landing page (ds-9.5-7), and a source-path & build-internal scrub (ds-9.5-8). All eight passed generator+evaluator; two ran a second iteration (ds-9.5-4 for evidence completeness, and no others). The phase is content/asset work only — no product source, no plugin code, one root `package.json` script addition (`"sek": "node cli/bin.js"`).

The work is truthful against shipped code, the screenshot manifest is a clean two-way index with zero deferrals, product-tier discipline held (the ds-4-2/ds-6-1 `global.yaml`-gating leak did not recur), and the docs build is green (33 pages, exit 0). The one substantive finding is the pre-flagged `site/web/app/themes/` path leak in `defining-sections/cli.mdx` (the ds-9.5-8 carry-forward note), raised below as a Low finding with a decision-shaped resolution. This review is a first review (no prior `phase-9.5-review.md` existed).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `package.json` (root) | +1 script (`sek`) | PASS — `node cli/bin.js`, no `bin`/PATH install |
| `docs-site/src/content/docs/defining-sections/cli.mdx` | rewrite | WARN — L1 `site/web/app/themes/` leak (lines 42, 47) |
| `docs-site/src/content/docs/reference/cli.mdx` | rewrite | PASS — no build:cli/test:cli/bundled-path residue |
| `docs-site/.../getting-started/install.mdx` | scope hygiene | PASS — Docker/make/Bedrock/README residue = 0 |
| `docs-site/.../getting-started/your-first-section.mdx` | hygiene + tabs + wiring | PASS — `wp-content/themes/` paths, synced tabs |
| `docs-site/.../core-concepts/handles-and-blade.mdx` | synced tabs + wiring | PASS — `<Tabs syncKey="theme-lang">` |
| `docs-site/src/assets/screenshots/manifest.yaml` + 23 PNGs | capture completion | PASS — 0 deferred, 23/23 non-empty, no debug banner |
| 10 pages (ds-9.5-5) + dev/ref/premium pages (ds-9.5-6) | screenshot wiring | PASS — 33 (shot,page) pairs, two-way index clean |
| `docs-site/src/content/docs/index.mdx` | landing page | PASS — orientation surface, all 8 links resolve |
| 11+1 pages (ds-9.5-8 scrub) | internal-citation scrub | PASS — prose residue = 0, `_generated` imports survive |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | Isolated Sub-Package Profile; MDX content only, no root TS touched |
| Lint | N/A | MDX content only |
| Tests | N/A | No unit surface changed this phase |
| Build | PASS | `cd docs-site && npm run build` → exit 0, 33 pages built |

The only build warning is `[@astrojs/sitemap] … requires the site astro.config option. Skipping.` — this is the known deferred domain-binding coordination note (session-023 line 179, ds-1-review L3), pre-existing and correctly still-deferred, not a phase-9.5 regression.

## What's Good

- **Truthfulness discipline is exemplary.** The CLI docs' invocation model (`npm run sek -- <command>` for help from root; inline `node cli/bin.js <command>` from inside a theme) and the upward `.sek.yml` resolution prose were traced to live source: `cli/lib/config.js` `findConfigFile()` traverses upward from `process.cwd()` exactly as the page describes, and the npm-cwd-pinning limitation was live-reproduced and documented rather than assumed away. The `sek` script landed as a plain `node cli/bin.js` runner with no `bin`/PATH entry, matching the "not a global binary" framing.
- **The screenshot manifest is a clean two-way index.** 23 records, zero deferred, every `consumedBy` route resolves to a real page, all 33 (shot, page) pairs embedded exactly where the manifest declares and nowhere else. `premium-section-usage-list` moved from `consumedBy: []` to `[defining-sections/config-editor]` and is embedded there.
- **Product-tier discipline held and was even proactively reinforced** — `config-editor.mdx` explicitly states the three premium surfaces are "a product-tier distinction only … nothing about how that split is built." No `global.yaml`/`registerMenu`/build-flag/gating exposition anywhere; the ds-4-2/ds-6-1 leak did not recur.
- **Synced-tabs road-test is complete evidence** — render + `localStorage` persistence under the exact `starlight-synced-tabs__theme-lang` key + cross-page sync + md5 determinism, all recorded in ds-9.5-3's `validation-evidence.md`.
- **The scrub preserved the load-bearing surface.** The `_generated/*.mdx` include imports survive (43 in field-types-catalogue, 3 in field-types, verified) and the build still emits the fragments; only prose citations and the "verified live values" table were removed.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — `defining-sections/cli.mdx` retains the `site/web/app/themes/` Bedrock-layout path (lines 42, 47), inconsistent with the phase-wide `wp-content/themes/` normalization.**

This is the open coordination note carried forward from ds-9.5-8 (session-032, owner ds-9.5-1). Two sibling tasks in *this same phase* normalized exactly this token — ds-9.5-2 (getting-started pages) and ds-9.5-8 (defining-sections/reference/schema-evolution, whose own brief lists "fix repo example paths `site/web/app/themes/` → `wp-content/themes/`"). The CLI pages were rewritten by ds-9.5-1 without applying that normalization, so `cli.mdx` is the sole page in the docs tree still carrying the Bedrock-monorepo path in adopter-facing prose (`rg 'site/web/app/themes' docs-site/src/content/docs/` → exactly 2 hits, both in this file).

**Failure scenario:** an adopter reading the CLI page sees `cd site/web/app/themes/starterkit-classic` where every other page says `wp-content/themes/…`, and cannot map the instruction onto their own WordPress install.

**Important nuance — the fix is a decision, not a mechanical swap.** Unlike the getting-started pages, the CLI page's worked example is genuinely coupled to the monorepo layout: the command is `node ../../../../../cli/bin.js`, whose five `../` segments count up from `site/web/app/themes/starterkit-classic` to the repo root, and `cli/lib/config.js` line 59 itself resolves the plugin at `site/web/app/plugins/section-editor-kit` — the CLI is a repo-developer tool that genuinely operates in this layout. A blind `wp-content/themes/` substitution would both misstate the CLI's real behaviour and break the relative-path depth. Resolution should therefore be one of: **(a)** if the CLI page is intended as adopter-facing, reframe the whole worked example to a layout-agnostic form (generic theme path + a correspondingly generic invocation) so path and depth stay consistent; or **(b)** if it is repo-developer-facing (which the source supports), close the note as intentional and add a one-line rationale on the page so future hygiene sweeps do not re-flag it. Route to review-fix for that decision; the note's token stays open until it lands.

### Process Observations

#### Common Friction Points

- **Completeness-audit prose miscounts.** ds-9.5-5's generator handoff and evidence log repeatedly stated "19 (shot, page) pairs" where the enumerated truth (and this review's independent count) is 18 for that task's tracks; ds-9.5-6's handoff likewise cited "15" against the manifest. In both cases the *wiring* was correct and the *reconcile table* was correct — only the prose narrative summary drifted from the table. The `enumerate-then-reconcile` discipline caught it each time; the residual friction is that the prose count is stated separately from the table sum, creating a drift surface.
- **Coordination-note closure was recorded but source tokens were not flipped.** ds-9.5-4 recorded closures for the two ds-4-2/ds-9-1 capture notes in session-028, but did not flip the `(open)` tokens in their source file (session-023). This review flipped them (see Appendix, Coordination-Note Closure).

#### Effective Patterns

- **Verify-against-installed-source** (Starlight Tabs storage-key + label-matching read from `node_modules`; CLI resolution read from `cli/lib/config.js`) prevented every truthfulness drift this phase.
- **Independent enumerate-then-reconcile** on the manifest two-way index surfaced the prose miscounts the generators' own summaries missed.
- **Fixture isolation** held throughout ds-9.5-4 — `git status --porcelain -- site/ docker/` empty at task end; the temporary `global.yaml` added to open the Global Sections gate was removed after capture.

#### Prompt Improvement Recommendations

- The `documentation/deviation.md` template's completeness-audit step should require the prose total to be stated as `= sum(table rows)` (derive it from the table, do not re-count in prose). Evidence: ds-9.5-5 (19 vs 18) and ds-9.5-6 (15 vs manifest) both drifted the same way; cost is one arithmetic check.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

- **ds-9.5-1** — prescribed `spec-assumption-verification`, `test-failures-never-out-of-scope`. Both genuinely applied: the bare-`sek` correction and the npm-cwd-pinning limitation were both live-verified against `cli/bin.js` + `cli/lib/config.js` and end-to-end CLI runs; docs-build run to exit 0. Code confirms (config.js prose matches source; package.json script present). Effective.
- **ds-9.5-2** — prescribed `spec-assumption-verification`. Applied: pages read live, Docker/make/Bedrock/README framing removed, paths normalized. Residue anti-grep = 0 confirms. Effective.
- **ds-9.5-3** — prescribed `verify-framework-specifics-against-installed-source`. Applied: Starlight Tabs API read from installed source; the `starlight-synced-tabs__theme-lang` key the road-test relies on is exactly the source key. Effective (load-bearing — the sync would not persist under a wrong key).
- **ds-9.5-4** — prescribed `live-user-reproductions-belong-to-agent-browser-not-playwright`, `capture-evidence-verified-not-re-run-for-asset-gates`, `fixture-isolation-for-round-trip-tests`. All applied; the iteration-2 fix (adding missing capture transcripts *without re-running*) is a textbook application of the evidence-verified-not-re-run lesson. Effective.
- **ds-9.5-5 / ds-9.5-6** — prescribed `enumerate-then-reconcile-for-completeness-contracts` (+ handoff-runtime-read, agent-browser, test-failures). Applied and load-bearing; the independent audits caught the prose miscounts. Effective.
- **ds-9.5-7** — prescribed `spec-assumption-verification`. Applied: sidebar array read as authoritative for the seven-part spine; every link resolved by slug-list + filesystem check. Effective.
- **ds-9.5-8** — prescribed `enumerate-then-reconcile-for-completeness-contracts`, `test-failures-never-out-of-scope`. Applied: regex-then-full-read surfaced two items the regex missed; `_generated` imports preserved and build kept green. Effective.

No discrepancies between prescribed / self-reported / code-evidence in any task.

### Suggested Actions

- **No new lessons recommended.** The phase's patterns (verify-against-source, enumerate-then-reconcile, fixture isolation, evidence-verified-not-re-run) are all already captured as prescribed lessons and applied faithfully. No weight adjustments warranted — each lesson did its job at its current weight.
- One candidate observation, not rising to a lesson: the completeness-audit prose-vs-table drift (Section 1 Process Observations) is better fixed at the template level (Section 3) than by a new lesson, since it is a mechanical handoff-formatting fix rather than a reasoning pattern.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **ds-9.5-1** — HYBRID brief (config-file-edit discipline + product-docs truthfulness pin). The generator produced exactly the intended CLI-invocation correction and surfaced the npm-cwd-pinning finding the pin was designed to catch. One gap: the brief's runtime-read list and the residue anti-grep targeted `build:cli`/`test:cli`/bundled-path residue but did *not* include a `site/web/app/themes/` path anti-grep on the CLI pages — the very normalization ds-9.5-2 and ds-9.5-8 briefs both carried. That omission is the proximate cause of L1.
- **ds-9.5-4** — capture + seeding brief with a capture-evidence-VERIFY evaluator. Effective; the iteration-1 evaluator correctly caught the missing verbatim transcripts. The evaluator's "Read the re-shot admin PNGs to confirm the WP_DEBUG_DISPLAY banner is gone" check worked, but the documentation step's self-report ("~14 premium PNGs still bannered") was more pessimistic than the artifacts (this review spot-checked six embedded admin PNGs across both sites — all clean); the evaluator's PNG-read check should have been extended to the premium set to close that gap in-task.
- **ds-9.5-5 / ds-9.5-6** — product-docs/content wiring briefs with enumerate-then-reconcile evaluators. Effective; validations caught nothing wrong because nothing was wrong, and the independent audits ran as designed. The prose-miscount drift is a handoff-format issue, not a validation gap.
- **ds-9.5-7 / ds-9.5-8** — both briefs matched their task shapes cleanly; the ds-9.5-8 preserve-vs-scrub pin (protect the `_generated` imports) was correctly load-bearing and honoured.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ds-9.5-1 | templates/base/standard-pipeline.yaml | 4 (hybrid config+docs brief, runtime-read list, isolated-subpackage evaluator, deviation doc) | Path anti-grep omitted from residue sweep → L1 |
| ds-9.5-2 | standard-pipeline.yaml | scope-hygiene brief + residue anti-grep | None |
| ds-9.5-3 | standard-pipeline.yaml | synced-tabs brief, verify-against-source, road-test evidence | None |
| ds-9.5-4 | standard-pipeline.yaml | 4 (capture+seed brief, runtime-read, evidence-VERIFY evaluator, coordination-note closure) | Banner-check not extended to premium PNGs in-task |
| ds-9.5-5 | standard-pipeline.yaml | 5 (content-embed brief, two-way index, evidence-verify, ownership rule, deviation doc) | None (prose miscount is handoff-format) |
| ds-9.5-6 | standard-pipeline.yaml | content-embed + known-reconciliation brief | None |
| ds-9.5-7 | standard-pipeline.yaml | 4 (landing-page brief, runtime-read, link-resolution+content evaluator, deviation doc) | None |
| ds-9.5-8 | standard-pipeline.yaml | 6 (scrub brief, enumerate-reconcile, preserve-vs-scrub pin, runtime-read, evaluator, deviation doc) | None |

### Pattern Observations

- **Customisation candidates:** every task customised `generator/general.md` into a product-docs/content brief with a truthfulness/residue anti-grep evaluator and the Isolated Sub-Package Profile (docs-build only). This is now the settled shape for the whole docs-site spec (Phases 5–9.5). It is a strong candidate for a dedicated `generator/product-docs-content.md` variant so each task stops re-deriving the same brief — but that is a spec-wide observation better raised at ds-review-full than acted on here.
- **Context removal candidates:** none — every task used an empty `context[]` + annotated runtime-read list, and the runtime reads were all used.
- **Optional step candidates:** none skipped.
- **Handoff format candidates:** the completeness-audit prose total (see below).

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template:** `templates/documentation/deviation.md` § the completeness-audit / enumerate-then-reconcile recording step
- **Change:** require the prose total to be derived from the reconcile table (`total = Σ table rows`) rather than counted independently in narrative; add a one-line instruction that the prose figure must be copied from the table sum.
- **Evidence:** ds-9.5-5 stated "19" vs enumerated 18; ds-9.5-6 stated "15" vs the manifest count. Both times the table was right and the prose drifted.
- **Rationale:** a miscounted total in a completeness-contract artifact is exactly the drift the lesson exists to prevent; deriving-not-recounting removes the drift surface at zero cost.

**Recommendation 2** (priority: low)
- **Template:** `templates/generator/general.md` when reshaped as a residue/scrub brief (and the ds-9.5-1 CLI brief specifically)
- **Change:** when a phase carries a repo-path normalization convention (`site/web/app/themes/` → `wp-content/themes/`), the residue anti-grep on *every* page-editing task in that phase should include the path token, not only the tasks whose scope names it.
- **Evidence:** ds-9.5-2 and ds-9.5-8 both normalized the token; ds-9.5-1's residue sweep omitted it and left the L1 leak.
- **Rationale:** a phase-wide convention needs a phase-wide anti-grep, or the one task that rewrites a page without the convention in its scope becomes the holdout.

---

## Phase 9.5-Specific Analyses

### 1. Truthfulness against shipped code (9.5-1, 9.5-8)

- **CLI invocation + resolution:** `cli/lib/config.js` `findConfigFile()` traverses upward from `process.cwd()` for `.sek.yml` — the `cli.mdx` "Finding your theme" prose ("searching **upward** from your shell's current working directory") matches exactly. The npm-cwd-pinning caveat (npm pins cwd to the package.json dir, so `npm run sek --` only finds a `.sek.yml` at/above the root) is a correct consequence of that source. `node cli/bin.js` is presented as the primary worked form. Truthful.
- **Root package.json:** `"sek": "node cli/bin.js"` present; no `bin` entry, no PATH install. The `build:cli`/`test:cli` scripts exist in package.json (dev tooling) but are absent from the CLI *pages* (`rg` on both pages → 0). Correct.
- **Scrub (9.5-8):** internal `src/scripts/main.tsx` citations in the eight scrub-target pages' prose → 0 hits. `_generated` import lines preserved and rendered (build emits the fragments). Public API surface (REST routes, `.sek.yml` keys, helper names) left intact per the preserve pin.

### 2. Residue / completeness anti-greps (re-run this review)

- CLI pages: `build:cli|test:cli|cli/sek.js|plugins/section-editor-kit/cli` → **0** ✓
- Getting-started: `Local development with Docker|make …SITE=|Bedrock|site/web/app/themes` → **0** ✓
- Scrub-target prose: `src/scripts|main.tsx|/scripts/|src/components` → **0** ✓
- `site/web/app/themes` across all docs → **2 hits, both `defining-sections/cli.mdx` (lines 42, 47)** → the L1 finding. This is the only must-be-zero sweep that is non-zero, and it is the pre-flagged carry-forward.
- `_generated` imports survive: field-types-catalogue 43, field-types 3, global-sections-authoring 1 ✓

### 3. Screenshot-manifest two-way index (9.5-4, 9.5-5, 9.5-6)

Completeness contract verified independently (`enumerate-then-reconcile-for-completeness-contracts`):
- Manifest declares **0 deferred**; 23/23 records have a non-empty PNG on disk (23 files present). ✓
- Every shot's `consumedBy` page embeds it, and every embedded shot appears in its `consumedBy` — reviewer enumerated 33 (shot, page) embed lines in the content tree and matched them one-to-one against the manifest's summed `consumedBy` (33). No over-wiring, no under-wiring. ✓
- No `consumedBy` route points at a nonexistent page — all 16 distinct routes resolve to a real `.mdx`. The stale `reference/field-types/{post-object,wysiwyg,select}` routes were reconciled onto `reference/field-types-catalogue` (confirmed in manifest comments + embeds). ✓
- `premium-section-usage-list` is `consumedBy: [defining-sections/config-editor]` (no longer `[]`) and is embedded there. ✓

### 4. Synced-tabs behaviour (9.5-3)

ds-9.5-3's `validation-evidence.md` records: both tabs render with `PHP`/`Blade` labels (PHP default-active); clicking Blade writes `starlight-synced-tabs__theme-lang = "Blade"`; a second converted page opens on Blade with no re-click (cross-page sync via the shared `syncKey`); two determinism captures are md5-equal. Labels and `syncKey="theme-lang"` are uniform across `handles-and-blade.mdx` and `your-first-section.mdx`. Behaviour demonstrated. ✓

### 5. Capture evidence + fixture isolation (9.5-4)

- Captures were VERIFIED, not re-run — the iteration-2 fix reconstructed missing transcripts from session history without re-shooting (`capture-evidence-verified-not-re-run-for-asset-gates`). ✓
- Seeding reverted — `git status --porcelain -- site/ docker/` empty at task end; the temporary `global.yaml` gate file was removed post-capture. ✓
- Re-shot admin PNGs carry no debug banner — this review independently Read six embedded admin PNGs across both showcase sites (config-editor-section-list, editor-section-list-populated, premium-mass-migration-admin, premium-global-sections-list, premium-section-usage-list, editor-add-section-picker); **none carries the PHP `Deprecated:` banner**. `premium-section-usage-list` correctly shows 3 ranked rows (hero=2, cta=1, team=1); `premium-global-sections-list` shows a populated row. (The routine "Bedrock: … environment is development" WP admin notice is present — that is the environment-type notice, not the WP_DEBUG_DISPLAY deprecation banner, and is not a defect.) ✓

### 6. Product-tier discipline (cross-cutting)

Swept every premium mention added this phase — the landing page (no premium mentions at all, no pricing), the manifest descriptions ("a premium-download feature"), and the Global Sections / Mass Migration / Section Usage prose. Every one is a product-tier label only. `config-editor.mdx` proactively states the distinction is "nothing about how that split is built." No `global.yaml`/`registerMenu`/build-flag/gating exposition. The one `global.yaml` hit in `schema-evolution/changing-config-safely.mdx` is a config-loader error-diagnosis example (an "unwired `global.yaml`" causing an empty section list), not gating exposition, and predates this phase. The ds-4-2/ds-6-1 leak did **not** recur. ✓

### 7. Home landing page (9.5-7)

`index.mdx` is a `template: splash` orientation surface: hero + tagline stating what SEK *is* (not why to buy), an install CTA, a dev/editor fork (two `LinkCard`s), and the seven-part spine (seven `LinkCard`s). All 8 distinct link targets resolve to real routes (evaluator + this review confirmed against the sidebar and built `dist/`). No pricing, no persuasion, no urgency copy — orientation, not marketing. ✓

### 8. Coordination-note closure

Sweep (`rg 'COORDINATION-NOTE \(open\)'` over progress + task handoffs) found five open tokens across the spec. Disposition:

- **session-023 line 173** (two deferred shots) — **RESOLVED by ds-9.5-4**; both captured, embedded, manifest 0 deferred (verified in Appendix-3 two-way index). Token flipped to `(closed: phase-9.5-review)` in session-023.
- **session-023 line 175** (UsageIndexer usage-detection empty) — **RESOLVED by ds-9.5-4**; `premium-section-usage-list` re-captured with 3 ranked rows (verified by reading the PNG). Token flipped to `(closed: phase-9.5-review)`.
- **session-023 line 177** (~17 admin PNGs carry the `WP_DEBUG_DISPLAY` banner) — **RESOLVED at the deliverable level**; six embedded admin PNGs across both sites spot-checked, none bannered. ds-9.5-4's re-shoot + env-var suppression discharged it; session-028's "~14 premium PNGs still bannered" self-report is not borne out by the shipped artifacts. Token flipped to `(closed: phase-9.5-review)` with that rationale recorded inline.
- **session-023 line 179** (astro.config `site` unset / domain-binding) — **RE-CARRIED explicitly**; legitimately still deferred (no concrete production/Netlify URL exists in the repo; the future domain-binding step must set `site:` then rebuild). The sole build warning traces to this. Left `(open)`.
- **session-032** (ds-9.5-8, cli.mdx `site/web/app/themes/` leak) — **ROUTED as finding L1**; left `(open)` pending the review-fix decision, per closure procedure (b).

The two ds-4-2/ds-9-1 capture notes were confirmed closed by ds-9.5-4 as the prompt directed; the Phase-9 re-carried notes did not silently regress (all four are accounted for above). The bookkeeping gap that ds-9.5-4 recorded its closures in session-028 without flipping the source tokens in session-023 is noted in Section 1 Process Observations and has been corrected by this review.

---

## Recommendation: APPROVE

Phase 9.5 delivered every chartered gap: the CLI packaging/invocation correction is truthful against `cli/bin.js` + `cli/lib/config.js`, the screenshot manifest is a zero-deferral clean two-way index with all 33 embeds reconciled, the synced tabs persist and sync as evidenced, the landing page is a proper orientation surface, product-tier discipline held with no gating leak, the scrub preserved the public API and the load-bearing `_generated` imports, and the docs build is green (33 pages, exit 0). Four of the five open coordination notes were closed (three resolved-in-phase and flipped by this review; one deliverable-verified); the fifth (domain-binding) is legitimately re-carried.

The single open finding, **L1** (the `defining-sections/cli.mdx` `site/web/app/themes/` path leak), is Low: it is adopter-facing cross-page inconsistency, but the CLI page is genuinely coupled to the monorepo layout (the source resolves the plugin under `site/web/app/`, and the `../../../../../cli/bin.js` relative depth counts from that path), so it is not a correctness bug and its resolution is a small framing decision, not a blocker. Route L1 to review-fix for that decision (reframe layout-agnostic, or close-as-intentional with a one-line rationale); it does not gate the phase.

- **APPROVE**: Changes are sound; L1 and the two template recommendations can be addressed by a light review-fix without blocking phase closure.
