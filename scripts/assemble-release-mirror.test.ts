// Tests for scripts/assemble-release-mirror.mjs (gl-7-2): the release-mirror
// assembler. Every fixture lives in a `mkdtempSync` directory under the OS temp
// dir and is removed in afterEach (lesson fixture-isolation-for-round-trip-tests):
// no test reads the real build/ or release-mirror/, and none writes inside the
// monorepo. The fake mirror's `.git/` is a plain directory with a marker file, so
// no git binary is needed. ZIPs are built with the system `zip` through execFile.
import { execFile } from 'node:child_process'
import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { afterEach, describe, expect, it } from 'vitest'
import {
  AssembleMirrorError,
  assembleMirror,
  assertOutsideRepo,
  listZipFiles,
  run,
  treeHash,
} from './assemble-release-mirror.mjs'

const execFileAsync = promisify(execFile)
const SCRIPT = resolve(__dirname, 'assemble-release-mirror.mjs')

const scratch: string[] = []
afterEach(() => {
  for (const dir of scratch.splice(0)) rmSync(dir, { recursive: true, force: true })
})

interface Fixture {
  root: string
  repoRoot: string
  artifactDir: string
  zipPath: string
  templateDir: string
  mirrorDir: string
}

function write(path: string, content: string, mode = 0o644): void {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
  chmodSync(path, mode)
}

const ARTIFACT_FILES: Array<[string, string, number]> = [
  ['section-editor-kit.php', '<?php // main\n', 0o644],
  ['readme.txt', 'readme\n', 0o644],
  ['includes/Plugin.php', '<?php // plugin\n', 0o644],
  ['vendor/bin/tool', '#!/usr/bin/env php\n', 0o755],
  ['dist/assets/main-abc.js', 'console.log(1)\n', 0o644],
]
const TEMPLATE_FILES: Array<[string, string]> = [
  ['README.md', '# readme\n'],
  ['SECURITY.md', '# security\n'],
  ['CONTRIBUTING.md', '# contributing\n'],
]

/** Build the ZIP from `<root>/build/section-editor-kit/` with the system zip. */
async function buildZip(fx: Fixture): Promise<void> {
  rmSync(fx.zipPath, { force: true })
  await execFileAsync('zip', ['-X', '-r', '-q', fx.zipPath, 'section-editor-kit'], { cwd: dirname(fx.artifactDir) })
}

async function makeFixture(): Promise<Fixture> {
  const root = mkdtempSync(join(tmpdir(), 'sek-mirror-test-'))
  scratch.push(root)
  const fx: Fixture = {
    root,
    repoRoot: join(root, 'repo'),
    artifactDir: join(root, 'build', 'section-editor-kit'),
    zipPath: join(root, 'build', 'section-editor-kit.zip'),
    templateDir: join(root, 'template', '.github'),
    mirrorDir: join(root, 'mirror'),
  }
  mkdirSync(fx.repoRoot, { recursive: true })
  for (const [rel, content, mode] of ARTIFACT_FILES) write(join(fx.artifactDir, rel), content, mode)
  for (const [rel, content] of TEMPLATE_FILES) write(join(fx.templateDir, rel), content)
  write(join(fx.mirrorDir, '.git', 'HEAD'), 'ref: refs/heads/main\n')
  await buildZip(fx)
  return fx
}

const args = (fx: Fixture) => ({
  artifactDir: fx.artifactDir,
  zipPath: fx.zipPath,
  templateDir: fx.templateDir,
  mirrorDir: fx.mirrorDir,
  repoRoot: fx.repoRoot,
})

/** Every file under dir (posix rel path), excluding the top-level .git. */
function listAll(dir: string): string[] {
  const out: string[] = []
  const visit = (abs: string, rel: string) => {
    for (const name of readdirSync(abs)) {
      if (!rel && name === '.git') continue
      const r = rel ? `${rel}/${name}` : name
      if (lstatSync(join(abs, name)).isDirectory()) visit(join(abs, name), r)
      else out.push(r)
    }
  }
  visit(dir, '')
  return out.sort()
}

