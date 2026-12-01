// marketing-site — starter-kit ZIP packaging build script.
//
// Packages the two starter-kit themes (site/web/app/themes/starterkit [Sage/
// Blade] and site/web/app/themes/starterkit-classic [plain PHP]) into ONE lean
// downloadable ZIP at public/downloads/starterkit-kit.zip, emitted every
// `npm run build` (astro.config.mjs hooks this in via `astro:build:start`) and
// available standalone via `npm run build:kit`. See the task prompt
// (.context/praxis/specs/marketing-site/tasks/ms-6-1) and
// .context/praxis/research/marketing-site-research.md §5 for the full
// packaging contract this script implements.
//
// Per schema-generation-invariant: the ZIP is a GENERATED artefact. It is
// never hand-assembled or hand-edited — only this script produces it. It IS
// committed in the standalone marketing-site repo (see marketing-site/.gitignore),
// because a standalone checkout cannot reach the monorepo themes to regenerate
// it. Maintenance: when the themes or kit/README.md change, run
// `npm run build:kit` inside the monorepo working tree, then commit the
// regenerated ZIP in the marketing-site repo.
//
// Freshness proof by content (phase-4-review Section 3 Rec 8): to check the
// committed ZIP without overwriting it, build to a scratch directory and compare
// shas: `KIT_ZIP_OUT_DIR=<absolute scratch dir> npm run build:kit`, then
// `sha256sum <scratch dir>/starterkit-kit.zip public/downloads/starterkit-kit.zip`.
// KIT_ZIP_OUT_DIR (unset by default) moves only the output; the inputs are always
// the monorepo theme trees and kit/README.md. Never prove freshness by
// overwriting the committed ZIP and restoring it: a rewrite also resets the mtime
// guard (isZipFresh) and proves nothing.
//
// Dirty-tree self-check: after writing the ZIP, buildKitZip() runs
// `git status --porcelain -- site/web/app/themes/` and throws (exit 1) if the
// theme trees are not clean. While a task's theme edits are uncommitted this
// exit 1 is expected: the ZIP has already been written, and the error lists the
// edited paths, which must be exactly the task's own theme edits. On the
// committed tree it must exit 0.
//
// Byte determinism: because the ZIP is committed, the same inputs must always
// produce the same bytes, or a content-identical regeneration (e.g. after a
// branch switch touches theme mtimes) would dirty the marketing-site repo with
// a spurious binary change. `zipStagingDir` therefore stamps every staged entry
// with a fixed timestamp and normalised permissions, passes an explicitly
// sorted entry list, drops extra attributes (`zip -X`), and pins TZ=UTC for the
// zip subprocess (DOS timestamps are stored in local time).
//
// Subprocess discipline (non-negotiable, subprocess-injection-via-args-array):
//   1. execFile only — never exec, never execSync, never spawn({shell:true}).
//   2. Args are always an explicit array — every path (theme dir, zip path,
//      throwaway tmp dir) is a positional array element, never concatenated
//      into a command string. The OS passes array elements verbatim with no
//      shell interpretation, so there is no quoting/injection surface.
//   3. No shell — `shell: true` never appears anywhere in this file.
//   4. maxBuffer bumped to 32 MB on every subprocess call (`git ls-files` in
//      particular can emit a long file list; npm/vite builds can be chatty).
// Applied uniformly to every subprocess call site in this file (git, npm,
// zip) — never partially. No zip npm library is a project dependency today,
// so the archive step shells out to the system `zip` binary via the same
// execFile discipline rather than adding a new dependency. See
// `zipStagingDir`.

import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  statSync,
  readdirSync,
  copyFileSync,
  cpSync,
  symlinkSync,
  utimesSync,
  chmodSync,
} from 'node:fs'
import { dirname, join, resolve, relative } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import os from 'node:os'

