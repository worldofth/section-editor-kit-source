# Generator: psl-5-2 — "Source on GitHub" links on both sites, go-live L-1 (*.netlify.app 301 redirects, purge workflow actions @v5)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator adding a link to the public source repo on both sites, and landing go-live follow-up L-1 (the platform-host redirects and the purge workflow's action bump), so that psl-5-3 can deploy both sites and Phase 6 can turn noindex off. Follow `.context/praxis/templates/generator/general.md`: § How to Work, § Boundaries and § Output Format, and its **`self-contained-astro-subpackage` sub-profile** (§ "Mode-B sub-profile"), including its eight rebuild-first built-output test rules (read that sub-section; rules (a), (b), (d), (e) and (h) apply here). This task works in two nested repos, `marketing-site` and `docs-site`; search each with an explicit path or from inside it, because root `rg` skips them (lesson `nested-repo-extraction-inheritance-breaks`).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Make one scratch dir with `mktemp -d`, print its path once, and reuse that literal path as `$tmp` in every later command (shell state does not persist between calls); write each multi-line check to a file there and run it with `bash <file>`. Spec path: `.context/praxis/specs/public-source-launch`. Shorthands: `MKT` = `marketing-site`, `DOCS` = `docs-site`.

## Why this task exists

Spec Requirements, Sites and launch: "Both sites link to the source repo, and the README links back." "Both `*.netlify.app` hosts redirect to the custom domains." Spec D16: the launch is "preceded by go-live follow-up L-1 (`*.netlify.app` redirects, `actions/*` to `@v5`)". `operations/launch.md` Block B's precondition (`/data/projects/wp-component-editor/operations/launch.md`, "What must be true first", and its precondition script ending `PRECONDITION: both platform hosts redirect`) names both changes exactly; psl-5-3 deploys them and its verifier runs that script against the live hosts. The README already links both sites (`release-source/README.md` line 3), so the "links back" half needs no edit here: confirm it and record it.

## Predecessor output: read live before you plan

- The open note addressed here: `rg -n '^COORDINATION-NOTE \(open\): \[[^]]*→ psl-5-2' .context/praxis/specs/public-source-launch/progress/`. At authoring it is `[psl-4-4 → psl-5-2]` (newest at `progress/session-033.md:122`): the live source repo is `https://github.com/worldofth/section-editor-kit-source`, holding snapshot commit `b036539528e4ecc9933be7c71c31263fa5fa4be5`. Link the repo URL, not the commit: psl-6-5's closure re-export adds a commit, and the link must survive it.
- psl-5-1's newest `handoffs/generator-result-*.md` and documentation result (Deviations, and anything addressed `For psl-5-2:`). psl-5-1 edits docs-site pages and the field reference, not the footer or `src/config/`; its commit sits on docs-site's local `main` ahead of `origin/main`. Start from that tree.
- Before editing, record each repo's state: `git -C <site> rev-parse --short HEAD` (the `mkt_head_before` and `docs_head_before` header lines), `git -C <site> status --porcelain` (expected empty), `git -C <site> log --oneline origin/main..main` (the unpushed commits: at authoring marketing-site holds psl-2-6's kit ZIP and a gl-review-full test commit, docs-site psl-3-5's changelog and psl-2-5's manifest commit, plus psl-5-1's). Quote them.

## Read first (runtime-read list)

- `MKT/src/config/urls.ts` (`pluginRepoUrl`, its comment style; the file is the site's external-URL surface), `MKT/src/components/sections/Footer.astro` (the bottom row holding the Privacy and Terms links; the `links` slot is filled per page, so put the new link in the component's own row, which every page renders; its header comment says there is no external URL in the section, which becomes false), and every page that renders the footer (`rg -l 'sections/Footer' marketing-site/src`).
- `DOCS/src/components/Footer.astro` (the `sek-site-links` nav after Starlight's `<Default />`), `DOCS/src/config/plugin.ts` (the docs site's config constants), `DOCS/astro.config.mjs` (no Starlight `social` key: confirm by reading the installed Starlight source under `docs-site/node_modules/@astrojs/starlight` what the header would emit, lesson `verify-framework-specifics-against-installed-source`, already-emitted facet; a footer link is the deliverable, do not add a header social link).
- The analytics listener on both sites: `MKT/src/lib/analytics/index.ts` and `DOCS/src/lib/analytics/index.ts` (any click on a `github.com` link fires `outbound_plugin_click` while `PLUGIN_SOURCE` is `github`; the breadth was accepted at go-live gl-4-1, see the comment in `MKT/src/components/Analytics.astro`), and `MKT/src/pages/privacy.astro` (the sentence "On both sites, an event records a click on a link to GitHub, where the plugin is downloaded" and "Following the plugin's download link takes you to github.com …").
- `MKT/public/_headers` and `DOCS/public/_headers` (header rules only; neither repo had a `_redirects` file at task creation, but psl-5-1 creates `DOCS/public/_redirects` if it found a changed docs slug: check its record and the file), each site's `netlify.toml`, and each site's `src/lib/__checks__/built-output.test.ts`. Two existing tests matter here. The docs suite asserts `FOOTER_HREFS` on every built page with a whole-page `includes`, which a link elsewhere on the page also satisfies. The marketing suite's test "points every plugin download link at the GitHub release asset, and drops none" (in the describe block "product state in the built pages (PLUGIN_SOURCE github, PRO_AVAILABLE false)") collects every anchor whose `href` matches `/github\.com|wordpress\.org|wordpress-org|section-editor-kit|freemium/i` (`pluginAnchors`) and requires each to equal the release-asset URL; your new source link matches that filter, so it would fail on every page. Its expected URL is written as a literal on purpose (its comment: importing would make the test mirror the code).
- `MKT/.github/workflows/purge-form-submissions.yml` (`actions/checkout@v4` and `actions/setup-node@v4` at authoring) and `MKT/scripts/purge-form-submissions.test.ts`.

