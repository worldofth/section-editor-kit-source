// DRIFT-GUARD: this file is mirrored inline in
// .frameworks/frontend/routes/init/SKILL.md (Step 3, File 6 of 7) so a fresh
// adopter's `/frontend init` can lay it down when this repo's copy is absent.
// The two copies have no automated sync — any edit here MUST be mirrored
// there (and vice-versa), or a fresh adoption will scaffold a stale
// playground.
//
// COORDINATION-NOTE (closed: ffr-7-1): [ffr-1-2] this task reworked the scan
// target from the retired plain-Vite `playground/` source tree to the Astro
// build-then-serve `playground/dist/` BUILT output tree (ffr-1-1). The
// init/SKILL.md mirror described the retired model; ffr-7-1 performed the
// lockstep update, so the mirror now describes the build-then-serve model and
// mirrors this file's current body.
//
// COORDINATION-NOTE (closed: ffr-7-1 — accepted unstyled; styled shell
// deferred to Phase 8 if reframed): [ffr-7-1] the generated nav shell
// (playground/dist/index.html, emitted by renderIndexHtml below) is
// deliberately unstyled: Astro compiles playground.css into a per-page,
// content-hashed .../_astro/<entry>.<hash>.css bundle with no stable path a
// raw-HTML-writing generator can link, so the stylesheet link was dropped
// (functional deviation — every variant link still resolves). Human decision
// at ffr-7-1 task creation: ACCEPT the unstyled index as a standing deviation.
// Building a stable minimal styled shell (e.g. a committed static stylesheet
// the generator copies into dist/ and links, outside Astro's hashed pipeline)
// would require editing this generator's logic plus a new committed
// stylesheet plus a test pass, pushing the change out of ffr-7-1's
// markdown-scope; Phase 8 support-routes/library is the alternative owner if
// the styled index is reframed as a browse-surface decision. The ffr-7-1
// init/SKILL.md prose records this acceptance so a future reader sees the
// decision.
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
