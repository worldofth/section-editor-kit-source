# Code Review: docs-site - Phase 1: Scaffold + skin + deploy

## Summary

Phase 1 stands up `docs-site/` as a brand-new, structurally isolated Astro + Starlight
sub-package (mirroring the `cli/` precedent), skins Starlight's `--sl-*` theme variables
onto the committed SEK `--sek-*` token source, and authors the Netlify deploy topology.
Three tasks, three commits, all `passed`:

- **ds-1-1** — scaffolds the sub-package (own `package.json`/`node_modules`/`vitest`,
  root `docs:build`/`docs:test` delegates, `commands.json` `docs-build`/`docs-test`
  tokens). Resolved the A5 version gate: Starlight 0.42.0's peer range `astro@^7.2.10`
  excludes the root's `astro@6.4.8`, so `docs-site` runs an isolated `astro@7.3.2` /
  `@astrojs/starlight@0.42.0` — a pre-approved, non-budget-counted deviation the task's
  own Version Gate anticipated.
- **ds-1-2** — one `skin.css` that `@import`s `../../../src/styles/tokens.generated.css`
  and remaps the `--sl-*` set onto `--sek-*`, light-scheme-only, wired into Starlight
  `customCss`.
- **ds-1-3** — root-level `netlify.toml` (`base = "docs-site"`, `command = "npm run build"`,
  `publish = "dist"` base-relative, `NODE_VERSION = "24.9.0"`), custom domain deferred.

This is the first phase of a new tree, so the review treats the authored files as the
deliverable (not merely a diff) and centres on the build/deploy surface, which is the
phase's real risk. The scaffold builds clean, tests pass, the isolation and token-reuse
theses hold, and the two medium-confidence assumptions this phase touched (A3, A5) were
recorded honestly — A5 `Refined` (isolated), A3 `Refined` (documented-but-unverified,
pending a live Netlify build). No Critical, High, or Medium findings; three Low items.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `docs-site/package.json` | new | PASS — `private`, `type: module`, own deps (`astro@^7.3.2`, `@astrojs/starlight@^0.42.0`) + `vitest@^4.0.18` devDep; no `workspaces` |
| `docs-site/package-lock.json` | new | PASS — isolated lockfile, mirrors `cli/` |
| `docs-site/astro.config.mjs` | new | PASS — Starlight integration + placeholder sidebar + `customCss` |
| `docs-site/tsconfig.json` | new | PASS — extends `astro/tsconfigs/strict` |
| `docs-site/src/content.config.ts` | new | PASS (with L1) — `docs` collection via `docsLoader()`/`docsSchema()`; omits the optional `i18n` collection the current Starlight docs include |
| `docs-site/src/content/docs/index.mdx` | new | PASS — single stub page, valid Starlight frontmatter |
| `docs-site/src/styles/skin.css` | new | PASS — imports token source, light-scope `--sl-*`→`--sek-*` remap, no mirror/no playground reuse |
| `docs-site/vitest.config.ts` | new | PASS — minimal node-env config |
| `docs-site/src/lib/__smoke__/smoke.test.ts` | new | PASS — trivial smoke test; harness for Phase 3 |
| `docs-site/.gitignore` | new | PASS — adds `.astro/` (not covered by root `.gitignore`), `dist/`, `node_modules/`, logs, `.env*` |
| `netlify.toml` | new (repo root) | PASS — base/build/publish/Node topology; base-relative `publish = "dist"` |
| `package.json` (root) | +2 | PASS — only `docs:build`/`docs:test` delegates added; no deps, no `workspaces` |
| `.context/praxis/config/commands.json` | +2 | PASS — `docs-build`/`docs-test` tokens; valid JSON |
| `spec.md` (AVL) | A5, A3 rows | PASS — both advanced to `Refined` with substantive method/outcome |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No root type-check applies to the isolated package; `tsconfig` extends Astro strict. Not in the task validations arrays (correctly stripped). |
| Lint | N/A | No lint token applies to the isolated package (correctly stripped per manifests). |
| Tests | PASS | `docs-test` (`cd docs-site && npm test`) → exit 0, 1/1 (smoke). Re-run by reviewer. |
| Build | PASS | `docs-build` (`cd docs-site && npm run build`) → exit 0, 2 pages, `dist/` with `index.html`/`404.html`/`_astro/`/`pagefind/`. Re-run by reviewer. Benign warnings only (see L1/L3). |