/** Every directory under dir, excluding the top-level .git. */
function listDirs(dir: string): string[] {
  const out: string[] = []
  const visit = (abs: string, rel: string) => {
    for (const name of readdirSync(abs)) {
      if (!rel && name === '.git') continue
      const r = rel ? `${rel}/${name}` : name
      if (lstatSync(join(abs, name)).isDirectory()) {
        out.push(r)
        visit(join(abs, name), r)
      }
    }
  }
  visit(dir, '')
  return out.sort()
}

const modeOf = (p: string) => lstatSync(p).mode & 0o777

async function expectCode(promise: Promise<unknown>, code: string): Promise<void> {
  const err = await promise.then(
    () => null,
    (e: unknown) => e,
  )
  expect(err).toBeInstanceOf(AssembleMirrorError)
  expect((err as AssembleMirrorError).code).toBe(code)
}

describe('fresh assembly', () => {
  it('lands every artifact and template file byte-equal and counts them', async () => {
    const fx = await makeFixture()
    const result = await assembleMirror(args(fx))
    for (const [rel, content] of ARTIFACT_FILES) {
      expect(readFileSync(join(fx.mirrorDir, rel), 'utf8')).toBe(content)
    }
    for (const [rel, content] of TEMPLATE_FILES) {
      expect(readFileSync(join(fx.mirrorDir, '.github', rel), 'utf8')).toBe(content)
    }
    expect(result.files).toBe(ARTIFACT_FILES.length + TEMPLATE_FILES.length)
    expect(listAll(fx.mirrorDir)).toHaveLength(result.files)
    expect(result.removed).toBe(0)
    expect(result.zipSha256).toMatch(/^[0-9a-f]{64}$/)
    expect(result.tree).toMatch(/^[0-9a-f]{64}$/)
  })

  it('gives a stable tree hash, equal to treeHash() of the result', async () => {
    const fx = await makeFixture()
    const first = await assembleMirror(args(fx))
    expect(treeHash(fx.mirrorDir)).toBe(first.tree)
    expect(treeHash(fx.mirrorDir)).toBe(first.tree)
  })

  it('is idempotent: a second assembly removes nothing and keeps the tree hash', async () => {
    const fx = await makeFixture()
    const first = await assembleMirror(args(fx))
    const second = await assembleMirror(args(fx))
    expect(second.removed).toBe(0)
    expect(second.tree).toBe(first.tree)
    expect(second.files).toBe(first.files)
  })
})

describe('removal of stale entries', () => {
  it('removes a stale file, a stale nested directory and an empty leftover directory', async () => {
    const fx = await makeFixture()
    write(join(fx.mirrorDir, 'stale.txt'), 'old\n')
    write(join(fx.mirrorDir, 'old-dir', 'deep', 'a.txt'), 'a\n')
    write(join(fx.mirrorDir, 'old-dir', 'b.txt'), 'b\n')
    mkdirSync(join(fx.mirrorDir, 'empty-dir', 'nested'), { recursive: true })
    write(join(fx.mirrorDir, 'includes', 'Old.php'), 'old\n')
    const result = await assembleMirror(args(fx))
    expect(result.removed).toBe(4)
    expect(existsSync(join(fx.mirrorDir, 'stale.txt'))).toBe(false)
    expect(existsSync(join(fx.mirrorDir, 'old-dir'))).toBe(false)
    expect(existsSync(join(fx.mirrorDir, 'empty-dir'))).toBe(false)
    expect(existsSync(join(fx.mirrorDir, 'includes', 'Old.php'))).toBe(false)
    expect(listDirs(fx.mirrorDir)).toEqual(['.github', 'dist', 'dist/assets', 'includes', 'vendor', 'vendor/bin'])
  })

  it('replaces a file standing where the artifact has a directory, and the reverse', async () => {
    const fx = await makeFixture()
    write(join(fx.mirrorDir, 'includes'), 'a file where a directory belongs\n')
    write(join(fx.mirrorDir, 'readme.txt', 'inner.txt'), 'a directory where a file belongs\n')
    await assembleMirror(args(fx))
    expect(lstatSync(join(fx.mirrorDir, 'includes')).isDirectory()).toBe(true)
    expect(readFileSync(join(fx.mirrorDir, 'readme.txt'), 'utf8')).toBe('readme\n')
  })

  it('removes a symlink in the working copy without following it', async () => {
    const fx = await makeFixture()
    const outside = join(fx.root, 'outside')
    write(join(outside, 'keep.txt'), 'must survive\n')
    symlinkSync(outside, join(fx.mirrorDir, 'link'))
    const result = await assembleMirror(args(fx))
    expect(result.removed).toBe(1)
    expect(existsSync(join(fx.mirrorDir, 'link'))).toBe(false)
    expect(readFileSync(join(outside, 'keep.txt'), 'utf8')).toBe('must survive\n')
  })
})

