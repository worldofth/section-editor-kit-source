## Session 22 - 2026-10-06T16:00:00Z DEVIATION SESSION

### Task: pds-4-3 - Produce the SVN /assets/ set (icon, banner, screenshots) with a rasteriser script and a maker visual-approval gate
**Status**: passed
**Complexity**: 8hr -> actual: 8hr

### What was done
- Created the repo-root `wporg-assets/` directory: hand-authored SVG sources for the icon and the banner, both built on the existing `SEK` wordmark (Bitter 600, `tracking-tight`, as in the marketing-site `SiteHeader`); Bitter and Manrope copied byte-identical from `marketing-site/scripts/og-source/fonts/` (proved with `cmp` and `diff -r`); and a README. `scripts/build-wporg-assets.mjs` rasterises the icon (128 and 256 px) and the banner (772x250 and 1544x500) through sharp from a fixed four-row `SOURCES` table, with a dimension gate before any write and a `--check` freshness mode (`npm run check:wporg-assets`, exit 0 fresh, 1 stale, 2 could not run). `package.json` gained `build:wporg-assets`, `check:wporg-assets` and the `sharp ^0.35.5` devDependency (installed with `--legacy-peer-deps`, the documented resolution for the known `@types/node` peer conflict); `commands.json` gained the two validation tokens and a note.
- Captured `screenshot-1.png` to `screenshot-4.png` on the free site after a throwaway `twentytwentyone` demo install, to match readme lines 102-105, and restored the site to `STATE-IDENTICAL` (before and after `$wpdb` dumps diff empty, theme-dir listing identical to the fresh install, `git status -- site/web/app/themes` empty).
- In the nested `docs-site/` repo: added `first-run-install-confirmation.png` (760x456), its `manifest.yaml` record (`selector: viewport`, a dated provenance paragraph; 30 records) and the embed under "What the install writes" on `getting-started/demo-sections.mdx`.
- Three maker decisions were taken at task creation (2026-10-06) and are decisions, not deviations: the mark is the existing wordmark (no new logo); no `icon.svg` is shipped to SVN; and a `--check` mode was added.
- Pipeline shape: generator 1, evaluator 1 (pass), maker gate 1, generator 2 (revise round), evaluator 2 (pass), maker gate 2 (approve), then this step.
- Evaluator 1 evidence: T1 `build:wporg-assets` run twice, hashes identical to the generator's (`icon-128x128` f12111d0..., `icon-256x256` fea9b4f7..., `banner-772x250` f3930126..., `banner-1544x500` c0640ca5...). PNG dimensions via `file`: 128x128, 256x256, 772x250, 1544x500 (RGBA). Screenshot reconcile, readme to file and file to readme, no orphans or gaps:

  | N | readme line | file | dimensions (round 1) |
  |---|---|---|---|
  | 1 | 102 | `screenshot-1.png` | 1062x1578 (retaken in round 2: 1062x1740) |
  | 2 | 103 | `screenshot-2.png` | 1440x900 |
  | 3 | 104 | `screenshot-3.png` | 1440x1725 |
  | 4 | 105 | `screenshot-4.png` | 1382x1934 |

  The independent state check found `STATE-IDENTICAL` (active theme `starterkit-classic`, `twentytwentyone` absent, `sek_starter_*` options absent, pages 10, attachments 12, max ID 42). The four docs gates passed: `npm run build` exit 0 (34 pages), `npm test` exit 0 (101 tests), `npm run type-check` exit 0 (0 errors), `npm run check:field-reference` exit 0 (43 fragments). The whole-manifest reconcile gave records=30, embedding pages=17, embeds=39, problems=0.

