---
name: init
description: Scaffold `.context/frontend/subjects/{subject}/targets/{target}/` for a build target — the altitude collection folders `pages/`, `sections/`, and `elements/` created empty, `sitemap.md` deliberately left for the `sitemap` route to write — and instantiate an Astro playground page for the target at `playground/src/pages/{target}/placeholder-page/placeholder-variant.astro`, projecting into the shared `PlaceholderCard.astro` slot component and wired to the real token layer. Lays down the shared Astro playground project (astro.config.mjs, PlaceholderCard.astro, unscoped stylesheet, determinism CSS, the built-output nav generator, `.gitignore`, the four `design:*` build-then-serve package.json scripts, and the `astro`/`@tailwindcss/vite` devDependencies) only when absent from the adopting project, never duplicating or overwriting what is already committed. Project-scoped and takes a target id; does not gate on any discovery foundation itself — that gate lives in the subject-scoped conversational routes. Refuses only when the target already has a non-empty `.context/frontend/` tree or a non-empty `playground/src/pages/{target}/` tree.
argument-hint: <target>
user-invocable: true
model: sonnet
effort: max
---

You are bootstrapping `.context/frontend/subjects/{subject}/targets/{target}/` and an Astro playground page under `playground/src/pages/{target}/` for one build target.

## Lifecycle Role

`init` serves the moment a build target — e.g. `website`, `starterkit`, or any other thing worth designing under a subject — is ready to enter the `frontend` framework for the first time. It is the bridge between the Phase 1 skeleton and reference material, the Phase 2 playground infrastructure, and the Phase 4 onward conversational routes (`sitemap`, `wireframe`, `design`, `library`) that read and write into the state this route creates. Run it once per target; a project may hold many targets under the same subject, and `init` is invoked again for each new one.

`init` produces two things for the target: the per-target state directories under `.context/frontend/subjects/{subject}/targets/{target}/` — the altitude collection folders `pages/`, `sections/`, and `elements/`, all created empty — and one Astro placeholder page for the target at `playground/src/pages/{target}/placeholder-page/placeholder-variant.astro`, projecting children into the shared `PlaceholderCard.astro` slot component so the built render surface is immediately reachable through the generated navigation once `design:build` emits `dist/`. It deliberately does **not** write `sitemap.md` — that file is `sitemap.md`'s own route's artefact (see spec Data Models), authored once a real information-architecture session runs; an `init`-authored placeholder sitemap would only be dead content the `sitemap` route has to notice and discard. This mirrors the sibling frameworks' convention that a project-scaffold route does not pre-populate subject-specific content a workshop route owns.

`init` also does not copy the design-artefact templates (`sitemap.md`, `priority-guide.md`, `pin-rationale.md`, `pin-meta.yaml`) anywhere. Every conversational route reads those templates directly from `.frameworks/frontend/templates/` at its own runtime, per `references/context-consumption.md` — they are framework-layer shape references, not per-target seed content, so there is nothing for `init` to seed here.

`init` is a deterministic file-producing route, not a facilitation dialogue. Given a target id and (per the resolution below) a subject id, it runs its pre-flight checks, creates directories, writes or skips scaffold files, regenerates the playground navigation, verifies the result, and reports success. There are no phase gates and no conversational loop beyond the minimum needed to resolve its two identifiers.

## Resolving `{target}` and `{subject}`

`/frontend init {target}` takes exactly one required positional argument, the target id. If it is absent, ask the user to supply the target they want to bootstrap (illustrative examples only — e.g. `website` or `starterkit`) — do not guess or invent one.

`{subject}` is not a positional argument to `init` — the catalogue entry for this route is deliberately subject-agnostic, matching the framework's other project-scoped bootstrap routes. Resolve it in this order, stopping at the first rule that applies:

1. If `.context/frontend/subjects/` already exists and contains exactly one subject directory, use that subject. This is the common case once any prior target has been initialised.
2. If `.context/frontend/subjects/` is absent or empty (the first-ever `init` for this project), look at the sibling frameworks' subject directories — `.context/discovery/subjects/`, `.context/brand/subjects/`, `.context/marketing/subjects/` — for a subject id shared consistently across whichever of those trees exist. If exactly one candidate id is found, use it.
3. If `.context/frontend/subjects/` contains more than one subject directory, or no consistent candidate is found in step 2, ask the user which subject this target belongs to. Do not guess between multiple candidates and do not fabricate a subject id.

Once resolved, `{subject}` is substituted into every scaffold path below exactly like `{target}` — never hardcoded into this route's instructions.

---

## Step 1 — Pre-Flight Idempotence Check

Check two trees for existing content — the per-target state tree and the per-target playground subtree — because `init` writes into both.

Run these checks:

```
List the contents of .context/frontend/subjects/{subject}/targets/{target}/ (if the directory exists).
List the contents of playground/src/pages/{target}/ (if the directory exists).
```

**Decision logic:**

- If **both** are absent, or exist but **contain no entries**: proceed to Step 2.
- If **either** exists and **contains one or more entries**: refuse. Do not write or modify any file. Output the refusal message below, filling in whichever tree(s) were found non-empty and their actual entries.

**Refusal message (populate `<tree>` and `<entries>` with the real finding — repeat the block per non-empty tree found):**

```
{target} already has scaffolded content under {subject}. Found:

  <tree — one or both of:
    .context/frontend/subjects/{subject}/targets/{target}/
    playground/src/pages/{target}/>

    <entries — list each top-level item found under the tree above>

init will not overwrite an existing target. Two safe ways to proceed:

1. To regenerate this target from scratch:
   Delete both trees entirely and re-run init:

     rm -rf .context/frontend/subjects/{subject}/targets/{target}
     rm -rf playground/src/pages/{target}

   Then invoke init again. This produces a clean per-target scaffold
   and a fresh placeholder page in the playground — any sitemap,
   wireframe, or pinned design content that existed for this target
   is gone once deleted.

2. To add only a specific missing piece:
   Write it by hand, using .frameworks/frontend/routes/init/SKILL.md
   as your reference — Step 3's inline files below show the exact
   .astro placeholder page and PlaceholderCard.astro slot content, and
   the directory list in Step 2 names every path this route creates.
   This is the right choice if
   only one of the two trees is missing or partially populated and
   you want to leave the rest of this target's work intact.

No files were written or modified.
```

---

## Step 2 — Create Directories