describe('.git is untouched', () => {
  it('leaves the marker byte-identical and adds or removes nothing in .git', async () => {
    const fx = await makeFixture()
    write(join(fx.mirrorDir, '.git', 'objects', 'pack', 'p.pack'), 'pack\n')
    write(join(fx.mirrorDir, '.git', 'config'), '[core]\n')
    const before = listAll(join(fx.mirrorDir, '.git'))
    const marker = readFileSync(join(fx.mirrorDir, '.git', 'HEAD'))
    await assembleMirror(args(fx))
    await assembleMirror(args(fx))
    expect(listAll(join(fx.mirrorDir, '.git'))).toEqual(before)
    expect(readFileSync(join(fx.mirrorDir, '.git', 'HEAD')).equals(marker)).toBe(true)
    expect(readFileSync(join(fx.mirrorDir, '.git', 'objects', 'pack', 'p.pack'), 'utf8')).toBe('pack\n')
  })

  it('does not count .git contents in the files or the tree hash', async () => {
    const fx = await makeFixture()
    const first = await assembleMirror(args(fx))
    write(join(fx.mirrorDir, '.git', 'extra'), 'noise\n')
    expect(treeHash(fx.mirrorDir)).toBe(first.tree)
  })
})

describe('.github is exactly the template', () => {
  it('removes a stale file and a stale subdirectory under .github', async () => {
    const fx = await makeFixture()
    write(join(fx.mirrorDir, '.github', 'FUNDING.yml'), 'x\n')
    write(join(fx.mirrorDir, '.github', 'workflows', 'ci.yml'), 'x\n')
    const result = await assembleMirror(args(fx))
    expect(result.removed).toBe(2)
    expect(listAll(join(fx.mirrorDir, '.github'))).toEqual(['CONTRIBUTING.md', 'README.md', 'SECURITY.md'])
    expect(listDirs(fx.mirrorDir)).not.toContain('.github/workflows')
  })

  it('replaces a changed template file and changes the tree hash', async () => {
    const fx = await makeFixture()
    const first = await assembleMirror(args(fx))
    write(join(fx.templateDir, 'README.md'), '# changed\n')
    const second = await assembleMirror(args(fx))
    expect(readFileSync(join(fx.mirrorDir, '.github', 'README.md'), 'utf8')).toBe('# changed\n')
    expect(second.tree).not.toBe(first.tree)
    expect(second.removed).toBe(0)
  })
})

