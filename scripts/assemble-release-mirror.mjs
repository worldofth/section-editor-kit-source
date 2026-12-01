// mirror:free — assemble the public release mirror (gl-7-2).
//
// PURPOSE. Turns the free plugin's release artifact into the exact file set of
// the next commit in the public repo `worldofth/section-editor-kit`. It makes
// the mirror working copy's tree (everything outside `.git/`) equal to
//   (a) every file of `build/github/section-editor-kit/` (the github channel's
//       tree, which `npm run release:free` built and checked; plan decision
//       P4: the public repo mirrors the github build, which carries the
//       `Update URI` header and the updater), plus
//   (b) the GitHub-only files of `release-mirror/.github/`, placed at `.github/`
//       (they never enter the plugin ZIP),
// byte for byte, with the artifact's executable bits. The commit, the signature,
// the tag and the push are NOT done here: they are `operations/release-free.md`
// Blocks J to M, run by the maker.
//
// INTERFACE (fixed by release-free.md Block I and the `[gl-5-2 -> gl-7-2]` note).
//   node scripts/assemble-release-mirror.mjs <mirror-wc>
//   npm run mirror:free -- "<MIRROR_WC>"
// Exactly one positional argument (an absolute path), no flags. The three
// inputs are fixed and resolved from this file's location, never from
// process.cwd(): `build/github/section-editor-kit/`,
// `build/github/section-editor-kit.zip` and `release-mirror/.github/`.
//
// PRECONDITIONS (each a named AssembleMirrorError, checked before anything is
// written; the error's `code` is the name):
//   BAD_ARGUMENTS            not exactly one positional argument, a flag, or a relative path
//   MIRROR_INSIDE_REPO       the working copy's realpath is the monorepo root or under it
//   MIRROR_CONTAINS_REPO     the monorepo root is under the working copy (it would be wiped)
//   MIRROR_OVERLAPS_INPUT    the working copy and the artifact or template overlap
//   MIRROR_MISSING           the working copy does not exist
//   NO_GIT_DIR               the working copy has no `.git` directory (Block H creates it;
//                            this script never runs git init)
//   ARTIFACT_MISSING         section-editor-kit.php or the ZIP is missing
//   ARTIFACT_SYMLINK         a symlink (or other non-regular entry) in the artifact tree
//   ARTIFACT_RESERVED_ENTRY  a top-level `.git` or `.github` in the artifact tree
//   ARTIFACT_BAD_NAME        an entry name containing a newline (it would corrupt the tree hash)
//   TEMPLATE_INVALID         the template is missing, empty, or holds a symlink or `.git`
//   ZIP_TREE_MISMATCH        the ZIP's file names (prefix removed, directories dropped)
//                            differ from the tree's: a file was added to or removed from
//                            the tree after the ZIP was made (names only; contents are
//                            compared by `operations/release-free.md` Block I)
//   VERIFY_FAILED            the re-read result differs from its sources
//
// OPERATION.
//   1. In the working copy, remove every file and directory outside `.git/` that
//      is not wanted (tracked or not), including stale entries under `.github/`.
//      Directories that are not an ancestor of a wanted file go with their
//      contents, so no empty directory is left. `.git/` is never read or touched.
//   2. Copy every artifact file in, byte for byte, then set its mode to exactly
//      0755 (the artifact file is executable) or 0644 (it is not): the result
//      does not depend on the umask.
//   3. Copy the template files in as `.github/<file>` (same copy, same modes).
//   4. Verify by re-reading: the working copy's directories and files outside
//      `.git/` equal the wanted set, and each file's sha256 and executable bit equal
//      its source (re-read from the source, not from memory).
// Re-running on a finished copy removes nothing and yields the same tree hash.
// "Executable" means the owner execute bit (u+x) of the artifact file.
//
// NEVER RUNS GIT. No git command is run in, or against, the working copy: this
// file has no git call at all. The only subprocess is `unzip -Z1` (see below).
//
// OUTPUT (stdout, one line each, greppable):
//   [mirror-free] artifact zip sha256: <hex>   sha256 of build/github/section-editor-kit.zip
//   [mirror-free] files: <n>                   every file outside .git/, .github/ files included
//   [mirror-free] tree: <hex>                  the tree hash, defined below
//   [mirror-free] removed: <n>                 files removed in step 1 (a removed directory
//                                              counts the files inside it)
// TREE HASH. sha256 of the concatenation of the lines
//   `<mode> <sha256-of-content> <relative-path>\n`
// one per file outside `.git/`, `<mode>` being `100755` for an executable file and
// `100644` otherwise, `<relative-path>` posix style from the working copy root,
// the lines sorted bytewise (as UTF-8 bytes, the order of `LC_ALL=C sort`).
// It does not depend on git, on timestamps or on directory modes; it changes if
// any byte, path or executable bit changes.
//
// EXIT CODES. 0 assembled and verified. 1 a precondition or the verification
// failed (the last line on stderr is `[mirror-free] FAILED: <reason>`). 2 the
// script could not run (an unexpected I/O or subprocess error), also ending in a
// `[mirror-free] FAILED:` line, with no stack trace.
//
// SHAPE. `assembleMirror({ artifactDir, zipPath, templateDir, mirrorDir, repoRoot })`
// is the core, exported with `treeHash`, `assertOutsideRepo`, `listZipFiles` and
// `run`; the CLI only resolves the fixed paths. Tests and mutation probes run the
// core against scratch fixtures and never against the real build/.
//
// This script is used by `npm run mirror:free`; scripts/assemble-release-mirror.test.ts
// covers it with `mkdtempSync` fixtures.

