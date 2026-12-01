# Generator Result — ffr-1-1: Install Astro and scaffold the playground in build-then-serve mode

## What was implemented

The `playground/` render surface was migrated from the plain-Vite static-HTML model to an **Astro build-then-serve** project, preserving every guarantee the visual gate depends on and proving the gate survives on the built output before any real route is designed.

The flow is now: author `.astro` under `playground/src/pages/<target>/<page>/<variant>.astro` → `astro build` emits static `.html` into `playground/dist/` → `astro preview` serves that tree on port **5173** → the gate scripts (unchanged in this task) drive the **built** output. The Astro dev server is never served directly: the built `dist/` tree restores the URL→on-disk-`.html` 1:1 map `scripts/design-motion.mjs` depends on, and `astro build`'s output for the plain-`class`/`<slot>` subset ships **zero client JS**, keeping screenshots deterministic.

Three load-bearing decisions:

1. **`build.format: 'file'`** — a page at `src/pages/website/placeholder-page/placeholder-variant.astro` emits `dist/website/placeholder-page/placeholder-variant.html`, preserving the exact direct-`.html` URL the gate scripts hard-code (Astro's default `directory` format would have emitted `.../placeholder-variant/index.html` and broken it).
2. **`server.port: 5173`** pinned in config — both `astro dev` and `astro preview` read it, so the gate scripts' hard-coded `http://localhost:5173` origin needs no edit here (that URL-constant concern is ffr-1-3/ffr-1-4).
3. **`tailwindcss({ optimize: false })` + `vite.build.cssMinify: false`** — REQUIRED (not cosmetic) to keep `determinism.css` a regex-matchable rule in the built stylesheet. See Deviations §3; this was the non-obvious infra decision of the task.

The token layer is **consumed, not re-implemented**: the placeholder page `import`s the existing, untouched `playground/playground.css`, so Vite compiles the identical `@import` chain (`tailwindcss` → `./determinism.css` → `../src/styles/tokens.generated.css`) plus the `@theme` `--sek-*`→utility mapping and Astro injects a first-paint `<link>` to the emitted stylesheet. The rendered placeholder confirms it: the `bg-primary` button resolves to `#486455` (`--sek-color-primary`) and `bg-surface`/`text-on-surface` resolve through the token layer.

The Astro `<slot>` primitive — the load-bearing reason Astro was chosen — is exercised by `PlaceholderCard.astro`: the page projects its `<h1>`/`<p>`/`<button>` children into the component's real `<slot>`. Built HTML has **zero `<script>` tags**.

## Files changed

- `/data/projects/wp-component-editor/package.json` — added `astro: "6.4.8"` (exact pin) to `devDependencies`; replaced the retired `design:dev` (`vite --config playground/vite.config.ts`) with three build-then-serve scripts: `design:build` (`astro build --root playground`), `design:preview` (`astro preview --root playground`), `design:dev` (`design:build && design:preview`). `design:nav` left pointing at the nav script (ffr-1-2 reworks its internals).
- `/data/projects/wp-component-editor/package-lock.json` — dependency tree updated (astro 6.4.8 + transitives; hoisted `vite` bumped 7.3.1 → 7.3.6 to satisfy astro's `vite ^7.3.2`, still within the repo's `^7.2.4`; no nested Vite 8).
- `/data/projects/wp-component-editor/playground/astro.config.mjs` — **NEW.** Astro build-then-serve config (see the three decisions above + the retired config's `**/site/**` ELOOP watch-guard preserved).
- `/data/projects/wp-component-editor/playground/src/components/PlaceholderCard.astro` — **NEW.** The slot-primitive component (plain `class`, one real `<slot>`, zero JS).
- `/data/projects/wp-component-editor/playground/src/pages/website/placeholder-page/placeholder-variant.astro` — **NEW.** The placeholder page; mirrors the retired `placeholder-variant.html`'s plain `<body class="p-8">` shape, imports `playground.css`, projects children through `PlaceholderCard`.
- `/data/projects/wp-component-editor/playground/.gitignore` — **NEW.** Ignores the generated `dist/`, `.astro/`, and `node_modules/` (Vite/Astro cache) so the served build output is never committed.

Deliberately **not** touched (read + driven only, per Boundaries): `playground/playground.css`, `playground/determinism.css`, `scripts/generate-playground-nav.mjs`, `scripts/design-motion.mjs`, `scripts/design-floor.mjs`, and the `.frameworks/frontend/routes/init/SKILL.md` mirrors. The retired `playground/vite.config.ts` and the retired-model `playground/website/placeholder-page/placeholder-variant.html` were left on disk — see Coordination notes.

## Pinned Astro version

**astro 6.4.8** (exact, not caret). Rationale in Deviations §1: `latest` is `7.2.2`, which depends on `vite ^8.0.13` and would force a Vite-7/Vite-8 split in a repo that pins Vite 7 for its plugin build; `6.4.8` depends on `vite ^7.3.2` and shares the single hoisted `vite@7.3.6` cleanly (no nested Vite under `node_modules/astro/`). Installed Vite: 7.3.6.

## The concrete built-output path shape (the contract for ffr-1-2 / ffr-1-3 / ffr-1-4)

Successors must work against THIS reality, not the plan's guess:

| Layer | Path / form |
|---|---|
| Source page | `playground/src/pages/<target>/<page>/<variant>.astro` |
| Source component | `playground/src/components/*.astro` |
| Built page | `playground/dist/<target>/<page>/<variant>.html` (via `build.format: 'file'`) |
| Served URL | `http://localhost:5173/<target>/<page>/<variant>.html` (via `astro preview`) |
| Compiled stylesheet | `playground/dist/_astro/<entry>.<hash>.css` |
| First-paint link in built HTML | `<link rel="stylesheet" href="/_astro/<entry>.<hash>.css">` — **href no longer contains the literal `playground.css`** |
| Concrete placeholder | page `dist/website/placeholder-page/placeholder-variant.html`, css `dist/_astro/placeholder-variant.xvRh_tq6.css` |

## Determinism proof (the browser leg)

Built-then-served, then captured with `agent-browser` at the pinned viewport:

- `agent-browser set viewport 1280 800` before capture (tool-side determinism half).
- Opened `http://localhost:5173/website/placeholder-page/placeholder-variant.html` (the served **built** page) and screenshotted **twice, unchanged**.
- **Screenshot 1:** `/tmp/claude-1000/-data-projects-wp-component-editor/b611b53a-bf4e-435e-8f31-952da3b7ada0/scratchpad/ffr-1-1-capture-1.png`
- **Screenshot 2:** `/tmp/claude-1000/-data-projects-wp-component-editor/b611b53a-bf4e-435e-8f31-952da3b7ada0/scratchpad/ffr-1-1-capture-2.png`
- **md5 (both, equal):** `19daed96b31056bf1a933463ea338439` — byte-identical → determinism holds on the built output.

**Built-artefact freshness signal** (confirms the served page was the freshly-built one, not a stale artefact):
- Built HTML md5 = `f738c9617ad53f782947e82ba9ada586`; the HTTP-served body md5 **matched** it exactly.
- Built CSS `placeholder-variant.xvRh_tq6.css` md5 = `8128345a531277eb7e11aaa4d18d00ee`; the served HTML links that exact hashed name.
- Built at `2026-08-17T14:49:26`.

Static-verification of the two infra invariants against the built CSS:
- `scripts/design-motion.mjs`'s `DETERMINISM_RULE_RE` **matches** the built stylesheet (rule preserved verbatim: `*, *::before, *::after { animation-duration: 0s !important; … }`).
- `--sek-color-primary: #486455` present and `@theme` mapping `--color-primary: var(--sek-color-primary)` present → `--sek-*` tokens resolve at first paint.

## Deviations

1. **Astro 6.4.8 instead of latest (7.2.2).** Latest Astro depends on Vite 8; the repo pins Vite 7 for its own plugin build (`build` = `tsc -b && vite build`). Astro 6.4.8 depends on `vite ^7.3.2`, so it shares the single hoisted Vite 7 — no dual-Vite install, no nested Vite under astro. The better engineering choice for this repo; recorded honestly rather than forcing the plan's implied latest.
2. **`--legacy-peer-deps` used for the install.** The bare `npm install astro@…` exits `ERESOLVE`, but the conflict is **pre-existing and not about Astro**: `@wordpress/e2e-test-utils-playwright@1.45.0` requires peer `@types/node@^20.17.10` while the project has `@types/node@^24.10.1` (resolved 24.19.43). The prompt's prescribed fallback (`--legacy-peer-deps`) applied. (The abandoned astro@7 attempt would additionally have conflicted `vite ^8` vs the repo's `vite ^7` — a second reason to drop to astro@6.)
3. **`tailwindcss({ optimize: false })` + `vite.build.cssMinify: false` — a required infra decision, not in the plan.** The `@tailwindcss/vite` build pass unconditionally runs its lightningcss `optimize()` whenever its `optimize` option is true (the default), *independent of* `cssMinify`. lightningcss downlevels `*, *::before, *::after` → `*, :before, :after` (double-colon → legacy single-colon), which leaves the determinism rule APPLYING (screenshots stay deterministic) but **no longer matching** `DETERMINISM_RULE_RE` (which requires `::before`/`::after`). I verified the retired plain-Vite **dev** server preserved the double-colon form (its `?direct` output matched the regex), so `optimize: false` makes the BUILT output match that proven baseline; `cssMinify: false` additionally blocks Vite's own post-bundle minify from re-collapsing it. Without this, a downstream reviewer would find the motion pass silently broken. Root-caused in `node_modules/@tailwindcss/vite/dist/index.mjs` (the `f && (…j(p.code,{minify:u})…)` build block, where `f` = the plugin's `optimize` flag).
4. **Emergent Astro layout vs the plan's predicted shape (expected).** The plan pictured "the same `playground.css` chain linked at first paint." Astro's asset pipeline emits a hashed `dist/_astro/<entry>.<hash>.css` and links it as `/_astro/…`, so the href no longer contains `playground.css`. The token+determinism *content* is identical and first-paint-linked; only the filename/href shape differs. Recorded per the prompt's instruction to log the emergent layout honestly.
5. **Retired files left on disk (not deleted).** `playground/vite.config.ts` is now inert (no script references it) but is left in place because `tsconfig.node.json` `include` lists it — deleting it would fail `tsc -b`. The retired-model `playground/website/placeholder-page/placeholder-variant.html` is likewise left in place (superseded by the Astro page). Both removals belong with the Phase 7 init-mirror lockstep (see Coordination notes).

