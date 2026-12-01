# Isolated sub-package is the structural answer when a dependency's peer range excludes the root's pinned version

**What we learned**: When a new dependency's peer-dependency range excludes the version the repo root already pins, an isolated sub-package (own `package.json` / `package-lock.json` / `node_modules`, mirroring an existing `cli/`-style precedent) is the *only* structural path — there is no align-to-root fallback, because bumping the root version to satisfy the peer would ripple across everything the root pins. Reach for isolation directly rather than weighing it against a non-existent alternative.

**Origin story**: docs-site Phase 1 (ds-1-1 / ds-1-review), assumption A5. `@astrojs/starlight@0.42.0`'s peer range `astro@^7.2.10` excludes the repo root's `astro@6.4.8`. Rather than dragging the whole repo to Astro 7, `docs-site/` was scaffolded as an isolated sub-package pinning `astro@7.3.2` / `@astrojs/starlight@0.42.0` with zero root `package.json` / `workspaces` change — mirroring the existing `cli/` sub-package precedent. The isolation absorbed the peer incompatibility cleanly; the deviation was recorded `pre_approved: true, budget_counted: false`.

**When it applies**:
- Scaffolding a new sub-tree (docs site, CLI, tooling package) against a fast-moving framework whose peer range has already outrun the repo's pinned major.
- Any monorepo-adjacent repo that is NOT an npm-workspaces monorepo, where a new package can carry its own lockfile and `node_modules` without touching the root.

**Counter-examples**:
- When the peer range *does* cover the root's pinned version — just use the root's toolchain; a new sub-package is needless isolation overhead.
- When the repo *is* a true npm-workspaces monorepo with a hoisted single-version policy — the resolution is a coordinated workspace version bump, not a rogue isolated pin.

**Validation**: One instance (docs-site ds-1-1, A5). Codified as a new lesson (weight 2, emerging) via ds-1-review human-decision (2026-09-11). Promote if a second sub-package scaffold hits the same peer-range-excludes-root shape.
