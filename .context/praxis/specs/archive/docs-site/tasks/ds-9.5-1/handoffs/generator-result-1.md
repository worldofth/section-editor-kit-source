# Generator Result — ds-9.5-1: CLI packaging + invocation docs

## What was implemented

Added a repo-root `sek` npm script (`"sek": "node cli/bin.js"`) so the
project-specific CLI is runnable via `npm run sek -- <command>`, without
installing it to a global `bin`/PATH — `cli/package.json` stays `private`
with no `bin` field, unchanged. Rewrote both CLI docs pages
(`docs-site/src/content/docs/defining-sections/cli.mdx` and
`docs-site/src/content/docs/reference/cli.mdx`) so their prose, code
examples, and usage blocks describe the real invocation model instead of
a bare global `sek` binary, drop the `build:cli` / `test:cli` /
bundled-path dev-tooling block, and document the CLI's theme-resolution
behaviour (upward `.sek.yml` search from the current working directory)
in terms verified against `cli/lib/config.js`.

Every command name, flag, usage string, and behaviour claim on both pages
was checked against the live `cli/` source (`cli/bin.js`,
`cli/lib/strings.js`, `cli/lib/config.js`, `cli/package.json`,
`cli/commands/add-section.js`, `cli/commands/add-type.js`,
`cli/commands/edit-type.js`) rather than assumed from the prior page text.
The quoted usage block (`Usage: sek <command>` ...) is byte-identical to
`cliStrings.usage` in `cli/lib/strings.js` — confirmed by running
`npm run sek -- --help` and `node cli/bin.js --help` and diffing the
printed output against the page's code fence.

**Additional runtime finding beyond the task's anticipated deviation**: I
live-tested the invocation forms against this repo's actual starter
themes (`site/web/app/themes/starterkit-classic`, `sage`, `starterkit`),
not just `--help`, because the truthfulness pin requires every invocation
form to trace to verified runtime behaviour. `npm run` always executes
its script with the working directory pinned to wherever the owning
`package.json` lives (the repo root) — `npm --prefix <root> run sek`
behaves the same way, it does not preserve the invoking shell's cwd
either. Since `resolveConfig()`'s `.sek.yml` search only walks **upward**
from cwd, and every real theme in this repo lives **below** the repo
root (not above it), `npm run sek -- add-section <handle>` invoked from
the actual repo root cannot find any of this repo's three shipped
themes' `.sek.yml` files — verified directly: it fails with
`Unexpected error: Could not find .sek.yml in any parent directory.`
The working invocation for scaffolding into a theme is `cd` into the
theme (or a subdirectory of it) and invoke `node <path-to-cli>/bin.js
<command>` directly, so the shell's own cwd (not npm's pinned script
cwd) is what the upward search walks from. I verified this end-to-end:
`cd site/web/app/themes/starterkit-classic && node
../../../../../cli/bin.js add-section <handle>` successfully scaffolds
files at the correct theme-relative paths (test probes created and
removed during verification; `git status` confirmed clean before writing
docs).

Both pages now state this plainly: `npm run sek --` is shown for
`--help` (which needs no cwd resolution) and as the "from the repo root"
alternative; the primary form shown throughout the worked command
examples is `node cli/bin.js <command> ...`, run from inside the theme,
with a one-time worked example (`cd site/web/app/themes/starterkit-classic
&& node ../../../../../cli/bin.js add-section promo`) establishing the
pattern in the narrative page. The reference page cross-links to the
narrative page for the full explanation and keeps its own note terse.

## Files changed

- `/data/projects/wp-component-editor/package.json` — added `"sek": "node cli/bin.js"` to the `scripts` block, placed immediately before the existing `build:cli` sibling entry, matching its quote/indent/trailing-comma style. `build:cli` / `test:cli` left untouched (they remain legitimate dev/CI scripts).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/cli.mdx` — rewrote the invocation framing (no global binary; `npm run sek --` vs. inline `node cli/bin.js`), added a "Finding your theme" section explaining the upward `.sek.yml` search and the npm-cwd-pinning caveat with a worked `cd` + relative-path example, converted the `add-section` / `add-type` / `edit-type` worked examples from `$ sek …` to `node cli/bin.js …`, and deleted the "Build and test the CLI itself" block (`build:cli` / `test:cli` / bundled path). Preserved the classic-theme `templatePath` caveat, the three-command coverage, the YAML shapes, and the "Common behaviour" / "Where to go next" sections unchanged in substance.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/reference/cli.mdx` — deleted the "Building and testing the CLI" section (`npm run build:cli` bundled-path block) and extended the existing theme-resolution bullet with the no-global-binary invocation note and a cross-link to the narrative page's fuller explanation. Left the usage block, argument tables, and schema-validation bullets unchanged (already accurate).

