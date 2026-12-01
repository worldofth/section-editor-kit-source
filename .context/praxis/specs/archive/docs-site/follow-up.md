# Follow-Up — docs-site

Items deferred at closure (`ds-review-full`, 2026-09-17). Each item names its source (spec line / phase review / session number / coordination note), priority, and rough scope. This stub is a placeholder for a future create-spec invocation, not a full plan.

**Not a closure summary.** The `completed.yaml` entry (written by `ds-final`) reflects what docs-site built; the items below are explicitly out of scope for docs-site and carried to a successor spec.

## Deferred Items

### 1. Custom-domain binding + `astro.config.mjs` `site` + sitemap emission
- **Source**: `[ds-9-1 → domain-binding]` coordination note (`progress/session-023.md:179`, still `(open)` — a legitimate carry-forward, not a force-close); carry-forward from ds-1-review L3; spec `spec.md` "What We Don't Know" (production docs domain not yet purchased).
- **Priority**: medium
- **Scope**: Once a concrete docs domain is purchased, set `astro.config.mjs` `site: 'https://<real-url>/'`, rebuild, and confirm `@astrojs/sitemap` stops skipping and emits `sitemap.xml` for SEO. `site` was deliberately left unset in Phase 1 because no domain existed to fabricate, so `sitemap.xml` currently does not emit.
- **Rationale for deferral**: No real domain existed to bind against; fabricating a placeholder URL would ship a wrong canonical `site` and a misleading sitemap. The binding is a single downstream step gated entirely on the domain purchase.
- Discharged by go-live gl-3-3 and gl-6-4 (2026-10-15, 2026-11-18): `site` is set and the sitemap emits on the live docs host.

### 2. Live Netlify deploy verification (AVL A3)
- **Source**: full-spec review M1 (`reviews/full-spec-review.md`); AVL row A3 in `spec.md` (annotated **closed-with-deferral** at ds-review-full — status stays "Refined", not advanced to "Confirmed").
- **Priority**: medium
- **Scope**: Execute a live Netlify build+deploy against the connected site (build-image + site-connection verification), confirming the whole-repo checkout resolves the relative `../src/styles/tokens.generated.css` import and the committed `section.schema.json` cleanly from the `docs-site/` base directory in the real build image — the one dimension of A3 that local build validation cannot prove. Pairs naturally with item 1 (both are gated on the domain/site being live).
- **Rationale for deferral**: The `netlify.toml` topology and local build shape are proven; only the *live* build/deploy dimension is unverified, and it depends on a connected Netlify site behind the unpurchased custom domain. Advancing A3 to "Confirmed" would over-claim a live verification that never ran.
- Discharged by go-live gl-6-2 (2026-11-18): the docs site deploys from its own repo on Netlify.

> **Superseded context for items 1–2 (added 2026-10-02 at marketing-site `ms-review-full`, finding L8).** Items 1 and 2 above are kept as written, but parts of their build-shape wording predate the marketing-site spec's Phase 8 extraction. docs-site is now a **standalone nested git repo** (`docs-site/`, gitignored by the monorepo; marketing-site ms-8-2). Its token stylesheet and `section.schema.json` are **internalized copies** inside that repo (marketing-site ms-8-1), so the relative `../src/styles/tokens.generated.css` import that item 2 asks to verify no longer exists. The live verification item 2 describes is now a check of **that repo's own root `netlify.toml`** (no `base` directory), not of a whole-monorepo checkout building from a `docs-site/` base. Item 1's domain, `site` and sitemap binding remains owned here. It is cross-referenced, not duplicated, by `.context/praxis/specs/marketing-site/follow-up.md` item 4 and by the marketing-site register token `[ms-8-review → live-wiring follow-up spec]` (`.context/praxis/specs/marketing-site/progress/session-029.md:91`).

### 3. REST security hardening
- **Source**: full-spec review D7 / ds-10-7 REST-reference-page removal; pointer plan `plans/rest-security-hardening.md` (authored 2026-09-15 while scoping docs-site Phase 10).
- **Priority**: medium
- **Scope**: The `code` hardening of the `sek/v1` REST surface that docs-site deliberately did not do — the docs phase removed the app-internal REST *reference docs*; `plans/rest-security-hardening.md` already scopes the code work (low-privilege DoS via uncached per-call aggregations at `edit_posts`; low-privilege site-wide data tampering on global-sections create/update/delete; rate/replay protection). Reference that plan rather than re-scoping here.
- **Rationale for deferral**: Endpoint code hardening is a plugin-security concern, structurally distinct from a documentation spec; it was scoped out of docs-site into its own plan at Phase 10 and awaits a dedicated security spec.

## Process Notes (no successor-spec work owed)

- **DB-seeding hard-delete evidence (full-spec review L3, process-only).** DB-seeding tasks should record an explicit hard-delete + verification line (as ds-10-3 and ds-11-2 did: `wp post delete --force` / `$wpdb->delete(...)`, verified empty via `wp post exists` / `SELECT`), not only an on-disk `git status --porcelain -- site/ docker/` revert — git cannot see ephemeral docker-DB state. No demonstrated leak at closure (porcelain empty); this is an audit-trail reinforcement, reinforced durably in the `fixture-isolation-for-round-trip-tests` lesson detail. Not deferred to a successor spec.
