source_url: https://github.com/worldofth/section-editor-kit-source (status 200 on 2026-12-01)
mkt_head_before: 6739371
docs_head_before: f03fef3
mkt_gates: type-check exit 0 (0 errors); test exit 0, 6 files / 148 tests passed; build exit 0
docs_gates: type-check exit 0 (0 errors); test exit 0, 6 files / 181 tests passed; build exit 0
redirects_in_dist: mkt cmp exit 0; docs cmp exit 0
workflow_actions: checkout@v5 and setup-node@v5 both present (Block B workflow half: ok/ok); inputs checked: setup-node `node-version-file` (exists in v5); checkout passes no `with:`; v5 `runs.using` is `node24` for both
mutants: 14 run; 14 tripped
check_prefix_docs: `[check-prefix] clean: 0 hits (1159 files scanned, 64 binary skipped)`; exit 0

## What was implemented

Both sites now link the public source repo from their footer with the label `Source on GitHub`. Each site ships a `public/_redirects` holding the `*.netlify.app` host rule (go-live follow-up L-1), and the purge workflow is on `actions/checkout@v5` and `actions/setup-node@v5`. Each site's `built-output.test.ts` asserts the link scoped to the footer region on every built page, the first rule line of `dist/_redirects`, and (marketing) keeps the plugin-link guard while excluding exactly the source URL.

## The note and how it closed

`COORDINATION-NOTE (open): [psl-4-4 → psl-5-2]` (newest copy `progress/session-034.md:132`, original `session-032.md:58`): live repo `https://github.com/worldofth/section-editor-kit-source`, snapshot commit `b036539528e4ecc9933be7c71c31263fa5fa4be5`. Closed here: both sites link the repo URL (not the commit). `curl -sS -o /dev/null -w '%{http_code}'` on the repo answered `200` on 2026-12-01.