const execFileAsync = promisify(execFile)

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const MARKETING_ROOT = resolve(SCRIPT_DIR, '..')
// REPO_ROOT: one level up from marketing-site/. Standalone-extraction note:
// once marketing-site is extracted to its own repo (Phase 8), this resolves
// to a directory that does NOT contain site/web/app/themes/ — that is
// exactly the condition isThemeSourceReachable() below detects and guards.
const REPO_ROOT = resolve(MARKETING_ROOT, '..')
const THEMES_DIR = join(REPO_ROOT, 'site/web/app/themes')
const SAGE_THEME_DIR = join(THEMES_DIR, 'starterkit')
const CLASSIC_THEME_DIR = join(THEMES_DIR, 'starterkit-classic')

// README pin: marketing-site/kit/README.md is the authored kit README
// (ms-6-2), copied verbatim to the ZIP ROOT as README.md. Edit the kit README
// there, never inside the ZIP: regenerating the kit via this script
// re-injects whatever is at this path.
const README_SRC = join(MARKETING_ROOT, 'kit/README.md')

// KIT_ZIP_OUT_DIR overrides the output directory (see the freshness note in the
// header); unset, the ZIP goes to public/downloads/ as committed.
const OUT_DIR = process.env.KIT_ZIP_OUT_DIR
  ? resolve(process.env.KIT_ZIP_OUT_DIR)
  : join(MARKETING_ROOT, 'public/downloads')
const OUT_ZIP = join(OUT_DIR, 'starterkit-kit.zip')

// Hard-exclude set (belt-and-suspenders on top of git ls-files, which
// already omits node_modules/vendor/.env/public-build via .gitignore). This
// catches a file that was force-added despite being gitignored. Keep
// composer.lock / package-lock.json — those are real reproducibility
// artefacts, not dependency trees.
const HARD_EXCLUDE_DIR_NAMES = new Set(['node_modules', 'vendor', '.git'])
const HARD_EXCLUDE_FILE_PATTERNS = [
  /(^|\/)\.env$/,
  /(^|\/)[\w.-]*-debug\.log$/,
  /(^|\/)npm-debug\.log.*$/,
]

function isHardExcluded(relPath) {
  const parts = relPath.split('/')
  if (parts.some((p) => HARD_EXCLUDE_DIR_NAMES.has(p))) return true
  return HARD_EXCLUDE_FILE_PATTERNS.some((re) => re.test(relPath))
}

/** Standalone-extraction guard: is the monorepo theme source reachable? */
export function isThemeSourceReachable() {
  return existsSync(SAGE_THEME_DIR) && existsSync(CLASSIC_THEME_DIR)
}

/**
 * The honest include-set for a theme: `git ls-files` already omits
 * node_modules/vendor/.env/public-build (gitignored), so this is the
 * tracked-file baseline before the defensive hard-exclude pass.
 *
 * Subprocess discipline applied here (see file header): execFile, args as an
 * array (`-C`, repo root, and the theme's repo-relative path are each
 * separate array elements — never concatenated into one string), no shell,
 * maxBuffer bumped to 32 MB.
 */
async function gitLsFiles(absThemeDir) {
  const repoRelThemePath = relative(REPO_ROOT, absThemeDir)
  const { stdout } = await execFileAsync(
    'git',
    ['-C', REPO_ROOT, 'ls-files', '--', repoRelThemePath],
    { maxBuffer: 32 * 1024 * 1024 },
  )
  return stdout
    .split('\n')
    .filter(Boolean)
    .map((repoRelFile) => join(REPO_ROOT, repoRelFile))
}

/** Tracked files for a theme, split into kept vs. defensively-excluded. */
async function buildThemeFileList(themeDir) {
  const tracked = await gitLsFiles(themeDir)
  const kept = []
  const excluded = []
  for (const abs of tracked) {
    const rel = relative(themeDir, abs)
    if (isHardExcluded(rel)) {
      excluded.push(rel)
    } else {
      kept.push({ abs, rel })
    }
  }
  return { kept, excluded, trackedCount: tracked.length }
}

function copyKeptFiles(kept, destThemeDir) {
  for (const { abs, rel } of kept) {
    const dest = join(destThemeDir, rel)
    mkdirSync(dirname(dest), { recursive: true })
    copyFileSync(abs, dest)
  }
}

