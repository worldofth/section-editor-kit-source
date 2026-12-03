# Task Creation Result: psl-5-1

## Task overview

psl-5-1 brings the docs site in line with the rename that shipped as free 1.0.1. It renames the 73 old-form hits that `npm run check:prefix -- --include-docs` reports in 16 docs-site files, tracing each new name to the code of the plugin the page documents. It rewrites the download page's "Updates are manual for now" section for the 1.0.1 updater. It refreshes the docs-site copy of `section.schema.json` from free's committed schema and regenerates the field reference. It proves by a route-list diff whether any page slug changed, which answers the spec's open question. It closes the five coordination notes addressed to it. The docs deploy is psl-5-3's.

## Template catalogue patterns referenced

The generator uses `generator/product-docs-content.md` in its named line-edit adaptation. The truthfulness pin and Disciplines 3, 4 and 5 are kept. Discipline 2 is reduced to text-only screenshot-file edits, because no embed is added. The evaluator adapts `evaluator/prompt.md`, chosen by the selection rule (no PHP gate), using its Isolated Sub-Package Phase Profile and Docs Truthfulness Audit. A mutant check comes from lesson `one-mutant-per-asserted-attribute`, because the task rewrites a test. Documentation uses `documentation/standard.md` with the runtime switch, in psl-3-5's two-repo commit shape.

## Validations rationale

The validations are `[docs-type-check, docs-test, docs-build, docs-check-field-reference, check-docs-links, check-prefix]`, and all six tokens exist in `config/commands.json`. The docs tokens cover the edited sub-package, and `docs-test` runs the voice gate. `docs-check-field-reference` was added at authoring, because the task regenerates the fragments. `check-docs-links` is the root gate that reads the docs checkout. `check-prefix` runs with `--include-docs`, which is the stratum this task closes (Phase 3 Rec 4), and also without the flag to keep the monorepo clean. Root type-check, lint, test and build are not applicable once the evaluator has confirmed that the root configs exclude `docs-site`.

## Prompt design choices

The plan's psl-5-1 bullets were checked against the live tree, and four facts changed the prompt:

- **The schema refresh is not cosmetic.** The two copies differ only by the `global-section` arm (90 lines). `generate.mjs` removes orphaned fragments (`rmSync` near `:265`), so `_generated/global-section.mdx` is deleted. That breaks `field-types-catalogue.mdx:32`/`:141` (the import and its use) and `generate.test.ts:193`. The generator must fix both and make the `PREMIUM_ALLOWLIST` comment true.
- **The download note is the fifth note.** It was not in the plan's page list.
- **The changelog's pre-rename pair is allowlisted.** It is excluded from the 73 hits, and the prompt protects it.
- **The sidebar label sits at `astro.config.mjs:86`.** Only its label changes. The slug stays.

The prompt orders the work as follows: baseline (sweep and route list), rename with a truthfulness table, the download section, the schema and its consumers, the slug proof, the screenshot texts, then the closing sweep. A pixel-level old name in a capture is routed to psl-5-review, never re-shot here. The generator also hands psl-5-3 a live check needle.

## Concerns and risks

The catalogue's replacement entry for `global-section` is new reader-facing prose. Discipline 4 governs it, and no copy gate reviews it, so the evaluator's leak and voice greps and the phase review are its checks. Facet (a) needs care on Pro pages. Each name takes its mapping row's prefix: `mass-migration.mdx`'s routes are Pro's `sekeditorp/v1`, while `global-sections.mdx`'s `_sek_data` becomes free's `_sekeditor_data`. A swap by page subject would be false either way, so the evaluator re-derives every name's definition independently. The docs build rewrites `_generated/*.mdx`, so a stale fragment shows up as a dirty tree after the evaluator's runs, and Phase 1 item 5 checks for it.

## Revisions after review

Round 1 (`task-creation-review-1.md`; the maker said keep fixing until APPROVE):

- **H1.** `global-sections-authoring.mdx` also imports and renders the `global-section` fragment (`:8`, `:77`). It is now named as a second consumer to fix. The catalogue entry points there "for the field type", badged with `<Premium />` (L8), and the catalogue's description is made true.
- **H2.** Before the docs-site commit, `check:prefix -- --include-docs` exits 2 by construction, because the sweep reads docs-site's index, which still lists the deleted fragment.
  - The generator and evaluator now expect that exact exit, and prove the stratum with an in-process script over the checker's own exports, with a baseline and a positive control.
  - The full gate's exit 0 is re-proved after the commit by psl-5-2 and psl-5-3.
  - The documentation step closes the stratum note on that evidence.
- **H3.** The false allowlist-anchor claim is dropped.
- **H4.** The evaluator's name-extraction regex now matches `_sekeditor_data`, `sekeditor()` and `SEKEditorPro\`, and is cross-checked against the mapping rows hit.
- **M1.** Facet (a) is applied per identifier: the mapping row decides the prefix, with `_sekeditor_data` on a Pro page named. For routes, the page's plugin must register the route.
- **M2.** The rename-pass departure from the template's line-edit adaptation is named in the prompt and the manifest.
- **M4.** A changed slug gets a `301` line in `public/_redirects`, not Astro's meta-refresh `redirects`.
- **M7.** `docs_head_before` is added to the header and the hand-over.
- **Lows.** L1, L9 and L11 are also fixed. L9: the open question's resolution is psl-5-review's review-fix.

Round 2 (`task-creation-review-2.md`, delta; keep fixing until APPROVE): every round-1 finding was RESOLVED.

- **R2-M1.** The round-1 report's copies spelled two exposure-sweep shapes literally (its finding L5, line 308). That line is redacted to split form in all four copies, and the six-pattern sweep over the four task folders now exits 1. The redaction is the only edit to a saved round file.
- **Lows.**
  - R2-L1: psl-5-1's documentation records the pre-commit exit 2 and the in-process `docs hits 0`.
  - R2-L2: the exact exit-2 line, `[check-prefix] could not run: cannot read …: ENOENT…`, with npm's header lines allowed.
  - R2-L3: the marketing test and describe names are quoted in full.
  - R2-L4: psl-5-2's `$tmp` is defined.
  - R2-L5: the host rule is inserted above psl-5-1's slug lines, not appended.
  - R2-L6: psl-5-1's evaluator requires a `301` `_redirects` line for any changed route.

Round 3 (`task-creation-review-3.md`, delta): all seven round-2 findings RESOLVED; 26 of 26 changed-hunk facts TRUE; 0 High, 0 Medium, 0 Low open; recommendation APPROVE.