## Deviations from plan

1. **`pre_approved: true`, `budget_counted: false`** — Corrected the
   bare-`sek`-global-binary framing to `npm run sek -- <command>` /
   inline `node cli/bin.js <command>`, exactly as directed. Verified
   invocation forms: `npm run sek -- --help` (from the repo root) and
   `node cli/bin.js --help` both print the CLI's real usage text
   byte-identically to `cliStrings.usage`. Verified `resolveConfig()`
   behaviour: it traverses upward from `process.cwd()` looking for
   `.sek.yml` (`findConfigFile` checks the starting directory itself
   first, then each parent, until the filesystem root), and resolves
   `sections` / `postTypes` relative to the directory the config file was
   found in (`themeRoot = dirname(configPath)`) — this is the exact
   behaviour now documented on both pages.

2. **`pre_approved: true`, `budget_counted: false`** — A second,
   unanticipated correction surfaced during live verification (not named
   in the task prompt, but squarely within its truthfulness pin): the
   `npm run sek -- <command>` form, while real and functional for
   `--help`, cannot practically be used to scaffold into any of this
   repo's actual themes when invoked "from the repo root" as the task's
   canonical framing suggested, because `npm run`'s cwd-pinning-to-root
   collides with the CLI's upward-only `.sek.yml` search (themes are
   descendants of the root, never ancestors). I verified this by
   attempting `npm run sek -- add-section <handle>` from the repo root
   against a real theme (fails: "Could not find .sek.yml") and by
   confirming the working alternative (`cd` into the theme, then `node
   <path>/cli/bin.js <command>`, succeeds). Both pages now document this
   accurately rather than presenting `npm run sek --` as a universally
   working scaffolding invocation. This is a correction of an unverified
   assumption baked into the task's own framing, in the same spirit as
   the bare-`sek`-binary correction the task explicitly anticipated —
   recorded here per `spec-assumption-verification` (weight 3) rather
   than left silently undocumented.

## Residue self-check (Step 4)

```
$ rg -n 'build:cli|test:cli' docs-site/src/content/docs/defining-sections/cli.mdx docs-site/src/content/docs/reference/cli.mdx; echo "SWEEP_DONE exit=$?"
SWEEP_DONE exit=1

$ rg -Fn 'plugins/section-editor-kit/cli/sek.js' docs-site/src/content/docs/defining-sections/cli.mdx docs-site/src/content/docs/reference/cli.mdx; echo "SWEEP_DONE exit=$?"
SWEEP_DONE exit=1
```

Both sweeps returned zero matches (`rg` exit 1 = no match). Eyeballed
both pages for any remaining `$ sek ` / bare `sek <command>`
global-binary shell-prompt example not converted to the real form — an
additional `rg -n '\$ sek |[^/\`]sek add-section|[^/\`]sek add-type|[^/\`]sek edit-type'` sweep
also returned zero matches. Headings that name the command grammar (e.g.
`## \`sek add-section <handle>\``) were deliberately left as-is: they
label the command by the name the CLI itself prints in its own usage
text (`cliStrings.usage` / `cliStrings.addSectionUsage`, etc. all say
"sek add-section"), not a literal shell instruction — every literal "type
this in your shell" example was converted to the real invocation form.

## Build (Step 5)

```
$ cd docs-site && npm run build
...
08:41:16 [build] 33 page(s) built in 1.19s
08:41:16 [build] Complete!
```

Exit code 0. Page count (33) matches the pre-change build's page count —
no pages were added, removed, or broken. The pre-existing `[WARN]
[content] Entry docs → 404 was not found` and `[WARN] [@astrojs/sitemap]
The Sitemap integration requires the \`site\` astro.config option`
warnings are unrelated to this task's two files and were present before
this change (confirmed: neither page touches sitemap config or the
`docs` 404 entry).

## Lessons applied

- **`spec-assumption-verification` (weight 3)**: Applied twice — once for
  the task's own anticipated deviation (bare-`sek`-binary framing) and
  once for the additional npm-cwd-pinning finding described above under
  Deviations #2, which was not named in the task prompt but surfaced from
  the same "verify against live source/behaviour, don't trust prior
  framing" discipline. Both are recorded as deviations rather than
  silently absorbed into the rewrite.
- **`test-failures-never-out-of-scope` (weight 5)**: The `docs-build` gate
  was run to completion (`cd docs-site && npm run build`) and confirmed
  green (exit 0, 33 pages, no new warnings) before declaring the task
  done; no red gate was passed forward.

## Coordination notes

None — this task did not touch any sibling task's deliverable, and no
cross-task prerequisite was surfaced. Per the task's Boundaries section,
no other docs page or `cli/` source file was touched.