describe('executable bit', () => {
  it('copies the bit exactly: 0755 for an executable source, 0644 otherwise', async () => {
    const fx = await makeFixture()
    // A pre-existing destination with the opposite modes must be corrected.
    write(join(fx.mirrorDir, 'vendor', 'bin', 'tool'), 'old\n', 0o644)
    write(join(fx.mirrorDir, 'readme.txt'), 'old\n', 0o755)
    await assembleMirror(args(fx))
    expect(modeOf(join(fx.mirrorDir, 'vendor/bin/tool'))).toBe(0o755)
    expect(modeOf(join(fx.mirrorDir, 'readme.txt'))).toBe(0o644)
    expect(modeOf(join(fx.mirrorDir, 'includes/Plugin.php'))).toBe(0o644)
  })

  it('does not depend on the umask', async () => {
    const fx = await makeFixture()
    const script = `
      import { assembleMirror } from ${JSON.stringify(SCRIPT)}
      process.umask(0o077)
      await assembleMirror(${JSON.stringify(args(fx))})
    `
    await execFileAsync('node', ['--input-type=module', '-e', script])
    expect(modeOf(join(fx.mirrorDir, 'vendor/bin/tool'))).toBe(0o755)
    expect(modeOf(join(fx.mirrorDir, 'section-editor-kit.php'))).toBe(0o644)
    expect(modeOf(join(fx.mirrorDir, '.github/README.md'))).toBe(0o644)
  })

  it('changes the tree hash when the bit flips', async () => {
    const fx = await makeFixture()
    const first = await assembleMirror(args(fx))
    chmodSync(join(fx.artifactDir, 'readme.txt'), 0o755)
    await buildZip(fx)
    const second = await assembleMirror(args(fx))
    expect(modeOf(join(fx.mirrorDir, 'readme.txt'))).toBe(0o755)
    expect(second.tree).not.toBe(first.tree)
  })

  it('changes the tree hash when a byte or a path changes', async () => {
    const fx = await makeFixture()
    const first = await assembleMirror(args(fx))
    write(join(fx.artifactDir, 'readme.txt'), 'readme!\n')
    await buildZip(fx)
    const bytes = await assembleMirror(args(fx))
    expect(bytes.tree).not.toBe(first.tree)
    rmSync(join(fx.artifactDir, 'readme.txt'))
    write(join(fx.artifactDir, 'README.txt'), 'readme!\n')
    await buildZip(fx)
    const renamed = await assembleMirror(args(fx))
    expect(renamed.tree).not.toBe(bytes.tree)
  })
})