Reviewer independently re-ran both. Installed versions verified in `node_modules`:
`astro@7.3.2`, `@astrojs/starlight@0.42.0`, `vitest@4.1.11`; Starlight peer range read back
as `{"@astrojs/markdown-remark":"^7.3.0","astro":"^7.2.10"}`, confirming the root's
`astro@6.4.8` is genuinely excluded and the isolated pin is required, not elective.

## What's Good

- **Isolation mirrors the `cli/` precedent exactly (focus area 1).** `docs-site/` carries
  its own `package.json` (`private: true`, `type: module`), own lockfile, own
  `node_modules` (confirmed NOT committed — `git ls-files docs-site/node_modules/` is
  empty), and its own `vitest`. The root gained only `docs:build`/`docs:test` delegates
  sitting immediately after `build:cli`/`test:cli`; `git diff` shows zero root dependency
  or `workspaces` changes. `commands.json` gained exactly `docs-build`/`docs-test` and
  still parses as valid JSON. Textbook clean.
- **A5 outcome is fully recorded (focus area 2).** The ds-1-1 generator handoff records
  the live `npm view` peer-range check, the resolved `astro@7.3.2` / `starlight@0.42.0`,
  and the isolated-vs-aligned decision; the documentation step advanced AVL row A5
  `Pending → Refined` with method and outcome; the deviation is logged
  `pre_approved: true, budget_counted: false` in `tasks/index.yaml`. The spec's whole
  version story is now anchored in the log.
- **The docs site builds and tests clean at phase exit (focus area 3).** Independently
  reconfirmed exit 0 on both.
- **The skin reuses the canonical token source with no drift surface (focus area 4).**
  `skin.css` `@import`s `../../../src/styles/tokens.generated.css` (the committed,
  git-tracked source) as its first rule. `rg --files docs-site/src/styles/` lists only
  `skin.css` — no committed token mirror. `rg -Fn 'playground.css' docs-site/` and
  `determinism` → zero. All 15 distinct `--sek-*` tokens the skin references exist in the
  committed token file (reviewer re-checked each by name). The light-scheme-only
  constraint is handled honestly: the skin scopes every override to
  `:root[data-theme='light']` and leaves Starlight's stock dark theme untouched rather
  than fabricating a dark ramp — documented inline with the rationale.
- **Netlify topology is correct and A3 is not overclaimed (focus area 5).**
  `netlify.toml` expresses `base = "docs-site"`, `command = "npm run build"`, and a
  base-relative `publish = "dist"` (NOT `docs-site/dist` — the double-nest trap is
  explicitly avoided and called out in the ds-1-3 learnings). No custom domain is
  hardcoded anywhere; binding is deferred with a clear note. The ds-1-3 documentation
  left A3 `Refined` with an explicit "pending live Netlify build" note rather than
  claiming `Confirmed` on config-authoring alone — exactly the right epistemic posture.