function countFilesRecursive(dir) {
  if (!existsSync(dir)) return 0
  let count = 0
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) count += countFilesRecursive(full)
    else count += 1
  }
  return count
}

function newestMtimeMs(paths) {
  let newest = 0
  for (const p of paths) {
    try {
      const mtime = statSync(p).mtimeMs
      if (mtime > newest) newest = mtime
    } catch {
      // File vanished between listing and stat — ignore, not load-bearing
      // for a freshness comparison.
    }
  }
  return newest
}

/**
 * Freshness guard (sanctioned deviation — see handoff "Deviations"): skip
 * regeneration when the emitted ZIP is newer than every tracked theme source
 * file and the authored kit README (kit/README.md). The Sage pre-build (install + vite in a
 * throwaway copy) is heavy and would otherwise run on every
 * `marketing-build`. This is mtime-based, not content-hash-based — a touched
 * but content-identical file still triggers a rebuild, which is the
 * conservative direction to err in for a packaging script. Such a rebuild is
 * harmless to the committed ZIP: `zipStagingDir` is byte-deterministic, so the
 * regenerated archive is byte-identical and `git status` stays clean.
 */
async function isZipFresh() {
  if (!existsSync(OUT_ZIP)) return false
  const zipMtime = statSync(OUT_ZIP).mtimeMs
  const sageFiles = await gitLsFiles(SAGE_THEME_DIR)
  const classicFiles = await gitLsFiles(CLASSIC_THEME_DIR)
  const newestInput = newestMtimeMs([...sageFiles, ...classicFiles, README_SRC])
  return zipMtime > newestInput
}

/**
 * Sage pre-build, honouring fixture-isolation-for-round-trip-tests: the
 * build NEVER runs against the committed theme tree. A throwaway copy is
 * populated with exactly the tracked+kept file set (the same set that lands
 * in the ZIP), node_modules is attached via symlink from the committed
 * theme's own node_modules (install is heavy; see task prompt §Deliverable
 * 1) rather than re-installed, and `npm run build` (vite) runs inside the
 * copy. Only the resulting public/build/ is read back out — the throwaway
 * tree itself is deleted by the caller once that's done.
 */
async function buildSagePublicBuild(sageKept) {
  const tmpBase = mkdtempSync(join(os.tmpdir(), 'sek-kit-sage-'))
  try {
    copyKeptFiles(sageKept, tmpBase)

    const nodeModulesSrc = join(SAGE_THEME_DIR, 'node_modules')
    if (existsSync(nodeModulesSrc)) {
      // Symlink rather than copy: avoids duplicating a large dependency
      // tree on every build. Writes vite may make into node_modules/.vite
      // cache land in the COMMITTED theme's node_modules, which is fine —
      // node_modules is gitignored and never shows up in `git status`
      // against the tracked tree, so this does not violate fixture
      // isolation for the committed (tracked) files.
      symlinkSync(nodeModulesSrc, join(tmpBase, 'node_modules'), 'dir')
    } else {
      // Fallback: no pre-existing node_modules to borrow — install fresh in
      // the throwaway copy. execFile, args array, no shell (see file
      // header); maxBuffer bumped for a potentially chatty npm ci.
      await execFileAsync('npm', ['--prefix', tmpBase, 'ci'], {
        maxBuffer: 32 * 1024 * 1024,
      })
    }

    await execFileAsync('npm', ['--prefix', tmpBase, 'run', 'build'], {
      maxBuffer: 32 * 1024 * 1024,
    })

    const builtPublicBuild = join(tmpBase, 'public', 'build')
    if (!existsSync(builtPublicBuild)) {
      throw new Error(
        `[build-kit-zip] Sage pre-build did not produce public/build/ at ${builtPublicBuild}`,
      )
    }
    return { tmpBase, builtPublicBuild }
  } catch (err) {
    rmSync(tmpBase, { recursive: true, force: true })
    throw err
  }
}