Create the following directories for `{subject}` and `{target}`. If a directory already exists (because a parent was scaffolded by a prior target's `init` run, or because the shared playground infra is already present in this project), that is fine — proceed:

1. `.context/frontend/` (shared across all subjects and targets in this project)
2. `.context/frontend/subjects/`
3. `.context/frontend/subjects/{subject}/`
4. `.context/frontend/subjects/{subject}/targets/`
5. `.context/frontend/subjects/{subject}/targets/{target}/`
6. `.context/frontend/subjects/{subject}/targets/{target}/pages/` (per-target — the page-altitude collection folder)
7. `.context/frontend/subjects/{subject}/targets/{target}/sections/` (per-target — the section-altitude collection folder)
8. `.context/frontend/subjects/{subject}/targets/{target}/elements/` (per-target — the element-altitude collection folder)
9. `playground/` (SHARED across all targets — created only if this is the first target ever instantiated in this project)
10. `playground/src/` (SHARED — created only if this is the first target ever instantiated)
11. `playground/src/pages/` (SHARED — created only if this is the first target ever instantiated)
12. `playground/src/components/` (SHARED — created only if this is the first target ever instantiated; holds the `PlaceholderCard.astro` slot component written in Step 3)
13. `playground/src/pages/{target}/` (per-target — created every run)
14. `playground/src/pages/{target}/placeholder-page/` (per-target — created every run)

The three altitude collection folders `pages/`, `sections/`, and `elements/` are always created empty. Per `.frameworks/frontend/references/composition-model.md`, altitude is a folder dimension: under a target, `pages/`, `sections/`, and `elements/` sit as siblings, and the per-`{page}`/`{section}`/`{element}` subfolders below them — with their own `wireframes/` and `design/` (pages and sections) or `design/` only (elements) — are created **at runtime by the downstream routes** (`content-hierarchy` creates `pages/{page}/`, `wireframe` creates the `wireframes/` subfolders, `design` creates the `design/{pin-id}/` subfolders), not by `init`. No sentinel or seed file is written into any of the three at scaffold time; an empty collection folder is the correct intermediate state, mirroring the sibling frameworks' convention for a not-yet-worked subject-scoped tree. The same idempotence applies to the shared `playground/src/...` directories: if a directory already exists (a prior target scaffolded it, or the shared Astro infra is already present in this project), proceed.

---

## Step 3 — Write Scaffold Files and Copy Seed Content

Step 3 has three parts. First, write the always-written per-target Astro placeholder page (File 1). Second, lay down the shared Astro playground infrastructure only for whichever pieces are absent from this project (Files 2 through 7, the `package.json` script keys, and the `astro`/`@tailwindcss/vite` devDependencies) — present-then-skip, absent-then-lay-down, so a fresh adopter with none of Phase 1's infra committed can still bootstrap a working playground, while a project that already has it (this one, today) writes nothing extra. Third, build the playground and regenerate its navigation so the new target is immediately reachable.

> **Lockstep note (drift-guard).** Files 2–7 below are inline mirrors of this project's committed Astro playground infrastructure — `playground/src/components/PlaceholderCard.astro`, `playground/astro.config.mjs`, `playground/playground.css`, `playground/determinism.css`, `scripts/generate-playground-nav.mjs`, and `playground/.gitignore`. There is no automated sync between these inline copies and the real committed files. Whenever a future phase edits one of those real files, this SKILL's matching inline copy MUST be updated in the same change, and vice-versa — otherwise a fresh adopter's `/frontend init` lays down a stale copy. Each real file carries a reciprocal `DRIFT-GUARD` header comment pointing back at this SKILL; keep the two in step. (File 1, the per-target `.astro` placeholder, is regenerated every run rather than shared, so it carries no drift-guard.)

> **Residual-risk note (absent-then-lay-down branch).** In this dogfooding project every shared-infra piece (Files 2–7, the `design:*` scripts, and the `astro`/`@tailwindcss/vite` devDependencies) is already committed, so the absent-then-lay-down branch never fires here and is verified only by reading its prose, not by running it. The first `/frontend init` against a genuinely fresh project — one with none of this infra committed — is that branch's first real exercise. Treat that run as first-exercise territory: after it completes, run `npm run design:build` and confirm each laid-down file actually produces a working built playground rather than assuming the branch is already proven.

---

### File 1 of 7 — `playground/src/pages/{target}/placeholder-page/placeholder-variant.astro`

Always written, regardless of whether the shared infra pieces below are present. This is the literal "instantiate a playground for the target" artefact — a minimal Astro page that proves the target's render surface is wired to the real token layer the moment `init` finishes (once `design:build` emits `dist/`), standing in until the `wireframe` and `design` routes replace it with real pages and pinned variants. It imports `playground.css` in its frontmatter fence (which threads the token + determinism chain into the built page) and projects its children into the shared `PlaceholderCard.astro` slot component. The two relative import paths are fixed by the `src/pages/{target}/placeholder-page/` depth — reproduce them exactly. This is a **static-subset** page: plain `class="..."` only, one real `<slot>` (via `PlaceholderCard`), no `className`/`class:list`/`{expr}`/`client:*` — so the built HTML ships zero client JS and the screenshot gate stays deterministic. Substitute `{target}` for the literal `website` in the title, the body comment, and the prose:

```astro
---
// Astro placeholder page for the "{target}" build target — scaffolded by
// /frontend init. A plain <body class="p-8"> that renders raw Tailwind
// utilities and the real --sek-* token layer, resolvable at the stable direct
// route http://localhost:5173/{target}/placeholder-page/placeholder-variant.html
// (built to dist/{target}/placeholder-page/placeholder-variant.html via
// astro.config.mjs `build.format: 'file'`).
//
// Importing playground.css here is what threads the token + determinism chain
// (playground.css → determinism.css + ../src/styles/tokens.generated.css)
// into the built page: Vite compiles it and Astro injects a first-paint
// <link> to the emitted stylesheet. The token layer is CONSUMED, never
// re-implemented.
//
// Static-subset fence: plain `class="..."` only, one real <slot> (via
// PlaceholderCard), no className / class:list / {expr} / client:* — so the
// built HTML ships zero client JS and the screenshot gate stays deterministic.
import '../../../../playground.css'
import PlaceholderCard from '../../../components/PlaceholderCard.astro'
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{target} — placeholder</title>
  </head>
  <body class="p-8">
    <!-- Placeholder scaffolded by /frontend init for the "{target}" build
         target under the Astro build-then-serve playground. Proves the built
         render surface applies raw Tailwind utilities and the real --sek-*
         token layer on a plain body, and that an Astro component <slot>
         projects children. Superseded once the design route pins real variants
         under src/pages/{target}/ — delete this page (and its placeholder-page/
         directory) once at least one real page/variant exists for {target}. -->
    <PlaceholderCard>
      <h1 class="text-2xl font-bold">{target} — placeholder</h1>
      <p class="mt-2">
        This target was scaffolded under the Astro build-then-serve playground.
        Author real pages as <code>src/pages/{target}/&lt;page&gt;/&lt;variant&gt;.astro</code>,
        run <code>npm run design:build</code> to emit the static tree, and
        <code>npm run design:preview</code> to serve it on port 5173.
      </p>
      <button
        type="button"
        class="mt-4 rounded-md bg-primary p-4 text-on-primary"
      >
        Placeholder action
      </button>
    </PlaceholderCard>
  </body>
</html>
```

---

### File 2 of 7 — `playground/src/components/PlaceholderCard.astro` (conditional — write only if absent)

Check for this file's existence first. If `playground/src/components/PlaceholderCard.astro` already exists, skip this file entirely — do not overwrite it, even if its content differs from what is shown below. If it is absent (a fresh adopter with no Phase 1 infra committed yet), write it. The reciprocal `DRIFT-GUARD` sits INSIDE the `---` frontmatter fence as a `//` comment (never an HTML comment — an HTML comment would render into the built output; the frontmatter-fence form is stripped at build):

```astro
---
// DRIFT-GUARD: this file and its source mirror at
// playground/src/components/PlaceholderCard.astro in the framework's own repo
// have no automated sync. Any edit to one MUST be mirrored to the other, or a
// fresh `/frontend init` scaffolds a stale playground. (Step 3, File 2 of 7.)
// This guard sits INSIDE the `---` frontmatter fence (a `//` comment, not an
// HTML comment) so it is stripped from the built output rather than rendered.
//
// PlaceholderCard — the Astro slot primitive. A parent projects arbitrary
// children into this component's real named-less <slot>; the component
// contributes the card chrome. Plain `class="..."` only, one real <slot>,
// zero client JS — the static subset the visual gate depends on. The
// surrounding tokens (bg-surface, text-on-surface) resolve through the
// playground's --sek-* token layer at first paint.
---
<main
  class="max-w-2xl mx-auto rounded-lg border border-gray-200 bg-surface p-6 text-on-surface"
>
  <slot />
</main>
```

---

### File 3 of 7 — `playground/astro.config.mjs` (conditional — write only if absent)

Check for this file's existence first. If `playground/astro.config.mjs` already exists, skip this file entirely — do not overwrite it. If it is absent (a fresh adopter with no Phase 1 infra committed yet), write it:

```js
// @ts-check
//
// DRIFT-GUARD: this file and its source mirror at playground/astro.config.mjs
// in the framework's own repo have no automated sync. Any edit to one MUST be
// mirrored to the other, or a fresh `/frontend init` scaffolds a stale
// playground. (Step 3, File 3 of 7.)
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
```

---

### File 4 of 7 — `playground/playground.css` (conditional — write only if absent)

Check for this file's existence first. If `playground/playground.css` already exists, skip this file entirely. If absent, write it — substituting your project's actual generated-token-CSS path if it differs from the path shown:

```css
/* DRIFT-GUARD: this file and its source mirror at playground/playground.css in
   the framework's own repo have no automated sync. Any edit to one MUST be
   mirrored to the other, or a fresh `/frontend init` scaffolds a stale
   playground. (Step 3, File 4 of 7.) */
@import "tailwindcss";
@import "./determinism.css";
@import "../src/styles/tokens.generated.css";

/* Playground stylesheet — a NEW, unscoped Tailwind entry for the
   playground's plain <body> render surface. Do NOT import the project's
   main application stylesheet here if its own Tailwind utilities/theme
   mapping are nested inside a scoped selector (check before reusing) — a
   plain playground body importing a scoped stylesheet renders raw Tailwind
   classes unstyled. This stylesheet is authored from scratch instead:
   global Tailwind utilities on the plain body + the project's generated
   design-token layer (consumed here, never re-implemented) + a small
   @theme map so brand-coloured utility classes (bg-primary,
   text-on-surface, ...) resolve directly on <body>. */
@theme {
  --color-primary: var(--sek-color-primary);
  --color-on-primary: var(--sek-color-on-primary);
  --color-secondary: var(--sek-color-secondary);
  --color-on-secondary: var(--sek-color-on-secondary);
  --color-surface: var(--sek-color-surface);
  --color-on-surface: var(--sek-color-on-surface);
}

body {
  font-family: var(--sek-font-family-body);
}
```

---

### File 5 of 7 — `playground/determinism.css` (conditional — write only if absent)

Check for this file's existence first. If `playground/determinism.css` already exists, skip this file entirely. If absent, write it:

```css
/* DRIFT-GUARD: this file and its source mirror at playground/determinism.css in
   the framework's own repo have no automated sync. Any edit to one MUST be
   mirrored to the other, or a fresh `/frontend init` scaffolds a stale
   playground. (Step 3, File 5 of 7.) */

/* Capture-determinism config — GATED behind `@media (prefers-reduced-motion:
   reduce)` so it applies ONLY during deterministic capture, never to a human
   roaming the playground. The two consumers are served differently:

   - A HUMAN viewing the playground in their own browser must SEE the real
     motion (entrance animations, hover/focus transitions) to make design
     decisions. A normal browser reports no reduced-motion preference, so the
     @media guard leaves all motion intact for them.
   - The browser-automation CAPTURE flow (screenshots + the design-floor pass)
     explicitly sets a reduced-motion media override before capturing, which
     reliably emulates `prefers-reduced-motion: reduce` in the browser context.
     That activates this rule, zeroing every animation/transition duration+delay
     so successive captures of an unchanged variant are byte-identical.

   Capture discipline (the tool-side half of the contract): before
   screenshotting, set a fixed viewport (e.g. 1280x800) AND the reduced-motion
   media override. That override is now LOAD-BEARING, not defence-in-depth —
   without it a capture would record real, non-deterministic motion.
   scripts/design-motion.mjs is the deliberate inverse: it does NOT set
   reduced-motion for its primary capture (and strips this rule) precisely so it
   can measure the real authored motion.

   Variant content itself (playground/<target>/<page>/<variant>.html) is
   static, hand-authored HTML — no time-varying or random content, so no
   additional seeding is required. */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
```

---

### File 6 of 7 — `scripts/generate-playground-nav.mjs` (conditional — write only if absent)

Check for this file's existence first. If `scripts/generate-playground-nav.mjs` already exists, skip this file entirely. If absent, write it. (The two spec-internal `COORDINATION-NOTE` blocks the real file carries are lifecycle bookkeeping, not adopter-relevant — they are omitted from this mirror; the parity contract is on the functional code and the descriptive header, not those blocks.)

```js
// DRIFT-GUARD: this file and its source mirror at
// scripts/generate-playground-nav.mjs in the framework's own repo have no
// automated sync. Any edit to one MUST be mirrored to the other, or a fresh
// `/frontend init` scaffolds a stale playground. (Step 3, File 6 of 7.)
//
// Generates the playground's target -> ... -> variant navigation shell
// (playground/dist/index.html) by scanning the BUILT `playground/dist/`
// output tree (the Astro build-then-serve model — see
// playground/astro.config.mjs's `outDir: './dist'`), never the `.astro`
// source. This is a GENERATED artefact and, like the rest of the built tree,
// is NEVER committed (playground/.gitignore excludes `dist/` entirely): run
// via `npm run design:nav`, which `npm run design:build` now runs
// automatically as its own final step (see package.json) so `dist/` always
// carries a fresh nav shell after a build re-populates it. Do not hand-edit
// playground/dist/index.html — it is wiped by the next `astro build` (which
// recreates `dist/` from scratch) and overwritten by the next `design:nav`
// run alike.
//
// Altitude nesting: this playground model promotes altitude
// (page/section/element) to a folder dimension, so the scannable tree under
// a target can be deeper than the retired model's fixed target/page/variant
// three levels (e.g. target/page/section/element/variant.html). scanTargets()
// / renderNav() below recurse to whatever depth the built tree actually has
// — there is no hard-coded level count. Every `*.html` file at any depth is a
// "variant"; every directory between the target and that file is a nested
// "group" level. Direct-route convention preserved: every variant's href is
// constructed directly from its directory path
// (`./<segment>/<segment>/.../<variant>.html`) — no fixed depth assumed, no
// scraping required by a consumer (agent-browser or otherwise).
//
// Mirrors the project's existing generator scripts (generate-schema.js,
// generate-tokens.mjs): scan/derive from a source of truth (here, the built
// output tree) and (re)write the generated artefact by regeneration, never
// by hand-editing.
import { existsSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { basename, extname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const projectRoot = resolve(import.meta.dirname, '..')
// The built output directory — matches playground/astro.config.mjs's
// `outDir: './dist'` (resolved relative to the Astro project root,
// `playground/`). The built-output contract:
// a source page at playground/src/pages/<target>/<page>/<variant>.astro
// (build.format: 'file') emits playground/dist/<target>/<page>/<variant>.html.
const DIST_DIR = resolve(projectRoot, 'playground/dist')
const INDEX_PATH = resolve(DIST_DIR, 'index.html')

function isVisibleDir(parentDir, name) {
  if (name.startsWith('.')) return false
  return statSync(join(parentDir, name)).isDirectory()
}

// Recursively scans one directory into a `{ groups, variants }` node.
// `hrefSegments` is the list of path segments from DIST_DIR down to this
// directory, used to construct each variant's direct href. Prunes empty
// branches (a directory with no `*.html` anywhere beneath it — e.g. Astro's
// own `_astro/` compiled-assets directory, which holds only hashed CSS/JS)
// so they never surface as phantom empty targets/groups in the rendered nav;
// this is a structural rule (no *.html found), not a name-based exclusion,
// so it keeps working if Astro's asset directory naming ever changes.
function scanGroup(dirPath, hrefSegments) {
  const names = readdirSync(dirPath).sort()
  const groups = []
  const variants = []
  for (const name of names) {
    if (name.startsWith('.')) continue
    const entryPath = join(dirPath, name)
    if (statSync(entryPath).isDirectory()) {
      const child = scanGroup(entryPath, [...hrefSegments, name])
      if (child.groups.length > 0 || child.variants.length > 0) {
        groups.push({ name, ...child })
      }
    } else if (extname(name) === '.html') {
      variants.push({
        name: basename(name, '.html'),
        href: `./${[...hrefSegments, name].join('/')}`,
      })
    }
  }
  return { groups, variants }
}

// Scans `distDir` (default: the real built playground output) for the
// target -> ... -> variant tree. Every visible top-level directory is a
// "target"; every `*.html` file anywhere beneath it (at any nesting depth)
// is a "variant", with every directory level between the target and the
// variant forming a nested "group" (altitude). Returns `[]` if `distDir`
// doesn't exist yet (no build has run) or contains no target directory with
// any `*.html` beneath it. Accepts an override directory so tests can scan a
// throwaway fixture tree instead of the real built output.
export function scanTargets(distDir = DIST_DIR) {
  if (!existsSync(distDir)) return []
  return readdirSync(distDir)
    .filter((name) => isVisibleDir(distDir, name))
    .sort()
    .map((target) => ({ target, ...scanGroup(join(distDir, target), [target]) }))
    .filter((t) => t.groups.length > 0 || t.variants.length > 0)
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function renderVariantItem(variant) {
  const safeHref = escapeHtml(variant.href)
  return (
    `<li><a class="underline" href="${safeHref}">` +
    `${escapeHtml(variant.name)}</a> ` +
    `<span class="text-sm text-on-surface">(${safeHref})</span></li>`
  )
}

// depth 0 = target heading (h2); each nested altitude group level increments
// by one (h3, h4, ...), capped at h6 — there is no valid HTML heading beyond
// h6, so altitude nesting deeper than 4 levels below the target repeats h6
// for every remaining level rather than emitting an invalid tag.
function headingTag(depth) {
  return `h${Math.min(depth + 2, 6)}`
}

function renderGroupItem(name, node, depth) {
  const tag = headingTag(depth)
  const variantList = node.variants.length
    ? `\n          <ul class="mt-1 list-disc space-y-1 pl-6">\n${node.variants
        .map(renderVariantItem)
        .join('\n')}\n          </ul>`
    : ''
  const groupList = node.groups.length
    ? `\n          <ul class="mt-2 space-y-3 pl-4">\n${node.groups
        .map((group) => renderGroupItem(group.name, group, depth + 1))
        .join('\n')}\n          </ul>`
    : ''
  return (
    `        <li>\n          <${tag} class="font-medium">${escapeHtml(name)}</${tag}>` +
    `${variantList}${groupList}\n        </li>`
  )
}

export function renderNav(targets) {
  if (targets.length === 0) {
    return (
      '<p class="mt-6 text-on-surface">No design targets found under ' +
      '<code>playground/dist/</code>. Author a variant under ' +
      '<code>playground/src/pages/&lt;target&gt;/&lt;page&gt;/&lt;variant&gt;' +
      '.astro</code> (deeper altitude nesting, e.g. ' +
      '<code>&lt;target&gt;/&lt;page&gt;/&lt;section&gt;/&lt;variant&gt;.astro' +
      '</code>, is also scanned), run <code>npm run design:build</code>, and ' +
      're-run <code>npm run design:nav</code>.</p>'
    )
  }

  const targetItems = targets.map((target) => renderGroupItem(target.target, target, 0)).join('\n')

  return `<nav class="mt-6" aria-label="Design targets">\n  <ul class="space-y-6">\n${targetItems}\n  </ul>\n</nav>`
}

function renderIndexHtml(targets) {
  const nav = renderNav(targets)
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>SEK Design Playground</title>
    <style>
      /* Zero the browser-default top/bottom margins on the nav list headings
         (the target/altitude group headings) so the tree reads tightly. Scoped
         to the nav so the page's h1 title keeps its default spacing. */
      nav h2, nav h3, nav h4, nav h5, nav h6 { margin-top: 0; margin-bottom: 0; }
      nav li + li { padding-top: 8px; }
    </style>
  </head>
  <body class="p-8">
    <!--
      GENERATED FILE — do not hand-edit. Regenerated by
      scripts/generate-playground-nav.mjs via \`npm run design:nav\` (also
      runs automatically as the final step of \`npm run design:build\` — see
      package.json), scanning the BUILT
      playground/dist/<target>/<page>/[...altitude/]<variant>.html tree
      (the Astro build-then-serve output; NOT the .astro source).

      Deviation: no stylesheet is linked
      here. Unlike the retired plain-Vite model, there is no unprocessed
      playground.css file copied into dist/ to link — Astro compiles it into
      a per-page, content-hashed .../_astro/<entry>.<hash>.css bundle with no
      stable, predictable path this generated shell can target. This page is
      unstyled but fully functional: every link below still resolves to a
      stable, predictable static route.

      Direct-route convention (for agent-browser / deterministic navigation):
      every variant resolves to a stable, predictable static file at
      ./<target>/<page>/[...altitude/]<variant>.html — construct the route
      directly from the names listed below; no scraping of this page
      required.

      Capture determinism: use a fixed viewport (agent-browser:
      \`set viewport 1280 800\`) before screenshotting. Transitions/animations
      are neutralised globally by playground/determinism.css (imported via
      playground.css, compiled into each page's own built stylesheet), so no
      per-variant opt-in is needed. Variant content is static and seeded — no
      time-varying or random content.
    -->
    <h1 class="text-2xl font-bold">SEK Design Playground</h1>
    <p class="mt-2">
      Browse design targets, pages, and variants below. Each link resolves to
      a standalone static HTML file at a stable, predictable path that
      agent-browser can navigate to directly.
    </p>
    ${nav}
  </body>
</html>
`
}

function countVariants(node) {
  return node.variants.length + node.groups.reduce((sum, group) => sum + countVariants(group), 0)
}

function main() {
  if (!existsSync(DIST_DIR)) {
    console.error(
      `generate-playground-nav: ${DIST_DIR} does not exist yet — run ` +
        '`npm run design:build` first (design:nav scans the BUILT output, not ' +
        'the .astro source).',
    )
    process.exitCode = 1
    return
  }
  const targets = scanTargets()
  writeFileSync(INDEX_PATH, renderIndexHtml(targets))
  const variantCount = targets.reduce((sum, target) => sum + countVariants(target), 0)
  console.log(`Generated ${INDEX_PATH} — ${targets.length} target(s), ${variantCount} variant(s).`)
}

const isMainModule = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url
if (isMainModule) {
  main()
}
```

---

### File 7 of 7 — `playground/.gitignore` (conditional — write only if absent)

Check for this file's existence first. If `playground/.gitignore` already exists, skip this file entirely. If absent, write it — it excludes the generated Astro trees (`dist/`, `.astro/`, `node_modules/`) so the built output is never committed:

```gitignore
# DRIFT-GUARD: this file and its source mirror at playground/.gitignore in the
# framework's own repo have no automated sync. Any edit to one MUST be mirrored
# to the other, or a fresh `/frontend init` scaffolds a stale playground.
# (Step 3, File 7 of 7.)

# Astro build-then-serve playground — generated artefacts.
# The visual gate serves the BUILT output; none of these are committed.

# astro build output (served static tree)
dist/

# astro generated types / cache
.astro/

# vite / astro cache dirs
node_modules/
```

---

### `package.json` — `design:*` script keys (conditional edit, not a file write)

Check `package.json`'s `scripts` block for four keys. Add whichever are missing; do not touch any other key, and do not reformat the rest of the file:

- If `"design:nav"` is absent, add: `"design:nav": "node scripts/generate-playground-nav.mjs"`.
- If `"design:build"` is absent, add: `"design:build": "astro build --root playground && npm run design:nav"`.
- If `"design:preview"` is absent, add: `"design:preview": "astro preview --root playground"`.
- If `"design:dev"` is absent, add: `"design:dev": "npm run design:build && npm run design:preview"`.

If all four keys already exist (this project's Phase 1 already added them), make no edit to `package.json` at all.

---

### Dependency install (conditional — skip if `astro` is already a dependency)

The Astro playground needs two devDependencies a plain-Vite project would not carry: `astro` and `@tailwindcss/vite`. Check `package.json`'s `dependencies`/`devDependencies` first. If `astro` is already present (this project pins `astro@6.4.8` and `@tailwindcss/vite@^4.1.18` — the Phase 1 install already ran), make no change. If it is absent (a fresh adopter with no Phase 1 infra committed), install them:

```
npm install -D astro@6.4.8 @tailwindcss/vite
```

The retired `@vitejs/plugin-react` is NOT needed by `astro.config.mjs`. An adopter may take a later Astro major, but should pin whatever they install and confirm the visual gate (`npm run design:build`) still passes on that version rather than floating the range.

---

### Build the playground and regenerate its navigation

After Files 1 through 7 (or their skip-because-present outcomes), the `package.json` check, and the dependency check above are settled, run `npm run design:build`. This runs `astro build --root playground` — which recreates the generated `playground/dist/` tree from the `.astro` source — and then, as its own final step, runs `design:nav`, which scans the freshly built `dist/` tree and (re)writes `playground/dist/index.html` so the new target's placeholder page is immediately listed. Do not wait for the next `design:preview` launch to surface it, and do not hand-edit `playground/dist/index.html` — it is a generated artefact, wiped by the next `astro build` and overwritten by the next `design:nav` run (the "regenerate, never hand-edit" invariant: run the generator, never edit the generated shell). If a project-level task runner other than the `design:build`/`design:nav` script names is in use, invoke it by whatever mechanism that project uses to run a named script; this route does not assume a specific invocation prefix.

Note the generated `dist/index.html` is deliberately **unstyled** — Astro compiles `playground.css` into a per-page, content-hashed `_astro/` bundle with no stable path this raw-HTML shell can link, so the stylesheet link is dropped (an accepted, documented standing deviation; a styled browse shell can own the styling later if the index is reframed as a browse-surface feature). The index is fully functional regardless: every variant link resolves to its stable, predictable static route.

---

### Recursive copy operations

None. Unlike the brand archetype, `init` performs no `cp -r`-style seeding step. The design-artefact templates (`sitemap.md`, `priority-guide.md`, `pin-rationale.md`, `pin-meta.yaml`) that a naive reading of the brand precedent might suggest copying into `.context/frontend/templates/` are deliberately **not** copied anywhere by this route — every conversational route (`sitemap`, `content-hierarchy`, `wireframe`, `design`, `library`) reads them directly from `.frameworks/frontend/templates/` at its own runtime, per `references/context-consumption.md`. Copying them per-target would create N stale forks the moment the framework-layer template is revised; reading in place keeps exactly one source of truth.

---

## Step 4 — Verification and Success Report

After Step 3 completes, verify the scaffold is correct before reporting success. Report any gap before continuing.

### Verification table

| Check | Expected |
|---|---|
| `.context/frontend/subjects/{subject}/targets/{target}/` | Exists. |
| `.../targets/{target}/pages/` | Exists and is empty. |
| `.../targets/{target}/sections/` | Exists and is empty. |
| `.../targets/{target}/elements/` | Exists and is empty. |
| `.../targets/{target}/sitemap.md` | Deliberately absent — not created by `init`; the `sitemap` route writes it. |
| `playground/src/pages/{target}/placeholder-page/placeholder-variant.astro` | Present, imports `../../../../playground.css` and `PlaceholderCard` from `../../../components/PlaceholderCard.astro`, uses `bg-surface`/`text-on-surface`/`bg-primary`/`text-on-primary` utility classes wired to the real token layer, and stays in the static subset (plain `class`, one real `<slot>` via the component, no `className`/`class:list`/`{expr}`/`client:*`). |
| `playground/src/components/PlaceholderCard.astro` | Present — either pre-existing (skipped) or freshly written; note which in the report. |
| `playground/astro.config.mjs` | Present — either pre-existing (skipped) or freshly written; note which. |
| `playground/playground.css` | Present — either pre-existing (skipped) or freshly written; note which. |
| `playground/determinism.css` | Present — either pre-existing (skipped) or freshly written; note which. |
| `scripts/generate-playground-nav.mjs` | Present — either pre-existing (skipped) or freshly written; note which. |
| `playground/.gitignore` | Present — either pre-existing (skipped) or freshly written; note which. |
| `package.json` `scripts.design:nav` / `design:build` / `design:preview` / `design:dev` | All four present — either pre-existing (skipped) or freshly added; note which. |
| `astro` / `@tailwindcss/vite` devDependencies | Present in `package.json` — either pre-existing (skipped) or freshly installed; note which. |
| `playground/dist/index.html` | Regenerated by `design:build` (a generated, gitignored artefact — not committed); lists `{target}` with its `placeholder-page` / `placeholder-variant` entry. Unstyled by accepted deviation, but every variant link resolves. |

### On failure

If any directory is missing, any file is missing or was overwritten when it should have been skipped, or `playground/dist/index.html` does not list the new target after `design:build`: name the failed check, the actual state, and the recovery path (delete the two target trees per Step 1's refusal-message recovery instructions and re-run `init` from a clean state). Do not declare success until all checks pass.

### Success report

When all checks pass, output:

```
{target} scaffolded successfully under subject {subject}.

Created:
  .context/frontend/subjects/{subject}/targets/{target}/pages/     (empty)
  .context/frontend/subjects/{subject}/targets/{target}/sections/  (empty)
  .context/frontend/subjects/{subject}/targets/{target}/elements/  (empty)
  playground/src/pages/{target}/placeholder-page/placeholder-variant.astro

sitemap.md was intentionally NOT created — run /frontend sitemap {target}
to author it.

Shared Astro playground infrastructure (PlaceholderCard.astro,
astro.config.mjs, playground.css, determinism.css, the built-output nav
generator, .gitignore, the four design:* package.json scripts, and the
astro / @tailwindcss/vite devDependencies): <state which were already
present and skipped, and which were freshly written/installed this run>.

playground/dist/index.html regenerated via design:build (a generated,
not-committed artefact) — {target} now appears in the design playground
navigation alongside any other targets already scaffolded.

Next step: run /frontend sitemap {target} to define this target's real
pages and information architecture. Once at least one page exists, run
/frontend content-hierarchy {target} {page} to sort its content, then
/frontend wireframe {target} {page} for its grayscale layout pass, and
/frontend design {target} {page} to fan out and pin real variants —
at which point the placeholder page above should be deleted.
```
