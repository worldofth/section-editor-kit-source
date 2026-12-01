// Regenerates scripts/prefix-rename/reconciliation.md (psl-2-1).
//
// Lesson enumerate-then-reconcile-for-completeness-contracts: the research list
// and the spec tables are a floor. This script enumerates every distinct
// `sek`/`wcp` form per stratum from the TRACKED tree, inventory-independently,
// with a boundary-free, case-insensitive pattern (the same one the handoff's
// `rg` commands use), and reconciles each occurrence to exactly one
// disposition using the checker's own matching (scripts/check-prefix-sweep.mjs):
//   row:<id>             a mapping row matches inside the form (after the
//                        allowlist), so a slice renames it;
//   allow:<id>           an allowlist rule covers the form;
//   out-of-scope:<why>   no row, no rule, and the form holds no spec sweep token
//                        and no old slug, route or handle literal;
//   verified-absent      listed by the spec or research, zero tracked hits.
// A form whose occurrences split across dispositions (a bare word the
// enumeration cuts out of its context, such as `sek` before `(`) gets one line
// per disposition with its occurrence count.
//
// It also measures the post-rename RESIDUE: every occurrence of a spec sweep
// token, or of a literal old slug, route or handle, that neither a row hit nor
// an allowlist span covers. psl-2-7's independent sweep would report each one,
// so the residue must be zero; the script exits 1 otherwise.
//
// Run: `node scripts/prefix-rename/reconcile.mjs` (needs docs-site/ checked out).
// Subprocesses: `git` only, through execFileAsync with an args array, no shell.

import { execFile } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { promisify } from 'node:util'
import {
  REPO_ROOT,
  allowSpans,
  findLineHits,
  isBinaryFile,
  loadContract,
  runCheck,
} from '../check-prefix-sweep.mjs'

const execFileAsync = promisify(execFile)
const MAX_BUFFER = 64 * 1024 * 1024
const OUT = join(REPO_ROOT, 'scripts/prefix-rename/reconciliation.md')

const FREE = 'site/web/app/plugins/section-editor-kit'
const PRO = 'site/web/app/plugins/section-editor-kit-pro'
const THEMES = 'site/web/app/themes'

/** The enumeration pattern (case-insensitive, no word boundary). */
const ENUM_SOURCE = '[A-Za-z0-9_$\\\\/.-]*(sek|wcp)[A-Za-z0-9_\\\\/.-]*'
const ENUM_RE = new RegExp(ENUM_SOURCE, 'gi')