- **Underscore-routing guardrail holds (focus area 6).** There is no `src/pages/`
  directory at all; routing runs entirely through the `docs` content collection rooted at
  `src/content/docs/`. No stub or page sits under a `_`-prefixed routed segment. (The only
  underscore path, `src/lib/__smoke__/smoke.test.ts`, is a test dir under `src/lib/`, not
  a `src/pages/` route — the lesson's constraint does not reach it.)
- **Framework specifics were resolved against live source, not memory (focus area 7).**
  All three generators hit WebFetch summarization friction and fell back to ground truth:
  ds-1-1 used `npm view` against the registry for the version facts and a green
  `astro build` to confirm the `astro.config.mjs` / `content.config.ts` shapes; ds-1-2
  read `props.css`/`reset.css`/`markdown.css` from the installed `starlight@0.42.0` source
  (byte-diffed against the GitHub tag) for the exact `--sl-*` names; ds-1-3 quoted the
  live Netlify docs for the base-relative-publish nuance. The reviewer confirmed the
  resolved integration registration and the `docsLoader()`/`docsSchema()` content-config
  API against the installed 0.42.0 package exports — they match.

---

## Section 1: Code Findings

No Critical, High, or Medium findings. Three Low items, all cosmetic / forward-hygiene.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

The two medium-confidence assumptions this phase touched (A3, A5) were both recorded
correctly in the AVL, so the standard "unchanged Pending row for a validated assumption"
Medium finding does not apply. A1, A2, A4 remain legitimately `Pending` (their evidence
belongs to Phases 3, 2+, and 5 respectively) and were correctly left untouched.

### Low (L)

**L1 — `content.config.ts` omits the `i18n` collection the resolved Starlight version's
docs include; every build emits a benign `i18n` warning.**
`docs-site/src/content.config.ts:5` defines only the `docs` collection. The installed
`@astrojs/starlight@0.42.0` exports both `i18nLoader`/`i18nSchema` (verified:
`./dist/loaders.js` exports `['docsLoader','i18nLoader']`, `./dist/schema.js` exports
`['docsSchema','i18nSchema']`), and the current Starlight manual-setup content-config
example registers an `i18n` collection alongside `docs`. Its absence is why every
`docs-build` prints `[WARN] [content] The collection "i18n" does not exist or is empty.`
The build still exits 0 and i18n is out of scope for v1 (single-language), so this is
cosmetic — but a warning that fires on every build is noise that can later mask a real
content warning. Fix is a two-line addition to `content.config.ts`
(`i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() })`). Suggest
routing to review-fix or, at minimum, carrying it as a known-benign-warning note into
Phase 2 (IA/navigation) where content config is next touched.
*Failure scenario:* a future real content warning is drowned in the standing `i18n` line
and missed during a Phase 5+ content build.

**L2 — ds-1-2 session narrative mislabels A5 as "Confirmed".**
`progress/session-002.md:41` ("A5 ... Already Confirmed in Phase 1") and the ds-1-2
documentation handoff use "Confirmed", whereas the AVL row, the ds-1-1 session, and the
ds-1-1 documentation handoff all correctly record A5 as `Refined` (isolated version). The
authoritative record (spec.md AVL) is correct; only this one downstream narrative
reference drifted. Trivial, but worth a one-word correction if session-002 is ever
touched, so a future reader does not infer the peer range aligned.
*Failure scenario:* a reader trusting session-002 believes `astro@6.4.8` satisfied
Starlight's peer range and mis-plans a future version bump.

**L3 — Sitemap `site` unset; no `sitemap.xml` emitted (expected, deferral-linked).**
The build warns `[@astrojs/sitemap] The Sitemap integration requires the site astro.config
option. Skipping.` This is a direct consequence of the (correct) custom-domain deferral —
`site` cannot be set to a real production URL until the domain is bound. Not a defect now;
flagged only so the domain-binding step (deferred out of Phase 1, landing near Phase 9's
deploy verification) also sets `astro.config` `site` so search-engine sitemap coverage
isn't silently lost at production. No action this phase.
*Failure scenario:* the docs ship to a bound custom domain with `site` still unset and no
sitemap, degrading SEO discoverability.

### Process Observations

#### Common Friction Points

One friction pattern recurred across **all three** generator reflections: **WebFetch on
framework docs returns lossy, paraphrased summaries that drop exact machine-readable
detail** (version facts, `--sl-*` variable names, verbatim Netlify-docs sentences),
reported with `count: 3` in ds-1-1 and ds-1-2 and `count: 3` in ds-1-3. Every generator
recovered the same way — fall back to ground truth: `npm view <pkg> <field>` against the
registry, reading the framework's own source file from `node_modules` (byte-diffed against
the published tag), or a green local build/`curl` of the raw source. This is a systemic
signal, not three coincidences (see Section 3 Recommendation 1). A secondary friction:
WebFetch 404s on guessed doc URLs (ds-1-3 evaluator hit one on a Netlify path) — cheap to
prevent by carrying the exact resolved URL forward in the generator handoff.

#### Effective Patterns

- **Predecessor runtime-reads were disciplined and load-bearing.** ds-1-2 and ds-1-3 each
  runtime-read ds-1-1's (and each other's) `generator-result-1.md` to ground the
  `customCss` wiring point, the build-script name, the absence of an `outDir` override,
  and the exact relative `@import` path — rather than assuming shapes. Every reflection's
  `predecessor_reads` enumerates what was read and why.