`COORDINATION-NOTE (open): [psl-5-1 → psl-5-2]` (`session-034.md:142`): full gate after the docs-site commit. Closed: gate 3 below reads `clean: 0 hits`, exit 0 (docs-site HEAD `f03fef3` holds psl-5-1's commit).

README half of "the README links back": `release-source/README.md` line 3 already links both sites (spec Requirements, Sites and launch); no edit, recorded only.

## Repo state before editing

- marketing-site: HEAD `6739371`, `git status --porcelain` empty. Unpushed (`origin/main..main`): `6739371 [psl-2-6]: chore - Rebuild starter-kit ZIP for the sekeditor rename`, `63b529e [gl-review-full]: test - Assert the AWS purposes clause in privacy test`.
- docs-site: HEAD `f03fef3`, `git status --porcelain` empty. Unpushed: `f03fef3 [psl-5-1]: docs - Rename the documented API to sekeditor and refresh the field reference`, `4854cb1 [psl-3-5]: docs - Add the 1.0.1 changelog entry`, `a80ed71 [psl-2-5]: chore - Rename admin page slugs in screenshot manifest`.
- psl-5-1 created no `docs-site/public/_redirects` (no slug changed, 35 routes before and after), so the docs file is new and holds only the host rule.

## Edits (file, before, after)

marketing-site:
- `src/config/urls.ts`: after `pluginRepoUrl`, added `/** The public source snapshot (the repository the footer's "Source on GitHub" link opens). */ export const sourceRepoUrl = 'https://github.com/worldofth/section-editor-kit-source';`.
- `src/components/sections/Footer.astro`: header comment "there is no external URL in this section to route through src/config/urls.ts." became "the one external URL in this section, the "Source on GitHub" link in the bottom row, reads sourceRepoUrl from src/config/urls.ts (psl-5-2)."; added `import { sourceRepoUrl } from '../../config/urls'`; added `<a href={sourceRepoUrl} class="…same classes as Privacy and Terms…">Source on GitHub</a>` after Terms in the bottom row (rendered on every page).
- `public/_redirects` (new): two `#` comment lines (why: one indexable copy once noindex is off; first matching rule wins so the rule stays first) and `https://sek-marketing-site.netlify.app/* https://www.sectioneditorkit.com/:splat 301!`.
- `.github/workflows/purge-form-submissions.yml`: `actions/checkout@v4` to `@v5`; `actions/setup-node@v4` to `@v5`.
- `src/lib/__checks__/built-output.test.ts`: new `describe('dist/_redirects')` (first rule line equals the host rule; rule lines equal `[HOST_RULE]`), new `describe('every built page links the source repository from the footer')` (one `<footer` per page; inside it exactly one anchor with `href` equal to the literal source URL and text `Source on GitHub`; comments stripped, every `.html` under `dist/` incl. `404.html`), and in the product-state describe a literal `SOURCE_REPO_URL` plus `.filter((href) => href !== SOURCE_REPO_URL)` appended to `pluginAnchors` (filter regex and the release-asset assertion unchanged).

docs-site:
- `src/config/urls.ts` (new, chosen over `plugin.ts`): `export const SOURCE_REPO_URL = 'https://github.com/worldofth/section-editor-kit-source';`. Reason: `plugin.ts`'s header and constants are the plugin-download and analytics-labelling constants; a source-repo constant there would read as a download constant.
- `src/components/Footer.astro`: imported `SOURCE_REPO_URL`; added `<a href={SOURCE_REPO_URL}>Source on GitHub</a>` as the fourth link in the `sek-site-links` nav (after Privacy).
- `public/_redirects` (new): same two comment lines and `https://sek-docs-site.netlify.app/* https://docs.sectioneditorkit.com/:splat 301!`.
- `src/lib/__checks__/built-output.test.ts`: new `describe('dist/_redirects')` (as marketing); footer helpers (`footerNavs`, `footerLinks`) scoped to `<nav aria-label="Section Editor Kit sites"` with comments stripped; the existing `FOOTER_HREFS` check now reads the hrefs of that nav's anchors instead of `html.includes('<a href="…"')`; new test "has exactly one footer nav per page, holding one "Source on GitHub" link to the source repo" (literal URL).

Label against the voice rulebook (`voice-rulebook.md`): sentence case (H2), no em dash, no banned term among the 19; the plan's label `Source on GitHub` kept (GitHub is a proper noun).

## Starlight read (header social link)

`docs-site/astro.config.mjs` has no `social` key (`rg -n social` finds nothing). Installed source `docs-site/node_modules/@astrojs/starlight/dist/components/SocialIcons.astro` line 5 reads `const links = config.social || [];`, so with no key the header emits no social link; `Header.astro` only wraps that component in `.social-icons`. The built `docs-site/dist/index.html` has no `github.com` link besides the download-page script constant. The footer link is the only source link; no header social link added.

## Analytics and privacy reading

Both `marketing-site/src/lib/analytics/index.ts` and `docs-site/src/lib/analytics/index.ts` (byte-identical but for the drift-guard block) fire `outbound_plugin_click` on any anchor whose resolved host equals `pluginHost` (`github.com` while `PLUGIN_SOURCE` is `github`); the listener's comment records "any github.com link fires this event, not only the plugin download (accepted, gl-4-1)". The source link is a `github.com` anchor, so a click on it fires the event with `source: github`. No analytics code and no privacy copy changed (maker decision, 2026-12-01).

For psl-5-review: the event `outbound_plugin_click` now also counts clicks on the footer `Source on GitHub` link (both sites). The privacy page's wording is `privacy.astro:71` "On both sites, an event records a click on a link to GitHub, where the plugin is downloaded; on the marketing site, an event also records a click on the starter-kit download." and `privacy.astro:59` "Following the plugin's download link takes you to github.com, which sets its own cookies under GitHub's own privacy statement." The first sentence stays literally true (a click on a link to GitHub); its trailing clause "where the plugin is downloaded" describes GitHub, not the link, and the second sentence names only the download link, so the review can judge whether the source repo needs naming.

## Mutants (one per asserted attribute; scratch `cp -a` copy with real `node_modules`, each mutated line quoted by the script before the run; `perl \Q…\E` edits; real tree untouched)

| # | Site | Mutant | Exit | Assertion tripped |
|---|---|---|---|---|
| 1 | mkt | Footer.astro `href={sourceRepoUrl}` to `href="…/section-editor-kit-sourcex"` | 1 | footer source link count (`404.html`: expected [] length 1) and the plugin-link guard (`404.html: plugin link`) |
| 2 | mkt | `sourceRepoUrl` constant to `…-sourcex` | 1 | same two as #1 (the tests hold a literal) |
| 3 | mkt | label `Source on GitHub` to `Source on Github` | 1 | footer source link text (`expected 'Source on Github'`) |
| 4 | mkt | link moved after `</footer>` | 1 | footer source link count |
| 5 | mkt | footer `href` set to `https://github.com/worldofth/section-editor-kit` (plugin repo) | 1 | plugin-link guard trips (`plugin link`), plus footer link count; proves the exclusion is exact |
| 6 | mkt | `_redirects` `301!` to `302` | 1 | first rule line equals host rule; no other rule line |
| 7 | mkt | `_redirects` host `sek-marketing-site` to `sek-marketing-sitex` | 1 | same two |
| 8 | docs | Footer.astro `href={SOURCE_REPO_URL}` to `…-sourcex` | 1 | footer source link count |
| 9 | docs | `SOURCE_REPO_URL` constant to `…-sourcex` | 1 | footer source link count |
| 10 | docs | label to `Source on Github` | 1 | footer source link text |
| 11 | docs | link moved after `</nav>` | 1 | footer source link count |
| 12 | docs | existing Privacy link moved after `</nav>` (proves `FOOTER_HREFS` is now scoped) | 1 | `404.html: footer link https://www.sectioneditorkit.com/privacy/` |
| 13 | docs | `_redirects` `301!` to `302` | 1 | first rule line; no other rule line |
| 14 | docs | `_redirects` host `sek-docs-site` to `sek-docs-sitex` | 1 | same two |

14 run, 14 tripped; none passed. The live 301 itself is host behaviour and is not claimed here.

## Gates

1. marketing-site: `npm run type-check` exit 0 (0 errors, 0 warnings); `npm run test` exit 0, Test Files 6 passed, Tests 148 passed (voice gate included; the suite rebuilds first); `npm run build` exit 0. `git -C marketing-site status --porcelain` lists only my five paths (`.github/workflows/purge-form-submissions.yml`, `Footer.astro`, `urls.ts`, `built-output.test.ts`, `public/_redirects`); `public/downloads/starterkit-kit.zip` not rewritten. Rule (d) by content: `KIT_ZIP_OUT_DIR=<scratch> npm run build:kit` exit 0, `sha256sum` scratch zip and committed zip both `28fd5c405922937c68230c8995b0c2d1d984dc0d29b5135b8cfab6aea63b2041`.
2. docs-site: `npm run type-check` exit 0; `npm run test` exit 0, Test Files 6 passed, Tests 181 passed; `npm run build` exit 0. `git -C docs-site status --porcelain` lists only my four paths (`Footer.astro`, `built-output.test.ts`, `public/_redirects`, `src/config/urls.ts`); no `_generated/*.mdx` change.
3. `npm run check:prefix -- --include-docs` from the root: `[check-prefix] clean: 0 hits (1159 files scanned, 64 binary skipped)`, exit 0.
4. Monorepo `git status --porcelain`: empty before this handoff (the nested repos' changes are not visible to it); this task's `handoffs/` is the only monorepo change.
5. Block B workflow half, run locally: `ok: actions/checkout is on @v5`, `ok: actions/setup-node is on @v5`. Published v5 `action.yml` (`https://raw.githubusercontent.com/actions/{checkout,setup-node}/v5/action.yml`, both HTTP 200): checkout `runs.using: node24`; setup-node `runs.using: 'node24'`, and its inputs list contains `node-version-file`. The workflow's only `with:` input is `node-version-file: .nvmrc`.
6. `dist/_redirects` byte-equal to `public/_redirects`: `cmp` exit 0 on both sites.

## Deviations

None.

In-scope fixes: a first type-check run failed with TS18048 (`'footer' is possibly 'undefined'`) on my new marketing test; fixed by a `?? ''` default.

## Coordination notes

- COORDINATION-NOTE (open): [psl-5-2 → psl-5-3] deploy both sites from marketing-site `main` and docs-site `main` (both ahead of `origin/main`; the unpushed commits are listed above plus this task's edits once the orchestrator commits them); then run `operations/launch.md` Block B's precondition script against the live hosts: both `*.netlify.app` hosts must answer 301 to the custom domains (the redirect is not proven here) (deferred: host behaviour exists only after the deploy).
- COORDINATION-NOTE (open): [psl-5-2 → psl-5-review] the privacy-wording judgement above (`outbound_plugin_click` now also counts source-link clicks) (deferred: review-only decision).
- Closed: [psl-4-4 → psl-5-2] and [psl-5-1 → psl-5-2] as above.

## Lessons applied

- `verify-framework-specifics-against-installed-source`: read Starlight's `SocialIcons.astro` in `docs-site/node_modules` (`config.social || []`) rather than assuming the header, and read each action's published v5 `action.yml` over `curl` (`runs.using`, `node-version-file` input) instead of trusting memory.
- `one-mutant-per-asserted-attribute`: 14 scratch mutants, one per attribute (href in component, href in config, label, region, plugin-repo href, redirect status, redirect host, plus the docs Privacy-scoping mutant); each exit 1 with its assertion quoted.
- `nested-repo-extraction-inheritance-breaks`: every search and git command named `marketing-site` or `docs-site` explicitly (`git -C`, in-repo `rg`), since root `rg` skips nested repos; `check:prefix` run from the root for the docs stratum.

## For psl-5-3

| Site | LIVE_CHECK_PATH | LIVE_CHECK_NEEDLE | Confirmed in built page |
|---|---|---|---|
| marketing (`https://www.sectioneditorkit.com`) | `/` | `https://github.com/worldofth/section-editor-kit-source` (rendered as `<a href="https://github.com/worldofth/section-editor-kit-source" class="underline …">Source on GitHub</a>` in `<footer>`) | yes, `marketing-site/dist/index.html` |
| docs (`https://docs.sectioneditorkit.com`) | `/` | `https://github.com/worldofth/section-editor-kit-source` (rendered as `<a href="…-source" class="astro-jo6i4kqk">Source on GitHub</a>` in `<nav aria-label="Section Editor Kit sites">`) | yes, `docs-site/dist/index.html` |

Redirect rule lines (each is the first and only rule line of its `_redirects`):
- marketing: `https://sek-marketing-site.netlify.app/* https://www.sectioneditorkit.com/:splat 301!`
- docs: `https://sek-docs-site.netlify.app/* https://docs.sectioneditorkit.com/:splat 301!`

Changed paths (all uncommitted, the orchestrator commits each nested repo):
- marketing-site: `src/config/urls.ts`, `src/components/sections/Footer.astro`, `public/_redirects` (new), `.github/workflows/purge-form-submissions.yml`, `src/lib/__checks__/built-output.test.ts`
- docs-site: `src/config/urls.ts` (new), `src/components/Footer.astro`, `public/_redirects` (new), `src/lib/__checks__/built-output.test.ts`
- monorepo: `.context/praxis/specs/public-source-launch/tasks/psl-5-2/handoffs/`

The GitHub workflow runs on its schedule on GitHub after the push; a run on `@v5` is for psl-5-3 or the review to read.