// Fixed timestamp stamped on every staged entry so the archive bytes do not
// depend on when the build ran. Any fixed instant at or after 1980 (the DOS
// epoch) with an even second works; the value itself is arbitrary.
const ZIP_ENTRY_TIME = new Date('2026-01-01T00:00:00Z')

/**
 * Every path under `dir`, relative to it, directories included, in byte-wise
 * sorted order (not locale order, so the result is environment-independent).
 * Directory paths carry no trailing slash.
 */
function listEntriesSorted(dir) {
  const out = []
  const walk = (absDir, relDir) => {
    for (const entry of readdirSync(absDir, { withFileTypes: true })) {
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name
      out.push({ rel, isDir: entry.isDirectory() })
      if (entry.isDirectory()) walk(join(absDir, entry.name), rel)
    }
  }
  walk(dir, '')
  return out.sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0))
}

/**
 * Normalises every staged entry's metadata so the archive is a pure function
 * of file contents: a fixed mtime/atime, directories 0755, files 0755 if any
 * execute bit is set and 0644 otherwise (independent of the builder's umask).
 */
function normaliseStagingMetadata(stagingDir, entries) {
  for (const { rel, isDir } of entries) {
    const abs = join(stagingDir, rel)
    if (isDir) {
      chmodSync(abs, 0o755)
    } else {
      chmodSync(abs, statSync(abs).mode & 0o111 ? 0o755 : 0o644)
    }
    // Setting a child's times does not change its parent directory's mtime,
    // so a single pass in any order leaves every entry at ZIP_ENTRY_TIME.
    utimesSync(abs, ZIP_ENTRY_TIME, ZIP_ENTRY_TIME)
  }
}

/**
 * Assembles the staging tree and zips it, byte-deterministically. No zip npm
 * dependency exists in this project yet, so this shells out to the system
 * `zip` binary — execFile, args array (every staging-dir entry is a separate
 * array element, the output path is a separate array element, nothing is
 * concatenated into a command string), no shell, cwd pinned to the staging
 * dir so the archive's internal paths are relative (starterkit/...,
 * starterkit-classic/..., README.md) rather than absolute host paths.
 *
 * Determinism: entries are passed as an explicit byte-sorted list (no `-r`,
 * whose traversal follows filesystem readdir order), every entry carries the
 * fixed ZIP_ENTRY_TIME and normalised permissions, `-X` drops the extra
 * attribute fields (uid/gid and the extended UTC timestamps), and TZ=UTC pins
 * the local-time DOS timestamp zip writes.
 */
async function zipStagingDir(stagingDir, outZip) {
  mkdirSync(dirname(outZip), { recursive: true })
  rmSync(outZip, { force: true })
  const entries = listEntriesSorted(stagingDir)
  normaliseStagingMetadata(stagingDir, entries)
  await execFileAsync('zip', ['-X', '-q', outZip, ...entries.map((e) => e.rel)], {
    cwd: stagingDir,
    env: { ...process.env, TZ: 'UTC' },
    maxBuffer: 32 * 1024 * 1024,
  })
}

/**
 * Main entry point. Exported so astro.config.mjs's `astro:build:start` hook
 * can call it directly (no re-invocation of this file as a subprocess).
 *
 * @param {{force?: boolean}} opts - `force: true` bypasses the freshness
 *   guard (used by the standalone `npm run build:kit` CLI entry point so an
 *   explicit on-demand regeneration always rebuilds).
 */