### Visual-approval gate decisions
- **Gate 1, `revise`.** The maker first said "happy with all the images, approve", then withdrew it before the documentation step ran: "oh i didn't see the product bug with the image select being empty, if this is a bug then it makes sense to fix and retake the screenshot." The bug was real (`DemoImporter` stored a bare attachment ID, `ImageField` reads only the object shape). The orchestrator inserted pds-4-3a (commit 6346cd85, docs-site b2f1d58) to fix the importer.
- **Revise round (generator 2).** Retook `screenshot-1.png` only, on a fresh starter install made on the pds-4-3a code. Before and after: sha256 `9ef1c391...` (1062x1578, Backdrop Image shows only "Select Image") to `0a6a263d...` (1062x1740, 530041 bytes, Backdrop Image shows the fjord thumbnail with Change and Remove). The other 16 files under `wporg-assets/` are byte-identical to evaluator 1's Phase 0 list (sorted diff, one differing line pair); the docs shot hash is unchanged. Evaluator 2 passed it and re-confirmed state with the free-site dump. This round is a maker decision, not a failure, and an evaluator never returned iterate or fail, so `failure_count` stays 0.
- **Gate 2, `approve`.** The maker's words, verbatim: "approve".

### Deviations from Plan

**Expected approach:**
The prompt sanctioned "a viewport shot then a crop, per RECIPE.md" for the screenshots.

**Reality required:**
D1: screenshots 1 and 4 are selector-box crops of `--full` captures, not the raw full-page files. At a 1440x900 viewport a `--full` capture of these tall admin screens paints the fixed admin-menu background only to about y 1020, leaving a broken black strip on the left. The generator cropped each full capture to a box derived from the page (screenshot-1: `#titlediv` top to `.sek-editor` bottom; screenshot-4: the `#wpbody-content > .wrap` box). The revise round kept the same method for the retake (only the bottom moved, with the taller field).

**Why the deviation:**
The crop is the sanctioned viewport-then-crop mechanism applied to a taller source. Flags copied from the generator: `pre_approved: false`, `budget_counted: true`; the generator reported no new deviation in round 2.

