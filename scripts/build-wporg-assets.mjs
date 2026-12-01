// SEK free plugin: WordPress.org directory artwork build (pds-4-3).
//
// WHAT IT READS: the hand-authored SVG sources listed in SOURCES below
// (wporg-assets/source/icon.svg, wporg-assets/source/banner.svg) and the two
// bundled OFL variable faces in wporg-assets/source/fonts/ (Bitter, Manrope).
//
// WHAT IT WRITES: the four PNGs that go to the plugin's SVN /assets/ directory:
//   wporg-assets/icon-128x128.png, icon-256x256.png   (from source/icon.svg)
//   wporg-assets/banner-772x250.png, banner-1544x500.png (from source/banner.svg)
// The screenshots (wporg-assets/screenshot-N.png) are captured from the live
// free site, not generated, and this script neither writes nor checks them.
//
// GENERATED, NEVER HAND-EDITED (lesson schema-generation-invariant): the PNGs
// are committed SVN assets produced only by this script. To change one, edit
// its source SVG and re-run `npm run build:wporg-assets`. `npm run
// check:wporg-assets` is the drift guard that takes the place a gitignore
// would have for an uncommitted artefact.
//
// WHY THE FONTS ARE BUNDLED: the SVGs name font-family="Bitter"/"Manrope" by
// family only. sharp rasterises SVG through libvips -> librsvg -> Pango ->
// fontconfig, so without help the output depends on the host's installed
// fonts and silently falls back to a generic face. configureFonts() writes a
// fonts.conf whose ONLY font directory is wporg-assets/source/fonts/ (copied
// byte-identical from marketing-site/scripts/og-source/fonts/, the canonical
// copy) and remaps the generic serif/sans-serif families to Bitter/Manrope.
// FONTCONFIG_FILE/FONTCONFIG_PATH must be set before libvips initialises, so
// sharp is imported dynamically after configureFonts() (mirrors
// marketing-site/scripts/build-og-images.mjs; nothing is imported from it).
//
// SOURCE LIST: SOURCES is an explicit table, never a directory glob, so a
// stray SVG (for example an alternative candidate kept beside the sources for
// a maker visual-approval gate) is never built. A listed source that is missing
// throws, naming it.
//
// DIMENSION GATE: every row's source viewBox aspect must equal its output's
// aspect, and every rendered buffer must come out at exactly its listed size.
// All outputs are rendered in memory and checked before ANY file is written;
// after writing, each file's metadata is read back and asserted again.
//
// DETERMINISM: sharp strips metadata by default (withMetadata() is never
// called) and the PNG encoder options are fixed, so the same sources, fonts
// and sharp/libvips build produce byte-identical files on every run. A sharp
// or libvips upgrade can change the bytes; --check then reports the PNGs as
// stale, and the remedy is to re-run the build.
//
// MODES AND EXIT CODES:
//   node scripts/build-wporg-assets.mjs          build: write the four PNGs.
//                                                 0 on success, 1 on any failure.
//   node scripts/build-wporg-assets.mjs --check  render into a mkdtemp dir and
//                                                 byte-compare with the committed
//                                                 PNGs; never writes under
//                                                 wporg-assets/. 0 fresh, 1 stale
//                                                 (each stale file printed), 2 the
//                                                 check could not run (a source or
//                                                 font missing, sharp failed).
// Run: `npm run build:wporg-assets` / `npm run check:wporg-assets`.
//
// SUBPROCESSES: none. This script spawns no child process (no exec, execFile
// or spawn), so the args-array rule (lesson subprocess-injection-via-args-array)
// has no call site here. Any future shell-out must use execFile with an args
// array, no shell.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
export const ASSETS_DIR = join(ROOT, 'wporg-assets')
const FONT_DIR = join(ASSETS_DIR, 'source', 'fonts')
const FONT_FILES = ['Bitter-Variable.ttf', 'Manrope-Variable.ttf']
const TAG = '[build-wporg-assets]'

// The fixed source table. `source` is resolved against wporg-assets/ (an
// absolute path is used as is); `output` is a file name inside the output dir.
export const SOURCES = [
  { source: 'source/icon.svg', output: 'icon-128x128.png', width: 128, height: 128 },
  { source: 'source/icon.svg', output: 'icon-256x256.png', width: 256, height: 256 },
  { source: 'source/banner.svg', output: 'banner-772x250.png', width: 772, height: 250 },
  { source: 'source/banner.svg', output: 'banner-1544x500.png', width: 1544, height: 500 },
]

// Fixed PNG encoder options: part of the byte-reproducibility contract.
const PNG_OPTIONS = { compressionLevel: 9, adaptiveFiltering: false, palette: false }

// Point fontconfig at only the bundled brand faces. Call before importing sharp.
function configureFonts() {
  for (const f of FONT_FILES) {
    const p = join(FONT_DIR, f)
    if (!existsSync(p)) throw new Error(`${TAG} bundled font missing: ${p}`)
  }
  const cacheDir = join(tmpdir(), 'sek-wporg-fontconfig-cache')
  mkdirSync(cacheDir, { recursive: true })
  const confPath = join(cacheDir, 'fonts.conf')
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

let sharpPromise = null
// configureFonts() then a dynamic import, once per process, so FONTCONFIG_*
// is set before libvips/fontconfig initialise.
function loadSharp() {
  if (!sharpPromise) {
    sharpPromise = (async () => {
      configureFonts()
      const { default: sharp } = await import('sharp')
      return sharp
    })()
  }
  return sharpPromise
}

// Read the root <svg> viewBox as [minX, minY, width, height].
function readViewBox(svgText, file) {
  const root = svgText.match(/<svg\b[^>]*>/)
  if (!root) throw new Error(`${TAG} ${file}: no <svg> root element`)
  const vb = root[0].match(/\bviewBox\s*=\s*"([^"]+)"/)
  if (!vb) throw new Error(`${TAG} ${file}: root <svg> has no viewBox`)
  const nums = vb[1].trim().split(/[\s,]+/).map(Number)
  if (nums.length !== 4 || nums.some((n) => !Number.isFinite(n)) || nums[2] <= 0 || nums[3] <= 0) {
    throw new Error(`${TAG} ${file}: unreadable viewBox "${vb[1]}"`)
  }
  return nums
}