export async function buildKitZip({ force = false } = {}) {
  if (!isThemeSourceReachable()) {
    console.log(
      `[build-kit-zip] theme source not reachable at ${THEMES_DIR} — skipping regeneration ` +
        '(standalone-extraction guard). Any previously-emitted ZIP under public/downloads/ ' +
        'remains in place and is still copied into dist/ by the static-asset copy.',
    )
    return { skipped: true, reason: 'theme-source-unreachable' }
  }

  mkdirSync(OUT_DIR, { recursive: true })

  if (!force && (await isZipFresh())) {
    console.log(
      `[build-kit-zip] ZIP is fresh (newer than every tracked theme source + README) — ` +
        `skipping regeneration. ${OUT_ZIP}`,
    )
    return { skipped: true, reason: 'fresh' }
  }

  const sage = await buildThemeFileList(SAGE_THEME_DIR)
  const classic = await buildThemeFileList(CLASSIC_THEME_DIR)

  const stagingDir = mkdtempSync(join(os.tmpdir(), 'sek-kit-staging-'))
  let sageBuild
  // Captured BEFORE the throwaway dirs are cleaned up in `finally` below —
  // counting after cleanup would always read 0 (the directory is gone).
  let sagePublicBuildCount = 0
  try {
    const sageStagingDir = join(stagingDir, 'starterkit')
    const classicStagingDir = join(stagingDir, 'starterkit-classic')

    copyKeptFiles(sage.kept, sageStagingDir)
    copyKeptFiles(classic.kept, classicStagingDir)

    // Sage pre-build: public/build/ is gitignored and not in `sage.kept`, so
    // this is an explicit add on top of the tracked set.
    sageBuild = await buildSagePublicBuild(sage.kept)
    sagePublicBuildCount = countFilesRecursive(sageBuild.builtPublicBuild)
    cpSync(sageBuild.builtPublicBuild, join(sageStagingDir, 'public', 'build'), {
      recursive: true,
    })

    copyFileSync(README_SRC, join(stagingDir, 'README.md'))

    await zipStagingDir(stagingDir, OUT_ZIP)
  } finally {
    rmSync(stagingDir, { recursive: true, force: true })
    if (sageBuild) rmSync(sageBuild.tmpBase, { recursive: true, force: true })
  }

  // fixture-isolation-for-round-trip-tests backstop: the committed theme
  // trees must be byte-clean after this script runs. This is a self-check,
  // not a substitute for the design discipline above (the throwaway-copy
  // build is the actual isolation mechanism) — but a dirty tree here means
  // something upstream regressed, so fail loudly rather than silently ship.
  const { stdout: gitStatus } = await execFileAsync(
    'git',
    ['-C', REPO_ROOT, 'status', '--porcelain', '--', 'site/web/app/themes/'],
    { maxBuffer: 32 * 1024 * 1024 },
  )
  if (gitStatus.trim() !== '') {
    throw new Error(
      `[build-kit-zip] committed theme trees are NOT byte-clean after packaging:\n${gitStatus}`,
    )
  }

  const sageFinalCount = sage.kept.length + sagePublicBuildCount
  const classicFinalCount = classic.kept.length
  const totalBytes = statSync(OUT_ZIP).size

  console.log(
    `[build-kit-zip] emitted ${OUT_ZIP}\n` +
      `  starterkit (Sage):    ${sage.trackedCount} tracked, ${sage.excluded.length} hard-excluded, ` +
      `+${sagePublicBuildCount} pre-built public/build/ → ${sageFinalCount} files\n` +
      `  starterkit-classic:   ${classic.trackedCount} tracked, ${classic.excluded.length} hard-excluded ` +
      `→ ${classicFinalCount} files\n` +
      `  total size:           ${(totalBytes / 1024).toFixed(1)} KB\n` +
      '  committed theme trees confirmed byte-clean (git status --porcelain empty)',
  )

  return {
    skipped: false,
    outZip: OUT_ZIP,
    sage: { trackedCount: sage.trackedCount, excludedCount: sage.excluded.length, finalCount: sageFinalCount },
    classic: { trackedCount: classic.trackedCount, excludedCount: classic.excluded.length, finalCount: classicFinalCount },
    totalBytes,
  }
}

// Entry-point detection: compare this module's URL against argv[1] converted to
// a file URL via node:url's pathToFileURL — the portable form. A hand-built
// `file://${process.argv[1]}` template is fragile (it breaks on paths with
// spaces/special characters, symlinked invocations, and Windows paths);
// pathToFileURL performs the correct path→URL encoding on every platform.
const isMainModule = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href
if (isMainModule) {
  buildKitZip({ force: true }).catch((err) => {
    console.error('[build-kit-zip] FAILED:', err)
    process.exitCode = 1
  })
}