describe('refusals', () => {
  it('refuses a working copy inside the repo root', async () => {
    const fx = await makeFixture()
    const inside = join(fx.repoRoot, 'mirror')
    write(join(inside, '.git', 'HEAD'), 'ref\n')
    await expectCode(assembleMirror({ ...args(fx), mirrorDir: inside }), 'MIRROR_INSIDE_REPO')
    expect(existsSync(join(inside, 'section-editor-kit.php'))).toBe(false)
  })

  it('refuses a missing working copy that would lie inside the repo root', async () => {
    const fx = await makeFixture()
    await expectCode(assembleMirror({ ...args(fx), mirrorDir: join(fx.repoRoot, 'not', 'yet') }), 'MIRROR_INSIDE_REPO')
  })

  it('refuses the repo root itself', async () => {
    const fx = await makeFixture()
    write(join(fx.repoRoot, '.git', 'HEAD'), 'ref\n')
    write(join(fx.repoRoot, 'keep.txt'), 'keep\n')
    await expectCode(assembleMirror({ ...args(fx), mirrorDir: fx.repoRoot }), 'MIRROR_INSIDE_REPO')
    expect(readFileSync(join(fx.repoRoot, 'keep.txt'), 'utf8')).toBe('keep\n')
  })

  it('refuses a symlink that points into the repo root', async () => {
    const fx = await makeFixture()
    write(join(fx.repoRoot, '.git', 'HEAD'), 'ref\n')
    write(join(fx.repoRoot, 'keep.txt'), 'keep\n')
    const link = join(fx.root, 'link-to-repo')
    symlinkSync(fx.repoRoot, link)
    await expectCode(assembleMirror({ ...args(fx), mirrorDir: link }), 'MIRROR_INSIDE_REPO')
    expect(readFileSync(join(fx.repoRoot, 'keep.txt'), 'utf8')).toBe('keep\n')
  })

  it('refuses a working copy that contains the repo root', async () => {
    const fx = await makeFixture()
    write(join(fx.root, '.git', 'HEAD'), 'ref\n')
    await expectCode(assembleMirror({ ...args(fx), mirrorDir: fx.root }), 'MIRROR_CONTAINS_REPO')
  })

  it('refuses a working copy without a .git directory, and one whose .git is a file', async () => {
    const fx = await makeFixture()
    rmSync(join(fx.mirrorDir, '.git'), { recursive: true })
    write(join(fx.mirrorDir, 'stale.txt'), 'must survive a refusal\n')
    await expectCode(assembleMirror(args(fx)), 'NO_GIT_DIR')
    expect(existsSync(join(fx.mirrorDir, 'stale.txt'))).toBe(true)
    write(join(fx.mirrorDir, '.git'), 'gitdir: elsewhere\n')
    await expectCode(assembleMirror(args(fx)), 'NO_GIT_DIR')
  })

  it('refuses a working copy that does not exist', async () => {
    const fx = await makeFixture()
    await expectCode(assembleMirror({ ...args(fx), mirrorDir: join(fx.root, 'nope') }), 'MIRROR_MISSING')
  })

  it('refuses a missing artifact or a missing ZIP', async () => {
    const fx = await makeFixture()
    rmSync(join(fx.artifactDir, 'section-editor-kit.php'))
    await expectCode(assembleMirror(args(fx)), 'ARTIFACT_MISSING')
    const other = await makeFixture()
    rmSync(other.zipPath)
    await expectCode(assembleMirror(args(other)), 'ARTIFACT_MISSING')
    const none = await makeFixture()
    rmSync(none.artifactDir, { recursive: true })
    await expectCode(assembleMirror(args(none)), 'ARTIFACT_MISSING')
  })

  it('refuses an artifact that holds a symlink', async () => {
    const fx = await makeFixture()
    symlinkSync('readme.txt', join(fx.artifactDir, 'link.txt'))
    await expectCode(assembleMirror(args(fx)), 'ARTIFACT_SYMLINK')
    expect(existsSync(join(fx.mirrorDir, 'readme.txt'))).toBe(false)
  })

  it('refuses an artifact that holds a top-level .github or .git', async () => {
    const fx = await makeFixture()
    write(join(fx.artifactDir, '.github', 'x.md'), 'x\n')
    await expectCode(assembleMirror(args(fx)), 'ARTIFACT_RESERVED_ENTRY')
    rmSync(join(fx.artifactDir, '.github'), { recursive: true })
    write(join(fx.artifactDir, '.git', 'HEAD'), 'x\n')
    await expectCode(assembleMirror(args(fx)), 'ARTIFACT_RESERVED_ENTRY')
  })

  it('refuses a ZIP whose entry list differs from the tree, and writes nothing', async () => {
    const fx = await makeFixture()
    write(join(fx.artifactDir, 'extra.php'), '<?php // added after the ZIP\n')
    await expectCode(assembleMirror(args(fx)), 'ZIP_TREE_MISMATCH')
    expect(listAll(fx.mirrorDir)).toEqual([])
    rmSync(join(fx.artifactDir, 'extra.php'))
    rmSync(join(fx.artifactDir, 'readme.txt'))
    await expectCode(assembleMirror(args(fx)), 'ZIP_TREE_MISMATCH')
    expect(listAll(fx.mirrorDir)).toEqual([])
  })

  it('refuses an unreadable ZIP', async () => {
    const fx = await makeFixture()
    writeFileSync(fx.zipPath, 'not a zip')
    await expectCode(assembleMirror(args(fx)), 'ZIP_TREE_MISMATCH')
  })

  it('refuses a missing or empty template', async () => {
    const fx = await makeFixture()
    rmSync(fx.templateDir, { recursive: true })
    await expectCode(assembleMirror(args(fx)), 'TEMPLATE_INVALID')
    mkdirSync(fx.templateDir, { recursive: true })
    await expectCode(assembleMirror(args(fx)), 'TEMPLATE_INVALID')
  })
})