/** Strata. `domain: false` marks a tree the checker does not read. */
const STRATA = [
  { name: 'free-includes', specs: [`${FREE}/includes`] },
  { name: 'free-starter', specs: [`${FREE}/starter`] },
  { name: 'free-demo-content', specs: [`${FREE}/demo-content`] },
  { name: 'free-tests', specs: [`${FREE}/tests`] },
  { name: 'free-docs', specs: [`${FREE}/docs`] },
  {
    name: 'free-other-dirs',
    specs: [`${FREE}/assets`, `${FREE}/bin`, `${FREE}/cli`, `${FREE}/configs`, `${FREE}/languages`, `${FREE}/schemas`],
  },
  {
    name: 'free-root',
    specs: ['section-editor-kit.php', 'readme.txt', 'composer.json', 'composer.lock', 'phpunit.xml.dist', '.gitignore', 'LICENSE'].map(
      (f) => `${FREE}/${f}`,
    ),
  },
  {
    name: 'pro-code',
    specs: [
      `${PRO}/includes`,
      `${PRO}/section-editor-kit-pro.php`,
      `${PRO}/assets`,
      `${PRO}/configs`,
      `${PRO}/languages`,
      `${PRO}/readme.txt`,
      `${PRO}/composer.json`,
      `${PRO}/composer.lock`,
      `${PRO}/.gitignore`,
    ],
  },
  { name: 'pro-admin', specs: [`${PRO}/admin`] },
  { name: 'pro-tests', specs: [`${PRO}/tests`] },
  { name: 'packages', specs: ['packages'] },
  { name: 'theme-sage', specs: [`${THEMES}/sage`] },
  { name: 'theme-starterkit', specs: [`${THEMES}/starterkit`] },
  { name: 'theme-starterkit-classic', specs: [`${THEMES}/starterkit-classic`] },
  { name: 'src', specs: ['src'] },
  { name: 'pro-src', specs: ['pro'] },
  { name: 'tests-e2e', specs: ['tests/e2e', ':(exclude)tests/e2e/fixtures', ':(exclude)tests/e2e/mu-plugin'] },
  { name: 'tests-e2e-fixtures', specs: ['tests/e2e/fixtures'] },
  { name: 'tests-mu-plugin', specs: ['tests/e2e/mu-plugin'] },
  { name: 'tests-fixtures', specs: ['tests/fixtures'] },
  { name: 'scripts', specs: ['scripts', ':(exclude)scripts/prefix-rename'] },
  { name: 'operations', specs: ['operations'] },
  {
    name: 'root-files',
    specs: [
      'Makefile',
      'package.json',
      'package-lock.json',
      'playwright.config.ts',
      'vite.config.ts',
      'tsconfig.json',
      'tsconfig.app.json',
      'tsconfig.node.json',
      'README.md',
      'ARCHITECTURE.md',
      'features-summary.md',
      'components.json',
      'eslint.config.js',
      '.gitignore',
      '.ignore',
      '.nvmrc',
    ],
  },
  { name: 'docker', specs: ['docker'] },
  { name: 'cli', specs: ['cli'] },
  { name: 'vite-plugins', specs: ['vite-plugins'] },
  { name: 'playground', specs: ['playground'] },
  {
    name: 'site-config',
    specs: ['site', `:(exclude)${FREE}`, `:(exclude)${PRO}`, `:(exclude)${THEMES}`],
  },
  { name: 'build-profiles', specs: ['build-profiles'] },
  { name: 'public', specs: ['public'] },
  { name: 'release-mirror', specs: ['release-mirror'] },
  { name: 'wporg-assets', specs: ['wporg-assets'] },
  { name: 'docs-site', repo: 'docs-site', specs: [] },
  { name: 'plans', specs: ['plans'], domain: false, why: 'dated planning records, like .context/praxis/specs/' },
  { name: 'dot-frameworks', specs: ['.frameworks'], domain: false, why: 'framework definitions and lessons; old identifiers cited as dated examples' },
  { name: 'dot-claude', specs: ['.claude'], domain: false, why: 'agent settings and skills; no PHP-registered name' },
  { name: 'skill-analysis', specs: ['skill-analysis'], domain: false, why: 'dated analyses' },
  { name: 'dot-vscode', specs: ['.vscode'], domain: false, why: 'editor settings' },
  {
    name: 'marketing-site',
    repo: 'marketing-site',
    specs: [],
    domain: false,
    why: 'nested repository the spec domain omits; psl-2-6 rebuilds its kit ZIP from the themes',
  },
]

/** Spec sweep tokens (case-sensitive), plus `wcp` in any case. */
const SWEEP_TOKENS = ['sek_', 'SEK\\', 'SEK_', 'sek/', 'sekp_', 'SEKPro\\', 'SEK_PRO_', 'sekpro-']
const WCP_RE = /wcp/gi

