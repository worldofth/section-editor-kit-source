// Starterkit theme — SVG icon sprite build. Self-contained to this theme's
// own build root: it reads the theme's icon manifest and writes the theme's
// own sprite, with no dependency on anything outside the theme directory.
//
// Concatenates the curated icon set into ONE external sprite file
// (public/icons/sprite.svg) via `svgstore`, so icons ship as a single
// browser-cacheable asset referenced by
// `<use href="{spriteUrl}?v={mtime}#{name}">` (see app/helpers.php's
// icon() helper — the cache-buster here is the sprite file's mtime, read at
// render time by PHP, rather than a separate generated JS version token).
// Each icon `foo` becomes a `<symbol id="foo">`: the bare manifest name,
// shared by the front-end icon() helper and the editor icon picker (the block
// YAML's `svgPath: public/icons/sprite.svg`, resolved against this theme's URL by
// the plugin).
//
// SOURCE: Tabler Icons outline (`@tabler/icons`, MIT, no attribution
// required), `icons/outline/*.svg` — 24x24, 2px stroke. The set is declared
// in resources/icons/manifest.json as local-name -> Tabler-outline-basename,
// pinned to the curated set the block YAML icon pickers and the demo content
// use (see the manifest for the list). A same-named resources/icons/{local}.svg overrides
// Tabler for a custom icon.
//
// FILL/STROKE: Tabler's outline SVGs declare `fill="none"` +
// `stroke="currentColor"` on the source root, but svgstore's `<symbol>`
// build only copies viewBox/aria-labelledby/role from the source root by
// default — those paint attributes are silently dropped unless re-stamped.
// We stamp them back on each symbol so the outline renders as a stroke (not
// a filled blob) and inherits text colour via currentColor at the use site.
//
// Regenerate with: cd site/web/app/themes/starterkit && npm install && npm run build:icons
// (or: node bin/build-icons.mjs from inside this theme directory).
//
// The sprite artefact (public/icons/sprite.svg) IS committed (this theme's
// .gitignore un-ignores /public/icons/) so the starter-kit ZIP, which packs
// tracked files, ships it. The manifest + this build step remain the source of
// truth; re-run the build after editing the manifest and commit the
// regenerated sprite.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import svgstore from 'svgstore'

const require = createRequire(import.meta.url)
const THEME_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const ICONS_DIR = join(THEME_ROOT, 'resources/icons')
const MANIFEST = join(ICONS_DIR, 'manifest.json')
// @tabler/icons' package.json "exports" only maps "./*" -> "./icons/*" (no
// "./package.json" export), so resolve a known outline glyph instead and
// take its directory — anchoring on "arrow-right", which this manifest
// always carries as its first curated entry.
const TABLER_DIR = dirname(require.resolve('@tabler/icons/outline/arrow-right.svg'))
const OUT_SPRITE = join(THEME_ROOT, 'public/icons/sprite.svg')

const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'))
const entries = Object.entries(manifest)

const store = svgstore()
for (const [local, tablerName] of entries) {
  // A local override wins over Tabler, so custom icons drop into resources/icons/.
  const override = join(ICONS_DIR, `${local}.svg`)
  const src = existsSync(override) ? override : join(TABLER_DIR, `${tablerName}.svg`)
  if (!existsSync(src)) {
    throw new Error(`[starterkit build-icons] icon "${local}" -> "${tablerName}" not found locally or in @tabler/icons outline set (${src})`)
  }
  // Strip the license/comment nodes a source SVG may prepend inside the <svg>.
  const svg = readFileSync(src, 'utf8').replace(/<!--[\s\S]*?-->/g, '').trim()
  store.add(local, svg, {
    symbolAttrs: {
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
  })
}

mkdirSync(dirname(OUT_SPRITE), { recursive: true })
writeFileSync(OUT_SPRITE, store.toString({ inline: false }))

console.log(
  `[starterkit build-icons] ${entries.length} icon(s) from @tabler/icons outline -> public/icons/sprite.svg`,
)
