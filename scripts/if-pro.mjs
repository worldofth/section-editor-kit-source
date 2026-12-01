// SEK Pro-presence guard for the Pro npm scripts.
//
// WHY. Plan decision P3 keeps the Pro scripts in package.json and makes each one
// work in a checkout without Pro (a public export) by logging ONE skip line
// instead of failing with a raw tool error or passing silently. This guard wraps
// the six Pro scripts: test:pro, type-check:pro, build:premium, package:pro,
// check:package-pro and release:pro (psl-1-review M2).
//
// PRO IS PRESENT when both signals exist under the repo root:
//   pro/vite.config.ts                       the Pro TypeScript tree (every Pro
//                                            Vite, Vitest and tsc script reads it)
//   site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php
//                                            the Pro plugin main file (the same
//                                            signal as tests/e2e/shared/site-config.ts
//                                            isProPluginPresent; a deleted plugin
//                                            can leave gitignored vendor/ and dist/)
// Either one missing means Pro is not present.
//
// USAGE (from package.json):
//   node scripts/if-pro.mjs --skip-exit=<0|2> '<command>' [extra args...]
// With Pro present, <command> runs through the shell exactly as npm would run it,
// with any extra args (npm's `-- <args>`) shell-quoted and appended, and its exit
// code is passed through. With Pro absent, the guard prints one line,
//   [<npm script>] Pro not present (pro/ or the Pro plugin is missing): skipping
// and exits with --skip-exit:
//   0  test:pro, type-check:pro: there is nothing to check, so the skip passes.
//   2  build:premium, package:pro, check:package-pro, release:pro: a build or a
//      release that did nothing must not read as a success; 2 is the checker
//      family's "could not run" code. The line goes to stderr.
// A bad argument, or a command that cannot be spawned, also exits 2
// (`[if-pro] could not run: ...`).

import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
export const REPO_ROOT = resolve(SCRIPT_DIR, '..')

/** Both must exist, relative to the repo root, for Pro to count as present. */
export const PRO_SIGNALS_REL = [
  'pro/vite.config.ts',
  'site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php',
]

/** The two allowed skip exit codes. */
export const SKIP_EXIT_CODES = [0, 2]

export function isProPresent(rootDir = REPO_ROOT) {
  return PRO_SIGNALS_REL.every((rel) => existsSync(join(rootDir, rel)))
}

export function skipLine(scriptName) {
  return `[${scriptName}] Pro not present (pro/ or the Pro plugin is missing): skipping`
}

/** Quote one argument for /bin/sh, leaving plain words as they are. */
export function shellQuote(arg) {
  if (/^[A-Za-z0-9_\-+=.,/:@%]+$/.test(arg)) return arg
  return `'${arg.replace(/'/g, `'\\''`)}'`
}

/** Parse `--skip-exit=<0|2> <command> [extra...]`; returns `{ skipExit, command }` or `{ error }`. */
export function parseArgs(argv) {
  const [flag, command, ...extra] = argv
  const m = /^--skip-exit=(\d+)$/.exec(flag ?? '')
  if (!m) return { error: `expected --skip-exit=<0|2> first, got ${flag === undefined ? 'nothing' : JSON.stringify(flag)}` }
  const skipExit = Number(m[1])
  if (!SKIP_EXIT_CODES.includes(skipExit)) return { error: `--skip-exit must be 0 or 2, got ${m[1]}` }
  if (!command) return { error: 'no command given' }
  return { skipExit, command: [command, ...extra.map(shellQuote)].join(' ') }
}

/**
 * Run the guard. Returns the exit code; prints the skip or error line itself.
 * `rootDir` and `scriptName` are injectable for tests.
 */
export function runGuard(argv, { rootDir = REPO_ROOT, scriptName = process.env.npm_lifecycle_event || 'if-pro' } = {}) {
  const parsed = parseArgs(argv)
  if (parsed.error) {
    console.error(`[if-pro] could not run: ${parsed.error}`)
    return 2
  }
  if (!isProPresent(rootDir)) {
    ;(parsed.skipExit === 0 ? console.log : console.error)(skipLine(scriptName))
    return parsed.skipExit
  }
  const result = spawnSync(parsed.command, { shell: true, stdio: 'inherit' })
  if (result.error) {
    console.error(`[if-pro] could not run: ${result.error.message}`)
    return 2
  }
  return result.status ?? 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = runGuard(process.argv.slice(2))
}
