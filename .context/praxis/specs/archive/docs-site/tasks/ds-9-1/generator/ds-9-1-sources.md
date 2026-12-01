# ds-9-1 — Source map & disposition ledger (Changelog + consistency sweep + deploy verify)

This is your primary map. It consolidates the current docs-site state, the standing carry-forward
decisions this task inherits, and the conventions every prior content phase established so the sweep
enforces them rather than re-derives them. Everything here was verified against the live tree at
task-creation time; where a fact is load-bearing you must still re-read the live file before acting
(`spec-assumption-verification`) — the tree may have shifted.

## The three deliverables

1. **Changelog page** (`docs-site/src/content/docs/changelog.mdx`) — hand-curated. Currently a
   one-line stub already wired into the sidebar.
2. **Whole-site badging + cross-link consistency sweep** across every content page, plus the
   promote/relocate/delete disposition of the two intentionally-unlinked pages.
3. **Production deploy verification** — local production build + deploy-config confirmation +
   (conditionally) the `site`/sitemap carry-forward, deploy-render as a documented dry-run if the
   Netlify site is not connected.

## Current content tree (35 pages, verified at authoring)

```
index.mdx
changelog.mdx                                   (STUB — you author it)
premium-badge-demo.mdx                          (UNLINKED — you disposition it)
getting-started/install.mdx
getting-started/your-first-section.mdx
core-concepts/sections-and-fields.mdx
core-concepts/config-as-source-of-truth.mdx
core-concepts/handles-and-blade.mdx
core-concepts/reconciliation.mdx
core-concepts/lost-values.mdx
core-concepts/global-sections.mdx               (Premium)
defining-sections/config-and-yaml.mdx
defining-sections/field-types.mdx
defining-sections/render-pipeline.mdx
defining-sections/sek-yml.mdx
defining-sections/global-sections-authoring.mdx (Premium)
defining-sections/config-editor.mdx             (Premium admin surfaces)
editing/composing-pages.mdx
editing/editing-values.mdx
editing/history-and-clipboard.mdx
editing/live-preview.mdx
editing/lost-values.mdx
schema-evolution/changing-config-safely.mdx
schema-evolution/migration-rules.mdx
schema-evolution/reconciliation-in-depth.mdx
schema-evolution/mass-migration.mdx             (Premium)
reference/configuration.mdx
reference/sek-yml.mdx
reference/json-schema.mdx
reference/field-types-catalogue.mdx
reference/rest-endpoints.mdx
reference/cli.mdx
reference/field-types/select.mdx                (UNLINKED — you disposition it)
```

Enumerate the tree yourself at runtime (`rg --files docs-site/src/content/docs -g '*.mdx' -g '*.md'`)
— do not trust this list as the final authority; author against what actually exists.

## Deliverable 1 — the Changelog page

Author `changelog.mdx` as a hand-curated release-history page in the docs-deep register. Preserve the
stub frontmatter exactly (`title: "Changelog"`, `description: "The Section Editor Kit release
history."`). Replace the placeholder body.