## Coordination notes

### COORDINATION-NOTE (open) — `init/SKILL.md` must absorb the now-Astro infra (Phase 7 / ffr-7-1)

The four playground infra files (`vite.config.ts`, `playground.css`, `determinism.css`, `generate-playground-nav.mjs`) and the placeholder variant carry `DRIFT-GUARD` comments stating they are mirrored inline in `.frameworks/frontend/routes/init/SKILL.md` (Step 3, Files 1–5) with no automated sync. This task changed the real playground infra (retired the plain-Vite dev server from the script flow, added `astro.config.mjs` + the `src/` Astro project + `.gitignore`, and rewrote the `design:*` scripts) but **did NOT touch the `init/SKILL.md` mirrors** — that lockstep update is **Phase 7 (ffr-7-1)**, deferred because init-route rework is out of this task's scope. `init/SKILL.md` is the surface that must absorb the now-Astro infra (and, when it does, remove the inert `playground/vite.config.ts` + the retired `placeholder-variant.html` and reconcile `tsconfig.node.json`).

### Built-output contract realities for ffr-1-2 / ffr-1-3 / ffr-1-4

These are the exact points where the built output differs from the retired plain-Vite model. The gate scripts were NOT reworked in this task (Boundaries); these are their to-do list against the shape now on disk:

| # | Owner | Reality on the built output | Action needed |
|---|---|---|---|
| 1 | ffr-1-4 (`design-motion.mjs`) | Built HTML links `/_astro/<name>.<hash>.css`, not `…/playground.css`. `STYLESHEET_LINK_RE` (matches `…playground\.css…`) does **not** match. | Match the single emitted `<link rel="stylesheet">` generically (or the `_astro` href), not the `playground.css` literal. |
| 2 | ffr-1-4 (`design-motion.mjs`) | The preview server serves CSS as `text/css` **directly** (verified). The Vite-dev-only `?direct` transform is gone. | Drop the `?direct` suffix in `prepareMotionCaptureHtml` when fetching the built CSS. |
| 3 | ffr-1-4 (`design-motion.mjs`) | Served URL pathname maps 1:1 onto `playground/dist/<…>.html`, but `urlToLocalPath` joins `PLAYGROUND_DIR` (= `playground/`) + pathname → wrong tree for temp-sibling writes. | Point `PLAYGROUND_DIR` (its served-root constant) at `playground/dist`. `DETERMINISM_RULE_RE` itself is **preserved matchable** — no change there. |
| 4 | ffr-1-2 (`generate-playground-nav.mjs`) | Source is `.astro`; the scannable `<target>/<page>/<variant>.html` tree now lives under `playground/dist/`. The stale committed `playground/index.html` is a retired-model artefact. | Scan `dist/` instead of `playground/`; the `<target>/<page>/<variant>.html` shape is preserved so the scan logic ports. |
| 5 | ffr-7-1 (Phase 7) | Inert `playground/vite.config.ts` + retired `playground/website/placeholder-page/placeholder-variant.html` remain on disk; `tsconfig.node.json` still `include`s the former. | Remove both with the init-mirror lockstep; drop the `tsconfig.node.json` entry. |

## Lessons applied

- **`bundle-rebuild-precondition-for-typescript-regressions` (prescribed, weight 5).** Applied by making the determinism proof **build-then-serve, never source-served**: the surface `agent-browser` screenshotted is the compiled `dist/…/placeholder-variant.html`, not the `.astro` source — a source edit is inert in the browser until `astro build` re-emits `dist/`. I confirmed **freshness on the built artefact** exactly as the plugin-bundle discipline confirms it on `dist/assets/main-*.js`: the served HTTP body md5 (`f738c96…`) was checked equal to the on-disk built HTML md5 before capturing, and the CSS content-hash filename transitioning across my config iterations (`Oulflnn0` → `t3C198mP` → `xvRh_tq6`) is the freshness signal that each config change actually re-entered the browser surface — analogous to the `main-*.js` hash transition. This shaped the whole approach: I never trusted an `.astro` edit until a rebuild + a fresh-hash + a served-body-md5 match confirmed the browser was executing it.