import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { createHash } from 'node:crypto'
import {
  chmodSync,
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  unlinkSync,
} from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

// Subprocess discipline (non-negotiable, subprocess-injection-via-args-array):
//   1. execFile only: never exec, never execSync, never spawn({shell:true}).
//   2. Args are always an explicit array: the ZIP path is one array element.
//   3. No shell: the shell option never appears in this file.
//   4. No Sync variants: the one call is the promisified execFileAsync, with
//      maxBuffer set to 32 MB (the same value package-free.mjs exports as
//      MAX_BUFFER; redefined here so this script imports nothing from the packager).
// There is exactly one call site (`unzip -Z1`, in listZipFiles). The system
// `unzip` is the same tool release-free.md Block F uses; no archive npm
// dependency is added.
const execFileAsync = promisify(execFile)
export const MAX_BUFFER = 32 * 1024 * 1024

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
export const REPO_ROOT = resolve(SCRIPT_DIR, '..')
export const PLUGIN_SLUG = 'section-editor-kit'
// The github channel's outputs (package-free.mjs channelOutputs('github'),
// restated here because this script imports nothing from the packager).
export const FIXED_PATHS = Object.freeze({
  artifactDir: join(REPO_ROOT, 'build', 'github', PLUGIN_SLUG),
  zipPath: join(REPO_ROOT, 'build', 'github', `${PLUGIN_SLUG}.zip`),
  templateDir: join(REPO_ROOT, 'release-mirror', '.github'),
  repoRoot: REPO_ROOT,
})

const LOG = '[mirror-free]'
const GITHUB_DIR = '.github'

/** A deliberate, named failure (exit 1). `code` is the failure's name. */
export class AssembleMirrorError extends Error {
  constructor(code, message) {
    super(`${code}: ${message}`)
    this.name = 'AssembleMirrorError'
    this.code = code
  }
}

const sha256Hex = (buf) => createHash('sha256').update(buf).digest('hex')

/** True when `child` is `parent` or under it (both already real paths). */
function isInside(child, parent) {
  const rel = relative(parent, child)
  return rel === '' || (rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel))
}

/** realpath that tolerates a missing tail: resolves the nearest existing ancestor. */
function realpathLoose(p) {
  const abs = resolve(p)
  let head = abs
  const tail = []
  for (;;) {
    try {
      return join(realpathSync(head), ...tail.reverse())
    } catch (err) {
      if (err.code !== 'ENOENT' || dirname(head) === head) throw err
      tail.push(head.slice(dirname(head).length + 1))
      head = dirname(head)
    }
  }
}

/**
 * Refuse a directory that is the monorepo root or under it, after resolving
 * symlinks (a symlink into the repo is refused too), and one that contains the
 * root. Returns the directory's real path.
 */