- **Source-of-truth verification over doc-prose.** ds-1-2's byte-diff of the installed
  Starlight `props.css` against the GitHub tag, and ds-1-1's `npm view` version gate, are
  exactly the anti-memory discipline focus area 7 demanded — and they produced a scaffold
  whose specifics the reviewer could confirm against the installed package.
- **Honest assumption bookkeeping.** A3 was deliberately held at `Refined` /
  "pending live Netlify build" rather than overclaimed — the documentation prompt's
  no-overclaim instruction was followed to the letter.

#### Prompt Improvement Recommendations

The WebFetch-summarization friction is the one systemic prompt gap. The generator template
(`templates/generator/general.md`) should carry a standing note: for
**version-critical or exact-identifier** facts (peer ranges, CSS custom-property names,
config-key syntax), prefer `npm view <pkg> <field> --json`, reading the dependency's own
source from `node_modules`, or a local build dry-run over WebFetch on prose docs pages —
WebFetch's summarization step lossily drops exact code/identifiers even when asked to quote
verbatim. All three ds-1 generators independently rediscovered this and independently
wrote the same suggestion; codifying it once removes the rediscovery cost for every future
framework-integration task. (Detailed in Section 3.)

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**ds-1-1 — prescribed `astro-underscore-prefix-excludes-pages-routing` (weight 3).**
Three-step verification:

1. **Prescribed:** `tasks/index.yaml` lists the lesson on ds-1-1 (and forward on ds-2-1,
   ds-3-1).
2. **Self-reported:** `session-001.md` `lessons_applied: [astro-underscore-prefix-excludes-pages-routing]`
   and the generator handoff both report it applied as a *forward-looking guardrail*: the
   scaffold creates no `src/pages/` tree at all (Starlight routes via the `docs` content
   collection), so no page was placed under a `_`-prefixed routed segment, and the reserved
   underscore is left for Phase 3's non-routed `_generated` fragment dir.
3. **Code evidence:** confirmed — no `src/pages/` directory exists; content root is
   `src/content/docs/`; the only `_`-path is `src/lib/__smoke__/` (a test dir, not a
   route). The self-report matches the tree exactly. No contradiction.

The lesson applied in **preventive mode** — its trigger condition (a `_`-prefixed routed
page building zero routes) never arose because the scaffold has no `src/pages/` at all, but
the guardrail correctly shaped where the content root and future fragment dir land.
Effective as a directional constraint. **ds-1-2 and ds-1-3 had no prescribed lessons** (empty
`lessons` arrays); their sessions correctly report "none prescribed", and no non-prescribed
lesson was violated in their diffs.

### Suggested Actions

Three recurring Phase-1 patterns are worth capturing so they don't get re-derived across
the docs-site phases (or the next Astro/Starlight spec):

- **New lesson — "verify framework specifics against installed source / registry, not
  prose docs (and not model memory)."** Category `platform`, suggested weight 3. Evidence:
  all three ds-1 generators independently hit WebFetch summarization loss on
  version/identifier facts and independently fell back to `npm view` / source-reading /
  local build, and independently wrote the same suggestion in their reflections. This is
  the concrete, repeatable discipline behind focus area 7 and generalises well beyond
  docs-site. Strong candidate.
- **New lesson (or catalogue note) — "isolated sub-package is the structural answer when a
  dependency's peer range excludes the root's pinned version; there is no align-to-root
  fallback."** Category `architecture`, suggested weight 2. Evidence: the A5 resolution —
  Starlight's `astro@^7.2.10` peer range left isolation as the *only* path, not an
  elective one, and the `cli/`-mirroring isolation absorbed it cleanly. Recurs whenever a
  new sub-package is scaffolded against a fast-moving framework.
- **Catalogue note (lighter than a lesson) — "Netlify: prefer a root-level `netlify.toml`
  whose `base` key self-configures the base directory; `publish` is resolved relative to
  `base` (so `dist`, never `<base>/dist`)."** Evidence: ds-1-3's placement decision and the
  double-nest trap it avoided. Narrow but sharp; a one-line note in a deploy-config
  catalogue entry would save the next Netlify task the three WebFetches ds-1-3 spent
  deriving it. The generator already parked this in the committed `netlify.toml` header
  comment, so the in-repo audit trail exists; a catalogue note would surface it before a
  future task re-derives it.