No `handoffs/capture-runbook-*.md` exists (the generator's agent-browser probe worked both rounds), so the main-thread capture fallback never ran. In-scope fixes, not deviations: `--legacy-peer-deps` on the sharp install; SVG comments rewritten without `--` after the first build's XML parse error.

**What assumption was wrong:**
That the importer's output was already what the editor shows. The gate caught it: the preview rendered the image while the editor field was empty.

**What this teaches us:**
A capture of a feature-owned screen is the first end-to-end exercise of the producer's stored data through the real consumer. The maker's eye at a visual gate found a product defect that every unit test and evaluator check had passed.

**Impact on remaining tasks:**
pds-4-review runs next. It inherits the open note about the product strings visible in screenshot-4 (below).

### Disposition Shifts

**Reinforced patterns:**
- Capture evidence is recorded so the evaluator verifies it by hash and dump diff instead of re-running the browser; a revise round re-proves only the changed file.
- A state bracket (before dump, act, remove, after dump, diff) on a throwaway gitignored theme.

**Challenged patterns:**
- Treating an evaluator pass on a captured asset as enough: screenshot-1 passed evaluator 1 with the empty field noted as an observation and was still wrong to ship.

**New patterns emerged:**
- A maker may withdraw an approve before the documentation step runs; the revise route and an inserted fix task (pds-4-3a) absorb it without a failure count.

### Validations
- Lint: PASS (`npm run lint` exit 0, evaluator 1; `node --check scripts/build-wporg-assets.mjs` exit 0 in both rounds).
- Type-check, test, build (root): not applicable (no root source changed).
- `npm run check:wporg-assets`: PASS in both rounds (`fresh: 4 PNG(s) match a fresh render byte for byte`); stale (exit 1) and could-not-run (exit 2) both proved by evaluator 1.
- Docs gates (docs-site): all four PASS (see above); not re-run in round 2 because no docs-site file changed.
- Browser: PASS (capture evidence verified, not re-run; state STATE-IDENTICAL after both rounds).

### Lessons Applied
`schema-generation-invariant` — the four PNGs come only from `build:wporg-assets`; `check:wporg-assets` is the generate/check pair; fonts copied with `cp` and proved with `cmp` and `diff -r`.
`capture-evidence-verified-not-re-run-for-asset-gates` — every command, absolute path, state dump and two-way reconcile recorded; evaluators verified by hash and dump diff.
`fixture-isolation-for-round-trip-tests` — the demo install ran on a throwaway gitignored `twentytwentyone` and Save Config and Update were never pressed.
`config-enablement` — the install card appears only on a config-less active theme, hence the throwaway theme.
`nested-repo-extraction-inheritance-breaks` — docs-site checked separately with `git -C docs-site`.
`handoff-runtime-read` — pds-4-2's `## For pds-4-3` shot list read at runtime and cross-checked to readme lines 102-105.
Universal lessons visibly applied: `agent-git-discipline` (no commit in either repo; HEADs stayed 6346cd85 and b2f1d58 during round 2) and `test-failures-never-out-of-scope` (lint, docs gates and the freshness check were all run and passed).

### Assumption Log audit
Spec under audit: `plugin-directory-submission`. `rg -n 'Assumption Validation Log' spec.md` returned `52:### Assumption Validation Log`. No AVL row validated by this task: the directory assets exercise none of A1 to A7. A4 ("two sections are convincing") is already terminal and the screenshots are not new evidence for it. No row changed and `spec.md` is untouched.

### Coordination Notes
Inbound sweep `rg -n -F '→ pds-4-3]'` over `progress/` and `spec.md` found 7 hits before this step: four tokens (`session-014.md:71`, `session-015.md:115`, `session-018.md:94` for `[pds-2.5-1 → pds-4-3]`, and `session-021.md:79` for `[pds-4-3a → pds-4-3]`) and three prose mentions (`session-015.md:111`, `session-020.md:69`, `session-021.md:77`, no token). All four tokens were met and flipped in place to `(closed: pds-4-3)` with a `resolved:` clause appended: the docs-site install-confirmation capture, manifest record and embed are in place with all four docs gates green (evaluator-result-2 Phase D), and the screenshot-1 retake satisfies the pds-4-3a note. Re-running the search shows no `(open)` copy of either note remains. No other open note was touched.

The generator's other deferred observations: the dev-only Bedrock notice (screenshots 2, 4 and the docs shot), the "3 updates" badge and the site-name em dash were presented to the maker at the gate and accepted, so they need no token. The screenshot-4 product strings are out of this task's boundaries and are routed to the review:

COORDINATION-NOTE (closed: pds-4-review): [pds-4-3 → pds-4-review] product UI strings visible in wporg-assets/screenshot-4.png (config editor, sek-hero.yaml) — the field-type label "Block Padding" (the brand bans `block` in user-facing copy), the add-field button reading "Add a section" (it adds a field), and an "Inactive Fields 1" badge on the starter hero config; collapsed field cards are labelled by type, not by field label (deferred: product UI source is outside this task's edit scope; the maker accepted the screenshot as-is, so the review decides whether to route a copy fix and a retake) (resolved: pds-4-review M2 review-fix. The config editor's field lists now say "Add a field" (ComponentList itemKind 'field' for any list whose sections reference the fieldTypes named list), the block-padding field type's label is "Section Padding" (handle unchanged), the Migrations description has no U+2014, and the section config editor has a Description textarea, so the starter's top-level description: loads into it with no Inactive Fields badge and saves back. wporg-assets/screenshot-4.png was retaken under pds-4-3's state bracket (STATE-IDENTICAL) and goes to the maker before the documentation step. The type-labelled collapsed cards stay as a UX observation.)

review-addressed, no token: the caption for each of the four screenshots held as worded (no caption edit needed, `FREE/readme.txt` untouched).

Self-grep: `rg -n 'COORDINATION-NOTE \(open\)' session-022.md` returns 1 line, equal to the one open note emitted.

### Next action
- Orchestrator commits docs-site first, then the monorepo.
- pds-4-review (Phase 4 review) is next; every Phase 4 implementation task (pds-4-1, pds-4-2, pds-4-3, pds-4-3a) has passed.