/** Ordered reasons for forms that need no row and no rule. */
const OUT_OF_SCOPE = [
  [/tom-hopkins\\?\.com|netlify\.app|sectioneditorkit\.com/, 'dev or site hostname, not an identifier (D12 accepts dev hostnames)'],
  [/^(worldofth\/)?sek-(docs|marketing)-site(\.git)?$/, 'GitHub repository or Netlify site name'],
  [/^(baseKey|bschussek|Schussek|SEKrl)$/i, 'not the prefix: a word that happens to contain the letters'],
  [/^\.?\/?(tokens\.)?sek(\\)?\.(color|font|radius|motion)/, 'design-token key path in tokens.json, the source of the --sek-* CSS variables D5 keeps'],
  [/^(tokens)\.sek/, 'design-token key path in tokens.json'],
  [/\//, 'file path or URL path (D5 keeps file and directory names; no swept form)'],
  [/\.(php|ya?ml|js|mjs|ts|tsx|json|mdx?|txt|zip|jpg|png|svg|css)\.?$/, 'file name (D5 keeps file and directory names)'],
  [/^test\w*$/, 'PHPUnit method name holding no swept old form'],
  [/^SEK\.?$/, 'brand text: the product short name in prose, docblocks and strings (the [SEK] log prefix and the Pro headers have their own rules)'],
  [/^(SEK-\w[\w-]*|non-SEK)$/, 'brand text (SEK-configured, SEK-specific, SEK-in-WordPress, non-SEK)'],
  [/^(sek\.?|--sek)$/, 'the bare word: the sek CLI command (D5), the token namespace in generate-tokens.mjs, a React Query key, prose; not PHP-registered'],
  [/^sek-(hero|feature-highlights|features)(-\d)?$|^sections\.sek-/, 'starter section handle or page anchor (a YAML handle, not PHP-registered)'],
  [/^sek-(feature-flags|site-headers|field-reference|docs-lightbox|site-links)$/, 'Vite or Astro integration name or a docs-site CSS class (tooling label, not PHP-registered)'],
  [/^ease-sek/, 'Tailwind easing utility class name in a comment (D5 keeps CSS classes)'],
  [/^autoload-sek-class$/, 'plugin-check.sh smoke-check label (a log label, not PHP-registered)'],
  [/^sek-brand-application$/, 'praxis spec id cited in a comment'],
  [/^sek-(color|radius)-/, 'brand token name: a --sek-* CSS variable written without its leading dashes in an SVG comment (D5 keeps CSS variables)'],
  [/^sek-add-section-handle$/, 'docs-site heading anchor id for the sek CLI command (D5 keeps the CLI)'],
  [/^\.?(js-)?[a-z.]*sek-[\w.-]*$|^outer-sek-editor$|^div\.sek-editor$|^body\.sek-/, 'CSS class or DOM element id (D5 keeps CSS classes; ids are not PHP-registered)'],
  [/^[$\w.]*$/, 'code-internal JS, TS or PHP local name, not PHP-registered and holding no swept old form'],
]

async function gitLs(cwd, specs) {
  const { stdout } = await execFileAsync('git', ['-C', cwd, 'ls-files', '-z', '--', ...specs], { maxBuffer: MAX_BUFFER })
  return stdout.split('\0').filter((p) => p !== '')
}

function overlaps(a, b) {
  return a.start < b.end && b.start < a.end
}

function sweepSpans(line, literalOlds) {
  const spans = []
  for (const tok of [...SWEEP_TOKENS, ...literalOlds]) {
    let at = line.indexOf(tok)
    while (at !== -1) {
      spans.push({ start: at, end: at + tok.length, tok })
      at = line.indexOf(tok, at + 1)
    }
  }
  WCP_RE.lastIndex = 0
  for (const m of line.matchAll(WCP_RE)) spans.push({ start: m.index, end: m.index + 3, tok: m[0] })
  return spans
}

function reasonFor(form) {
  for (const [re, why] of OUT_OF_SCOPE) if (re.test(form)) return why
  return null
}

async function main() {
  const { rows, rules } = loadContract(REPO_ROOT)
  // Literal old slugs, routes and handles (the "old slugs, routes and handles"
  // half of the spec sweep): every literal row old, plus the regex slug/route
  // rows whose display old is itself a plain literal.
  const literalOlds = rows.filter((r) => r.match === 'literal' || ['slug', 'route'].includes(r.class)).map((r) => r.old)

  /** form -> { strata: Map, disp: Map<disposition, count> } */
  const forms = new Map()
  const strataStats = []
  const residue = []
  let binarySkipped = 0

  for (const stratum of STRATA) {
    const cwd = stratum.repo ? join(REPO_ROOT, stratum.repo) : REPO_ROOT
    const files = await gitLs(cwd, stratum.specs)
    let occurrences = 0
    let checkerHits = 0
    const distinct = new Set()
    for (const rel of files) {
      const abs = join(cwd, rel)
      const display = stratum.repo ? `${stratum.repo}/${rel}` : rel
      if (isBinaryFile(abs)) {
        binarySkipped++
        continue
      }
      const lines = readFileSync(abs, 'utf8').split('\n')
      lines.forEach((line, idx) => {
        ENUM_RE.lastIndex = 0
        const tokens = [...line.matchAll(ENUM_RE)].map((m) => ({ text: m[0], start: m.index, end: m.index + m[0].length }))
        if (tokens.length === 0) return
        const hits = findLineHits(line, rows, rules)
        if (stratum.domain !== false) checkerHits += hits.length
        const allowed = allowSpans(line, rules)
        if (stratum.domain !== false) {
          for (const s of sweepSpans(line, literalOlds)) {
            const covered = hits.some((h) => overlaps(h, s) && h.start <= s.start && s.end <= h.end) ||
              allowed.some((a) => a.start <= s.start && s.end <= a.end)
            if (!covered) residue.push(`${display}:${idx + 1}: ${s.tok}`)
          }
        }
        for (const tok of tokens) {
          occurrences++
          distinct.add(tok.text)
          let disp
          if (stratum.domain === false) {
            disp = `out-of-scope:unread tree (${stratum.why})`
          } else {
            const rowIds = [...new Set(hits.filter((h) => overlaps(h, tok)).map((h) => h.row.id))]
            const ruleIds = [...new Set(allowed.filter((a) => overlaps(a, tok)).map((a) => a.rule))]
            if (rowIds.length > 0) disp = `row:${rowIds.join('+')}`
            else if (ruleIds.length > 0) disp = `allow:${ruleIds.join('+')}`
            else disp = reasonFor(tok.text) ? `out-of-scope:${reasonFor(tok.text)}` : 'UNRESOLVED'
          }
          if (!forms.has(tok.text)) forms.set(tok.text, { strata: new Map(), disp: new Map(), where: `${display}:${idx + 1}` })
          const entry = forms.get(tok.text)
          entry.strata.set(stratum.name, (entry.strata.get(stratum.name) ?? 0) + 1)
          entry.disp.set(disp, (entry.disp.get(disp) ?? 0) + 1)
        }
      })
    }
    strataStats.push({ name: stratum.name, domain: stratum.domain !== false, files: files.length, distinct: distinct.size, occurrences, checkerHits })
  }

  const unresolved = [...forms].filter(([, e]) => e.disp.has('UNRESOLVED'))
  for (const [form, e] of unresolved) console.error(`UNRESOLVED ${form} (${e.where})`)
  for (const r of residue) console.error(`RESIDUE ${r}`)

  // Baseline from the checker itself.
  const full = await runCheck({})
  const docs = await runCheck({ includeDocs: true })
  const slices = [...new Set(rows.map((r) => r.assigned_task))].sort()
  const perSlice = []
  for (const s of slices) {
    const res = await runCheck({ slices: [s] })
    const resDocs = await runCheck({ slices: [s], includeDocs: true })
    perSlice.push({ s, code: res.code, last: res.lines.at(-1), codeDocs: resDocs.code, lastDocs: resDocs.lines.at(-1) })
  }
  const head = (await execFileAsync('git', ['-C', REPO_ROOT, 'rev-parse', 'HEAD'])).stdout.trim()

  const dispCounts = new Map()
  const outLines = []
  for (const [form, e] of [...forms].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    const strataText = [...e.strata].map(([k, v]) => `${k} ${v}`).join(', ')
    const total = [...e.strata.values()].reduce((a, b) => a + b, 0)
    for (const [disp, n] of e.disp) {
      const kind = disp.split(':')[0]
      dispCounts.set(kind, (dispCounts.get(kind) ?? 0) + 1)
      const share = e.disp.size > 1 ? ` (${n} of ${total})` : ''
      outLines.push(`| \`${form}\` | ${strataText} | ${disp}${share} |`)
    }
  }

  const md = []
  md.push('# Prefix rename reconciliation')
  md.push('')
  md.push(`Generated by \`node scripts/prefix-rename/reconcile.mjs\` on ${new Date().toISOString().slice(0, 10)} at HEAD \`${head.slice(0, 8)}\` (psl-2-1). Do not edit by hand: change \`mapping.yaml\` or \`allowlist.yaml\` and regenerate.`)
  md.push('')
  md.push('## Method')
  md.push('')
  md.push('Inventory-independent enumeration (lesson `enumerate-then-reconcile-for-completeness-contracts`): every tracked file of each stratum, binaries skipped (a NUL byte in the first 8 KB), matched with the boundary-free, case-insensitive pattern below. It has no `\\b`, so it sees `_sek_data`, `admin_post_sek_*`, `toplevel_page_sek-*`, `__sekPreviewCleanup` and the inner `SEK_` of `SEK_PRO_REQUIRES_SEK_VERSION`. The same enumeration as a shell command, per stratum:')
  md.push('')
  md.push('```bash')
  md.push("git ls-files -z -- <stratum pathspecs> | xargs -0 rg -o -i --no-filename -- '[A-Za-z0-9_$\\\\/.-]*(sek|wcp)[A-Za-z0-9_\\\\/.-]*' | rg -v '^binary file matches' | sort | uniq -c | sort -rn")
  md.push("# docs-site and marketing-site: git -C <repo> ls-files -z, run from inside the repo")
  md.push('```')
  md.push('')
  md.push('Each occurrence is then given exactly one disposition with the checker\'s own matching (`scripts/check-prefix-sweep.mjs`: longest overlapping row match, then allowlist subtraction):')
  md.push('')
  md.push('- `row:<id>`: a mapping row matches inside the form after the allowlist, so the row\'s slice renames it (two ids joined by `+` when a form holds two complete old forms, such as a test method name).')
  md.push('- `allow:<id>`: an allowlist rule covers the form.')
  md.push('- `out-of-scope:<reason>`: no row and no rule match, and the form holds no spec sweep token (`sek_`, `SEK\\`, `SEK_`, `sek/`, `sekp_`, `SEKPro\\`, `SEK_PRO_`, `sekpro-`, `wcp` in any case) and no literal old slug, route or handle. Unread trees carry `out-of-scope:unread tree (<reason>)`.')
  md.push('- `verified-absent`: listed by the spec or research, zero tracked hits (table at the end).')
  md.push('')
  md.push('A form whose occurrences split across dispositions (a bare word the enumeration cuts away from its context, such as `sek` before `(` or `SEK` before `;`) has one line per disposition with its share, `(n of total)`.')
  md.push('')
  md.push(`Residue check: every occurrence of a spec sweep token or a literal old slug, route or handle in the domain strata is inside a row hit or an allowlist span. Residue at generation: **${residue.length}** (psl-2-7's independent sweep would report each residue occurrence). Unresolved forms: **${unresolved.length}**.`)
  md.push('')
  md.push('## Per-stratum counts')
  md.push('')
  md.push('| Stratum | In checker domain | Tracked files | Distinct forms | Occurrences | Checker hits (baseline) |')
  md.push('|---|---|---|---|---|---|')
  for (const s of strataStats) md.push(`| ${s.name} | ${s.domain ? 'yes' : 'no'} | ${s.files} | ${s.distinct} | ${s.occurrences} | ${s.domain ? s.checkerHits : 'n/a'} |`)
  const hitSum = strataStats.filter((s) => s.domain && s.name !== 'docs-site').reduce((a, s) => a + s.checkerHits, 0)
  md.push('')
  md.push(`Checker hits summed over the domain strata, docs-site excluded: ${hitSum} (equals the full-domain total below; with docs-site: ${hitSum + (strataStats.find((s) => s.name === 'docs-site')?.checkerHits ?? 0)}).`)
  md.push('')
  md.push(`Distinct forms over all strata: ${forms.size}. Binary files skipped by the enumeration: ${binarySkipped}.`)
  md.push('')
  md.push('## Trees outside the plan\'s domain list')
  md.push('')
  md.push('| Tree | Decision | Reason |')
  md.push('|---|---|---|')
  md.push('| `plans/` | unread | Dated planning records, like `.context/praxis/specs/`; they name `sek/v1`, `_sek_data` and the usage table as history. |')
  md.push('| `cli/` | joins the domain | The CLI source; its forms are the `sek` CLI and `.sek.yml` (allowlisted, D5) and test temp names. |')
  md.push('| `vite-plugins/` | joins the domain | Read by the free build; holds `SEK_BUILD_PROFILE` (dev-only environment variable, allowlisted). |')
  md.push('| `playground/` | joins the domain | Design-system pages; only `--sek-*` CSS variables (allowlisted, D5); its one `wcp` spelling is inside a binary PNG, which the checker skips. |')
  md.push('| `site/config/` and the other tracked `site/` scaffolding | joins the domain (root `site`) | `development.php` names the `SEK_E2E_FIXTURES` environment variable (allowlisted). |')
  md.push('| `build-profiles/`, `public/`, `release-mirror/`, `wporg-assets/` | join the domain | Cheap to read; brand text and CSS variable names only. |')
  md.push('| `.frameworks/` | unread | Portable framework definitions and lessons; `create-next-tasks/SKILL.md:221` cites `sek_pro_fs`/`sekp_fs` as a dated go-live example. |')
  md.push('| `.claude/` | unread | Agent settings and skills; one form (`sek-preview-payload-capture`, a snippet name), no PHP-registered name. |')
  md.push('| `skill-analysis/`, `.vscode/` | unread | Dated analyses and editor settings; zero forms. |')
  md.push('| `marketing-site/` | unread | A nested repository the spec domain omits; its only swept-token text is `wcp` inside lockfile integrity hashes; psl-2-6 rebuilds its kit ZIP from the themes, which the domain reads. |')
  md.push('| `.context/` | excluded by rule | Historic praxis records; psl-2-6 edits the live praxis files it owns by hand. |')
  md.push('| `docs-site/` | read with `--include-docs` | A nested repository; the spec domain includes it. |')
  md.push('')
  md.push('## Disposition summary')
  md.push('')
  md.push('| Disposition | Reconciliation lines |')
  md.push('|---|---|')
  for (const [k, v] of [...dispCounts].sort()) md.push(`| ${k} | ${v} |`)
  md.push(`| verified-absent | 2 |`)
  md.push('')
  md.push('## Baseline (`npm run check:prefix`)')
  md.push('')
  md.push('| Run | Exit | Last line |')
  md.push('|---|---|---|')
  md.push(`| full domain | ${full.code} | \`${full.lines.at(-1)}\` |`)
  md.push(`| \`--include-docs\` | ${docs.code} | \`${docs.lines.at(-1)}\` |`)
  for (const p of perSlice) {
    md.push(`| \`--slice ${p.s}\` | ${p.code} | \`${p.last}\` |`)
    md.push(`| \`--slice ${p.s} --include-docs\` | ${p.codeDocs} | \`${p.lastDocs}\` |`)
  }
  md.push('')
  md.push('## Forms')
  md.push('')
  md.push('Each line carries exactly one disposition. A form with several lines is a context split (see Method): each line ends with its share, `(n of total)`, and the shares sum to the form\'s total. Most splits arise only because the same text also occurs in an unread tree.')
  md.push('')
  md.push('| Form | Strata (occurrences) | Disposition |')
  md.push('|---|---|---|')
  md.push(...outLines)
  md.push('')
  md.push('## Verified absent')
  md.push('')
  md.push('| Form | Evidence |')
  md.push('|---|---|')
  md.push('| `__googleMapsCallback__` | Zero tracked hits (`git ls-files -z \\| xargs -0 rg -n -F __googleMapsCallback__` and the docs-site equivalent print nothing); the name appears only in the gitignored third-party bundle `site/web/app/plugins/section-editor-kit/dist/assets/GoogleMapsProvider-*.js` (@vis.gl/react-google-maps). No swept token. Allowlist rule `google-maps-library-globals` records it. |')
  md.push('| `gm_authFailure` | Same evidence and rule as `__googleMapsCallback__`; a name Google requires. |')
  md.push('')
  writeFileSync(OUT, md.join('\n'))
  console.log(`wrote ${OUT}: ${forms.size} forms, ${outLines.length} lines, residue ${residue.length}, unresolved ${unresolved.length}`)
  return residue.length === 0 && unresolved.length === 0 ? 0 : 1
}

process.exitCode = await main()