- **No generated-from-git changelog for v1** (spec Requirements — "a generated-from-git changelog are
  out of scope for v1"; the docs track HEAD, a single living version, with no release cadence yet).
  Do NOT script it, do NOT parse `git log`, do NOT invent a version-by-version history you cannot
  ground.
- **Ground the version fact in source.** The plugin header is the authoritative current version:
  `site/web/app/plugins/section-editor-kit/section-editor-kit.php` (`Version: 1.0.0` at authoring —
  re-read it). Frame the page honestly for a product at its first documented version: a single
  current-release entry describing what SEK is at v1 (the seven-part capability surface the docs now
  cover), rather than a fabricated multi-version history. If a `CHANGELOG.md` exists at the repo root
  or in the plugin, surface its curated content instead of duplicating prose — re-check at runtime
  (`rg --files -g 'CHANGELOG*'`); at authoring time none existed.
- Keep it a real page, not a placeholder: a reader landing here should learn the current version and
  what it includes, with a note that versioned release history begins when a release cadence starts.

## Deliverable 2 — the consistency sweep

This is a whole-site pass. It is a completeness contract over the page set
(`enumerate-then-reconcile-for-completeness-contracts`): enumerate every page and reconcile each to a
disposition, rather than spot-checking a few. Record the sweep as a table in your handoff
(page | badging OK? | cross-links resolve? | note).

### 2a — Premium tier-label discipline (load-bearing — the recurring docs-site risk)

Premium is a **product-tier label only**. The badge/aside answers exactly one question: "is this in
the free or the premium download." It NEVER describes build flags, `global.yaml` gating, feature-flag
groups, cross-plugin wiring, or the absence/presence of a licensing layer. This is the exact leak the
ds-6-1 evaluator caught (a `global.yaml`-gating clause in `config-editor.mdx`) and it is a **High**
finding when it recurs.

The two reusable components live in `docs-site/src/components/`:

- `Premium.astro` — no props; renders Starlight `<Badge text="Premium" .../>`. Inline heading marker.
  Import: `import Premium from '<relative>/components/Premium.astro';` used as `### Heading <Premium />`.
- `PremiumAside.astro` — body via default slot; renders Starlight `<Aside type="note" title="Premium">`.
  Import: `import PremiumAside from '<relative>/components/PremiumAside.astro';` used as
  `<PremiumAside>This feature ships in the premium download.</PremiumAside>`.

The relative depth is counted from the page's own location (e.g. `../../components/` from a page two
levels below `src/content/docs/`). The Premium-bearing pages at authoring are:
`core-concepts/global-sections`, `defining-sections/global-sections-authoring`,
`defining-sections/config-editor`, `schema-evolution/mass-migration`, and the premium rows of
`reference/rest-endpoints`. Native Starlight sidebar `badge: 'Premium'` markers live in
`astro.config.mjs` for the first four groups' entries; `reference/rest-endpoints` is deliberately NOT
sidebar-badged (mixed free+premium — in-content `<Premium />` badging only). Sweep every page for:
consistent use of the shared components (not ad-hoc bold "Premium" text where a badge belongs), and
zero gating/flag/licensing exposition. Run a confirmatory grep like the ds-6-1 evaluator did:
`rg -n -i 'global\.yaml|feature.?flag|SEK_PRO|isPremiumActive|licens|build flag' docs-site/src/content/docs/`
and reconcile every hit — a legitimate mention ("ships in the premium download") is fine; a mechanism
exposition is not.

### 2b — Cross-link integrity

Every prior phase used **absolute, trailing-slash slugs** for internal links (e.g.
`/core-concepts/lost-values/`, `/defining-sections/field-types/`, `/reference/field-types-catalogue/`).
Keep that convention. A broken internal link fails `docs-build`, so the build is your primary net;
additionally spot-check that cross-link *targets* are the right page (a link that resolves to the
wrong-but-existing page passes the build silently). The dev-track ⇄ reference ⇄ concept cross-links
are the densest and most important to get right.

### 2c — Disposition the two intentionally-unlinked pages

Both carry an in-page "unlinked page" note and are absent from `astro.config.mjs`'s sidebar. Their
promote / relocate / delete decision is this task's standing carry-forward (project-plan ds-9-1 +
ds-3-review L2). Decide EACH explicitly and record the rationale in your handoff; then execute the
decision (edit `astro.config.mjs` to promote, move/fold to relocate, or `rm` to delete). Do NOT leave
either page unlinked-and-undecided past this phase.

- `reference/field-types/select.mdx` — the ds-3-2 include-mechanism proof (hand prose + an *included*
  generated `select` fragment + the reusable include recipe). Its note defers its fate to "the content
  phases (ds-6-1, ds-8-1) and the ds-9-1 consistency sweep." Consider: the include recipe it documents
  is now realised at scale in the shipped `reference/field-types-catalogue.mdx` (43 fragments), and the
  dev-track `defining-sections/field-types.mdx` already teaches how to read a generated table. Weigh
  whether the standalone `select` page still earns a sidebar slot, should fold into the catalogue/dev
  track, or has spent its mechanism-proof value and should be deleted. **Recommended default: delete**
  (mechanism value spent; the catalogue is the live realisation) — but make the call on live state and
  justify it.