describe('helpers', () => {
  it('assertOutsideRepo returns the real path of an outside directory', async () => {
    const fx = await makeFixture()
    expect(assertOutsideRepo(fx.mirrorDir, fx.repoRoot)).toBe(resolve(fx.mirrorDir))
  })

  it('listZipFiles drops the prefix and the directory entries', async () => {
    const fx = await makeFixture()
    const files = await listZipFiles(fx.zipPath)
    expect(files).toEqual(ARTIFACT_FILES.map(([rel]) => rel).sort())
  })
})

describe('run() and the CLI', () => {
  it('prints the four output lines and exits 0 on a fixture', async () => {
    const fx = await makeFixture()
    const lines: string[] = []
    const code = await run([fx.mirrorDir], {
      paths: { artifactDir: fx.artifactDir, zipPath: fx.zipPath, templateDir: fx.templateDir, repoRoot: fx.repoRoot },
      out: (l: string) => lines.push(l),
      err: (l: string) => lines.push(`ERR ${l}`),
    })
    expect(code).toBe(0)
    expect(lines).toHaveLength(4)
    expect(lines[0]).toMatch(/^\[mirror-free\] artifact zip sha256: [0-9a-f]{64}$/)
    expect(lines[1]).toBe(`[mirror-free] files: ${ARTIFACT_FILES.length + TEMPLATE_FILES.length}`)
    expect(lines[2]).toMatch(/^\[mirror-free\] tree: [0-9a-f]{64}$/)
    expect(lines[3]).toBe('[mirror-free] removed: 0')
  })

  it('exits 1 with a FAILED line for no argument', async () => {
    const err = await execFileAsync('node', [SCRIPT]).then(
      () => null,
      (e: { code: number; stdout: string; stderr: string }) => e,
    )
    expect(err).not.toBeNull()
    expect(err!.code).toBe(1)
    expect(`${err!.stdout}${err!.stderr}`).toMatch(/\[mirror-free\] FAILED: BAD_ARGUMENTS/)
  })

  it('exits 1 with a FAILED line for two arguments, a flag and a relative path', async () => {
    for (const argv of [['a', 'b'], ['--force'], ['relative/dir']]) {
      const err = await execFileAsync('node', [SCRIPT, ...argv]).then(
        () => null,
        (e: { code: number; stdout: string; stderr: string }) => e,
      )
      expect(err).not.toBeNull()
      expect(err!.code).toBe(1)
      expect(`${err!.stdout}${err!.stderr}`).toMatch(/\[mirror-free\] FAILED: BAD_ARGUMENTS/)
    }
  })

  it('exits 2 with a FAILED line and no stack trace when the run cannot complete', async () => {
    const fx = await makeFixture()
    const lines: string[] = []
    // An unreadable template directory makes readdirSync throw EACCES: not a named failure.
    chmodSync(fx.templateDir, 0o000)
    try {
      const code = await run([fx.mirrorDir], {
        paths: { artifactDir: fx.artifactDir, zipPath: fx.zipPath, templateDir: fx.templateDir, repoRoot: fx.repoRoot },
        out: (l: string) => lines.push(l),
        err: (l: string) => lines.push(l),
      })
      expect(code).toBe(2)
    } finally {
      chmodSync(fx.templateDir, 0o755)
    }
    expect(lines).toHaveLength(1)
    expect(lines[0]).toMatch(/^\[mirror-free\] FAILED: unexpected error/)
    expect(lines[0]).not.toMatch(/\n\s+at /)
    expect(listAll(fx.mirrorDir)).toEqual([])
  })
})
