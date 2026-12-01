# Review-Fix Result — ds-9.5-review (Phase 9.5)

Scope executed exactly per `handoffs/human-decision-result-1.md`: REQUEST_CHANGES (fix all) on the single code finding L1, plus Approve on both template recommendations (T1, T2). No re-scoping, no sub-agents, no git commands (orchestrator commits after documentation).

## Fixes Applied

### L1 (code finding) — `docs-site/src/content/docs/defining-sections/cli.mdx`

**Resolution: layout-agnostic reframe** (the human's preferred "fix" option a), not option b.

Verified the real coupling before editing:
- `cli/lib/config.js` `findConfigFile()` (lines 12–21) searches **upward** from `process.cwd()` for `.sek.yml` — so the *theme path* where you `cd` is genuinely layout-agnostic; a theme can sit anywhere.
- The only monorepo-coupled facts are (a) `cli/lib/config.js` line 59 resolving the non-bundled plugin at `../../site/web/app/plugins/section-editor-kit`, and (b) the worked example's `node ../../../../../cli/bin.js` whose five `../` segments counted up from `site/web/app/themes/starterkit-classic`. That fixed `../` depth is what was coupled to the theme path — not the theme path itself.

The fix keeps path and invocation coherent by making *both* generic so neither asserts a specific depth the other must match:
- Prose: "every theme under `site/web/app/themes/` is" → "a theme under `wp-content/themes/` is".
- Worked example:
  - `cd site/web/app/themes/starterkit-classic` → `cd wp-content/themes/your-theme`
  - `node ../../../../../cli/bin.js add-section promo` → `node /path/to/sek/cli/bin.js add-section promo`
  - Prose "pointing it at `cli/bin.js`'s path relative to where you are" → "pointing it at the `cli/bin.js` in your SEK checkout" (removes the misleading fixed-relative-depth claim; the CLI checkout location is independent of the WP theme location in a real install).

This removes both `site/web/app/themes/` hits (former lines 42, 47) and eliminates the depth-vs-path contradiction rather than swapping one incoherent form for another. The per-command examples (`node cli/bin.js add-section promo` etc. at the section bodies) were already layout-agnostic and were left untouched. Option b (close-as-intentional with an on-page rationale) was NOT needed — the CLI's theme-resolution genuinely operates outside the monorepo layout, so the reframe is truthful.

### T1 (template, medium) — `.context/praxis/templates/documentation/deviation.md`

Added a one-paragraph instruction in Step 3b (the enumerate-then-reconcile home of this template), immediately after the "Mandatory self-grep verification" block: **"Derive any completeness-contract prose total from the reconcile table — never re-count it in narrative."** It requires any headline total in a completeness-audit / enumerate-then-reconcile artefact (session file or documentation-result handoff) — (shot, page) embed pairs, deferred rows, reconciled records — to be copied from the reconcile table's row sum (`total = Σ table rows`), not counted independently. Cites the evidence: ds-9.5-5 "19" vs enumerated 18, ds-9.5-6 "15" vs manifest.

### T2 (template, low) — `.context/praxis/templates/generator/general.md`

Added a one-paragraph instruction ("Phase-wide path-normalization convention → phase-wide residue anti-grep") directly after the existing "Portability sweep before handoff" residue-guidance paragraph. It requires that when a phase carries a repo-path normalization convention (e.g. `site/web/app/themes/` → `wp-content/themes/`), the residue anti-grep on **every** page-editing task in that phase include the old path token, not only tasks whose scope names the normalization. Cites the evidence: ds-9.5-1's residue sweep omitted the token and left the L1 leak while ds-9.5-2/ds-9.5-8 normalized it.

## Validation Gate

| Check | Result |
|-------|--------|
| `cd docs-site && npm run build` | **PASS** — exit 0, 33 pages built, "[build] Complete!" |
| Residue sweep `rg 'site/web/app/themes' docs-site/src/content/docs/` | **0 hits** (exit 1 = no matches) — clean per the layout-agnostic reframe |

The only build warning remains `[@astrojs/sitemap] … requires the site astro.config option. Skipping.` — the known, still-deferred domain-binding coordination note (session-023 line 179), pre-existing and not a phase-9.5 regression. The T1/T2 edits touch only `.context/praxis/templates/**` and do not affect the docs build.

## Coordination-Note Disposition

The session-032 `COORDINATION-NOTE (open)` for the ds-9.5-8 → ds-9.5-1 `cli.mdx` `site/web/app/themes/` leak (routed as finding L1) is now resolved: the token is eliminated from the page (0 residue hits). The documentation step should flip that token to `(closed: ds-9.5-review)` when it records this review-fix wave.

## Files Changed (by finding ID)

- **L1**: `docs-site/src/content/docs/defining-sections/cli.mdx`
- **T1**: `.context/praxis/templates/documentation/deviation.md`
- **T2**: `.context/praxis/templates/generator/general.md`

No `git add` / `git commit` run — left for the orchestrator's commit step after documentation.