export function assertOutsideRepo(dir, repoRoot) {
  const real = realpathLoose(dir)
  const root = realpathSync(repoRoot)
  if (isInside(real, root)) {
    throw new AssembleMirrorError(
      'MIRROR_INSIDE_REPO',
      `the mirror working copy must be outside the monorepo ${root}: ${dir} resolves to ${real}`,
    )
  }
  if (isInside(root, real)) {
    throw new AssembleMirrorError(
      'MIRROR_CONTAINS_REPO',
      `the mirror working copy ${real} contains the monorepo ${root}; assembling there would delete it`,
    )
  }
  return real
}

/**
 * Walk `root` without following symlinks. Returns the regular files (rel path to
 * `{ exec }`), the directories, and the symlinks and other non-regular entries.
 * `skipTopLevel` names top-level entries that are not read at all (`.git`).
 */
function walk(root, skipTopLevel = []) {
  const files = new Map()
  const dirs = new Set()
  const symlinks = []
  const others = []
  const badNames = []
  const visit = (absDir, relDir) => {
    for (const name of readdirSync(absDir).sort()) {
      if (!relDir && skipTopLevel.includes(name)) continue
      const rel = relDir ? `${relDir}/${name}` : name
      if (name.includes('\n')) badNames.push(rel)
      const abs = join(absDir, name)
      const st = lstatSync(abs)
      if (st.isSymbolicLink()) symlinks.push(rel)
      else if (st.isDirectory()) {
        dirs.add(rel)
        visit(abs, rel)
      } else if (st.isFile()) files.set(rel, { exec: (st.mode & 0o100) !== 0 })
      else others.push(rel)
    }
  }
  visit(root, '')
  return { files, dirs, symlinks, others, badNames }
}

const byBytes = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b))

/** The tree hash defined in the header: every file outside `.git/` of `dir`. */
export function treeHash(dir) {
  const { files } = walk(dir, ['.git'])
  const lines = []
  for (const [rel, { exec }] of files) {
    const mode = exec ? '100755' : '100644'
    lines.push(`${mode} ${sha256Hex(readFileSync(join(dir, rel)))} ${rel}\n`)
  }
  lines.sort(byBytes)
  return sha256Hex(lines.join(''))
}

/**
 * The ZIP's file entries, read with `unzip -Z1`: the `section-editor-kit/` prefix
 * removed, directory entries dropped. An entry outside the prefix is kept as is
 * (so it can never equal a tree path and shows up as a mismatch).
 */
export async function listZipFiles(zipPath) {
  let stdout
  try {
    ;({ stdout } = await execFileAsync('unzip', ['-Z1', zipPath], { maxBuffer: MAX_BUFFER }))
  } catch (err) {
    // A string code (ENOENT: no unzip binary) is "could not run" (exit 2); a
    // numeric exit status means unzip itself rejected the file.
    if (typeof err.code === 'number') {
      throw new AssembleMirrorError('ZIP_TREE_MISMATCH', `unzip could not read ${zipPath} (exit ${err.code})`)
    }
    throw err
  }
  const prefix = `${PLUGIN_SLUG}/`
  return stdout
    .split('\n')
    .filter((line) => line !== '' && !line.endsWith('/'))
    .map((line) => (line.startsWith(prefix) ? line.slice(prefix.length) : line))
    .sort(byBytes)
}

/** Map every file of a validated source into `desired`, under an optional prefix. */
function addWanted(desired, sourceDir, walked, prefix) {
  for (const [rel, { exec }] of walked.files) {
    const target = prefix ? `${prefix}/${rel}` : rel
    desired.files.set(target, { source: join(sourceDir, rel), exec })
    const parts = target.split('/')
    for (let i = 1; i < parts.length; i++) desired.dirs.add(parts.slice(0, i).join('/'))
  }
}

function countFiles(absDir) {
  let n = 0
  for (const name of readdirSync(absDir)) {
    const abs = join(absDir, name)
    const st = lstatSync(abs)
    n += st.isDirectory() ? countFiles(abs) : 1
  }
  return n
}

/** Step 1: remove everything outside `.git/` that is not wanted. Returns files removed. */
function prune(absDir, relDir, desired) {
  let removed = 0
  for (const name of readdirSync(absDir)) {
    if (!relDir && name === '.git') continue
    const rel = relDir ? `${relDir}/${name}` : name
    const abs = join(absDir, name)
    const st = lstatSync(abs)
    if (st.isDirectory()) {
      if (desired.dirs.has(rel)) removed += prune(abs, rel, desired)
      else {
        removed += countFiles(abs)
        rmSync(abs, { recursive: true, force: true })
      }
    } else if (!(st.isFile() && desired.files.has(rel))) {
      // A file the artifact lacks, a symlink, a special file, or a file standing
      // where the artifact has a directory. unlinkSync removes a symlink itself,
      // never its target (rmSync rejects a symlink to a directory).
      removed += 1
      unlinkSync(abs)
    }
  }
  return removed
}