The light-scheme-only skin decision is well-documented inline in `skin.css` and is
spec-local (it depends on the token source shipping only a light ramp); it does not need a
standalone lesson, but the dark-ramp extension point is worth remembering when the token
source gains a dark scheme.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ds-1-1 (scaffold).** *Prompt effectiveness:* high — the generator produced exactly the
intended isolated sub-package and hit the Version Gate as the "first act", precisely as the
task-creation reasoning intended. *Prompt issues:* none material; the one friction (WebFetch
summarization) was worked around and is a template-level, not task-level, gap. *Template
usage:* `generator/general.md` used as a scaffold/config brief (no React/JSX), with the
config-file-edit discipline hand-rolled in rather than switching templates — a sound call
the manifest justifies (scaffold-dominant: 5 new files + 2 edits). *Validations accuracy:*
correct and complete — `docs-build` + `docs-test` as the mechanical gate, root
type-check/lint/php-test/browser tokens stripped as not-applicable to the isolated package,
plus token-registration and root-delegate checks. The evaluator caught what it should.

**ds-1-2 (skin).** *Prompt effectiveness:* high — the embedded `--sl-*`→`--sek-*` mapping
table plus the runtime-WebFetch-to-confirm-names instruction and the explicit
"no playground.css / no committed mirror / light-scheme-only" guards produced exactly the
intended one-file skin. *Prompt issues:* the mapping table assumed a Starlight
heading-font hook that does not exist; the generator resolved it via source-reading (one
minimal `font-family`-only rule) rather than invention — a table imperfection the prompt's
own "confirm names against source" instruction was robust enough to absorb. *Template
usage:* `generator/general.md` as a CSS/config brief; appropriate. *Validations accuracy:*
`docs-build`-only was the right gate; the evaluator independently re-derived the `--sl-*`
set from installed source and re-checked every `--sek-*` token — thorough.

**ds-1-3 (deploy).** *Prompt effectiveness:* high — front-loaded the base/build/publish
topology with a WebFetch-confirm instruction; the generator produced a correct
`netlify.toml` and justified the root-vs-co-located placement against live docs. *Prompt
issues:* none; the placement "deviation" was explicitly permitted by the prompt. *Template
usage:* `generator/general.md` as a deploy-config brief. *Validations accuracy:*
`docs-build`-only with a documented dry-run was the honest ceiling for an un-connected
Netlify site; the evaluator read-verified the config and independently confirmed the
Netlify-docs claims. The A3-not-overclaimed instruction in the documentation prompt worked.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ds-1-1 | `templates/base/standard-pipeline.yaml` | 7 | `generator/general.md` adapted as scaffold/config brief; config-file-edit discipline hand-rolled; Version-Gate do-first + commands.json-token-registration folded in; `documentation/deviation.md` chosen for the anticipated A5 branch |
| ds-1-2 | `templates/base/standard-pipeline.yaml` | 5 | `generator/general.md` adapted as CSS/config brief; embedded mapping table + runtime-WebFetch confirm; evaluator stripped to `docs-build`-only; `documentation/standard.md` |
| ds-1-3 | `templates/base/standard-pipeline.yaml` | 5 | `generator/general.md` adapted as deploy-config brief; topology front-loaded + WebFetch confirm; evaluator `docs-build`-only + read-verify (live deploy not gate-able in-session); `documentation/standard.md` |

### Pattern Observations

- **Customisation candidates:** all three tasks adapt `generator/general.md` for
  **non-React scaffold/config/CSS/deploy** work and all three manifests carry the identical
  provenance note that "the project-plan cites the template as `coding/general.md`; the real
  catalogue file is `generator/general.md`." Three-for-three is a clear signal (see
  Recommendation 2). The React/JSX-centric framing of `general.md` had to be worked around
  in every Phase-1 task.
- **Context removal candidates:** none. Every task declined static context for canonical
  versioned files (root/cli `package.json`, `.nvmrc`, `commands.json`, `spec.md`,
  `tokens.generated.css`) in favour of runtime reads, per the general.md convention — and
  actually read them at runtime. No context file was carried-but-unused.
- **Optional step candidates:** none skipped; the standard generator→evaluator→documentation
  pipeline ran fully in all three.
