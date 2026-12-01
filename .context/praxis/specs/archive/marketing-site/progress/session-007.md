## Session 7 - 2026-09-30T00:00:00Z

### Task: ms-2-1 - Lift the 5 elements + wire the icon sprite
**Status**: passed
**Complexity**: 2hr

### What was done

The five shared element components (Button, Card, ContentCard, ArrowLink, Icon) were lifted from `playground/src/components/elements/` into `marketing-site/src/components/elements/` with faithful parity to the source files. Each element's markup, classes, and props remain unchanged; they render identically to the playground sources. The only structural differences were re-rooted relative imports (`iconSpriteVersion` and `Icon.astro` references) which resolve correctly in the marketing-site tree.

A marketing-site-local, self-contained icon-sprite build was established. The `scripts/build-icons.mjs` script was ported from the playground and re-rooted so every path (`ICONS_DIR`, `MANIFEST`, `TABLER_DIR`, `OUT_SPRITE`, `OUT_VERSION`) resolves inside `marketing-site/` with no escape to the repo root. The manifest (`src/icons/manifest.json`) maps 12 icon names to Tabler glyphs. The build emits a public-asset sprite at `marketing-site/public/icons/sprite.svg` (4.2K, 12 `<symbol id="icon-*">` entries) and a cache-buster version file at `marketing-site/src/generated/icon-version.js`. Dependencies were added to `package.json` (`@tabler/icons` at `^3.48.0` and `svgstore` at `^3.0.1`, both verified against published registry versions; `npm install` completed cleanly with zero `ERESOLVE` warnings). The `build:icons` script was wired into the npm scripts.

### Files changed

**In-repo changes (git-tracked):**
- `/data/projects/wp-component-editor/marketing-site/src/components/elements/Button.astro` — new; re-derived from playground source
- `/data/projects/wp-component-editor/marketing-site/src/components/elements/Card.astro` — new; re-derived from playground source
- `/data/projects/wp-component-editor/marketing-site/src/components/elements/ContentCard.astro` — new; re-derived from playground source
- `/data/projects/wp-component-editor/marketing-site/src/components/elements/ArrowLink.astro` — new; re-derived from playground source
- `/data/projects/wp-component-editor/marketing-site/src/components/elements/Icon.astro` — new; re-derived from playground source
- `/data/projects/wp-component-editor/marketing-site/scripts/build-icons.mjs` — new; marketing-site-local port of playground script
- `/data/projects/wp-component-editor/marketing-site/src/icons/manifest.json` — new; 12-icon local-name → Tabler-glyph map
- `/data/projects/wp-component-editor/marketing-site/public/icons/sprite.svg` — new; generated artefact, committed per task brief
- `/data/projects/wp-component-editor/marketing-site/src/generated/icon-version.js` — new; generated cache-buster artefact
- `/data/projects/wp-component-editor/marketing-site/package.json` — added `build:icons` script and `@tabler/icons`/`svgstore` devDependencies
- `/data/projects/wp-component-editor/marketing-site/package-lock.json` — updated by `npm install`

### Deviations from plan

One deviation occurred and was fixed in scope per the `test-failures-never-out-of-scope` discipline:

**Voice-gate prose collision.** The five lifted elements' comment headers (verbatim from the playground sources) carry the playground's prose style, which uses U+2014 em dashes liberally and in Card.astro includes the phrase "a single card component". Both trip this repo's inherited brand-voice gate (`marketing-site/src/lib/__checks__/no-emdash.test.ts`, landed by ms-1-5), which scans `src/components` among its content roots. Initial `npm test` run surfaced 6 failing assertions (4 em-dash-carrying files + 1 banned-term hit). Fixed by replacing every U+2014 with an ASCII ` - ` across all five files and rewording Card.astro's "component" → "element". Re-ran `npm test` to confirm 29/29 pass. This is a prose-only fix — no markup, class, prop, or slot was touched, so it does not compromise the "re-derive faithfully" instruction, which governs the rendered component surface, not code-comment wording.