/** Step 4: re-read the working copy and compare it with the wanted set. */
function verify(mirrorDir, desired) {
  const got = walk(mirrorDir, ['.git'])
  const problems = []
  for (const rel of got.symlinks) problems.push(`unexpected symlink: ${rel}`)
  for (const rel of got.others) problems.push(`unexpected special file: ${rel}`)
  for (const rel of got.dirs) if (!desired.dirs.has(rel)) problems.push(`unexpected directory: ${rel}`)
  for (const rel of desired.dirs) if (!got.dirs.has(rel)) problems.push(`missing directory: ${rel}`)
  for (const rel of got.files.keys()) if (!desired.files.has(rel)) problems.push(`unexpected file: ${rel}`)
  for (const [rel, want] of desired.files) {
    const have = got.files.get(rel)
    if (!have) {
      problems.push(`missing file: ${rel}`)
      continue
    }
    if (have.exec !== want.exec) problems.push(`executable bit differs: ${rel}`)
    if (sha256Hex(readFileSync(join(mirrorDir, rel))) !== sha256Hex(readFileSync(want.source))) {
      problems.push(`content differs: ${rel}`)
    }
  }
  if (problems.length > 0) {
    const shown = problems.slice(0, 10).join('; ')
    const more = problems.length > 10 ? ` (and ${problems.length - 10} more)` : ''
    throw new AssembleMirrorError('VERIFY_FAILED', `${shown}${more}`)
  }
}