- **Handoff format candidates:** none problematic — every downstream step parsed its
  predecessor handoff cleanly (the `predecessor_reads` blocks confirm this). The handoff
  format worked well.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/generator/general.md` § add a subsection under the existing
  research/verification guidance, e.g. `### Verifying framework specifics (version & exact
  identifiers)`.
- **Change**: add a standing instruction — for version-critical or exact-identifier facts
  (peer-dependency ranges, CSS custom-property names, config-key syntax, engine
  requirements), prefer `npm view <pkg> <field> --json`, reading the dependency's own source
  from `node_modules` (diffed against the published tag), or a local build/`curl` dry-run
  over WebFetch on prose docs pages; WebFetch summarization lossily drops exact
  code/identifiers even when asked to quote verbatim, so use it only for non-critical shape.
- **Evidence**: ds-1-1 (`count: 3`, fell back to `npm view` + local build), ds-1-2
  (`count: 3`, fell back to reading `props.css` from source), ds-1-3 (`count: 3`, needed
  three targeted fetches for one verbatim sentence) — plus a WebFetch 404 in the ds-1-3
  evaluator. All three generators independently wrote the same suggestion.
- **Rationale**: codifying the fallback once removes the per-task rediscovery cost for every
  future framework-integration task and directly operationalises focus area 7's
  anti-memory guard at the template level.

**Recommendation 2** (priority: low)
- **Template**: `templates/generator/general.md` § its own header/selection-guidance
  (and the `docs-site` `project-plan.md` template-citation).
- **Change**: reconcile the `coding/general.md` vs `generator/general.md` naming — either
  add a one-line selection note that `generator/general.md` is the catalogue file (and
  `coding/general.md` is a stale alias), or fix the plan's citation. Optionally add an
  explicit "non-React scaffold / config / CSS / deploy brief" usage note so future tasks
  don't each re-improvise the adaptation.
- **Evidence**: all three ds-1 manifests carry the identical "project-plan cites
  `coding/general.md`; real file is `generator/general.md`" provenance note, and all three
  adapt the React-framed template for non-React work.
- **Rationale**: three identical provenance notes in one phase means the naming drift and
  the React-centric default cost every task a small reconciliation step; a one-time
  template/plan fix removes it.

---

## Phase 1-Specific Analyses

No phase-specific appendices apply. Phase 1's phase-specific concerns (isolation, A5/A3
recording, token reuse, Netlify topology, underscore-routing, live-docs verification) were
folded into the spine as focus-area checks (What's Good + L1–L3) per the review prompt; the
deliverable is git-tracked in-repo, so the not-git-tracked and schema-parity appendix
patterns are not relevant here.

**Open coordination-note sweep:** `rg -n 'COORDINATION-NOTE \(open\)'` over
`.context/praxis/specs/docs-site/progress` and `.../tasks` returned only two hits, both in
`ds-1-review` prompt files describing the sweep procedure itself — **no actual open
coordination-note markers exist** in any progress session or task handoff. Nothing to
disposition; the register is clean entering Phase 2.

---

## Recommendation: APPROVE

Phase 1 is sound. The scaffold is cleanly isolated (no committed `node_modules`, no root
dependency or `workspaces` change, `cli/`-mirroring structure), the build and test both
exit 0 (independently reconfirmed), the skin reuses the committed token source with zero
mirror/playground drift surface, the Netlify topology is correct with a base-relative
publish path and no hardcoded domain, and the two assumptions this phase touched (A5, A3)
are recorded honestly in the AVL — A5 `Refined` (isolated, pre-approved deviation), A3
`Refined` (documented-but-unverified, pending a live Netlify build). The one prescribed
lesson applied correctly in preventive mode. There are no Critical, High, or Medium
findings.

The three Low items are cosmetic/forward-hygiene: L1 (add the `i18n` collection to silence
the recurring build warning) is the only one worth actioning soon and is a two-line edit
best folded into Phase 2's content-config work or a quick review-fix; L2 (a one-word
"Confirmed"→"Refined" narrative slip in session-002, authoritative record already correct)
and L3 (sitemap `site` unset, correctly linked to the deferred domain) need no code change
now. None gate the phase.

The live Netlify build (A3's final confirmation) and the custom-domain binding (with its
attendant `site` set, per L3) remain correctly deferred to a later step. Phase 1 may close
and Phase 2 (IA + navigation shell) may proceed.