/**
 * Render every row of `table` into `outDir`.
 *
 * Validates every row (source present, viewBox aspect equals output aspect),
 * renders every output in memory and asserts its exact size, and only then
 * writes the files; finally reads each written file back and asserts its size.
 * Throws (naming the file) on any failure; when it throws before the write
 * phase, nothing has been written to `outDir`.
 *
 * @param {{source: string, output: string, width: number, height: number}[]} table
 * @param {string} outDir
 * @returns {Promise<string[]>} the written file paths, in table order
 */
export async function renderAssets(table, outDir) {
  // Gate 1: sources present and aspect-compatible (no rendering yet).
  const rows = table.map((row) => {
    const srcPath = resolve(ASSETS_DIR, row.source)
    if (!existsSync(srcPath)) throw new Error(`${TAG} source missing: ${srcPath}`)
    const svg = readFileSync(srcPath)
    const [, , vbW, vbH] = readViewBox(svg.toString('utf8'), srcPath)
    if (Math.abs(vbW * row.height - vbH * row.width) > 1e-9 * vbW * row.height) {
      throw new Error(
        `${TAG} ${srcPath}: viewBox ${vbW}x${vbH} does not match the aspect of ${row.output} (${row.width}x${row.height})`,
      )
    }
    return { ...row, srcPath, svg }
  })

  const sharp = await loadSharp()

  // Gate 2: render each output in memory at the density that yields its size.
  const rendered = []
  for (const row of rows) {
    const meta = await sharp(row.svg).metadata()
    if (!meta.width || !meta.height) throw new Error(`${TAG} ${row.srcPath}: sharp read no intrinsic size`)
    if (Math.abs(meta.width * row.height - meta.height * row.width) > 1e-9 * meta.width * row.height) {
      throw new Error(
        `${TAG} ${row.srcPath}: intrinsic size ${meta.width}x${meta.height} does not match the aspect of ${row.output} (${row.width}x${row.height})`,
      )
    }
    const density = (72 * row.width) / meta.width
    const buf = await sharp(row.svg, { density }).png(PNG_OPTIONS).toBuffer()
    const out = await sharp(buf).metadata()
    if (out.width !== row.width || out.height !== row.height) {
      throw new Error(
        `${TAG} ${row.srcPath}: rendered ${row.output} at ${out.width}x${out.height}, expected ${row.width}x${row.height}`,
      )
    }
    rendered.push({ ...row, buf })
  }

  // Write phase: only reached when every output passed both gates.
  mkdirSync(outDir, { recursive: true })
  const written = []
  for (const row of rendered) {
    const outPath = join(outDir, row.output)
    writeFileSync(outPath, row.buf)
    const back = await sharp(outPath).metadata()
    if (back.width !== row.width || back.height !== row.height) {
      throw new Error(`${TAG} ${outPath}: read back ${back.width}x${back.height}, expected ${row.width}x${row.height}`)
    }
    written.push(outPath)
  }
  return written
}

// --check: render into a temp dir and byte-compare with the committed PNGs.
// Returns the exit code (0 fresh, 1 stale, 2 could not run).
export async function checkAssets(table = SOURCES, committedDir = ASSETS_DIR) {
  const tmp = mkdtempSync(join(tmpdir(), 'sek-wporg-check-'))
  try {
    try {
      await renderAssets(table, tmp)
    } catch (err) {
      console.error(`${TAG} CHECK COULD NOT RUN: ${err instanceof Error ? err.message : String(err)}`)
      return 2
    }
    const stale = []
    for (const row of table) {
      const committed = join(committedDir, row.output)
      if (!existsSync(committed)) {
        stale.push(`${committed} (missing)`)
        continue
      }
      if (!readFileSync(committed).equals(readFileSync(join(tmp, row.output)))) stale.push(committed)
    }
    if (stale.length > 0) {
      for (const s of stale) console.error(`${TAG} STALE: ${s}`)
      console.error(`${TAG} ${stale.length} file(s) differ from a fresh render; run \`npm run build:wporg-assets\`.`)
      return 1
    }
    console.log(`${TAG} fresh: ${table.length} PNG(s) match a fresh render byte for byte.`)
    return 0
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
}

async function main(argv) {
  if (argv.includes('--check')) {
    process.exitCode = await checkAssets()
    return
  }
  try {
    const written = await renderAssets(SOURCES, ASSETS_DIR)
    for (let i = 0; i < written.length; i++) {
      const row = SOURCES[i]
      console.log(`${TAG} ${row.source} -> wporg-assets/${row.output} (${row.width}x${row.height})`)
    }
  } catch (err) {
    console.error(`${TAG} FAILED: ${err instanceof Error ? err.message : String(err)}`)
    process.exitCode = 1
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main(process.argv.slice(2))
}