## What to do

### 1. The source link

- Marketing: add `export const sourceRepoUrl = 'https://github.com/worldofth/section-editor-kit-source';` to `urls.ts` beside `pluginRepoUrl`, with a one-line doc comment in the file's style ("The public source snapshot …"). In `Footer.astro`, import it and add a link labelled `Source on GitHub` to the bottom row beside Privacy and Terms, with the same classes as its siblings. Update the header comment so it is true.
- Docs: add a `SOURCE_REPO_URL` constant to `DOCS/src/config/plugin.ts` (or a new `src/config/urls.ts` if the comment in `plugin.ts` would make it read as a plugin-download constant; record the choice), and a fourth link `Source on GitHub` in the `sek-site-links` nav.
- Read the label against the voice rulebook (`.context/brand/subjects/wp-component-editor/system/voice-rulebook.md`, sentence case, no banned term). The label is the plan's text; keep it unless the rulebook forbids it, and say so.
- **Analytics (maker decision at task creation, 2026-12-01):** change no analytics code and no privacy copy. A click on the source link fires `outbound_plugin_click` (the accepted github.com breadth), and the privacy sentence "an event records a click on a link to GitHub" stays literally true. Confirm both by reading the listener, and write one `For psl-5-review:` line stating that the event now also counts source-link clicks and quoting the two privacy sentences, so the review can judge the wording.
- Confirm the target answers: `curl -sS -o /dev/null -w '%{http_code}\n' https://github.com/worldofth/section-editor-kit-source` (expect 200; record what you get).

### 2. The platform-host redirects

Create `MKT/public/_redirects`, and create `DOCS/public/_redirects` or, if psl-5-1 already created it for a changed slug, insert the host rule and its comment above psl-5-1's lines (keep psl-5-1's lines unchanged; the host rule goes first because Netlify processes the first matching rule, reading top to bottom, and the host rule must win on the platform host). Each file carries one host rule line exactly as `launch.md` Block B gives it (marketing: `https://sek-marketing-site.netlify.app/* https://www.sectioneditorkit.com/:splat 301!`; docs: `https://sek-docs-site.netlify.app/* https://docs.sectioneditorkit.com/:splat 301!`), plus a short `#` comment saying why (the duplicate indexable copy once noindex is off). Astro copies `public/` into `dist/` verbatim; prove it with the build (`dist/_redirects` byte-equal to `public/_redirects`, `cmp`). The redirect itself is host behaviour: it can only be proven on the live host after psl-5-3's deploy (lesson `live-checks-read-served-bytes`). Today both platform hosts answer `200` (read at task creation). Do not claim the 301 works; record it as psl-5-3's check.

### 3. The workflow bump

In `purge-form-submissions.yml`, `actions/checkout@v4` → `@v5` and `actions/setup-node@v4` → `@v5`. Read each action's published v5 `action.yml` (`gh` is not installed here): `curl -sS -o "$tmp/checkout-v5.yml" -w '%{http_code}\n' https://raw.githubusercontent.com/actions/checkout/v5/action.yml` and the same for `https://raw.githubusercontent.com/actions/setup-node/v5/action.yml` (both answered 200 at task creation), and confirm every `with:` input the workflow passes still exists in v5 (at task creation the only one is `node-version-file`, on setup-node); record the inputs checked and each file's `runs.using` line. Run `launch.md` Block B's precondition script's workflow half locally (the two `rg -qF "uses: ${action}@v5"` lines) and quote it. The workflow runs on GitHub on its schedule; a run after the deploy is psl-5-3's or the review's to read, not yours.

### 4. Built-output tests (one mutant per asserted attribute)

Extend each site's `src/lib/__checks__/built-output.test.ts`:

- **The source link, scoped to the footer.** Extract the footer region (marketing: the `<footer` element; docs: the `<nav aria-label="Section Editor Kit sites"` element) from every built page (rule (a): walk every `.html` under `dist/`, `404.html` included; rule (b): strip comments first) and assert, inside that region, an `<a` whose `href` equals the source URL and whose text is `Source on GitHub`. Write the expected URL as a literal in each test, `'https://github.com/worldofth/section-editor-kit-source'`, as the marketing suite does on purpose: importing the constant would make the test mirror the code. On the docs suite, scope the existing `FOOTER_HREFS` check to the same nav element while you are there, so it cannot be satisfied by a link elsewhere on the page.
- **The marketing plugin-link guard keeps guarding.** In the "points every plugin download link at the GitHub release asset, and drops none" test, exclude exactly the source-repo URL literal from `pluginAnchors` (an equality check on the whole `href`, not a looser regex), and leave the filter regex and the release-asset assertion otherwise unchanged. Never weaken the download guard to make the new link pass.
- **The redirect line.** Assert `dist/_redirects` contains exactly the site's host rule line (the full line, host, splat, status and `!`), as its first rule line; on docs, also any slug lines psl-5-1 added, unchanged. The existing `dist/_headers` assertions stay as they are.
- **Mutants** (lesson `one-mutant-per-asserted-attribute`; rules (e) and (h)), on a `cp -a` scratch copy of each site with a real `node_modules` copy, each applied with a literal-safe edit and the mutated line quoted before the run: the link's `href` changed in the Footer component; the same `href` change made in the config constant instead (both must trip, because the tests hold a literal); the label changed; the link moved out of the footer into the page body (the region assertion must trip); on marketing, the footer `href` set to `https://github.com/worldofth/section-editor-kit` (the plugin repo: the plugin-link guard must trip, proving the exclusion is exact); the redirect status `301!` changed to `302`; the redirect host changed. Record each mutant's tripped assertion. A mutant that passes is a defect you fix.

### 5. Gates you run yourself (sequential)

1. `cd marketing-site && npm run type-check`, `npm run test` (the voice gate included), `npm run build`: exit 0 each; record totals. After the build, `git -C marketing-site status --porcelain` lists only your edits: a rewritten `public/downloads/starterkit-kit.zip` is a stop (the committed ZIP must be fresh; rule (d): prove by content with `KIT_ZIP_OUT_DIR=<scratch> npm run build:kit` and `sha256sum` against the committed file, never by restoring it).
2. The same three in `docs-site`; the docs build rewrites `_generated/*.mdx`, which must stay unchanged.
3. `npm run check:prefix -- --include-docs` from the root: `clean: 0 hits`, `exit=0` (Phase 3 Rec 4: this task edits docs-site text, so the docs stratum psl-5-1 closed must stay closed; this is also the first full-gate run after psl-5-1's docs-site commit, which psl-5-1 could only prove in process). An `exit=2` naming a deleted file means psl-5-1's commit did not land: stop and report.
4. `git status --porcelain` in the monorepo lists only this task's `handoffs/`.

## Boundaries

- Files you may change: `MKT/src/config/urls.ts`, `MKT/src/components/sections/Footer.astro`, `MKT/public/_redirects` (new), `MKT/.github/workflows/purge-form-submissions.yml`, `MKT/src/lib/__checks__/built-output.test.ts`; `DOCS/src/config/plugin.ts` (or a new `DOCS/src/config/urls.ts`), `DOCS/src/components/Footer.astro`, `DOCS/public/_redirects` (new, or with the host rule inserted above psl-5-1's lines if psl-5-1 created it; psl-5-1's lines unchanged), `DOCS/src/lib/__checks__/built-output.test.ts`; this task's `handoffs/`. Not the analytics code, not the privacy page, not `_headers`, not `netlify.toml`, not `operations/`.
- Do NOT run `git commit`, `git add`, `git stash`, `git rebase`, `git merge` or `git push` in any repo, and do not trigger the workflow. The orchestrator commits. No sub-agents.

## Lessons to apply

The task's `lessons` array is `[verify-framework-specifics-against-installed-source, one-mutant-per-asserted-attribute, nested-repo-extraction-inheritance-breaks]`. Read each detail file under `.context/praxis/lessons/`. In this task: Starlight's header behaviour and the v5 action inputs are read from installed or published source, not memory; every asserted attribute has its own mutant; every search names the nested repo's path.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`. Open it with bare header lines:

source_url: https://github.com/worldofth/section-editor-kit-source (status <code> on <YYYY-MM-DD>)
mkt_head_before: <short hash before any edit>
docs_head_before: <short hash before any edit>
mkt_gates: <type-check exit; test totals; build exit>
docs_gates: <type-check exit; test totals; build exit>
redirects_in_dist: <mkt cmp exit; docs cmp exit>
workflow_actions: <checkout@v5, setup-node@v5; inputs checked>
mutants: <n run; n tripped>
check_prefix_docs: <line; exit>

Then: the note quoted with how it closed; each repo's state before (status, unpushed commits); every edit (file, before, after); the Starlight read; the analytics and privacy reading and the `For psl-5-review:` line; the mutant table; the `## Gates` section; a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`); Lessons applied, each lesson id verbatim with the concrete step that applied it; and a `## For psl-5-3` section giving, per site, a `<LIVE_CHECK_PATH>` and `<LIVE_CHECK_NEEDLE>` for the source link (for example `/` and the source URL; confirm the needle occurs in that built page), the redirect rule line, and the list of this task's changed paths.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