- `premium-badge-demo.mdx` — the ds-2-2 Premium component demo ("not reader-facing content … exists so
  the two shapes render at least once"). The components are now exercised by real Premium pages, so the
  build-exercise rationale is satisfied by shipped content. **Recommended default: delete** (demo value
  spent) — but confirm the components are genuinely used by ≥1 real page first (grep for the imports),
  and if you delete it, confirm nothing links to it.

If you delete a page, confirm no other page cross-links to it (grep the slug) and that it is not in the
sidebar (it is not). If you promote a page, wire it into `astro.config.mjs` at the right group and give
it real (non-"unlinked-note") framing.

### 2d — Screenshot wiring — DISPOSITION as prose-only for v1 (decided at task creation)

Every content page shipped prose-only, with screenshot wiring deferred to this task by explicit
coordination notes (ds-4-2, ds-7-1, ds-8-1). The decision for v1, made at task creation, is:
**keep the docs prose-only and do NOT run a capture/embed campaign in this task.** Rationale: the
spec's screenshot acceptance criterion is only that "the screenshot manifest is complete and every
capture is reproducible from its recorded recipe" (satisfied by ds-4-2), NOT that pages embed shots;
and the remaining wiring is partly blocked (see below). Your job is to DISPOSITION the open notes to a
clean state, not to execute the wiring:

- Do NOT embed `![]()` images / `astro:assets` imports / PNG references into any page (the prose-only
  hard rule continues; the sweep's no-image check still applies).
- Record the manifest (`docs-site/src/assets/screenshots/manifest.yaml`) as the complete, reusable
  asset it is (23 records; 21 captured, 2 deferred).
- Close or explicitly re-defer EVERY open coordination note (see the ledger below). The two blocked
  shot-categories — `editor-inactive-fields-panel` (never captured; needs a section seeded with a
  deliberately orphaned value) and `premium-global-sections-list` (page unreachable in the seeded
  premium showcase) — and the cosmetic `WP_DEBUG_DISPLAY` deprecation-banner re-shoot are re-deferred
  to a future capture top-up pass (they are NOT v1 blockers), recorded honestly rather than silently
  dropped. `premium-section-usage-list` (captured, empty `consumedBy`, shows an empty ranked table
  because the usage scanner returns zero rows for the seeded page) is likewise recorded as a known
  empty-state capture, re-deferred to a populated-data top-up.

If a reviewer or the human later wants embedding, that is a scoped top-up, not this task.

## Deliverable 3 — production deploy verification

- **Local production build**: run `cd docs-site && npm run build` and confirm exit 0 with `dist/`
  produced (this is also the `docs-build` gate). This is the deploy artifact.
- **Deploy config**: the deploy is configured by the repo-root `netlify.toml` (NOT
  `docs-site/netlify.toml` — deliberate; the root placement self-configures the base directory on
  first Netlify setup). Current content: `[build] base = "docs-site"`, `command = "npm run build"`,
  `publish = "dist"`; `[build.environment] NODE_VERSION = "24.9.0"`. Confirm it still expresses this
  topology and that `publish = "dist"` is correct relative to `base` (Astro's default `outDir`, no
  override in `astro.config.mjs`). Do not add a `docs-site/netlify.toml`.
- **Live deploy-render → documented dry-run.** No live Netlify site is known to be connected in this
  environment, and connecting one is an operator step outside this task's boundary (ds-1-3 established
  this). Verify the deploy the way ds-1-3 did: run the identical build command locally, confirm the
  output, and record a dry-run statement (what Netlify would do). If — and only if — a live Netlify
  deploy URL genuinely exists and is reachable, drive it with agent-browser and confirm the site
  renders (this is what the `browser` validation covers when a live surface exists). Do not fabricate a
  deploy URL.

### The `site` / sitemap carry-forward (ds-1-review L3) — CONDITIONAL

ds-1-review L3: *"Sitemap `site` unset (correctly linked to the deferred custom domain); no
`sitemap.xml` emitted. No action now; ensure the future domain-binding step also sets `astro.config`
`site`."* Current state (verified): `astro.config.mjs` has **no** top-level `site:` key;
`@astrojs/sitemap` is **not** a declared dependency (the sitemap warning is transitive from Starlight,
which auto-includes sitemap and only needs `site` set to emit `sitemap.xml`).

The honest disposition:

- There is **no concrete production URL** to set. The custom domain (`docs.sectioneditorkit.com` or
  similar) is not purchased, and ds-1-3 established that the Netlify placeholder subdomain
  (`<site-name>.netlify.app`) is assigned by the operator at site-creation time and is **not encoded in
  any committed file**. Re-read ds-1-3's handoff
  (`tasks/ds-1-3/handoffs/generator-result-1.md`) to confirm no concrete URL was recorded.
- **Set `site` only if a concrete, real production/placeholder URL genuinely exists at runtime** (e.g.
  an operator has since connected the Netlify site and a real `<name>.netlify.app` is known and
  reachable). If so, add `site: 'https://<that-url>/'` to `defineConfig` in `astro.config.mjs`, rebuild,
  and confirm `sitemap.xml` now emits in `dist/` — a clean win that closes L3.
- **Otherwise, leave `site` unset** (do NOT invent a URL), and record L3 as correctly still-deferred to
  the domain-binding step, emitting a coordination note carrying it forward. Setting a fabricated URL
  would poison `sitemap.xml` with wrong absolute URLs — worse than an unset `site`. This is the expected
  outcome at v1; it is not a failure.

## Open coordination notes to disposition (close or explicitly re-defer — none may silently survive)

This is the last content phase before the full-spec review, so every open note must reach a clean
state. Run `rg -n 'COORDINATION-NOTE \(open\)'` across the spec's `progress/` sessions and `tasks/*/handoffs/`
at runtime and reconcile each. The open set at authoring:

- `[ds-8-1 → ds-9-1]` Screenshot wiring deferred (Schema-Evolution + Reference prose pages) →
  re-deferred per the prose-only v1 decision (2d).
- `[ds-8-1 → ds-9-1]` Unlinked pages `reference/field-types/select.mdx` + `premium-badge-demo.mdx` →
  **resolved this phase** by the 2c disposition.
- `[ds-7-1 → ds-9-1]` Editor-track pages prose-only; `editing/lost-values` consumes the deferred
  `editor-inactive-fields-panel` shot → re-deferred (prose-only v1; the shot needs seeded orphaned
  data, out of v1 scope).
- `[ds-4-2]` `manifest.yaml` — `editor-inactive-fields-panel` + `premium-global-sections-list` deferred
  (seeded-data / reachability gaps) → re-deferred to a capture top-up pass.
- `[ds-4-2]` `UsageIndexer.php` — usage-detection format vs showcase `_sek_data` mismatch;
  `premium-section-usage-list` shows an empty ranked table → re-deferred (populated-data top-up).
- `[ds-4-2]` ~17 admin PNGs carry a cosmetic `WP_DEBUG_DISPLAY` PHP-8 deprecation banner → re-deferred
  to a production-quality re-shoot (cosmetic, not an SEK bug, first-pass images remain usable).

For each: emit `COORDINATION-NOTE (closed: ds-9-1)` for the ones this phase resolves (the unlinked-page
disposition; the `site`/sitemap disposition if you set `site`), and a fresh `COORDINATION-NOTE (open):
[ds-9-1 → capture-top-up]` (or `[ds-9-1 → domain-binding]` for the still-deferred `site` case) carrying
the genuinely-deferred items forward with their reason. The full-spec review (ds-review-full) will
sweep for surviving open notes — leave none unaccounted-for.

## Conventions to enforce (from every prior content phase)

- **Frontmatter**: two keys only, `title` (quoted) + `description`. No `sidebar`/order/`template` keys
  added by content pages; the sidebar is owned by `astro.config.mjs`. Do not re-slug an existing page
  (a re-slug orphans its sidebar entry) — the only legitimate `astro.config.mjs` edits this phase are a
  promote (2c) or the conditional `site` set (Deliverable 3).
- **Field-type count**: cite "43 at the time of writing" or point at the catalogue — never README's
  stale "32".
- **Register**: docs-deep throughout, no marketing/persuasion (that lives on the website).
- **MDX comment hazard**: to SHOW an MDX/JSX comment `{/* ... */}` as an example, put it inside a fenced
  ` ```mdx ` code block, never inside a live `{/* ... */}` comment — the embedded `*/` closes the outer
  comment early and breaks the build.