/** Assemble the mirror. Throws AssembleMirrorError on a precondition or verification failure. */
export async function assembleMirror({ artifactDir, zipPath, templateDir, mirrorDir, repoRoot }) {
  // Preconditions, all before the first write.
  const mirrorReal = assertOutsideRepo(mirrorDir, repoRoot)
  const artifactReal = realpathLoose(artifactDir)
  const templateReal = realpathLoose(templateDir)
  for (const [label, real] of [
    ['artifact tree', artifactReal],
    ['template', templateReal],
  ]) {
    if (isInside(mirrorReal, real) || isInside(real, mirrorReal)) {
      throw new AssembleMirrorError('MIRROR_OVERLAPS_INPUT', `the mirror working copy ${mirrorReal} overlaps the ${label} ${real}`)
    }
  }
  if (!existsSync(mirrorReal) || !lstatSync(mirrorReal).isDirectory()) {
    throw new AssembleMirrorError('MIRROR_MISSING', `the mirror working copy does not exist: ${mirrorDir}`)
  }
  const gitDir = join(mirrorReal, '.git')
  if (!existsSync(gitDir) || !lstatSync(gitDir).isDirectory()) {
    throw new AssembleMirrorError('NO_GIT_DIR', `${mirrorReal} has no .git directory; create it with release-free.md Block H first`)
  }
  if (!existsSync(join(artifactDir, `${PLUGIN_SLUG}.php`)) || !existsSync(zipPath)) {
    throw new AssembleMirrorError(
      'ARTIFACT_MISSING',
      `${join(artifactDir, `${PLUGIN_SLUG}.php`)} and ${zipPath} must both exist; run release-free.md Block F`,
    )
  }
  const artifact = walk(artifactDir)
  if (artifact.symlinks.length > 0 || artifact.others.length > 0) {
    throw new AssembleMirrorError('ARTIFACT_SYMLINK', `the artifact tree holds a symlink or special file: ${[...artifact.symlinks, ...artifact.others].slice(0, 5).join(', ')}`)
  }
  for (const reserved of ['.git', GITHUB_DIR]) {
    if (artifact.files.has(reserved) || artifact.dirs.has(reserved)) {
      throw new AssembleMirrorError('ARTIFACT_RESERVED_ENTRY', `the artifact tree has a top-level ${reserved}, which collides with what the mirror keeps`)
    }
  }
  if (artifact.badNames.length > 0) {
    throw new AssembleMirrorError('ARTIFACT_BAD_NAME', `an artifact entry name contains a newline: ${JSON.stringify(artifact.badNames[0])}`)
  }
  if (!existsSync(templateDir) || !lstatSync(templateDir).isDirectory()) {
    throw new AssembleMirrorError('TEMPLATE_INVALID', `the template directory does not exist: ${templateDir}`)
  }
  const template = walk(templateDir)
  if (template.files.size === 0) throw new AssembleMirrorError('TEMPLATE_INVALID', `the template directory holds no file: ${templateDir}`)
  if (template.symlinks.length > 0 || template.others.length > 0 || template.badNames.length > 0) {
    throw new AssembleMirrorError('TEMPLATE_INVALID', 'the template holds a symlink, a special file or a bad name')
  }
  const zipFiles = await listZipFiles(zipPath)
  const treeFiles = [...artifact.files.keys()].sort(byBytes)
  if (zipFiles.length !== treeFiles.length || zipFiles.some((f, i) => f !== treeFiles[i])) {
    const inZip = zipFiles.filter((f) => !artifact.files.has(f))
    const inTree = treeFiles.filter((f) => !zipFiles.includes(f))
    throw new AssembleMirrorError(
      'ZIP_TREE_MISMATCH',
      `the ZIP has ${zipFiles.length} files and the tree ${treeFiles.length}; only in the ZIP: [${inZip.slice(0, 5).join(', ')}]; only in the tree: [${inTree.slice(0, 5).join(', ')}]`,
    )
  }

  const desired = { files: new Map(), dirs: new Set() }
  addWanted(desired, artifactDir, artifact, '')
  addWanted(desired, templateDir, template, GITHUB_DIR)
  desired.dirs.add(GITHUB_DIR)

  // Step 1: remove. Steps 2 and 3: copy (artifact files, then template files).
  const removed = prune(mirrorReal, '', desired)
  for (const rel of [...desired.files.keys()].sort(byBytes)) {
    const { source, exec } = desired.files.get(rel)
    const target = join(mirrorReal, rel)
    mkdirSync(dirname(target), { recursive: true })
    if (lstatSync(target, { throwIfNoEntry: false })) unlinkSync(target)
    copyFileSync(source, target)
    chmodSync(target, exec ? 0o755 : 0o644)
  }

  // Step 4: verify by re-reading.
  verify(mirrorReal, desired)
  return {
    files: desired.files.size,
    tree: treeHash(mirrorReal),
    removed,
    zipSha256: sha256Hex(readFileSync(zipPath)),
  }
}

/**
 * The CLI body. Returns the exit code and never throws. `paths` defaults to the
 * fixed monorepo paths; tests pass fixtures. `out` and `err` receive whole lines.
 */
export async function run(argv, { paths = FIXED_PATHS, out = console.log, err = console.error } = {}) {
  try {
    if (argv.length !== 1) {
      throw new AssembleMirrorError('BAD_ARGUMENTS', `expected exactly one argument, the mirror working copy path; got ${argv.length}`)
    }
    const [arg] = argv
    if (arg.startsWith('-')) throw new AssembleMirrorError('BAD_ARGUMENTS', `no flags are accepted: ${arg}`)
    if (!isAbsolute(arg)) {
      throw new AssembleMirrorError('BAD_ARGUMENTS', `the mirror working copy path must be absolute (npm runs scripts from the repo root): ${arg}`)
    }
    const result = await assembleMirror({ ...paths, mirrorDir: arg })
    out(`${LOG} artifact zip sha256: ${result.zipSha256}`)
    out(`${LOG} files: ${result.files}`)
    out(`${LOG} tree: ${result.tree}`)
    out(`${LOG} removed: ${result.removed}`)
    return 0
  } catch (e) {
    if (e instanceof AssembleMirrorError) {
      err(`${LOG} FAILED: ${e.message}`)
      return 1
    }
    err(`${LOG} FAILED: unexpected error, the script could not run: ${e && e.message ? e.message : String(e)}`)
    return 2
  }
}

// Entry point: compare this module's URL with argv[1] converted by node:url's
// pathToFileURL (the portable form). The `process.argv[1] &&` guard keeps an
// import from `node -e` (argv[1] undefined) from throwing.
const isMainModule = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href
if (isMainModule) {
  process.exitCode = await run(process.argv.slice(2))
}
