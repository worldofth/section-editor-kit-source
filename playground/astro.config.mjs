// @ts-check
//
// DRIFT-GUARD: this file is mirrored inline in
// .frameworks/frontend/routes/init/SKILL.md (Step 3, File 3 of 7) so a fresh
// adopter's `/frontend init` can lay it down when this repo's copy is absent.
// The two copies have no automated sync — any edit here MUST be mirrored there
// (and vice-versa), or a fresh adoption will scaffold a stale playground.
import { defineConfig } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'

// SEK design playground — Astro build-then-serve config. Replaces the
// retired plain-Vite dev server with an `astro build` → static `dist/` →
// `astro preview` flow. The visual gate (scripts/design-floor.mjs +
// scripts/design-motion.mjs) drives the BUILT output, never the .astro source
// — a source edit is inert in the browser until `astro build` re-emits dist/.
//
// Load-bearing decisions the gate depends on:
//   - `build.format: 'file'` keeps the direct-URL contract byte-identical to
//     the retired model: a page authored at
//     src/pages/<target>/<page>/<variant>.astro emits
//     dist/<target>/<page>/<variant>.html, served at
//     http://localhost:5173/<target>/<page>/<variant>.html — a 1:1 URL→file
//     map (default 'directory' format would emit .../<variant>/index.html and
//     break the direct .html URL the gate scripts hard-code).
//   - `server.port: 5173` pins the served port (both `astro dev` and
//     `astro preview` read it) so the gate scripts' hard-coded
//     http://localhost:5173 origin needs no edit here — that URL-constant
//     concern belongs to the gate scripts themselves, not this config.
//   - `@tailwindcss/vite` is the SAME plugin the retired config used, so the
//     token + determinism layer (playground/playground.css →
//     determinism.css + ../src/styles/tokens.generated.css) is consumed, not
//     re-implemented: importing playground.css from a page/component lets
//     Vite compile the identical `--sek-*` token chain and emit it as a
//     first-paint <link> in every built page.
//
// Static-subset fence: author only plain `class="..."`, real `<slot>`, no
// `class:list`, no `{expr}` interpolation, no `client:*` islands — Astro's
// static output for that subset ships zero client JS, keeping the screenshot
// gate deterministic.
export default defineConfig({
  // Project root is this file's directory (playground/); Astro reads
  // src/pages under it. outDir is the served static tree.
  outDir: './dist',
  build: {
    // Emit <target>/<page>/<variant>.html (not <variant>/index.html) so the
    // gate's direct-URL contract is preserved 1:1.
    format: 'file',
  },
  server: {
    // Pin the served port so the gate scripts' hard-coded origin resolves
    // without editing them (that concern belongs to the gate scripts).
    port: 5173,
    host: true,
  },
  // No client-side framework integrations — the playground is static-only.
  integrations: [],
  vite: {
    // `optimize: false` is load-bearing, NOT cosmetic. The @tailwindcss/vite
    // build pass unconditionally runs its lightningcss `optimize()` whenever
    // this option is true (its default) — independent of Vite's cssMinify —
    // and lightningcss downlevels `*, *::before, *::after` → `*, :before,
    // :after` (double-colon → legacy single-colon) based on its browser
    // targets. That collapse leaves the determinism rule APPLYING (screenshots
    // stay deterministic) but no longer matching scripts/design-motion.mjs's
    // DETERMINISM_RULE_RE (`...::before...::after...{...animation-duration:0s
    // !important...}`), which the motion pass regex-strips to escape the
    // determinism envelope. The retired plain-Vite DEV server preserved the
    // double-colon form (verified: the regex matched its `?direct` output), so
    // `optimize: false` makes the BUILT output match that proven baseline —
    // raw, un-downleveled Tailwind CSS with determinism.css verbatim and
    // regex-matchable.
    plugins: [tailwindcss({ optimize: false })],
    build: {
      // Belt-and-suspenders: also disable Vite's own post-bundle CSS minify so
      // no later pass re-collapses the pseudo-elements. Dev-only surface — the
      // unminified size cost is irrelevant.
      cssMinify: false,
    },
    server: {
      watch: {
        // Preserve the retired config's ELOOP guard: the WordPress site tree
        // carries a self-referencing symlink (site/web/wp/wp → site/web/wp).
        ignored: ['**/site/**'],
      },
    },
  },
})
