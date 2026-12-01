// marketing-site — OG (Open Graph) share-image build.
//
// One-shot rasterizer (ms-7-2): reads the hand-authored per-page SVGs under
// scripts/og-source/*.svg and rasterizes each to a 1200x630 PNG committed at
// public/og/<name>.png. This is NOT wired into `astro build` — the plan
// explicitly rejects a build-time OG generator (satori/og-canvas) as a
// fragile wasm/native CI dependency for a handful of static images. The
// PNGs are static committed artefacts; this script is run by hand (`npm run
// build:og`) whenever an og-source/*.svg changes, the same "run once, commit
// the output" shape as scripts/build-icons.mjs for the icon sprite.
//
// Per schema-generation-invariant: public/og/*.png are GENERATED artefacts —
// never hand-edited. Only this script (re-run after editing the source SVG)
// regenerates them, so the SVG stays the single source of truth per image.
//
// SELF-CONTAINED FONTS (ms-7-review L1 hardening): the source SVGs reference
// font-family="Bitter"/"Manrope" (the same two self-hosted brand faces
// BaseLayout.astro wires via the Astro Fonts API) by family name only. SVG
// text rendering has no equivalent of the Fonts API's self-hosting, so
// sharp's underlying rasterizer (libvips → librsvg → Pango/fontconfig)
// resolves those family names through fontconfig. Previously that meant the
// output depended on whatever fonts happened to be installed on the host,
// and a re-run in a font-less environment silently substituted a generic
// serif/sans-serif and produced an off-brand PNG. To make the rasterizer
// reproducible anywhere, this script now bundles the two variable OFL faces
// at scripts/og-source/fonts/*.ttf and points fontconfig at ONLY that
// directory (via a generated fonts.conf + FONTCONFIG_FILE/FONTCONFIG_PATH),
// so "Bitter"/"Manrope" always resolve to the committed brand faces and the
// host's installed fonts are irrelevant. The env vars must be set before
// sharp (and its libvips/fontconfig) initialise, so sharp is imported
// dynamically below AFTER configureFonts() runs.
import { readdirSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SRC_DIR = join(ROOT, 'scripts/og-source')
const FONT_DIR = join(SRC_DIR, 'fonts')
const OUT_DIR = join(ROOT, 'public/og')

const WIDTH = 1200
const HEIGHT = 630

// Point fontconfig at only the bundled brand faces so SVG font-family names
// resolve identically regardless of the host's installed fonts. Returns
// after setting the FONTCONFIG_* env vars; call this BEFORE importing sharp.
function configureFonts() {
  const cacheDir = join(tmpdir(), 'sek-og-fontconfig-cache')
  mkdirSync(cacheDir, { recursive: true })
  const confPath = join(cacheDir, 'fonts.conf')
  // Minimal config: the bundled dir is the ONLY font source. The two
  // generic-family remaps are a safety net so any accidental fallback still
  // lands on a brand face instead of a missing-font box.
  const conf = `<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "urn:fontconfig:fonts.dtd">
<fontconfig>
  <dir>${FONT_DIR}</dir>
  <cachedir>${cacheDir}</cachedir>
  <match target="pattern">
    <test name="family"><string>serif</string></test>
    <edit name="family" mode="prepend" binding="strong"><string>Bitter</string></edit>
  </match>
  <match target="pattern">
    <test name="family"><string>sans-serif</string></test>
    <edit name="family" mode="prepend" binding="strong"><string>Manrope</string></edit>
  </match>
</fontconfig>
`
  writeFileSync(confPath, conf)
  process.env.FONTCONFIG_FILE = confPath
  process.env.FONTCONFIG_PATH = cacheDir
}

configureFonts()

// Dynamic import so FONTCONFIG_* is set before libvips/fontconfig initialise.
const { default: sharp } = await import('sharp')

mkdirSync(OUT_DIR, { recursive: true })

const svgFiles = readdirSync(SRC_DIR).filter((f) => f.endsWith('.svg'))
if (svgFiles.length === 0) {
  throw new Error(`[build-og-images] no .svg sources found in ${SRC_DIR}`)
}

for (const file of svgFiles) {
  const name = basename(file, '.svg')
  const srcPath = join(SRC_DIR, file)
  const outPath = join(OUT_DIR, `${name}.png`)

  const image = sharp(srcPath)
  const meta = await image.metadata()
  if (meta.width !== WIDTH || meta.height !== HEIGHT) {
    throw new Error(
      `[build-og-images] ${file} declares ${meta.width}x${meta.height}, expected ${WIDTH}x${HEIGHT}`,
    )
  }

  await image.png().toFile(outPath)
  console.log(`[build-og-images] ${file} → public/og/${name}.png (${WIDTH}x${HEIGHT})`)
}