The deviation was not pre-approved in the task prompt (the prompt names only `type-check` and `build` in the Verify section, not `test`), but the voice gate is a repo-inherited, always-on regression net (ms-1-5, weight-5 `test-failures-never-out-of-scope`) and a task that lands new files under `src/components` without checking it would silently reintroduce banned prose into the tree, defeating the gate's purpose.

### Validations

- **marketing-type-check** (`cd marketing-site && npm run type-check`): PASS
  - Result (17 files): 0 errors, 0 warnings, 0 hints
- **marketing-build** (`cd marketing-site && npm run build`): PASS
  - 1 page built in 263ms, static output to `dist/`
- **marketing-test** (not in prompt's prescribed validations, but run in-scope per deviation): PASS
  - Test Files 2 passed (2) / Tests 29 passed (29)
- **Icon sprite completeness**: PASS
  - File exists at 4.2K; 12 symbols present matching all manifest entries by name

### Lessons Applied

**`schema-generation-invariant`** (weight 3) — The icon sprite is a script-emitted artefact (`marketing-site/scripts/build-icons.mjs` → `public/icons/sprite.svg` + `src/generated/icon-version.js`), never hand-assembled. `sprite.svg` was produced by running `npm run build:icons`, not by authoring SVG `<symbol>` markup directly. The script's re-rooting ensures paths resolve inside `marketing-site/` and regeneration is repeatable on any checkout.

**`test-failures-never-out-of-scope`** (weight 5) — The voice-gate failures surfaced by `npm test` (em-dash and banned-term collisions) were fixed in scope rather than deferred or waved through as "not caused by this task's code" (even though technically the task landed files that triggered an inherited gate, not authored violations). The gate is load-bearing; silently reintroducing violations would leave the tree broken for downstream phases.

**`verify-framework-specifics-against-installed-source`** (weight 3) — Verified `@tabler/icons` and `svgstore`'s exact published versions via `npm view <pkg> version` (`3.48.0` / `3.0.1` respectively) rather than guessing or copying the root's pin blind, and confirmed the `@tabler/icons` package's `icons/outline/*.svg` directory structure exists at the resolved version before wiring the build script against it. The versions differ slightly from the repo root (root pins `@tabler/icons@3.46.0` exact; marketing-site uses `^3.48.0`), which is acceptable because marketing-site is an isolated sub-package with its own `node_modules`.

**`handoff-runtime-read`** (weight 5) — Read the live Phase-1 files (`BaseLayout.astro`, `global.css`, `urls.ts`, `package.json`) named in the prompt's "Predecessor Output" section directly rather than trusting the prompt's paraphrase, treating the live tree as authoritative over any secondary summary.

### Next action

ms-2-2 is unblocked (Lift the shared simple sections + site-wide vertical rhythm).

### Assumption Validation Log Audit

The Assumption Validation Log in `spec.md` carries six rows (A1–A6). This task does not directly exercise any of the current medium-confidence assumptions:

- **A1** (Pre-built Sage) — not in scope; activation testing deferred to Phase 6
- **A2** (Astro Fonts API) — confirmed in Phase 1 (ms-1-3); no new evidence surfaces here
- **A3** (Banned-word gate over-trigger) — partially confirmed in Phase 1; the deviation (em-dash/banned-term prose fixes) validates the gate's non-vacuousness but does not advance the "over-trigger on legitimate content" assessment (Phase 3+ deferred)
- **A4** (Token internalization) — confirmed in Phase 1 (ms-1-2); no new evidence
- **A5** (Cookieless PostHog) — follow-up spec; not in scope
- **A6** (Kit non-functional) — confirmed at authoring; accepted

**Disposition**: No rows close for ms-2-1. Record explicitly: "ms-2-1 (Lift the 5 elements + wire the icon sprite) — no medium-confidence assumption validated or invalidated; proceeding to Phase 2 element-hardening tasks."
