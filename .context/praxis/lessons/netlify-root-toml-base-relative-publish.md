# Netlify: root-level `netlify.toml` with a `base`; `publish` is base-relative

**What we learned**: For a sub-directory project deployed on Netlify from a whole-repo checkout, prefer a `netlify.toml` at the **repo root** whose `base` key names the sub-directory (`base = "docs-site"`). Netlify resolves `command` and `publish` **relative to `base`**, so the publish path is the sub-directory-relative output (`publish = "dist"`), NEVER the repo-relative `<base>/dist` — the double-nested form (`docs-site/dist`) makes Netlify look for `docs-site/docs-site/dist` and the deploy fails to find the output.

**Origin story**: docs-site Phase 1 (ds-1-3 / ds-1-review), assumption A3. The Netlify config was authored root-level with `base = "docs-site"`, `command = "npm run build"`, `publish = "dist"` (base-relative), `NODE_VERSION` pinned. The generator spent three WebFetches deriving the base-relative-publish nuance from the live Netlify docs and parked the finding in the committed `netlify.toml` header comment; the double-nest trap was explicitly avoided and called out in the ds-1-3 learnings.

**When it applies**:
- Deploying any sub-directory Astro/Vite/static project on Netlify where the repo is checked out whole (the sub-package needs sibling files, e.g. a relative `@import` of a committed token source at the repo root).
- Writing or reviewing a `netlify.toml` `[build]` block for a non-root project.

**Counter-examples**:
- A single-project repo whose build output is at the repo root — no `base` needed; `publish` is just the output dir.
- A platform other than Netlify (Vercel/Cloudflare resolve base/output differently) — this base-relative rule is Netlify-specific.
- **Once the sub-directory is extracted to its own repo**, the toml moves to that repo's root with NO `base` (`publish = "dist"`, `NODE_VERSION` pinned). A leftover `base = "<subdir>"` would make Netlify look for `<subdir>/<subdir>` in the standalone repo. This retired the origin case: at marketing-site ms-8-2, docs-site became a standalone nested repo, the monorepo root `netlify.toml` (with `base = "docs-site"`) was deleted, and `docs-site/netlify.toml` was created at the new repo root with no `base`. marketing-site's toml was already at its own root with no `base`.

**Validation**: One instance (docs-site ds-1-3, A3). Its origin deploy was retired at marketing-site ms-8-2 (extraction counter-case above); no sub-directory Netlify deploy remains in the monorepo, but the base-relative-publish rule is kept (not deprecated) because it is a durable Netlify fact that the next sub-directory deploy would otherwise re-derive from the live docs (ms-8-review Section 2). Approved as a catalogue note (lighter than a lesson) via ds-1-review human-decision (2026-09-11); recorded here at weight 1 so the next Netlify task surfaces it instead of re-deriving it from the live docs.
